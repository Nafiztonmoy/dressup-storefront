import React, { useEffect, useState } from 'react';

const BRAND_WORLDS = [
  {
    id: 'dressup',
    name: 'Dress Up',
    tagline: 'DRESSES',
    logo: '/m/logo-dressup.png',
    accent: '#8B223C',
    darkAccent: '#F26B8A',
    ringBg: 'rgba(139, 34, 60, 0.09)',
    darkRingBg: 'rgba(242, 107, 138, 0.16)',
    duration: 3100,
    imgCls: 'max-h-[22px] sm:max-h-[24px] du-brand-img-dressup',
    renderIcon: () => (
      <svg
        viewBox="0 0 32 32"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="w-[19px] h-[19px] sm:w-[21px] sm:h-[21px] du-icon-sway"
      >
        {/* Hanger hook */}
        <path d="M16 4.5a1.6 1.6 0 0 1 1.6 1.6c0 .9-.7 1.3-1.6 1.7V9" />
        {/* Couture A-line dress / festive kameez silhouette */}
        <path d="M12.2 9.2c1.2 1.5 2.4 2.1 3.8 2.1s2.6-.6 3.8-2.1l3.7 2.2-1.7 3.7-2.2-1.1 2.9 12.6H9.5l2.9-12.6-2.2 1.1-1.7-3.7 3.7-2.2z" />
        {/* Embroidered neckline & hem stitch */}
        <path d="M16 11.4v4.4" strokeWidth="1.4" />
        <path d="M11.6 23.4h8.8" strokeWidth="1.3" strokeDasharray="1.8 2" />
        {/* Tiny couture sparkle */}
        <path d="M25.5 6.5v3M24 8h3" strokeWidth="1.4" className="du-sparkle-pop" />
      </svg>
    ),
  },
  {
    id: 'beautiva',
    name: 'Beautiva',
    tagline: 'BEAUTY',
    logo: '/m/logo-beautiva.png',
    accent: '#A97723',
    darkAccent: '#ECC67A',
    ringBg: 'rgba(176, 132, 59, 0.12)',
    darkRingBg: 'rgba(236, 198, 122, 0.16)',
    duration: 2300,
    imgCls: 'max-h-[17px] sm:max-h-[19px] du-brand-img-beautiva',
    renderIcon: () => (
      <svg
        viewBox="0 0 32 32"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="w-[19px] h-[19px] sm:w-[21px] sm:h-[21px] du-icon-float"
      >
        {/* Glamorous lipstick */}
        <rect x="6.5" y="16.5" width="6.2" height="10" rx="1.2" />
        <path d="M7.6 16.5v-4.2h4v4.2" />
        <path d="M8.1 12.3V8.6c0-1 2.7-2.5 3-1.4v5.1" />
        {/* Luxury skincare serum bottle */}
        <rect x="16.5" y="14.5" width="8.2" height="12" rx="2.6" />
        <path d="M18.6 14.5V12h4v2.5" />
        <path d="M20.6 12V8.8" />
        <path d="M19.3 8.2h2.6" />
        {/* Twinkling glow stars */}
        <path d="M25.5 6v3.2M23.9 7.6h3.2" strokeWidth="1.4" className="du-sparkle-pop" />
        <circle cx="14.2" cy="7.2" r="1" fill="currentColor" stroke="none" className="du-sparkle-pop" />
      </svg>
    ),
  },
  {
    id: 'yummy',
    name: 'Yummy by Dress Up',
    tagline: 'PANTRY',
    logo: '/m/logo-yummy.png',
    accent: '#D61F43',
    darkAccent: '#FF6B88',
    ringBg: 'rgba(214, 31, 67, 0.1)',
    darkRingBg: 'rgba(255, 107, 136, 0.16)',
    duration: 2300,
    imgCls: 'max-h-[24px] sm:max-h-[26px] du-brand-img-yummy',
    renderIcon: () => (
      <svg
        viewBox="0 0 32 32"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="w-[19px] h-[19px] sm:w-[21px] sm:h-[21px] du-icon-tilt"
      >
        {/* Artisanal honey jar lid */}
        <rect x="10.2" y="6.5" width="11.6" height="3.2" rx="1.4" />
        {/* Glass jar body */}
        <path d="M11 9.7h10l2.2 3.4v10.1a3.2 3.2 0 0 1-3.2 3.2h-8a3.2 3.2 0 0 1-3.2-3.2V13.1L11 9.7z" />
        {/* Golden honey wave */}
        <path d="M9 15.8c2.2 1.6 4.6-1.5 7 0s4.8-1.5 7 0" />
        {/* Center emblem drop */}
        <path d="M16 19.2c1.2 1.4 1.8 2.3 1.8 3.1a1.8 1.8 0 0 1-3.6 0c0-.8.6-1.7 1.8-3.1z" fill="currentColor" stroke="none" className="du-drip-bob" />
      </svg>
    ),
  },
  {
    id: 'herbayur',
    name: 'Herbayur',
    tagline: 'HERBAL',
    logo: '/m/logo-herbayur.png',
    accent: '#4C9A2A',
    darkAccent: '#7CD957',
    ringBg: 'rgba(76, 154, 42, 0.1)',
    darkRingBg: 'rgba(124, 217, 87, 0.16)',
    duration: 2200,
    imgCls: 'max-h-[22px] sm:max-h-[24px] rounded-[4px] du-brand-img-herbayur',
    renderIcon: () => (
      <svg
        viewBox="0 0 32 32"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="w-[19px] h-[19px] sm:w-[21px] sm:h-[21px] du-icon-breathe"
      >
        {/* Twin fresh Ayurvedic leaves */}
        <path d="M16 25.5V12.5" />
        <path d="M16 18.8C9.8 18 7 13.2 7.8 7.5c5.5-.6 9.5 2.8 8.2 11.3z" />
        <path d="M16 16.2c5.4-.7 8.4-4 8.2-9-4.7.2-8.2 3-8.2 9z" />
        <path d="M10.5 25.5h11" />
      </svg>
    ),
  },
  {
    id: 'chinabazaar',
    name: 'China Bazaar',
    tagline: 'LIVING',
    logo: '/m/logo-chinabazaar.png',
    accent: '#E0712A',
    darkAccent: '#FFA259',
    ringBg: 'rgba(224, 113, 42, 0.11)',
    darkRingBg: 'rgba(255, 162, 89, 0.17)',
    duration: 2200,
    imgCls: 'max-h-[21px] sm:max-h-[23px] rounded-[4px] du-brand-img-chinabazaar',
    renderIcon: () => (
      <svg
        viewBox="0 0 32 32"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="w-[19px] h-[19px] sm:w-[21px] sm:h-[21px] du-icon-float"
      >
        {/* Artisan ceramic home / cozy lantern roof */}
        <path d="M6.5 15.2 16 7.5l9.5 7.7" />
        <path d="M9.5 13.5v11.2a1.5 1.5 0 0 0 1.5 1.5h10a1.5 1.5 0 0 0 1.5-1.5V13.5" />
        {/* Warm arched doorway & heart/lamp glow */}
        <path d="M13.6 26.2v-5.2a2.4 2.4 0 0 1 4.8 0v5.2" />
        <circle cx="16" cy="14.5" r="1.4" fill="currentColor" stroke="none" className="du-sparkle-pop" />
      </svg>
    ),
  },
];

