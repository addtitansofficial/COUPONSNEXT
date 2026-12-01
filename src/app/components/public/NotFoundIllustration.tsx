// components/public/NotFoundIllustration.tsx
// Animated cartoon 404: two sticker-style 4s, a lost coupon with a worried face,
// a magnifying glass sweeping the page, bobbing coins and twinkling sparkles.
// Pure SVG + CSS, no client JS, so it works in a server component.

const css = `
.nf-svg { width: 100%; height: auto; overflow: visible; }
.nf-svg * { transform-box: fill-box; transform-origin: center; }

/* palette (falls back if a var is missing) */
.nf-purple { fill: var(--brand-purple, #6d28d9); }
.nf-yellow { fill: var(--brand-yellow, #facc15); }
.nf-navy-fill { fill: var(--brand-navy, #1e1b4b); }
.nf-navy-stroke { stroke: var(--brand-navy, #1e1b4b); }
.nf-purple-stroke { stroke: var(--brand-purple, #6d28d9); }

/* one entrance, then idle loops */
.nf-in-left  { animation: nf-slide-l .7s cubic-bezier(.2,1.4,.4,1) both; }
.nf-in-right { animation: nf-slide-r .7s cubic-bezier(.2,1.4,.4,1) .12s both; }
.nf-in-drop  { animation: nf-drop .8s cubic-bezier(.3,1.6,.5,1) .35s both; }
@keyframes nf-slide-l { from { transform: translateX(-60px) rotate(-8deg); opacity: 0; } }
@keyframes nf-slide-r { from { transform: translateX(60px) rotate(8deg); opacity: 0; } }
@keyframes nf-drop    { from { transform: translateY(-120px); opacity: 0; } }

.nf-wobble { animation: nf-wobble 3.2s ease-in-out 1.2s infinite alternate; }
@keyframes nf-wobble {
  0%   { transform: rotate(-9deg) translateY(0); }
  50%  { transform: rotate(4deg)  translateY(-8px); }
  100% { transform: rotate(-3deg) translateY(0); }
}

.nf-pupils { animation: nf-look 5s ease-in-out 1.2s infinite; }
@keyframes nf-look {
  0%, 12%  { transform: translate(0, 0); }
  25%, 38% { transform: translate(-4px, -1px); }
  52%, 66% { transform: translate(4px, -2px); }
  80%, 92% { transform: translate(0, 3px); }
  100%     { transform: translate(0, 0); }
}

.nf-blink { animation: nf-blink 4.5s ease-in-out 1.5s infinite; }
@keyframes nf-blink { 0%, 94%, 100% { transform: scaleY(1); } 97% { transform: scaleY(.1); } }

.nf-glass { animation: nf-search 4s ease-in-out 1.2s infinite alternate; }
@keyframes nf-search {
  0%   { transform: translate(-70px, 8px) rotate(-14deg); }
  100% { transform: translate(20px, -6px) rotate(10deg); }
}

.nf-bob   { animation: nf-bob 2.6s ease-in-out infinite alternate; }
.nf-bob-2 { animation: nf-bob 3.1s ease-in-out .6s infinite alternate; }
.nf-bob-3 { animation: nf-bob 2.2s ease-in-out 1.1s infinite alternate; }
@keyframes nf-bob { from { transform: translateY(0) rotate(-6deg); } to { transform: translateY(-12px) rotate(8deg); } }

.nf-qmark { animation: nf-q 1.8s ease-in-out infinite alternate; }
@keyframes nf-q { from { transform: translateY(0) scale(1) rotate(-6deg); } to { transform: translateY(-9px) scale(1.12) rotate(6deg); } }

.nf-twinkle   { animation: nf-twinkle 2.4s ease-in-out infinite; }
.nf-twinkle-2 { animation: nf-twinkle 2.4s ease-in-out .8s infinite; }
.nf-twinkle-3 { animation: nf-twinkle 2.4s ease-in-out 1.6s infinite; }
@keyframes nf-twinkle { 0%, 100% { transform: scale(.2) rotate(0); opacity: 0; } 50% { transform: scale(1) rotate(45deg); opacity: 1; } }

.nf-shadow { animation: nf-shadow 3.2s ease-in-out 1.2s infinite alternate; }
@keyframes nf-shadow { 0% { transform: scaleX(1); opacity: .22; } 50% { transform: scaleX(.8); opacity: .12; } 100% { transform: scaleX(.95); opacity: .2; } }

@media (prefers-reduced-motion: reduce) {
  .nf-svg * { animation: none !important; }
}
`;

const FOUR = "M135 225 V40 L42 160 H178";

function Four({ x, className }: { x: number; className: string }) {
  return (
    <g transform={`translate(${x} 0)`}>
      <g className={className}>
        {/* soft drop shadow */}
        <path d={FOUR} transform="translate(6 9)" fill="none" strokeWidth="46"
          strokeLinecap="round" strokeLinejoin="round" className="nf-navy-stroke" opacity=".15" />
        {/* cartoon outline */}
        <path d={FOUR} fill="none" strokeWidth="46" strokeLinecap="round"
          strokeLinejoin="round" className="nf-navy-stroke" />
        {/* body */}
        <path d={FOUR} fill="none" strokeWidth="30" strokeLinecap="round"
          strokeLinejoin="round" className="nf-purple-stroke" />
        {/* stitched highlight */}
        <path d={FOUR} fill="none" stroke="#fff" strokeOpacity=".55" strokeWidth="4"
          strokeLinecap="round" strokeLinejoin="round" strokeDasharray="1 13" />
      </g>
    </g>
  );
}

