import React, { useId } from 'react';

/**
 * Animated Official Dress Up Logo — Living Boutique Edition:
 * - Keeps the ACTUAL Dress Up logo (/m/logo-dressup.png) 100% crisp and visible at all times
 * - Miniature full-color charms interact organically INSIDE & AROUND the letters (never lined up on top):
 *     1. Peacock-teal & gold embroidered Dress hanging right INSIDE the grand arch of "D"
 *     2. Ruby Lipstick & blush Beauty Serum perched playfully on "R–E"
 *     3. Golden Pantry Honey Jar & wooden dipper nestled on the curved floor INSIDE "U"
 *     4. Fresh Botanical Herbal Leaves & berry sprouting at the bottom-right foot under "P"
 * - Diagonal champagne-gold metallic sheen sweeps strictly inside the crimson Dress Up letters
 * - Fixed SVG viewBox guarantees 0px horizontal shift on the header navbar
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
      ? 'h-9 w-[108px]'
      : size === 'lg'
      ? 'h-12 sm:h-14 w-[144px] sm:w-[168px]'
      : 'h-10 sm:h-[46px] w-[118px] sm:w-[140px]';

  return (
    <span
      className={`du-doodle-lockup relative inline-flex items-center justify-center select-none shrink-0 ${
        onDark ? 'du-logo-on-dark' : ''
      } ${className}`}
      aria-label="Dress Up — Dresses, Beauty, Pantry & Herbal"
    >
      <svg
        viewBox="-6 -24 536 218"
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

          {/* Clip inside the tall "U" hollow so the Honey Jar drops cleanly into the U basket */}
          <clipPath id={`${uid}-u-basket`}>
            <rect x="356" y="4" width="66" height="172" />
          </clipPath>

          {/* Peacock-teal festive dress silk gradient (pops vibrantly inside crimson "D"!) */}
          <linearGradient id={`${uid}-dress-grad`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#1FA396" />
            <stop offset="55%" stopColor="#12726A" />
            <stop offset="100%" stopColor="#0A4B46" />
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

        {/* === CHARM 1 (INSIDE THE GRAND ARCH OF "D"): PEACOCK-TEAL & GOLD FESTIVE DRESS === */}
        <g className="du-charm-dress" aria-hidden="true">
          <g className="du-charm-dress-sway">
            {/* Brass hanger hooked gently inside the upper inner arch of D */}
            <path
              d="M52 30 a6 6 0 1 1 6 6 c0 3 -3 4.5 -6 6 v5"
              fill="none"
              stroke="#D4A245"
              strokeWidth="3.4"
              strokeLinecap="round"
            />
            <path
              d="M32 56 L52 46 L72 56"
              fill="none"
              stroke="#D4A245"
              strokeWidth="3.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* Embroidered festive A-line gown/kameez hanging right inside D (x: 20..84, y: 54..152) */}
            <path
              d="M36 55 C42 62 62 62 68 55 L80 65 L72 80 L65 75 L82 146 Q52 155 22 146 L39 75 L32 80 L24 65 Z"
              fill={`url(#${uid}-dress-grad)`}
              stroke="#073A36"
              strokeWidth="2.4"
              strokeLinejoin="round"
            />
            {/* Champagne-gold zari embroidered neckline & scalloped border */}
            <path d="M44 59 L52 74 L60 59" fill="none" stroke="#FAE092" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
            <line x1="52" y1="74" x2="52" y2="94" stroke="#FAE092" strokeWidth="2.2" strokeLinecap="round" />
            <path d="M29 136 Q52 144 75 136" fill="none" stroke="#FAE092" strokeWidth="2.8" strokeDasharray="4.5 3.5" strokeLinecap="round" />
            {/* Silk pleat highlight */}
            <path d="M44 90 L37 132" stroke="#7AE8DC" strokeWidth="2.4" strokeLinecap="round" opacity="0.5" />
            {/* Tiny golden sparkle inside D */}
            <path d="M77 38 v10 M72 43 h10" stroke="#F0C05A" strokeWidth="2.4" strokeLinecap="round" className="du-doodle-twinkle" />
          </g>
        </g>

        {/* === CHARM 3 (CRADLED AT THE BOTTOM INSIDE "U"): GOLDEN HONEY JAR & DIPPER === */}
        <g clipPath={`url(#${uid}-u-basket)`} aria-hidden="true">
          <g className="du-charm-honey">
            <g className="du-charm-honey-bob">
              {/* Wooden honey dipper rising into the middle of U */}
              <line x1="393" y1="98" x2="407" y2="56" stroke="#A8692C" strokeWidth="4.2" strokeLinecap="round" />
              <ellipse cx="407" cy="57" rx="7.5" ry="5" transform="rotate(-22 407 57)" fill="#C98A42" stroke="#854E1B" strokeWidth="1.6" />
              <path d="M401 55l11 3.5M403 59l10 3" stroke="#854E1B" strokeWidth="1.4" strokeLinecap="round" />

              {/* Jar wooden lid */}
              <rect x="370" y="92" width="36" height="10" rx="4" fill="#9E5E24" stroke="#6E3E12" strokeWidth="1.8" />
              <rect x="374" y="102" width="28" height="5" fill="#D4954E" />

              {/* Plump golden honey jar resting right on the curved floor of U (y: 107..167) */}
              <path
                d="M373 107 h30 l5 11 v36 a11 11 0 0 1 -11 11 h-18 a11 11 0 0 1 -11 -11 v-36 z"
                fill={`url(#${uid}-honey-grad)`}
                stroke="#9C5609"
                strokeWidth="2.2"
                strokeLinejoin="round"
              />
              {/* Glossy golden honey drip over rim */}
              <path
                d="M369 112 c4 0 5 11 9 11 c4 0 5 -8 9 -8 c4 0 5 14 9 14 c4 0 5 -10 8 -10 v-12 h-35 z"
                fill="#FFE07D"
                opacity="0.94"
              />
              {/* Cream artisan label band */}
              <rect x="372" y="133" width="32" height="16" rx="4" fill="#FFF7E6" opacity="0.94" />
              <circle cx="388" cy="141" r="4.2" fill="#D97706" />
              {/* Crisp glass shine */}
              <path d="M374 118 v26" stroke="#FFFFFF" strokeWidth="2.6" strokeLinecap="round" opacity="0.7" />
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

        {/* === CHARM 2 (PERCHED ON TOP OF "R–E"): RUBY LIPSTICK & BLUSH BEAUTY SERUM === */}
        <g className="du-charm-beauty" aria-hidden="true">
          <g className="du-charm-beauty-float">
            {/* Matte-obsidian & champagne-gold lipstick */}
            <rect x="166" y="20" width="21" height="32" rx="3.5" fill="#2A211E" stroke="#15100E" strokeWidth="1.8" />
            <rect x="169" y="3" width="15" height="18" rx="1.5" fill="#E3B959" stroke="#A67A22" strokeWidth="1.6" />
            {/* Glossy ruby lipstick bullet */}
            <path
              d="M171 3 V-12 C171 -18 182 -23 182 -15 V3 Z"
              fill="#E11D48"
              stroke="#94102E"
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
            <path d="M174 -10 V-1" stroke="#FF9DB3" strokeWidth="2.2" strokeLinecap="round" opacity="0.82" />

            {/* Blush skincare serum / perfume bottle */}
            <rect x="194" y="8" width="32" height="44" rx="9" fill={`url(#${uid}-serum-grad)`} stroke="#B84B6E" strokeWidth="2" />
            {/* Gold collar & dropper pipette */}
            <rect x="202.5" y="-2" width="15" height="10" rx="2.5" fill="#DFB355" stroke="#9E731D" strokeWidth="1.6" />
            <path d="M206.5 -2 v-11 a3.5 3.5 0 0 1 7 0 v11" fill="#2A211E" />
            {/* Bottle label & glass reflection */}
            <rect x="200" y="22" width="20" height="15" rx="3" fill="#FFFDF9" opacity="0.92" />
            <path d="M205.5 29.5 h9" stroke="#B84B6E" strokeWidth="2.2" strokeLinecap="round" />
            <path d="M199 16 v25" stroke="#FFFFFF" strokeWidth="2.3" strokeLinecap="round" opacity="0.72" />

            {/* Twinkling beauty stars */}
            <path d="M233 -15 v12 M227 -9 h12" stroke="#EAB84B" strokeWidth="2.5" strokeLinecap="round" className="du-doodle-twinkle" />
            <circle cx="159" cy="-8" r="3" fill="#F2B84B" className="du-doodle-twinkle" />
          </g>
        </g>

        {/* === CHARM 4 (BOTTOM-RIGHT, NESTLED UNDER "P"'S BOWL): HERBAL LEAVES & BERRY === */}
        <g className="du-charm-herbal" aria-hidden="true">
          <g className="du-charm-herbal-sway">
            {/* Vibrant emerald leaf curving up into the empty pocket below P's bowl */}
            <path
              d="M460 180 C456 152 478 130 508 124 C512 152 492 178 460 180 Z"
              fill={`url(#${uid}-leaf-grad)`}
              stroke="#27631A"
              strokeWidth="2.3"
              strokeLinejoin="round"
            />
            <path d="M462 178 Q484 152 504 128" fill="none" stroke="#E4F9D4" strokeWidth="2.1" strokeLinecap="round" />
            {/* Lower companion sprout leaf */}
            <path
              d="M462 181 C482 188 510 184 522 166 C504 156 478 164 462 181 Z"
              fill="#72CA4B"
              stroke="#27631A"
              strokeWidth="2.1"
              strokeLinejoin="round"
            />
            <path d="M464 180 Q492 176 516 168" fill="none" stroke="#E4F9D4" strokeWidth="1.7" strokeLinecap="round" />
            {/* Glossy botanical berry cluster at the stem base */}
            <circle cx="468" cy="172" r="7.5" fill="#E12650" stroke="#8A1230" strokeWidth="1.8" />
            <circle cx="465.5" cy="169.5" r="2.2" fill="#FFC2D1" />
            <circle cx="478" cy="179" r="5.5" fill="#F03D64" stroke="#8A1230" strokeWidth="1.5" />
            {/* Tiny sparkle beside P's leaf */}
            <path d="M518 130 v10 M513 135 h10" stroke="#EAB84B" strokeWidth="2.3" strokeLinecap="round" className="du-doodle-twinkle" />
          </g>
        </g>
      </svg>
    </span>
  );
}
