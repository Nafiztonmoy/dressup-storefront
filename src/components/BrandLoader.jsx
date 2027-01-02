import React, { useState, useEffect } from 'react';
import AnimatedDressUpLogo from './AnimatedDressUpLogo';

const LOADER_ICONS = [
  {
    id: 'jama',
    render: () => (
      <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className="w-10 h-10 sm:w-11 sm:h-11">
        {/* Embroidered Festive Dress / Kameez */}
        <path d="M18 9c1.8 2.4 4 3.4 6 3.4s4.2-1 6-3.4l8 4.2-3 7.3-4.6-2V39H17.6V18.5L13 20.5l-3-7.3L18 9z" />
        <path d="M24 12.5v10" />
        <path d="M21 16.5l3 2.2 3-2.2" />
        <path d="M17.6 34.5h12.8" strokeDasharray="2 2.5" />
      </svg>
    ),
  },
  {
    id: 'cosmetics',
    render: () => (
      <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className="w-10 h-10 sm:w-11 sm:h-11">
        {/* Lipstick + Serum Dropper Bottle */}
        <path d="M14 24h9v15h-9z" />
        <path d="M15.8 24v-6.5h5.4V24" />
        <path d="M16.5 17.5v-5.2c0-1.4 3.8-3.6 4.2-2.2v7.4" />
        <rect x="27" y="21" width="9" height="18" rx="3" />
        <path d="M29.5 21v-3.5h4V21" />
        <path d="M31.5 17.5v-4.5" />
        <path d="M30 11.5h3" />
        <path d="M11 11l1.2 1.2M12.2 11L11 12.2" />
      </svg>
    ),
  },
  {
    id: 'saree',
    render: () => (
      <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className="w-10 h-10 sm:w-11 sm:h-11">
        {/* Graceful Saree Drape + Pallu */}
        <path d="M19 10h10l3 8-2 21H18l-2-21 3-8z" />
        <path d="M17.5 14l14 10" />
        <path d="M16.8 20l13.5 9.5" />
        <path d="M18 34h12" />
        <circle cx="24" cy="14" r="1.2" fill="currentColor" stroke="none" />
      </svg>
    ),
  },
  {
    id: 'pantry',
    render: () => (
      <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className="w-10 h-10 sm:w-11 sm:h-11">
        {/* Artisanal Honey Jar */}
        <rect x="16" y="10" width="16" height="4.5" rx="2" />
        <path d="M17 14.5h14l3 4.5v16a4 4 0 0 1-4 4H18a4 4 0 0 1-4-4V19l3-4.5z" />
        <path d="M14 23c3 2 6-2 10 0s7-2 10 0" />
        <circle cx="24" cy="31" r="3" />
      </svg>
    ),
  },
  {
    id: 'gift',
    render: () => (
      <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className="w-10 h-10 sm:w-11 sm:h-11">
        {/* Luxury Festive Gift Box */}
        <rect x="12" y="21" width="24" height="17" rx="3" />
        <rect x="10" y="15.5" width="28" height="5.5" rx="2" />
        <path d="M24 15.5V38" />
        <path d="M24 15.5c-2.8-5-9-5-8.5-1.5.4 2.5 4.8 1.5 8.5 1.5z" />
        <path d="M24 15.5c2.8-5 9-5 8.5-1.5-.4 2.5-4.8 1.5-8.5 1.5z" />
      </svg>
    ),
  },
];

