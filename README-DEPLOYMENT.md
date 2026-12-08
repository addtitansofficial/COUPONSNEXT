# CouponsNext — DigitalOcean Production Deployment

## 1. Purpose

This document describes the production deployment architecture and infrastructure configured for CouponsNext.

The application uses:

- Next.js and TypeScript
- Docker and Docker Compose
- GitHub Actions for CI/CD
- GitHub Container Registry (GHCR) for private Docker images
- DigitalOcean Ubuntu droplet for hosting
- MongoDB for application data
- Nginx as the planned reverse proxy

The goal is to deploy production releases automatically when changes are merged into `main`, without manually cloning the repository or pulling images.

## 2. Deployment Architecture

```text
Developer
    |
    | Push / Merge into main
    v
GitHub Actions — CI
    |
    | Build Docker image
    v
Private GitHub Container Registry
    |
    | Publish SHA-tagged image
    v
GitHub Actions — CD
    |
    | SSH authentication
    v
DigitalOcean Droplet
    |
    | Restricted deployment command
    | Authenticate to GHCR
    | Pull exact image SHA
    | Update Docker Compose
    | Verify application health
    v
CouponsNext Docker Container
    |
    | Planned reverse proxy
    v
Nginx
    |
    v
https://couponsnext.com
```

The CI and CD workflows are separate.

The CI workflow builds and publishes the Docker image. The CD workflow starts after a successful CI workflow on `main` and deploys the corresponding commit image.

## 3. Server Information

| Setting | Configuration |
|---|---|
| Hosting provider | DigitalOcean |
| Operating system | Ubuntu 22.04 LTS |
| Server hostname | `sociogenee-droplet` |
| Deployment Linux user | `deploy` |
| Application directory | `/opt/apps/couponsnext` |
| Production configuration | `/etc/couponsnext` |
| Application runtime | Docker |
| Container name | `couponsnext` |
| Container registry | GitHub Container Registry |
| GitHub repository | `addtitansofficial/COUPONSNEXT` |

The deployment workflow connects as `deploy`, not root.

The `deploy` account is not a member of the Docker group. Instead, it has permission to execute one specific root-owned deployment script through a restricted sudoers rule.

## 4. SSH Authentication

A dedicated ED25519 SSH key was generated for GitHub Actions.

The private key is stored in the GitHub repository secret:

```text
DO_SSH_PRIVATE_KEY
```

The corresponding public key is installed in:

```text
/home/deploy/.ssh/authorized_keys
```

The key comment is:

```text
couponsnext-github-actions
```

SSH access was successfully tested from Windows using the dedicated private key.

The GitHub Actions workflow also uses the verified server host key stored in:

```text
DO_KNOWN_HOSTS
```

This allows SSH to verify the droplet's identity instead of blindly accepting an unknown host.

## 5. GitHub Actions Repository Secrets

The following repository secrets are configured:

| Secret | Purpose |
|---|---|
| `DO_HOST` | DigitalOcean server address |
| `DO_USER` | SSH deployment username |
| `DO_SSH_PRIVATE_KEY` | Dedicated SSH private key |
| `DO_KNOWN_HOSTS` | Verified SSH host-key entry |
| `VERCEL_PREVIEW_DEPLOY_HOOK` | Existing Vercel preview deployment |
| `VERCEL_PRODUCTION_DEPLOY_HOOK` | Existing Vercel production deployment |

Secrets are stored in GitHub repository settings and are not committed to source control.

The existing Vercel deployment workflow is preserved.

## 6. CI Workflow

The CI workflow is located at:

```text
.github/workflows/ci.yml
```

It builds the production Docker image using Docker Buildx.

The image is published to:

```text
ghcr.io/addtitansofficial/couponsnext
```

The GHCR package is private.

The workflow publishes SHA-based image tags so each image can be associated with its source commit.

For example:

```text
ghcr.io/addtitansofficial/couponsnext:sha-<commit>
```

The deployment process uses the exact commit SHA rather than relying on the mutable `latest` tag.

## 7. CD Workflow

The CD workflow is located at:

```text
.github/workflows/cd.yml
```

It uses GitHub Actions `workflow_run` to start after the successful completion of the `CouponsNext CI` workflow on `main`.

The workflow:

1. Checks that the CI workflow completed successfully.
2. Configures SSH using the repository secrets.
3. Connects to the droplet as `deploy`.
4. Authenticates to the private GHCR package.
5. Passes the image tag and temporary registry credentials to the restricted deployment script.
6. Executes the deployment.

The workflow uses GitHub's `GITHUB_TOKEN` with package read permissions for deployment authentication.

A permanent GHCR access token is not stored on the droplet.

## 8. Production Docker Configuration

Production Compose file:

```text
/etc/couponsnext/docker-compose.production.yml
```

Production environment file:

```text
/etc/couponsnext/.env.production
```

The production environment file is owned by root and has restrictive permissions.

It contains application configuration and secrets, including:

- MongoDB connection string
- JWT secret
- JWT expiration settings
- Upload and backup directories
- Backup restore passcode
- MongoDB backup and restore executable paths
- Public site URL

These values are not stored in the Git repository or Docker image.

The Compose configuration:

- Uses the exact SHA-tagged image.
- Loads the production environment file.
- Publishes the application on `127.0.0.1:3000`.
- Mounts persistent uploads and backups from host directories.
- Uses Docker's restart policy.
- Runs the application as a container rather than installing Node.js or PM2 on the host.

Persistent data locations:

```text
/opt/app-data/uploads/couponsnext
/opt/app-data/backups/couponsnext
```

These directories are outside the container and remain available when containers are recreated.

## 9. Restricted Deployment Permissions

The root-owned deployment script is:

```text
/usr/local/sbin/deploy-couponsnext
```

Ownership and permissions:

```text
root:root
700
```

The sudoers configuration is:

```text
/etc/sudoers.d/couponsnext-deploy
```

The `deploy` user is permitted to execute only the deployment script without a password.

The deployment script handles:

- Input validation
- Temporary Docker authentication configuration
- GHCR login
- Pulling the requested image
- Updating Docker Compose
- Application health verification
- Rollback when deployment fails
- Cleanup of temporary authentication files

The deployment user does not receive unrestricted root access or direct Docker group access.

## 10. MongoDB Connectivity

MongoDB runs directly on the DigitalOcean host.

The application container connects through the CouponsNext Docker bridge gateway:

```text
172.18.0.1:27017
```

MongoDB currently listens on:

```text
127.0.0.1:27017
172.17.0.1:27017
172.18.0.1:27017
```

The MongoDB application account is restricted to the CouponsNext database.

A firewall rule permits MongoDB access from the CouponsNext Docker subnet through its dedicated bridge interface.

The existing localhost and Docker bridge configuration for other services is preserved.

PostgreSQL configuration and its existing firewall rules were not changed as part of this deployment.

## 11. Health Checks and Rollback

The application health endpoint is:

```text
/api/health
```

It verifies MongoDB connectivity.

Successful response:

```json
{
  "status": "ok",
  "database": "connected"
}
```

HTTP status:

```text
200 OK
```

The deployment script checks application health after starting the new container.

If the health check fails, the script attempts to restore the previous image tag. If no previous deployment exists, it stops the failed deployment.

The script also cleans up temporary GHCR authentication configuration.

## 12. Deployment Security Rules

1. Never commit private SSH keys or application secrets.
2. Never expose MongoDB passwords, JWT secrets, or backup passcodes.
3. Never use root SSH access for routine deployments.
4. Keep the GitHub Actions SSH key separate from personal SSH keys.
5. Verify SSH host keys.
6. Keep GHCR authentication separate from SSH authentication.
7. Use exact SHA-tagged Docker images for production releases.
8. Keep production environment files outside the repository.
9. Preserve persistent uploads and backups during container updates.
10. Avoid unnecessary changes to existing applications and services.
11. Keep deployment scripts and configuration files root-owned.
12. Rotate credentials if compromised.

## 13. Current Completion Status

| Task | Status |
|---|---|
| Dedicated GitHub Actions SSH key | Completed |
| Install public key on droplet | Completed |
| Verify SSH host fingerprint | Completed |
| Configure GitHub repository secrets | Completed |
| CI Docker build and GHCR publishing | Completed |
| CD workflow implementation | Completed |
| Private GHCR authentication | Tested successfully |
| Production Docker Compose configuration | Completed |
| Restricted deployment user permissions | Completed |
| Production environment configuration | Completed |
| MongoDB Docker connectivity | Completed |
| Deployment health checks | Implemented |
| Rollback handling | Implemented |
| Manual production container health test | Successful |
| Final automated CD rerun | Pending verification |
| Nginx reverse proxy configuration | Pending |
| CouponsNext HTTPS configuration | Pending |
| DNS cutover | Pending |

## 14. Next Implementation Phase

The immediate next step is to validate a fresh automated GitHub Actions deployment after the droplet-side fixes.

Once automated deployment succeeds, the remaining production launch tasks are:

1. Configure an Nginx reverse proxy for CouponsNext.
2. Validate the application through Nginx locally on the droplet.
3. Configure HTTPS after reviewing the existing certificate and Nginx setup.
4. Perform the DNS cutover only after explicit approval.
5. Verify the public application and production health endpoint.

Existing applications and services on the droplet must remain unaffected.

**End of document.**