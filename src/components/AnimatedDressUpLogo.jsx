import React from 'react';

const LETTERS = [
  { ch: 'D', tall: true },
  { ch: 'R', tall: false },
  { ch: 'E', tall: false },
  { ch: 'S', tall: false },
  { ch: 'S', tall: false },
  { ch: 'U', tall: true },
  { ch: 'P', tall: false },
];

/**
 * Animated Dress Up Wordmark — inspired by Yellow Clothing's kinetic logo:
 * - Preserves Dress Up's iconic tall-D & tall-U crimson silhouette
 * - Smooth breathing expand <-> condense tracking cycle (3.6s loop)
 * - Silk-wave letter ripple + diagonal satin sheen sweep + hairline gold thread
 * - Pure 60fps vector/CSS — native in both Light Mode and Warm Obsidian Dark Mode
 */
export default function AnimatedDressUpLogo({
  size = 'md', // 'sm' | 'md' | 'lg'
  onDark = false,
  className = '',
}) {
  const heightCls =
    size === 'sm'
      ? 'h-7'
      : size === 'lg'
      ? 'h-9 sm:h-10'
      : 'h-8 sm:h-9';

  const tallTextCls =
    size === 'sm'
      ? 'text-[27px]'
      : size === 'lg'
      ? 'text-[35px] sm:text-[38px]'
      : 'text-[31px] sm:text-[34px]';

  const midTextCls =
    size === 'sm'
      ? 'text-[19px]'
      : size === 'lg'
      ? 'text-[24px] sm:text-[26px]'
      : 'text-[21px] sm:text-[23px]';

  const widthCls =
    size === 'sm'
      ? 'w-[104px]'
      : size === 'lg'
      ? 'w-[144px] sm:w-[158px]'
      : 'w-[120px] sm:w-[136px]';

  return (
    <span
      className={`du-logo-animated relative inline-flex flex-col items-center justify-center select-none shrink-0 ${widthCls} ${
        onDark ? 'du-logo-on-dark' : ''
      } ${className}`}
      aria-label="Dress Up"
    >
      {/* Kinetic Letter Track (breathes wide <-> condensed + silk ripple wave) */}
      <span
        className={`du-logo-track relative inline-flex items-baseline leading-none font-editorial font-normal uppercase ${heightCls}`}
      >
        {LETTERS.map((item, idx) => (
          <span
            key={`${item.ch}-${idx}`}
            style={{ '--du-i': idx }}
            className={`du-logo-char inline-block leading-[0.86] ${
              item.tall ? tallTextCls : midTextCls
            } ${item.ch === 'U' ? 'du-logo-u' : ''}`}
          >
            {item.ch}
          </span>
        ))}

        {/* Luminous diagonal satin sheen gliding across the crimson wordmark */}
        <span aria-hidden="true" className="du-logo-sheen pointer-events-none" />
      </span>

      {/* Hairline antique-gold stitch thread underneath */}
      <span aria-hidden="true" className="du-logo-thread" />
    </span>
  );
}
