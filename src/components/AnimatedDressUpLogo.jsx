import React, { useId } from 'react';

// Pixel-exact letter clip bands for /m/logo-dressup.png (500 x 188 RGBA)
// Clipping each mask stroke to its own letter band prevents any stroke bleeding into neighbors.
const LETTER_CLIPS = [
  { id: 'd', x: -8, w: 122 },
  { id: 'r', x: 118, w: 72 },
  { id: 'e', x: 192, w: 56 },
  { id: 's1', x: 248, w: 51 },
  { id: 's2', x: 300, w: 51 },
  { id: 'u', x: 352, w: 82 },
  { id: 'p', x: 439, w: 68 },
];

// 14 pixel-measured calligraphic strokes tracing the EXACT real letters in /m/logo-dressup.png
const CALLIGRAPHY_STROKES = [
  // D — tall vertical stem, then grand sweeping curve
  { id: 's1', letter: 'd', d: 'M 7 -2 L 7 186', w: 24 },
  { id: 's2', letter: 'd', d: 'M 7 6 C 72 8 100 42 100 92 C 100 142 72 176 7 179', w: 30 },

  // R — vertical stem, upper bowl, graceful diagonal leg
  { id: 's3', letter: 'r', d: 'M 130 52 L 130 186', w: 15 },
  { id: 's4', letter: 'r', d: 'M 130 58 C 166 58 175 73 175 90 C 175 108 164 122 132 123', w: 22 },
  { id: 's5', letter: 'r', d: 'M 138 122 C 164 125 173 142 174 162 C 175 173 177 181 180 186', w: 24 },

  // E — vertical stem, then crisp top, middle, and bottom bars
  { id: 's6', letter: 'e', d: 'M 203 52 L 203 186', w: 15 },
  { id: 's7', letter: 'e', d: 'M 197 58 L 246 58', w: 16 },
  { id: 's8', letter: 'e', d: 'M 197 114 L 241 114', w: 16 },
  { id: 's9', letter: 'e', d: 'M 197 181 L 246 181', w: 16 },

  // S (1st) — continuous flowing serpentine silk stroke
  { id: 's10', letter: 's1', d: 'M 283 50 C 266 67 257 82 258 96 C 259 112 289 128 289 148 C 289 164 276 177 263 190', w: 28 },

  // S (2nd) — continuous flowing serpentine silk stroke
  { id: 's11', letter: 's2', d: 'M 334 50 C 317 67 308 82 309 96 C 310 112 340 128 340 148 C 340 164 327 177 314 190', w: 28 },

  // U — dramatic tall plunge down the left, round base, soar up the bold right
  { id: 's12', letter: 'u', d: 'M 360 -4 L 360 150 C 360 175 376 182 392 182 C 408 182 419 172 419 148 L 419 -4', w: 28 },

  // P — vertical stem, then closing upper bowl
  { id: 's13', letter: 'p', d: 'M 450 52 L 450 186', w: 15 },
  { id: 's14', letter: 'p', d: 'M 450 58 C 484 58 494 74 494 92 C 494 110 482 123 448 123', w: 24 },
];

/**
 * Animated Dress Up Official Logo — Bespoke Calligraphy Writing Edition:
 * - Writes out the ACTUAL Dress Up logo (/m/logo-dressup.png) stroke-by-stroke
 *   (D -> R -> E -> S -> S -> U -> P) via pixel-accurate SVG <mask> calligraphy paths
 * - Live luminous champagne-gold pen nib spark traces every letter as it is written
 * - Followed by a signature gold flourish underline and diagonal metallic sheen
 *   masked strictly inside the crimson letterforms
 * - Fixed SVG viewBox guarantees 0px horizontal shift on the nav bar
 */
