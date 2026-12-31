import React, { useState, useEffect } from 'react';

const LOADER_ICONS = [
  {
    id: 'jama',
    en: 'Handcrafted Apparel',
    bn: 'হাতের কাজের পোশাক',
    render: () => (
      <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className="w-11 h-11">
        {/* Embroidered Kameez / Jama silhouette */}
        <path d="M18 9c1.8 2.4 4 3.4 6 3.4s4.2-1 6-3.4l8 4.2-3 7.3-4.6-2V39H17.6V18.5L13 20.5l-3-7.3L18 9z" />
        <path d="M24 12.5v10" />
        <path d="M21 16.5l3 2.2 3-2.2" />
        <path d="M17.6 34.5h12.8" strokeDasharray="2 2.5" />
      </svg>
    ),
  },
  {
    id: 'cosmetics',
    en: 'Beautiva Cosmetics',
    bn: 'বিউটিভা কসমেটিকস',
    render: () => (
      <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className="w-11 h-11">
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
    en: 'Festive Sarees',
    bn: 'উৎসবের শাড়ি',
    render: () => (
      <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className="w-11 h-11">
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
    en: 'Yummy Pure Pantry',
    bn: 'ইয়াম্মি খাঁটি প্যান্ট্রি',
    render: () => (
      <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className="w-11 h-11">
        {/* Artisanal Honey Jar */}
        <rect x="16" y="10" width="16" height="4.5" rx="2" />
        <path d="M17 14.5h14l3 4.5v16a4 4 0 0 1-4 4H18a4 4 0 0 1-4-4V19l3-4.5z" />
        <path d="M14 23c3 2 6-2 10 0s7-2 10 0" />
        <circle cx="24" cy="31" r="3" />
      </svg>
    ),
  },
  {
    id: 'herbal',
    en: 'Herbayur Botanicals',
    bn: 'হার্বায়ুর ভেষজ',
    render: () => (
      <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className="w-11 h-11">
        {/* Botanical Leaf + Wellness Bowl */}
        <path d="M24 37V19" />
        <path d="M24 27C15 26 11 19 12 11c8-1 14 4 12 16z" />
        <path d="M24 23c8-1 12-6 12-13-7 0-12 4-12 13z" />
        <path d="M15 37h18" />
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

  const inner = (
    <div className="flex flex-col items-center justify-center text-center select-none">
      {/* Centered Luxury Medallion with Rotating Rosewood/Gold Ring + Cycling World Icons */}
      <div className="relative w-24 h-24 sm:w-28 sm:h-28 flex items-center justify-center">
        {/* Soft glowing aura */}
        <div className="absolute inset-1 rounded-full bg-[#8B223C]/10 blur-md animate-pulse" />

        {/* Spinning dual-tone luxury halo */}
        <div
          aria-hidden="true"
          className="absolute inset-0 rounded-full border-[2.5px] border-[#E5DDD2] border-t-[#8B223C] border-r-[#B0843B] animate-loader-spin"
        />

        {/* Inner medallion */}
        <div className="relative w-20 h-20 sm:w-22 sm:h-22 rounded-full bg-white border border-[#E5DDD2] shadow-lg flex items-center justify-center text-[#8B223C]">
          <div key={current.id} className="animate-loader-icon-pop">
            {current.render()}
          </div>
        </div>
      </div>

      {/* Brand Wordmark + Active Icon World Label */}
      {!compact && (
        <div className="mt-5 flex flex-col items-center gap-1.5">
          <span className="inline-flex items-center rounded-lg dark-logo-pill">
            <img
              src="/m/logo-dressup.png"
              alt="Dress Up"
              className="h-6 sm:h-7 w-auto object-contain"
            />
          </span>

          <p
            key={`lbl-${current.id}`}
            className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#8B223C] animate-menu-content mt-1"
          >
            {isBn ? current.bn : current.en}
          </p>

          {/* 5-Icon Progress Dots */}
          <div className="flex items-center gap-1.5 mt-1.5">
            {LOADER_ICONS.map((ic, idx) => (
              <span
                key={ic.id}
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  idx === step ? 'w-5 bg-[#8B223C]' : 'w-1.5 bg-[#D4C5B4]'
                }`}
              />
            ))}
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
        className={`fixed inset-0 z-[90] bg-[#FAF7F2]/96 backdrop-blur-md flex items-center justify-center transition-opacity duration-350 ${
          fadingOut ? 'opacity-0 pointer-events-none' : 'opacity-100'
        }`}
      >
        {inner}
      </div>
    );
  }

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={isBn ? 'লোড হচ্ছে' : 'Loading'}
      className="min-h-[58vh] w-full flex items-center justify-center px-4 py-12"
    >
      {inner}
    </div>
  );
}
