import React, { useId } from 'react';

/**
 * Animated Official Dress Up Logo — Living Boutique Doodle Edition:
 * - Keeps the ACTUAL Dress Up logo (/m/logo-dressup.png) 100% crisp and visible at all times
 * - Miniature full-color couture charms come alive directly ON & INSIDE the logo's natural spaces:
 *     1. Festive crimson & gold embroidered Dress swaying on a brass hanger atop "R"
 *     2. Luxury ruby Lipstick & blush Beauty Serum sparkling atop "E–S"
 *     3. Golden Pantry Honey Jar & wooden dipper rising right out of the tall "U" cup
 *     4. Fresh Botanical Herbal Leaves unfurling playfully atop "P"
 * - Followed by a diagonal champagne-gold sheen masked strictly inside the Dress Up letters
 * - Fixed SVG viewBox guarantees 0px horizontal layout shift on the header navbar
 */
export default function AnimatedDressUpLogo({
  size = 'md', // 'sm' | 'md' | 'lg'
  onDark = false,
  variant = 'story', // 'story' (Header/Footer animated charms) | 'wordmark' (BrandLoader clean logo)
  className = '',
}) {
  const uid = useId().replace(/:/g, '');

  if (variant === 'wordmark') {
    const hCls = size === 'sm' ? 'h-7' : size === 'lg' ? 'h-11' : 'h-9';
    return (
      <span
        className={`relative inline-flex items-center justify-center select-none shrink-0 ${
          onDark ? 'du-logo-on-dark' : ''
        } ${className}`}
        aria-label="Dress Up"
      >
        <img
          src="/m/logo-dressup.png"
          alt="Dress Up"
          className={`${hCls} w-auto object-contain du-logo-wordmark-img`}
        />
      </span>
    );
  }

  const sizeCls =
    size === 'sm'
      ? 'h-9 w-[104px]'
      : size === 'lg'
      ? 'h-12 sm:h-14 w-[138px] sm:w-[162px]'
      : 'h-10 sm:h-[48px] w-[114px] sm:w-[138px]';

  return (
    <span
      className={`du-doodle-lockup relative inline-flex items-center justify-center select-none shrink-0 ${
        onDark ? 'du-logo-on-dark' : ''
      } ${className}`}
      aria-label="Dress Up — Dresses, Beauty, Pantry & Herbal"
    >
      <svg
        viewBox="-8 -42 520 236"
        className={`du-doodle-svg overflow-visible ${sizeCls}`}
        role="img"
        aria-label="Dress Up"
      >
        <defs>
          {/* Alpha mask of the real Dress Up PNG so metallic gold sheen only shines inside the letters */}
          <mask
            id={`${uid}-alpha`}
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

          {/* Clip for Honey Jar so it smoothly rises UP out of the tall U cup */}
          <clipPath id={`${uid}-u-pocket`}>
            <rect x="352" y="-44" width="76" height="148" />
          </clipPath>

          {/* Festive Dress crimson silk gradient */}
          <linearGradient id={`${uid}-dress-grad`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#E12650" />
            <stop offset="55%" stopColor="#A6193B" />
            <stop offset="100%" stopColor="#7C112B" />
          </linearGradient>

          {/* Blush beauty serum glass gradient */}
          <linearGradient id={`${uid}-serum-grad`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFE5EC" />
            <stop offset="55%" stopColor="#F6A6BE" />
            <stop offset="100%" stopColor="#DF6D92" />
          </linearGradient>

          {/* Golden honey amber gradient */}
          <linearGradient id={`${uid}-honey-grad`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#FFD25A" />
            <stop offset="50%" stopColor="#F3A71B" />
            <stop offset="100%" stopColor="#C96F0A" />
          </linearGradient>

          {/* Fresh botanical leaf gradient */}
          <linearGradient id={`${uid}-leaf-grad`} x1="0%" y1="100%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#3B8C28" />
            <stop offset="65%" stopColor="#66BD42" />
            <stop offset="100%" stopColor="#94DE67" />
          </linearGradient>

          {/* Champagne-gold sheen gradient */}
          <linearGradient id={`${uid}-sheen`} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#FFF5D6" stopOpacity="0" />
            <stop offset="40%" stopColor="#F7D27A" stopOpacity="0.55" />
            <stop offset="50%" stopColor="#FFFFFF" stopOpacity="0.92" />
            <stop offset="60%" stopColor="#F7D27A" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#FFF5D6" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* === CHARM 3 (BEHIND U RIM): GOLDEN PANTRY HONEY JAR & DIPPER RISING OUT OF "U" === */}
        <g clipPath={`url(#${uid}-u-pocket)`} aria-hidden="true">
          <g className="du-charm-honey">
            <g className="du-charm-honey-bob">
              {/* Wooden honey dipper peeking out top-right */}
              <line x1="395" y1="8" x2="412" y2="-28" stroke="#A8692C" strokeWidth="4.2" strokeLinecap="round" />
              <ellipse cx="412" cy="-27" rx="7.5" ry="5" transform="rotate(-24 412 -27)" fill="#C98A42" stroke="#854E1B" strokeWidth="1.5" />
              <path d="M406 -29l11 4M408 -25l10 3.5" stroke="#854E1B" strokeWidth="1.3" strokeLinecap="round" />

              {/* Jar wooden lid */}
              <rect x="369" y="-2" width="38" height="10" rx="4" fill="#9E5E24" stroke="#6E3E12" strokeWidth="1.8" />
              <rect x="373" y="8" width="30" height="5" fill="#D4954E" />

              {/* Plump golden honey jar body nestled cleanly inside U (x: 365..411) */}
              <path
                d="M372 13 h32 l5 11 v36 a10 10 0 0 1 -10 10 h-22 a10 10 0 0 1 -10 -10 v-36 z"
                fill={`url(#${uid}-honey-grad)`}
                stroke="#9C5609"
                strokeWidth="2.2"
                strokeLinejoin="round"
              />
              {/* Glossy golden honey drip over the rim */}
              <path
                d="M368 18 c4 0 5 11 9 11 c4 0 5 -8 9 -8 c4 0 5 15 9 15 c4 0 5 -11 9 -11 v-12 h-36 z"
                fill="#FFE07D"
                opacity="0.92"
              />
              {/* Cream artisan label band */}
              <rect x="371" y="38" width="34" height="16" rx="4" fill="#FFF7E6" opacity="0.92" />
              <circle cx="388" cy="46" r="4.2" fill="#D97706" />
              {/* Crisp glass shine */}
              <path d="M373 24 v26" stroke="#FFFFFF" strokeWidth="2.8" strokeLinecap="round" opacity="0.65" />
            </g>
          </g>
        </g>

        {/* === HERO LAYER: ACTUAL OFFICIAL DRESS UP LOGO (ALWAYS 100% VISIBLE & CRISP) === */}
        <image
          href="/m/logo-dressup.png"
          x="0"
          y="0"
          width="500"
          height="188"
          preserveAspectRatio="none"
          className="du-doodle-main-logo"
        />

        {/* Diagonal champagne-gold metallic sheen strictly masked inside Dress Up letters */}
        <g mask={`url(#${uid}-alpha)`} aria-hidden="true">
          <rect
            x="-150"
            y="-20"
            width="130"
            height="230"
            fill={`url(#${uid}-sheen)`}
            className="du-doodle-sheen"
          />
        </g>

        {/* === CHARM 1 (ATOP "R"): FESTIVE CRIMSON & GOLD EMBROIDERED DRESS ON HANGER === */}
        <g className="du-charm-dress" aria-hidden="true">
          <g className="du-charm-dress-sway">
            {/* Brass hanger hook & shoulders */}
            <path
              d="M156 -36 a6 6 0 1 1 6 6 c0 3 -3 4.5 -6 6 v4"
              fill="none"
              stroke="#C9963A"
              strokeWidth="3.2"
              strokeLinecap="round"
            />
            <path
              d="M135 -12 L156 -21 L177 -12"
              fill="none"
              stroke="#C9963A"
              strokeWidth="3.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* Couture A-line festive dress silhouette */}
            <path
              d="M140 -13 C146 -7 166 -7 172 -13 L184 -4 L176 9 L169 5 L186 48 Q156 54 126 48 L143 5 L136 9 L128 -4 Z"
              fill={`url(#${uid}-dress-grad)`}
              stroke="#6E0F27"
              strokeWidth="2.2"
              strokeLinejoin="round"
            />
            {/* Gold zari embroidered neckline & scalloped hem */}
            <path d="M148 -9 L156 4 L164 -9" fill="none" stroke="#F8D882" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
            <line x1="156" y1="4" x2="156" y2="17" stroke="#F8D882" strokeWidth="2" strokeLinecap="round" />
            <path d="M132 41 Q156 47 180 41" fill="none" stroke="#F8D882" strokeWidth="2.6" strokeDasharray="4 3.5" strokeLinecap="round" />
            {/* Silk fold highlight */}
            <path d="M149 16 L142 39" stroke="#FF8CA8" strokeWidth="2.2" strokeLinecap="round" opacity="0.55" />
            {/* Tiny golden atelier sparkle */}
            <path d="M188 -24 v11 M182.5 -18.5 h11" stroke="#EAB84B" strokeWidth="2.4" strokeLinecap="round" className="du-doodle-twinkle" />
          </g>
        </g>

        {/* === CHARM 2 (ATOP "E–S"): LUXURY RUBY LIPSTICK & BLUSH BEAUTY SERUM === */}
        <g className="du-charm-beauty" aria-hidden="true">
          <g className="du-charm-beauty-float">
            {/* Matte-obsidian & champagne-gold lipstick */}
            <rect x="218" y="16" width="22" height="33" rx="3.5" fill="#2A211E" stroke="#15100E" strokeWidth="1.8" />
            <rect x="221" y="-1" width="16" height="18" rx="1.5" fill="#E3B959" stroke="#A67A22" strokeWidth="1.6" />
            {/* Sculpted glossy ruby lipstick tip */}
            <path
              d="M223 -1 V-17 C223 -23 235 -28 235 -20 V-1 Z"
              fill="#E11D48"
              stroke="#94102E"
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
            <path d="M226 -15 V-5" stroke="#FF9DB3" strokeWidth="2.2" strokeLinecap="round" opacity="0.8" />

            {/* Blush skincare serum / perfume bottle */}
            <rect x="247" y="4" width="33" height="45" rx="9" fill={`url(#${uid}-serum-grad)`} stroke="#B84B6E" strokeWidth="2" />
            {/* Gold bottle neck & dropper pipette */}
            <rect x="256" y="-6" width="15" height="10" rx="2.5" fill="#DFB355" stroke="#9E731D" strokeWidth="1.6" />
            <path d="M260 -6 v-12 a3.5 3.5 0 0 1 7 0 v12" fill="#2A211E" />
            {/* Cream bottle label & glossy streak */}
            <rect x="253" y="18" width="21" height="16" rx="3" fill="#FFFDF9" opacity="0.9" />
            <path d="M259 26 h9" stroke="#B84B6E" strokeWidth="2.2" strokeLinecap="round" />
            <path d="M252 12 v26" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" opacity="0.7" />

            {/* Beauty glow sparkle */}
            <path d="M286 -20 v12 M280 -14 h12" stroke="#EAB84B" strokeWidth="2.5" strokeLinecap="round" className="du-doodle-twinkle" />
            <circle cx="212" cy="-14" r="3" fill="#F2B84B" className="du-doodle-twinkle" />
          </g>
        </g>

        {/* === CHARM 4 (ATOP "P"): FRESH HERBAL BOTANICAL LEAVES & GOLDEN DEWDROP === */}
        <g className="du-charm-herbal" aria-hidden="true">
          <g className="du-charm-herbal-sway">
            {/* Larger vibrant emerald leaf */}
            <path
              d="M472 52 C446 40 444 10 468 -16 C492 2 496 32 472 52 Z"
              fill={`url(#${uid}-leaf-grad)`}
              stroke="#27631A"
              strokeWidth="2.2"
              strokeLinejoin="round"
            />
            <path d="M472 50 Q468 20 468 -10" fill="none" stroke="#E4F9D4" strokeWidth="2" strokeLinecap="round" />
            {/* Companion sprout leaf */}
            <path
              d="M474 52 C494 46 508 26 504 6 C484 10 472 28 474 52 Z"
              fill="#72CA4B"
              stroke="#27631A"
              strokeWidth="2"
              strokeLinejoin="round"
            />
            <path d="M475 50 Q488 30 499 12" fill="none" stroke="#E4F9D4" strokeWidth="1.7" strokeLinecap="round" />
            {/* Tiny ripe botanical berry & sparkle */}
            <circle cx="452" cy="44" r="6" fill="#E12650" stroke="#8A1230" strokeWidth="1.6" />
            <circle cx="450" cy="42" r="1.8" fill="#FFC2D1" />
            <path d="M498 -14 v10 M493 -9 h10" stroke="#EAB84B" strokeWidth="2.2" strokeLinecap="round" className="du-doodle-twinkle" />
          </g>
        </g>
      </svg>
    </span>
  );
}