function Coin({ x, y, r = 15, className }: { x: number; y: number; r?: number; className: string }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <g className={className}>
        <circle r={r} className="nf-yellow nf-navy-stroke" strokeWidth="4" />
        <circle r={r * 0.62} fill="none" className="nf-navy-stroke" strokeWidth="2" opacity=".35" />
        <text textAnchor="middle" dy={r * 0.36} fontSize={r * 1.05} fontWeight="900"
          className="nf-navy-fill" fontFamily="inherit">$</text>
      </g>
    </g>
  );
}

function Sparkle({ x, y, s = 1, className }: { x: number; y: number; s?: number; className: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path className={`${className} nf-yellow nf-navy-stroke`} strokeWidth="2.5" strokeLinejoin="round"
        d="M0-12 Q2-2 12 0 Q2 2 0 12 Q-2 2 -12 0 Q-2 -2 0 -12Z" />
    </g>
  );
}

export default function NotFoundIllustration() {
  return (
    <div className="relative mx-auto mb-8 w-full max-w-xl">
      <div className="absolute inset-0 rounded-full bg-[var(--brand-purple)]/5 blur-2xl" />
      <svg
        className="nf-svg relative"
        viewBox="0 0 525 275"
        role="img"
        aria-labelledby="nf-title"
      >
        <title id="nf-title">
          404, page not found. A lost coupon looks around with a magnifying glass between two number fours.
        </title>
        <style>{css}</style>

        {/* ground shadow */}
        <ellipse className="nf-shadow nf-navy-fill" cx="262" cy="258" rx="62" ry="8" opacity=".2" />

        {/* background coins and sparkles */}
        <Coin x={238} y={40} r={13} className="nf-bob" />
        <Coin x={330} y={228} r={11} className="nf-bob-2" />
        <Coin x={196} y={232} r={9} className="nf-bob-3" />
        <Sparkle x={300} y={30} s={0.9} className="nf-twinkle" />
        <Sparkle x={218} y={205} s={0.7} className="nf-twinkle-2" />
        <Sparkle x={10} y={30} s={0.8} className="nf-twinkle-3" />
        <Sparkle x={515} y={225} s={0.8} className="nf-twinkle" />

        {/* the two 4s */}
        <Four x={0} className="nf-in-left" />
        <Four x={305} className="nf-in-right" />

        {/* the lost coupon */}
        <g transform="translate(262 148)">
          <g className="nf-in-drop">
            <g className="nf-wobble">
              <path
                className="nf-yellow nf-navy-stroke"
                strokeWidth="5"
                strokeLinejoin="round"
                d="M-44 -45 H44 A14 14 0 0 1 58 -31 V-14 A14 14 0 0 0 58 14 V31 A14 14 0 0 1 44 45 H-44 A14 14 0 0 1 -58 31 V14 A14 14 0 0 0 -58 -14 V-31 A14 14 0 0 1 -44 -45 Z"
              />
              {/* perforation + percent stub */}
              <line x1="30" y1="-34" x2="30" y2="34" className="nf-navy-stroke"
                strokeWidth="3" strokeDasharray="2 6" strokeLinecap="round" />
              <text x="44" y="10" textAnchor="middle" fontSize="26" fontWeight="900"
                className="nf-purple" fontFamily="inherit">%</text>

              {/* eyes */}
              <g className="nf-blink">
                <circle cx="-26" cy="-10" r="11" fill="#fff" className="nf-navy-stroke" strokeWidth="3.5" />
                <circle cx="2" cy="-10" r="11" fill="#fff" className="nf-navy-stroke" strokeWidth="3.5" />
                <g className="nf-pupils">
                  <circle cx="-26" cy="-10" r="4.5" className="nf-navy-fill" />
                  <circle cx="2" cy="-10" r="4.5" className="nf-navy-fill" />
                </g>
              </g>
              {/* worried mouth */}
              <path d="M-24 20 Q-12 12 0 20" fill="none" className="nf-navy-stroke"
                strokeWidth="4" strokeLinecap="round" />
              {/* blush */}
              <ellipse cx="-34" cy="12" rx="5" ry="3" fill="#fb7185" opacity=".5" />
              <ellipse cx="10" cy="12" rx="5" ry="3" fill="#fb7185" opacity=".5" />
            </g>
          </g>
        </g>

        {/* question mark */}
        <g transform="translate(262 58)">
          <text className="nf-qmark nf-purple nf-navy-stroke" textAnchor="middle" fontSize="44"
            fontWeight="900" strokeWidth="5" paintOrder="stroke" strokeLinejoin="round"
            fontFamily="inherit">?</text>
        </g>

        {/* magnifying glass sweeping across the scene */}
        <g transform="translate(338 70)">
          <g className="nf-glass">
            <line x1="14" y1="14" x2="40" y2="40" className="nf-navy-stroke"
              strokeWidth="9" strokeLinecap="round" />
            <circle r="22" fill="#fff" fillOpacity=".45" className="nf-navy-stroke" strokeWidth="6" />
            <path d="M-12 -6 Q-8 -14 0 -15" fill="none" stroke="#fff" strokeWidth="4"
              strokeLinecap="round" />
          </g>
        </g>
      </svg>
    </div>
  );
}