import React, { useId } from 'react';

// Pixel-exact bounding spans of all 7 letters in /m/logo-dressup.png (500 x 188 RGBA)
const LOGO_GLYPHS = [
  { id: 'd', x: 0, w: 112, spread: -36 },
  { id: 'r', x: 120, w: 68, spread: -22 },
  { id: 'e', x: 194, w: 52, spread: -10 },
  { id: 's1', x: 250, w: 48, spread: 0 },
  { id: 's2', x: 301, w: 48, spread: 10 },
  { id: 'u', x: 353, w: 78, spread: 22 },
  { id: 'p', x: 441, w: 59, spread: 36 },
];

/**
 * Animated Dress Up Official Logo:
 * - Uses the ACTUAL 7 letters sliced directly from /m/logo-dressup.png (500x188)
 * - Yellow-inspired kinetic animation: wide-tracked expand <-> condense + staggered
 *   silk-wave ripple across each real letter + subtle antique-gold stitch thread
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
      ? 'h-8 w-[96px]'
      : size === 'lg'
      ? 'h-11 sm:h-12 w-[132px] sm:w-[146px]'
      : 'h-9 sm:h-10 w-[108px] sm:w-[122px]';

  return (
    <span
      className={`du-logo-animated relative inline-flex flex-col items-center justify-center select-none shrink-0 ${
        onDark ? 'du-logo-on-dark' : ''
      } ${className}`}
      aria-label="Dress Up"
    >
      <svg
        viewBox="-44 -18 588 224"
        className={`du-logo-svg overflow-visible ${sizeCls}`}
        role="img"
        aria-label="Dress Up"
      >
        <defs>
          {LOGO_GLYPHS.map((g) => (
            <clipPath key={g.id} id={`${uid}-${g.id}`}>
              <rect x={g.x} y="0" width={g.w} height="188" />
            </clipPath>
          ))}
        </defs>

        {LOGO_GLYPHS.map((g, idx) => (
          <g
            key={g.id}
            className="du-glyph"
            style={{
              '--du-i': idx,
              '--du-spread': `${g.spread}px`,
            }}
          >
            <image
              href="/m/logo-dressup.png"
              x="0"
              y="0"
              width="500"
              height="188"
              preserveAspectRatio="none"
              clipPath={`url(#${uid}-${g.id})`}
            />
          </g>
        ))}
      </svg>

      {/* Subtle antique-gold stitch thread underneath */}
      <span aria-hidden="true" className="du-logo-thread" />
    </span>
  );
}
