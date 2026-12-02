# CouponsNext — Docker Guide

This guide contains the commands and procedures for running CouponsNext locally using Docker Desktop.

## 1. Prerequisites

- Docker Desktop installed and running.
- Docker Compose available.
- Local MongoDB service running on Windows.
- `.env.docker` configured with the required environment variables.

## 2. Project Location

Open PowerShell and navigate to the project:

```powershell
cd C:\NEXTJS\couponsnext
```

## 3. Start CouponsNext

Start the application in the background:

```powershell
docker compose up -d
```

Open the application:

http://localhost:3000

## 4. Check Container Status

```powershell
docker compose ps
```

Expected status:

- Container: `couponsnext`
- Status: `Up`
- Port: `3000`

## 5. View Application Logs

Follow live logs:

```powershell
docker compose logs -f
```

Show the latest 100 lines:

```powershell
docker compose logs --tail=100
```

Press `Ctrl + C` to exit the log view. This does not stop the container.

## 6. Rebuild After Code Changes

Whenever application code changes and you want Docker to use the latest version:

```powershell
docker compose up -d --build
```

This rebuilds the Docker image and starts the updated application.

## 7. Stop CouponsNext

Stop the application:

```powershell
docker compose stop
```

Start the existing stopped container again:

```powershell
docker compose start
```

## 8. Restart CouponsNext

```powershell
docker compose restart
```

## 9. Rebuild Without Cache

Use this only when you need a completely fresh Docker build:

```powershell
docker compose build --no-cache
docker compose up -d
```

This takes longer because Docker cannot reuse cached build layers.

## 10. Monitor Resource Usage

```powershell
docker stats couponsnext
```

Press `Ctrl + C` to exit.

## 11. Stop and Remove Container

```powershell
docker compose down
```

This removes the container and Compose network but does not remove the bind-mounted upload and backup directories.

To start again:

```powershell
docker compose up -d
```

## 12. Storage Configuration

CouponsNext uses Docker bind mounts to keep uploads and backups outside the application container.

### Uploads

| Location | Path |
|---|---|
| Windows host | `C:\NEXTJS\uploads\couponsnext` |
| Docker container | `/app-data/uploads` |

### Backups

| Location | Path |
|---|---|
| Windows host | `C:\NEXTJS\backups\couponsnext` |
| Docker container | `/app-data/backups` |

These directories persist independently of the application container.

Do not delete, move, or overwrite these directories during routine Docker maintenance.

## 13. Environment Configuration

Docker Compose reads environment variables from:

```text
.env.docker
```

Important configuration:

```dotenv
MONGODB_URI=mongodb://host.docker.internal:27017/couponsnext
NODE_ENV=production
UPLOAD_DIR=/app-data/uploads
BACKUP_DIR=/app-data/backups
MONGODUMP_PATH=/usr/bin/mongodump
MONGORESTORE_PATH=/usr/bin/mongorestore
```

Keep secrets such as `JWT_SECRET` and `BACKUP_RESTORE_PASSCODE` configured privately in `.env.docker`.

Never commit `.env.docker` to Git.

The local MongoDB URI uses `host.docker.internal` because MongoDB runs directly on the Windows host rather than inside Docker.

## 14. Important Safety Rules

Avoid running these commands casually:

```powershell
docker compose down -v
docker system prune -a --volumes
```

They can remove Docker-managed volumes and other resources.

Never delete existing upload or backup directories during routine maintenance.

Do not run database restore or backup deletion commands unless you intentionally need those operations.

## 15. Everyday Command Cheat Sheet

| Task | Command |
|---|---|
| Start | `docker compose up -d` |
| Rebuild and start | `docker compose up -d --build` |
| Check status | `docker compose ps` |
| Live logs | `docker compose logs -f` |
| Recent logs | `docker compose logs --tail=100` |
| Stop | `docker compose stop` |
| Start stopped container | `docker compose start` |
| Restart | `docker compose restart` |
| Stop and remove container | `docker compose down` |

## 16. Recommended Daily Workflow

### First time or after restarting Docker Desktop

```powershell
cd C:\NEXTJS\couponsnext
docker compose up -d
docker compose ps
```

### After changing application code

```powershell
cd C:\NEXTJS\couponsnext
docker compose up -d --build
docker compose ps
```

### When troubleshooting

```powershell
cd C:\NEXTJS\couponsnext
docker compose ps
docker compose logs --tail=100
```

---

**CouponsNext Docker Environment**

- Framework: Next.js
- Language: TypeScript
- Runtime: Node.js
- Container: Docker
- Database: Local MongoDB on Windows
- Persistent uploads: Windows bind mount
- Persistent backups: Windows bind mount
- Application port: 3000
- Production build: Next.js standalone output