export default function BrandLoader({
  lang = 'en',
  fullScreen = false,
  fadingOut = false,
  compact = false,
}) {
  const isBn = lang === 'bn';
  const [step, setStep] = useState(0);

  useEffect(() => {
    const id = setInterval(() => {
      setStep((s) => (s + 1) % LOADER_ICONS.length);
    }, 520);
    return () => clearInterval(id);
  }, []);

  const current = LOADER_ICONS[step];

  const centerStage = (
    <div className="relative flex flex-col items-center justify-center text-center select-none px-6">
      {/* Luxury Medallion with Dual-Tone Orbit Ring + Cycling Dress / Cosmetics / Saree / Pantry / Gift Icons */}
      <div className="relative w-28 h-28 sm:w-32 sm:h-32 flex items-center justify-center">
        {/* Soft editorial aura */}
        <div className="absolute -inset-3 rounded-full bg-gradient-to-tr from-[#E4183C]/12 via-[#D6A954]/14 to-transparent blur-xl animate-pulse" />

        {/* Outer dashed gold couture ring */}
        <div
          aria-hidden="true"
          className="absolute inset-0 rounded-full border border-dashed border-[#D6A954]/55"
        />

        {/* Smooth spinning crimson-gold halo */}
        <div
          aria-hidden="true"
          className="absolute inset-1.5 rounded-full border-[2.5px] border-[#E5DDD2] border-t-[#E4183C] border-r-[#C89B54] animate-loader-spin"
        />

        {/* Inner floating glass medallion */}
        <div className="relative w-[84px] h-[84px] sm:w-[94px] sm:h-[94px] rounded-full bg-white border border-[#ECE4D9] shadow-[0_14px_34px_-12px_rgba(139,34,60,0.22)] flex items-center justify-center text-[#8B223C]">
          <div key={current.id} className="animate-loader-icon-pop">
            {current.render()}
          </div>
        </div>

        {/* Official Red DU App Seal badge anchored cleanly on top-right of the medallion */}
        {!compact && (
          <img
            src="/icons/icon-192.png"
            alt=""
            aria-hidden="true"
            className="du-splash-badge absolute -top-0.5 -right-0.5 w-8 h-8 rounded-[9px] shadow-md ring-2 ring-[#FAF7F2]"
          />
        )}
      </div>

      {/* Crisp Dress Up Wordmark + Sleek Hairline Shimmer Progress Bar */}
      {!compact && (
        <div className="mt-7 flex flex-col items-center">
          <AnimatedDressUpLogo size="lg" variant="wordmark" />

          {/* Calm luxury shimmer progress bar (replaces noisy flashing captions) */}
          <div
            aria-hidden="true"
            className="mt-5 w-36 h-[2.5px] rounded-full bg-[#E5DDD2] overflow-hidden relative"
          >
            <div className="du-splash-bar absolute inset-y-0 w-16 rounded-full bg-gradient-to-r from-[#C89B54] via-[#E4183C] to-[#C89B54]" />
          </div>
        </div>
      )}
    </div>
  );

  if (fullScreen) {
    return (
      <div
        role="status"
        aria-live="polite"
        aria-label={isBn ? 'লোড হচ্ছে' : 'Loading Dress Up'}
        className={`du-splash-screen fixed inset-0 z-[90] h-[100dvh] bg-[#FAF7F2] flex flex-col items-center justify-between pt-[calc(28px+env(safe-area-inset-top))] pb-[calc(28px+env(safe-area-inset-bottom))] px-6 transition-opacity duration-350 overflow-hidden ${
          fadingOut ? 'opacity-0 pointer-events-none' : 'opacity-100'
        }`}
      >
        {/* Subtle luxury ambient glow & atelier corner frame */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-4 sm:inset-6 rounded-[28px] border border-[#E5DDD2]/80"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[340px] h-[340px] rounded-full bg-[#E4183C]/[0.045] blur-3xl"
        />

        {/* Top subtle heritage crest spacer */}
        <div className="relative z-10 flex items-center gap-2 opacity-75">
          <span className="w-5 h-px bg-[#C89B54]/70" />
          <span className="text-[9.5px] font-semibold uppercase tracking-[0.3em] text-[#8E8178]">
            {isBn ? 'হাউস অফ ড্রেস আপ' : 'HOUSE OF DRESS UP'}
          </span>
          <span className="w-5 h-px bg-[#C89B54]/70" />
        </div>

        {/* Centerpiece */}
        <div className="relative z-10">{centerStage}</div>

        {/* Clean, serene editorial footer (zero cluttered text) */}
        <div className="relative z-10 flex flex-col items-center gap-1.5 text-center">
          <p className="font-serif italic text-[14px] text-[#574B44] tracking-wide">
            {isBn ? 'পোশাক · বিউটি · প্যান্ট্রি · লিভিং' : 'Fashion · Beauty · Pantry · Living'}
          </p>
          <span className="text-[9px] uppercase tracking-[0.28em] text-[#9C8E84]">
            {isBn ? 'ঢাকা · ২০১৭ থেকে' : 'Dhaka · Est. 2017'}
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[58vh] w-full flex items-center justify-center px-4 py-12">
      {centerStage}
    </div>
  );
}
