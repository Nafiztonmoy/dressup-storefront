import React, { useState, useEffect } from 'react';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  Sparkles,
  Truck,
  RefreshCw,
  Tag,
} from 'lucide-react';
import { HERO_SLIDES } from '../data/storeConfig';
import { imgSrc } from '../utils/storeHelpers';

const SLIDE_DURATION_MS = 3800;

export default function HeroSection({ lang, navigate }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const isBn = lang === 'bn';

  useEffect(() => {
    if (paused) return;
    const t = setInterval(() => {
      setIndex((i) => (i + 1) % HERO_SLIDES.length);
    }, SLIDE_DURATION_MS);
    return () => clearInterval(t);
  }, [paused, index]);

  const slide = HERO_SLIDES[index];

  return (
    <section
      className="relative bg-gradient-to-br from-[#FBF8F3] via-[#F4ECE1] to-[#EFE4D6] text-[#1E1815] overflow-hidden border-b border-[#E5DDD2]"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {/* Soft warm sunlit heritage glow */}
      <div
        className="pointer-events-none absolute inset-0 opacity-75"
        style={{
          background:
            'radial-gradient(circle at 12% 18%, rgba(139,34,60,0.08), transparent 45%), radial-gradient(circle at 86% 24%, rgba(176,132,59,0.12), transparent 48%)',
        }}
      />

      <div className="relative max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-10 lg:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-7 lg:gap-10 items-center">
          {/* Left: Smoothly Transitioned Editorial Copy */}
          <div className="lg:col-span-6 space-y-3 sm:space-y-5">
            {/* Stacked slide text area with locked height (0px layout jump across slides!) */}
            <div className="relative h-[284px] sm:h-[340px] lg:h-[350px]">
              {HERO_SLIDES.map((s, idx) => {
                const active = idx === index;
                return (
                  <div
                    key={s.id}
                    aria-hidden={!active}
                    className={`absolute inset-0 flex flex-col justify-center space-y-3 sm:space-y-4 transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                      active
                        ? 'opacity-100 translate-y-0 pointer-events-auto z-10'
                        : 'opacity-0 translate-y-4 pointer-events-none z-0'
                    }`}
                  >
                    <div className="inline-flex items-center gap-1.5 sm:gap-2 px-3 sm:px-3.5 py-1 sm:py-1.5 rounded-full border border-[#8B223C]/25 bg-white/85 text-[#8B223C] text-[9.5px] sm:text-[11px] font-semibold uppercase tracking-[0.15em] sm:tracking-[0.18em] shadow-2xs w-fit">
                      <Sparkles className="w-3 sm:w-3.5 h-3 sm:h-3.5 shrink-0" />
                      <span className="truncate">{isBn ? s.eyebrowBn : s.eyebrowEn}</span>
                    </div>

                    <h1 className="font-editorial text-[32px] sm:text-5xl lg:text-[54px] font-semibold leading-[1.08] sm:leading-[1.06] tracking-tight text-[#1E1815]">
                      {isBn ? s.titleBn : s.titleEn}
                    </h1>

                    <p className="text-[13px] sm:text-[15px] text-[#574B44] max-w-xl leading-relaxed line-clamp-3 sm:line-clamp-none">
                      {isBn ? s.subtitleBn : s.subtitleEn}
                    </p>

                    <div className="flex flex-wrap items-center gap-2 sm:gap-3 pt-0.5 sm:pt-1">
                      <button
                        type="button"
                        onClick={() => navigate(s.primaryRoute)}
                        className="px-4 sm:px-6 py-2.5 sm:py-3 rounded-full bg-[#8B223C] hover:bg-[#6E182E] text-white text-xs sm:text-sm font-semibold tracking-wide flex items-center gap-1.5 sm:gap-2 shadow-md shadow-[#8B223C]/20 transition-all cursor-pointer"
                      >
                        <span>{isBn ? s.primaryCtaBn : s.primaryCtaEn}</span>
                        <ArrowRight className="w-3.5 sm:w-4 h-3.5 sm:h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => navigate(s.secondaryRoute)}
                        className="px-4 sm:px-6 py-2.5 sm:py-3 rounded-full border border-[#1E1815]/25 bg-white/75 hover:bg-[#1E1815] hover:text-white text-[#1E1815] text-xs sm:text-sm font-semibold tracking-wide transition-all cursor-pointer"
                      >
                        {isBn ? s.secondaryCtaBn : s.secondaryCtaEn}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Quick Deal Shortcuts right inside Hero */}
            <div className="pt-1 flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-semibold text-[#6B5E57] flex items-center gap-1 mr-1">
                <Tag className="w-3.5 h-3.5 text-[#8B223C]" />
                {isBn ? 'দ্রুত অফার:' : 'Live Deals:'}
              </span>
              {[
                { tab: 'bogo', en: 'Buy 1 Get 1 Free', bn: 'বাই ১ গেট ১ ফ্রি' },
                { tab: 'flash', en: 'Flash Sale', bn: 'ফ্ল্যাশ সেল' },
                { tab: 'combo', en: 'Combos', bn: 'কম্বো' },
                { tab: 'clear', en: 'Clearance', bn: 'ক্লিয়ারেন্স' },
              ].map((d) => (
                <button
                  key={d.tab}
                  type="button"
                  onClick={() => navigate({ view: 'offers', tab: d.tab })}
                  className={`px-3 py-1 rounded-full text-[11px] font-semibold transition-all cursor-pointer ${
                    d.tab === 'bogo'
                      ? 'bg-[#8B223C]/10 text-[#8B223C] border border-[#8B223C]/30 hover:bg-[#8B223C] hover:text-white'
                      : 'bg-white/80 text-[#3B322C] border border-[#DDD3C5] hover:border-[#8B223C] hover:text-[#8B223C]'
                  }`}
                >
                  {isBn ? d.bn : d.en}
                </button>
              ))}
            </div>

            {/* Smooth Animated Progress Slide Controls */}
            <div className="pt-2 flex items-center gap-4">
              <div className="flex items-center gap-2">
                {HERO_SLIDES.map((s, idx) => {
                  const active = idx === index;
                  return (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => setIndex(idx)}
                      aria-label={`Slide ${idx + 1}`}
                      className={`relative h-1.5 rounded-full overflow-hidden transition-all duration-300 cursor-pointer ${
                        active ? 'w-12 bg-[#8B223C]/20' : 'w-3 bg-[#1E1815]/20 hover:bg-[#1E1815]/45'
                      }`}
                    >
                      {active && (
                        <span
                          key={`prog-${index}`}
                          className="absolute inset-0 bg-[#8B223C] rounded-full animate-hero-progress"
                          style={{ animationPlayState: paused ? 'paused' : 'running' }}
                        />
                      )}
                    </button>
                  );
                })}
              </div>
              <span className="text-[11px] font-mono text-[#6B5E57]">
                0{index + 1} / 0{HERO_SLIDES.length}
              </span>
              <div className="flex items-center gap-1.5 ml-auto sm:ml-2">
                <button
                  type="button"
                  onClick={() =>
                    setIndex((i) => (i - 1 + HERO_SLIDES.length) % HERO_SLIDES.length)
                  }
                  aria-label="Previous slide"
                  className="w-8 h-8 rounded-full border border-[#D4C7B7] bg-white/85 hover:bg-[#1E1815] hover:text-white hover:border-[#1E1815] flex items-center justify-center text-[#1E1815] transition-colors cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setIndex((i) => (i + 1) % HERO_SLIDES.length)}
                  aria-label="Next slide"
                  className="w-8 h-8 rounded-full border border-[#D4C7B7] bg-white/85 hover:bg-[#1E1815] hover:text-white hover:border-[#1E1815] flex items-center justify-center text-[#1E1815] transition-colors cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Right: Silky Smooth Crossfade + Subtle Scale Layered Editorial Photos */}
          <div className="lg:col-span-6 relative">
            <div className="grid grid-cols-12 gap-2.5 sm:gap-4 items-end">
              {/* Main Layered Crossfade Frame */}
              <div className="col-span-7 sm:col-span-8 relative aspect-[4/4.6] max-h-[340px] sm:max-h-[430px] w-full rounded-2xl overflow-hidden border-2 border-white shadow-xl shadow-[#1E1815]/10 bg-[#EAE2D6]">
                {HERO_SLIDES.map((s, idx) => {
                  const active = idx === index;
                  return (
                    <img
                      key={s.id}
                      src={imgSrc(s.img)}
                      alt={s.titleEn}
                      className={`absolute inset-0 w-full h-full object-cover object-top transition-all duration-800 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                        active
                          ? 'opacity-100 scale-100 z-10'
                          : 'opacity-0 scale-[1.03] z-0 pointer-events-none'
                      }`}
                    />
                  );
                })}
              </div>

              {/* Secondary Layered Crossfade Frame + Smooth Stat Card */}
              <div className="col-span-5 sm:col-span-4 space-y-2.5 sm:space-y-3">
                <div className="relative aspect-[3/3.6] sm:aspect-[3/3.8] rounded-xl overflow-hidden border-2 border-white shadow-lg shadow-[#1E1815]/8 bg-[#EAE2D6]">
                  {HERO_SLIDES.map((s, idx) => {
                    const active = idx === index;
                    return (
                      <img
                        key={`${s.id}-accent`}
                        src={imgSrc(s.accentImg)}
                        alt="Craft highlight"
                        className={`absolute inset-0 w-full h-full object-cover object-center transition-all duration-800 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                          active
                            ? 'opacity-100 scale-100 z-10'
                            : 'opacity-0 scale-[1.04] z-0 pointer-events-none'
                        }`}
                      />
                    );
                  })}
                </div>
                <div className="p-2.5 sm:p-3.5 rounded-xl bg-white/95 border border-[#E5DDD2] shadow-xs">
                  <p className="text-[9px] sm:text-[10px] uppercase tracking-[0.14em] sm:tracking-[0.18em] text-[#8B223C] font-bold">
                    {isBn ? 'ড্রেস আপ হাউস' : 'House of Dress Up'}
                  </p>
                  <p className="text-[11px] sm:text-sm font-semibold text-[#1E1815] mt-0.5 leading-snug transition-opacity duration-500">
                    {isBn ? slide.statLabelBn : slide.statLabelEn}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Light Refined Heritage Value Strip */}
      <div className="border-t border-[#E5DDD2] bg-white/75 backdrop-blur-xs">
        <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 py-3 grid grid-cols-2 lg:grid-cols-4 gap-3 text-xs text-[#3B322C] font-medium">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[#8B223C] shrink-0" />
            <span>{isBn ? 'নিজস্ব কারিগরদের হাতের কাজ' : 'In-House Dhaka Artisans'}</span>
          </div>
          <div className="flex items-center gap-2">
            <Truck className="w-4 h-4 text-[#8B223C] shrink-0" />
            <span>{isBn ? 'ঢাকায় ১–২ দিনে ৳ ৮০ ডেলিভারি' : 'Inside Dhaka 1–2 Days · ৳ 80'}</span>
          </div>
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[#8B223C] shrink-0" />
            <span>{isBn ? 'ক্যাশ অন ডেলিভারি · bKash · Nagad' : 'COD, bKash, Nagad & Cards'}</span>
          </div>
          <div className="flex items-center gap-2">
            <RefreshCw className="w-4 h-4 text-[#8B223C] shrink-0" />
            <span>{isBn ? '৭ দিনের সহজ এক্সচেঞ্জ সুবিধা' : '7-Day Easy Exchange'}</span>
          </div>
        </div>
      </div>
    </section>
  );
}