/**
 * Animated Dress Up Official Brand Showcase:
 * - "House of Dress Up" Living Atelier Crest + 3D Cylindrical Brand Reel
 * - Pairs custom micro-animated world emblems (Dress, Beauty Cosmetics, Pure Pantry Honey Jar,
 *   Herbal Leaves, Artisan Home) with all 5 real official Dress Up Group brand logos
 *   (DressUp, Beautiva, Yummy! by DressUp, Herbayur, China Bazaar)
 * - Fixed dimensions guarantee 0px layout shift on the navigation bar; pauses on hover
 */
export default function AnimatedDressUpLogo({
  size = 'md', // 'sm' | 'md' | 'lg'
  onDark = false,
  variant = 'story', // 'story' (Header/Footer 5-world reel) | 'wordmark' (BrandLoader clean shimmer)
  className = '',
}) {
  const [activeIdx, setActiveIdx] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (variant !== 'story' || paused) return undefined;
    const ms = BRAND_WORLDS[activeIdx].duration;
    const t = setTimeout(() => {
      setActiveIdx((i) => (i + 1) % BRAND_WORLDS.length);
    }, ms);
    return () => clearTimeout(t);
  }, [activeIdx, paused, variant]);

  // Clean Dress Up wordmark mode for BrandLoader (which already renders the large icon medallion above)
  if (variant === 'wordmark') {
    const hCls = size === 'sm' ? 'h-7' : size === 'lg' ? 'h-11' : 'h-9';
    return (
      <span
        className={`du-wordmark-shimmer relative inline-flex items-center justify-center select-none shrink-0 overflow-hidden ${
          onDark ? 'du-logo-on-dark' : ''
        } ${className}`}
        aria-label="Dress Up"
      >
        <img
          src="/m/logo-dressup.png"
          alt="Dress Up"
          className={`${hCls} w-auto object-contain du-brand-img-dressup`}
        />
      </span>
    );
  }

  const world = BRAND_WORLDS[activeIdx];
  const medallionSize =
    size === 'sm'
      ? 'w-8 h-8'
      : size === 'lg'
      ? 'w-11 h-11'
      : 'w-8 h-8 sm:w-[36px] sm:h-[36px]';
  const stageWidth =
    size === 'sm'
      ? 'w-[80px] h-[34px]'
      : size === 'lg'
      ? 'w-[116px] h-[44px]'
      : 'w-[86px] sm:w-[104px] h-[38px] sm:h-[40px]';

  return (
    <span
      className={`du-house-lockup relative inline-flex items-center gap-2 sm:gap-2.5 select-none shrink-0 ${
        onDark ? 'du-logo-on-dark' : ''
      } ${className}`}
      style={{
        '--du-accent': world.accent,
        '--du-dark-accent': world.darkAccent,
        '--du-ring-bg': world.ringBg,
        '--du-dark-ring-bg': world.darkRingBg,
      }}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      aria-label="Dress Up — Fashion, Beauty, Pantry, Herbal & Home"
    >
      {/* Left: Living Color-Reactive Atelier Emblem Medallion */}
      <span
        aria-hidden="true"
        className={`du-crest-medallion relative inline-flex items-center justify-center rounded-full shrink-0 ${medallionSize}`}
      >
        {/* Spinning jewel-toned orbit ring */}
        <span className="du-crest-orbit absolute inset-0 rounded-full" />
        {/* Soft inner glow plate */}
        <span className="du-crest-core absolute inset-[2px] rounded-full flex items-center justify-center overflow-hidden">
          <span key={world.id} className="du-crest-icon-in flex items-center justify-center">
            {world.renderIcon()}
          </span>
        </span>
      </span>

      {/* Right: 3D Cylindrical Real Brand Logo Stage + Micro World Tag & Progress Dots */}
      <span className={`du-brand-stage relative inline-flex flex-col items-start justify-center shrink-0 ${stageWidth}`}>
        {/* 3D Flipping Brand Logo Viewport */}
        <span className="du-stage-viewport relative w-full h-[25px] sm:h-[27px] flex items-center justify-start overflow-hidden">
          {BRAND_WORLDS.map((w, idx) => {
            const isActive = idx === activeIdx;
            const isPrev = idx === (activeIdx - 1 + BRAND_WORLDS.length) % BRAND_WORLDS.length;
            return (
              <span
                key={w.id}
                aria-hidden={!isActive}
                className={`du-stage-slide absolute inset-0 flex items-center justify-start ${
                  isActive ? 'is-active' : isPrev ? 'is-prev' : 'is-next'
                }`}
              >
                <img
                  src={w.logo}
                  alt={w.name}
                  loading="eager"
                  decoding="async"
                  className={`w-auto object-contain object-left ${w.imgCls}`}
                />
              </span>
            );
          })}
        </span>

        {/* Animated Micro World Tagline + 5-World Jewel Dots */}
        <span className="w-full flex items-center justify-between gap-1.5 mt-[2px]">
          <span
            key={`tag-${world.id}`}
            className="du-world-tagline text-[7.5px] sm:text-[8px] font-bold uppercase tracking-[0.14em] leading-none truncate"
          >
            {world.tagline}
          </span>
          <span aria-hidden="true" className="hidden sm:inline-flex items-center gap-[3px] shrink-0">
            {BRAND_WORLDS.map((w, idx) => (
              <span
                key={`dot-${w.id}`}
                className={`du-world-dot rounded-full transition-all duration-300 ${
                  idx === activeIdx ? 'is-active w-2.5 h-[3.5px]' : 'w-[3.5px] h-[3.5px]'
                }`}
              />
            ))}
          </span>
        </span>
      </span>
    </span>
  );
}