export default function AnimatedDressUpLogo({
  size = 'md', // 'sm' | 'md' | 'lg'
  onDark = false,
  className = '',
}) {
  const uid = useId().replace(/:/g, '');

  const sizeCls =
    size === 'sm'
      ? 'h-8 w-[88px]'
      : size === 'lg'
      ? 'h-11 sm:h-12 w-[124px] sm:w-[136px]'
      : 'h-9 sm:h-10 w-[102px] sm:w-[114px]';

  return (
    <span
      className={`du-logo-animated relative inline-flex items-center justify-center select-none shrink-0 ${
        onDark ? 'du-logo-on-dark' : ''
      } ${className}`}
      aria-label="Dress Up"
    >
      <svg
        viewBox="-12 -12 524 224"
        className={`du-logo-svg overflow-visible ${sizeCls}`}
        role="img"
        aria-label="Dress Up"
      >
        <defs>
          {/* Individual letter clip bands so mask strokes never bleed across neighboring letters */}
          {LETTER_CLIPS.map((c) => (
            <clipPath key={c.id} id={`${uid}-clip-${c.id}`}>
              <rect x={c.x} y="-14" width={c.w} height="216" />
            </clipPath>
          ))}

          {/* Stroke-by-stroke handwriting mask revealing the authentic PNG pixels */}
          <mask id={`${uid}-write-mask`} maskUnits="userSpaceOnUse" x="-12" y="-12" width="524" height="212">
            <rect x="-12" y="-12" width="524" height="212" fill="#000" />
            {/* Full-logo hold plate guarantees 100% razor-sharp pixels during showcase hold */}
            <rect x="0" y="0" width="500" height="188" fill="#fff" className="du-mask-hold" />
            {CALLIGRAPHY_STROKES.map((st) => (
              <g key={st.id} clipPath={`url(#${uid}-clip-${st.letter})`}>
                <path
                  d={st.d}
                  pathLength="100"
                  fill="none"
                  stroke="#fff"
                  strokeWidth={st.w}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className={`du-stroke du-stroke-${st.id}`}
                />
              </g>
            ))}
          </mask>

          {/* Alpha mask of the real PNG so the metallic gold shimmer ONLY shines inside the letters */}
          <mask
            id={`${uid}-alpha-mask`}
            maskUnits="userSpaceOnUse"
            x="0"
            y="0"
            width="500"
            height="188"
            style={{ maskType: 'alpha' }}
          >
            <image
              href="/m/logo-dressup.png"
              x="0"
              y="0"
              width="500"
              height="188"
              preserveAspectRatio="none"
            />
          </mask>

          {/* Champagne-gold diagonal metallic sheen gradient */}
          <linearGradient id={`${uid}-sheen-grad`} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#FFF4D6" stopOpacity="0" />
            <stop offset="40%" stopColor="#F5CF7B" stopOpacity="0.55" />
            <stop offset="50%" stopColor="#FFFFFF" stopOpacity="0.95" />
            <stop offset="60%" stopColor="#F5CF7B" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#FFF4D6" stopOpacity="0" />
          </linearGradient>

          {/* Antique-gold signature underline gradient */}
          <linearGradient id={`${uid}-flourish-grad`} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#B0843B" stopOpacity="0.15" />
            <stop offset="22%" stopColor="#D6A954" stopOpacity="0.95" />
            <stop offset="52%" stopColor="#E1284F" stopOpacity="0.95" />
            <stop offset="82%" stopColor="#E9C67A" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#B0843B" stopOpacity="0.15" />
          </linearGradient>

          {/* Soft golden glow for the live writing calligraphy nib */}
          <filter id={`${uid}-nib-glow`} x="-35%" y="-35%" width="170%" height="170%">
            <feGaussianBlur stdDeviation="4.5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Layer 1: Ultra-subtle embossed atelier stencil watermark (keeps logo anchored 100% of the time) */}
        <image
          href="/m/logo-dressup.png"
          x="0"
          y="0"
          width="500"
          height="188"
          preserveAspectRatio="none"
          className="du-logo-ghost"
        />

        {/* Layer 2: Real Dress Up PNG written out stroke-by-stroke via calligraphy mask */}
        <image
          href="/m/logo-dressup.png"
          x="0"
          y="0"
          width="500"
          height="188"
          preserveAspectRatio="none"
          mask={`url(#${uid}-write-mask)`}
          className="du-logo-ink"
        />

        {/* Layer 3: Live glowing antique-gold calligraphy pen nib tracing the active stroke */}
        <g filter={`url(#${uid}-nib-glow)`} className="du-nib-group" aria-hidden="true">
          {CALLIGRAPHY_STROKES.map((st) => (
            <path
              key={`nib-${st.id}`}
              d={st.d}
              pathLength="100"
              fill="none"
              strokeWidth="11"
              strokeLinecap="round"
              strokeLinejoin="round"
              className={`du-nib du-nib-${st.id}`}
            />
          ))}
        </g>

        {/* Layer 4: Diagonal metallic champagne-gold sheen sweeping ONLY inside the actual letters */}
        <g mask={`url(#${uid}-alpha-mask)`} aria-hidden="true">
          <rect
            x="-160"
            y="-20"
            width="135"
            height="230"
            fill={`url(#${uid}-sheen-grad)`}
            className="du-logo-sheen"
          />
        </g>

        {/* Layer 5: Hand-drawn calligraphic signature underline flourish */}
        <path
          d="M 8 201 Q 250 194 494 201"
          pathLength="100"
          fill="none"
          stroke={`url(#${uid}-flourish-grad)`}
          strokeWidth="5"
          strokeLinecap="round"
          className="du-flourish-line"
        />
      </svg>
    </span>
  );
}
