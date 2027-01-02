import React, { useState, useRef, useEffect } from 'react';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Clock,
  MapPin,
  Phone,
  Sparkles,
  Star,
  Truck,
  RefreshCw,
  ShieldCheck,
  CheckCircle2,
} from 'lucide-react';
import {
  BEAUTIVA_CONCERNS,
  CAT_LABELS_BN,
  DEPARTMENTS,
  OCCASION_CURATIONS,
  STORE_INFO,
  VERIFIED_REVIEWS,
} from '../data/storeConfig';
import { formatTk, imgSrc } from '../utils/storeHelpers';
import HeroSection from './HeroSection';
import ProductCard from './ProductCard';
import { WOMEN_EDIT_TYPES, WomenTypeIcon } from './WomenTypeIcons';

function matchWomenType(p, typeId) {
  if (typeId === 'all') return true;
  if (typeId === 'Hand embroidery') return p.tags.includes('emb');
  if (typeId === 'Unstitched') return p.stitchType === 'Unstitched';
  return p.category === typeId;
}

function HorizontalRail({ id, children }) {
  const ref = useRef(null);
  const scrollBy = (dir) => {
    if (!ref.current) return;
    ref.current.scrollBy({ left: ref.current.clientWidth * 0.78 * dir, behavior: 'smooth' });
  };

  return (
    <div className="relative">
      <div
        ref={ref}
        id={id}
        className="flex gap-4 overflow-x-auto no-scrollbar pb-2 scroll-smooth"
      >
        {children}
      </div>
      <button
        type="button"
        onClick={() => scrollBy(-1)}
        aria-label="Scroll left"
        className="hidden md:flex absolute -left-4 top-[30%] -translate-y-1/2 z-10 w-9 h-9 rounded-full bg-white/95 border border-[#E5DDD2] shadow-md items-center justify-center text-[#1E1815] hover:bg-[#1E1815] hover:text-white transition-all cursor-pointer"
      >
        <ChevronLeft className="w-4 h-4" />
      </button>
      <button
        type="button"
        onClick={() => scrollBy(1)}
        aria-label="Scroll right"
        className="hidden md:flex absolute -right-4 top-[30%] -translate-y-1/2 z-10 w-9 h-9 rounded-full bg-white/95 border border-[#E5DDD2] shadow-md items-center justify-center text-[#1E1815] hover:bg-[#1E1815] hover:text-white transition-all cursor-pointer"
      >
        <ChevronRight className="w-4 h-4" />
      </button>
    </div>
  );
}

export default function HomeView({
  lang,
  catalog,
  offers,
  wishlist,
  recentlyViewedIds = [],
  navigate,
  onToggleWish,
  onQuickAdd,
  onOpenQuickView,
  onOpenProduct,
  onOpenShowroom,
  onNotifyToast,
}) {
  const [womenTab, setWomenTab] = useState('all');
  const [newsletterPhone, setNewsletterPhone] = useState('');
  const [subscribed, setSubscribed] = useState(false);
  const [countdown, setCountdown] = useState('');
  const isBn = lang === 'bn';

  // Live Dhaka midnight countdown for Flash Sale card
  useEffect(() => {
    const tick = () => {
      const now = new Date();
      const dhakaMs = now.getTime() + 6 * 3600 * 1000;
      const dhakaDate = new Date(dhakaMs);
      dhakaDate.setUTCHours(24, 0, 0, 0);
      const diff = Math.max(0, dhakaDate.getTime() - dhakaMs);
      const h = String(Math.floor(diff / 3600000)).padStart(2, '0');
      const m = String(Math.floor((diff % 3600000) / 60000)).padStart(2, '0');
      const s = String(Math.floor((diff % 60000) / 1000)).padStart(2, '0');
      setCountdown(`${h}:${m}:${s}`);
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  const byDept = (dept) => catalog.filter((p) => p.dept === dept);
  const womenAll = byDept('women');
  const newArrivals = womenAll.filter((p) => p.tags.includes('new')).slice(0, 14);

  const matchedWomenAll = womenAll.filter((p) => matchWomenType(p, womenTab));
  const filteredWomen = matchedWomenAll.slice(0, 10);
  const activeWomenType =
    WOMEN_EDIT_TYPES.find((t) => t.id === womenTab) || WOMEN_EDIT_TYPES[0];

  const beautyItems = byDept('beauty').slice(0, 10);
  const foodItems = byDept('food').slice(0, 10);
  const homeItems = byDept('home').slice(0, 10);
  const naturalItems = byDept('natural').slice(0, 10);
  const decorItems = byDept('decor').slice(0, 4);
  const recentlyViewed = recentlyViewedIds
    .map((id) => catalog.find((p) => p.id === id))
    .filter(Boolean)
    .slice(0, 8);

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (!newsletterPhone.trim()) return;
    setSubscribed(true);
    setNewsletterPhone('');
    onNotifyToast(
      isBn
        ? 'ধন্যবাদ! নতুন কালেকশনের আপডেট সবার আগে পাবেন।'
        : 'Subscribed! You will get first access to new drops.'
    );
  };

  return (
    <div className="pb-16 lg:pb-0">
      {/* 1. Full-bleed Aarong-inspired Editorial Hero */}
      <HeroSection lang={lang} navigate={navigate} />

      {/* 2. Explore the House of Dress Up — Visual System Showcase */}
      <section className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <span className="text-[11px] uppercase tracking-[0.22em] text-[#8B223C] font-semibold">
              {isBn ? 'আমাদের সমগ্র সম্ভার' : 'Explore the House of Dress Up'}
            </span>
            <h2 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#1E1815] mt-1">
              {isBn ? 'একই প্ল্যাটফর্মে ৭টি সমৃদ্ধ বিভাগ' : 'Seven Curated Worlds Under One Roof'}
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-[#6B5E57] max-w-md">
            {isBn
              ? 'ঢাকার নিজস্ব হাতের কাজের পোশাক থেকে শুরু করে আন্তর্জাতিক স্কিনকেয়ার, খাঁটি খাবার, ভেষজ ও হোম লিভিং — সব এক কার্টে।'
              : 'From Dhaka hand-embroidered couture to international skincare, pure pantry staples, Bangla botanicals, and smart home finds.'}
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-7 gap-3 sm:gap-4">
          {DEPARTMENTS.map((dept) => {
            const count = catalog.filter((p) => p.dept === dept.id).length;
            return (
              <button
                key={dept.id}
                type="button"
                onClick={() => navigate({ view: 'dept', dept: dept.id, sub: 'all' })}
                className="group relative rounded-2xl overflow-hidden bg-[#1E1815] aspect-[4/5] text-left shadow-sm hover:shadow-xl transition-all duration-300 cursor-pointer"
              >
                <img
                  src={imgSrc(dept.tileImg)}
                  alt={dept.nameEn}
                  loading="lazy"
                  className="w-full h-full object-cover object-top group-hover:scale-108 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#1E1815]/90 via-[#1E1815]/25 to-transparent" />
                <div className="absolute inset-x-3 bottom-3 text-white">
                  <span className="block text-[9px] uppercase tracking-[0.18em] text-[#E8C58E] font-semibold">
                    {dept.subBrand}
                  </span>
                  <span className="block font-editorial text-lg sm:text-xl font-semibold leading-tight mt-0.5">
                    {isBn ? dept.shortBn : dept.shortEn}
                  </span>
                  <span className="inline-block text-[10px] text-white/75 mt-0.5">
                    {count} {isBn ? 'টি পণ্য' : count === 1 ? 'piece' : 'items'}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* 3. WOMEN'S FASHION — UNIFIED EDITORIAL FLOW (New Arrivals -> The Edit -> Our Craft) */}
      <section className="bg-white border-y border-[#E5DDD2] py-12 sm:py-16">
        <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between gap-4 mb-6">
            <div>
              <span className="text-[11px] uppercase tracking-[0.22em] text-[#8B223C] font-semibold">
                {isBn ? 'নারী · নতুন সংযোজন' : 'Women · Just Arrived'}
              </span>
              <h2 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#1E1815] mt-1">
                {isBn ? 'নতুন কালেকশন' : 'New Arrivals'}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => navigate({ view: 'dept', dept: 'women', sub: 'New arrivals' })}
              className="text-xs sm:text-sm font-semibold text-[#8B223C] hover:text-[#6E182E] flex items-center gap-1 cursor-pointer"
            >
              <span>{isBn ? 'সব দেখুন' : 'View All'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <HorizontalRail id="rail-new">
            {newArrivals.map((p) => (
              <ProductCard
                key={p.id}
                product={p}
                offers={offers}
                lang={lang}
                compact
                isWished={wishlist.has(p.id)}
                onToggleWish={onToggleWish}
                onQuickAdd={onQuickAdd}
                onOpenQuickView={onOpenQuickView}
                onOpenProduct={onOpenProduct}
              />
            ))}
          </HorizontalRail>
        </div>
      </section>

      {/* 4. THE WOMEN'S EDIT — All 12 Types Visible at Once with Custom Icons + Connected Product Grid */}
      <section className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
          <div>
            <span className="text-[11px] uppercase tracking-[0.22em] text-[#8B223C] font-semibold">
              {isBn ? 'ড্রেস আপ অ্যাটেলিয়ার' : 'Dress Up Atelier'}
            </span>
            <h2 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#1E1815] mt-1">
              {isBn ? 'নারীদের নির্বাচিত কালেকশন' : "The Women's Edit"}
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-[#6B5E57]">
            {isBn
              ? 'যেকোনো ধরনে ট্যাপ করুন — সাথে সাথেই নিচে পণ্যগুলো দেখতে পাবেন।'
              : 'Select any silhouette below to explore matching pieces instantly.'}
          </p>
        </div>

        {/* Pure Floating 12-Icon Strip (No outer box, no background rectangles — just crisp circular logos!) */}
        <div
          className="grid grid-cols-4 sm:grid-cols-6 lg:grid-cols-12 gap-y-3 gap-x-2 mb-6"
          role="tablist"
          aria-label="Women's clothing types"
        >
          {WOMEN_EDIT_TYPES.map((t) => {
            const count = womenAll.filter((p) => matchWomenType(p, t.id)).length;
            const active = womenTab === t.id;
            const isSig = t.id === 'Hand embroidery';
            return (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setWomenTab(t.id)}
                className="group py-1 px-0.5 text-center transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5 flex flex-col items-center gap-1.5 cursor-pointer"
              >
                <span
                  className={`w-10 h-10 rounded-full flex items-center justify-center transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    active
                      ? 'bg-[#8B223C] text-white shadow-md shadow-[#8B223C]/25 ring-2 ring-[#8B223C]/30 ring-offset-2 ring-offset-[#FAF7F2] scale-105'
                      : isSig
                      ? 'bg-[#F7EAED] text-[#8B223C] border border-[#8B223C]/25 group-hover:bg-[#8B223C] group-hover:text-white'
                      : 'bg-[#EFE7DC] text-[#574B44] group-hover:bg-[#8B223C] group-hover:text-white'
                  }`}
                >
                  <WomenTypeIcon id={t.id} className="w-[18px] h-[18px]" />
                </span>
                <span
                  className={`text-[11px] leading-tight transition-colors duration-200 ${
                    active
                      ? 'font-bold text-[#8B223C]'
                      : 'font-medium text-[#2B231E] group-hover:text-[#8B223C]'
                  }`}
                >
                  {isBn ? t.bn : t.en}
                </span>
                <span
                  className={`text-[10px] leading-none transition-colors ${
                    active ? 'text-[#8B223C] font-semibold' : 'text-[#8E8178]'
                  }`}
                >
                  ({count})
                </span>
              </button>
            );
          })}
        </div>

        {/* Contextual Selected Type Header */}
        <div className="flex items-center justify-between gap-3 mb-4 pb-3 border-b border-[#E5DDD2]">
          <p className="text-xs sm:text-sm text-[#574B44]">
            {isBn ? 'দেখানো হচ্ছে:' : 'Showing'}{' '}
            <strong className="text-[#1E1815]">
              {filteredWomen.length} {isBn ? 'টি' : 'of'} {matchedWomenAll.length}
            </strong>{' '}
            <span className="text-[#8B223C] font-semibold">
              {isBn ? activeWomenType.bn : activeWomenType.en}
            </span>
          </p>
          <button
            type="button"
            onClick={() =>
              navigate({
                view: 'dept',
                dept: 'women',
                sub: womenTab === 'all' ? 'all' : womenTab,
              })
            }
            className="text-xs font-semibold text-[#8B223C] hover:underline flex items-center gap-1 cursor-pointer"
          >
            <span>
              {isBn
                ? `সব ${matchedWomenAll.length}টি ${activeWomenType.bn} দেখুন`
                : `View all ${matchedWomenAll.length} ${activeWomenType.en}`}
            </span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Smoothly Animated Connected Product Grid (Tightened 5-column desktop so photos stay crisp!) */}
        <div
          key={womenTab}
          className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 gap-3.5 sm:gap-4 animate-grid-in"
        >
          {filteredWomen.map((p) => (
            <ProductCard
              key={p.id}
              product={p}
              offers={offers}
              lang={lang}
              isWished={wishlist.has(p.id)}
              onToggleWish={onToggleWish}
              onQuickAdd={onQuickAdd}
              onOpenQuickView={onOpenQuickView}
              onOpenProduct={onOpenProduct}
            />
          ))}
        </div>

        <div className="mt-8 text-center">
          <button
            type="button"
            onClick={() =>
              navigate({
                view: 'dept',
                dept: 'women',
                sub: womenTab === 'all' ? 'all' : womenTab,
              })
            }
            className="inline-flex items-center gap-2 px-7 py-3 rounded-full border border-[#1E1815] text-[#1E1815] hover:bg-[#1E1815] hover:text-white text-xs sm:text-sm font-semibold tracking-wide transition-colors cursor-pointer"
          >
            <span>
              {isBn
                ? womenTab === 'all'
                  ? `নারীদের সব ${womenAll.length}টি পোশাক দেখুন`
                  : `সব ${matchedWomenAll.length}টি ${activeWomenType.bn} দেখুন`
                : womenTab === 'all'
                ? `Explore All ${womenAll.length} Women's Pieces`
                : `Explore All ${matchedWomenAll.length} ${activeWomenType.en}`}
            </span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </section>

      {/* 4.5. SHOP BY OCCASION — Editorial Curated Moods (#11) */}
      <section className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 pb-12 sm:pb-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
          <div>
            <span className="text-[11px] uppercase tracking-[0.22em] text-[#8B223C] font-semibold">
              {isBn ? 'উপলক্ষ অনুযায়ী বেছে নিন' : 'Curated by Moment'}
            </span>
            <h2 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#1E1815] mt-1">
              {isBn ? 'যেকোনো উপলক্ষের জন্য সাজুন' : 'Shop by Occasion'}
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-[#6B5E57]">
            {isBn
              ? 'উৎসব, অফিস, বিবাহ কিংবা গিফট — এক ক্লিকেই সেরা নির্বাচন।'
              : 'Handpicked edits for celebrations, workdays, daily skincare, and gifting.'}
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
          {OCCASION_CURATIONS.map((occ) => (
            <button
              key={occ.id}
              type="button"
              onClick={() => navigate(occ.route)}
              className="group relative rounded-2xl overflow-hidden aspect-[4/3] sm:aspect-[4/4.2] bg-[#1E1815] text-left shadow-sm hover:shadow-xl transition-all duration-300 cursor-pointer"
            >
              <img
                src={imgSrc(occ.img)}
                alt={occ.en}
                loading="lazy"
                className="w-full h-full object-cover object-top group-hover:scale-108 transition-transform duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#1E1815]/90 via-[#1E1815]/25 to-transparent" />
              <div className="absolute inset-x-3.5 bottom-3.5 text-white">
                <span className="block font-editorial text-lg sm:text-xl font-semibold leading-tight">
                  {isBn ? occ.bn : occ.en}
                </span>
                <span className="block text-[11px] text-white/80 mt-0.5 line-clamp-1">
                  {isBn ? occ.subBn : occ.subEn}
                </span>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* 5. OUR CRAFT — Warm Deep Rosewood Editorial Heritage Banner with HD Dhaka Craft Photo */}
      <section className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 pb-12 sm:pb-16">
        <div className="rounded-3xl overflow-hidden bg-gradient-to-br from-[#5E1729] via-[#461220] to-[#2B1218] text-[#FAF7F2] grid grid-cols-1 lg:grid-cols-12 shadow-xl">
          <div className="lg:col-span-5 relative min-h-[260px] sm:min-h-[340px]">
            <img
              src={imgSrc('hd/craft-dhaka.jpg')}
              alt="Hand embroidery craft in Dhaka"
              loading="lazy"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-transparent to-[#5E1729]/75 hidden lg:block" />
          </div>
          <div className="lg:col-span-7 p-7 sm:p-10 lg:p-14 flex flex-col justify-center">
            <span className="text-[11px] uppercase tracking-[0.24em] text-[#E8C58E] font-semibold">
              {isBn ? 'আমাদের কারুশিল্প · ঢাকা স্টুডিও' : 'Our Craft · Dhaka Atelier'}
            </span>
            <h2 className="font-editorial text-3xl sm:text-4xl lg:text-5xl font-semibold text-white mt-2 leading-tight">
              {isBn ? 'ঢাকায় নিজস্ব কারিগরদের হাতে সেলাই করা' : 'Stitched by Hand, in Dhaka'}
            </h2>
            <p className="text-sm sm:text-base text-[#D8CEC2] mt-4 max-w-xl leading-relaxed">
              {isBn
                ? 'প্রতিটি হাতের কাজের থ্রি-পিস, কুর্তি ও কো-অর্ড আমাদের নিজস্ব ফ্যাক্টরিতে তৈরি ও মান যাচাই করা হয়। ৩৬ থেকে ৫০ সাইজ পর্যন্ত রেডি-টু-ওয়্যার এবং নিজের মতো তৈরির জন্য আনস্টিচড।'
                : 'Every hand-embroidered salwar suit, kurti, and co-ord set is crafted and quality-checked in our own Dhaka studio — available ready-to-wear up to size 50 or unstitched to tailor your way.'}
            </p>
            <div className="grid grid-cols-3 gap-4 sm:gap-6 mt-7 pt-7 border-t border-white/12 max-w-md">
              <div>
                <p className="font-editorial text-2xl sm:text-3xl font-semibold text-[#E8C58E]">
                  9 yrs
                </p>
                <p className="text-[11px] text-[#BEB3A7] mt-0.5">
                  {isBn ? 'ড্রেস আপের যাত্রা' : 'of Dress Up'}
                </p>
              </div>
              <div>
                <p className="font-editorial text-2xl sm:text-3xl font-semibold text-[#E8C58E]">
                  1.2M+
                </p>
                <p className="text-[11px] text-[#BEB3A7] mt-0.5">
                  {isBn ? 'কমিউনিটি ফলোয়ার' : 'Community'}
                </p>
              </div>
              <div>
                <p className="font-editorial text-2xl sm:text-3xl font-semibold text-[#E8C58E]">
                  100%
                </p>
                <p className="text-[11px] text-[#BEB3A7] mt-0.5">
                  {isBn ? 'নিজস্ব মান নিয়ন্ত্রণ' : 'In-House QC'}
                </p>
              </div>
            </div>
            <div className="mt-7">
              <button
                type="button"
                onClick={() =>
                  navigate({ view: 'dept', dept: 'women', sub: 'Hand embroidery' })
                }
                className="px-6 py-3 rounded-full bg-[#FAF7F2] hover:bg-[#E8C58E] text-[#1E1815] text-xs sm:text-sm font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer"
              >
                <span>{isBn ? 'হাতের কাজের কালেকশন দেখুন' : 'Shop Hand Embroidery'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 6. BEAUTIVA — Skincare by Concern + Routine Builder Promo */}
      <section className="bg-[#F2ECE3]/70 border-y border-[#E5DDD2] py-12 sm:py-16">
        <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-6">
            <div>
              <span className="text-[11px] uppercase tracking-[0.22em] text-[#8B223C] font-semibold">
                {isBn ? 'বিউটি · বিউটিভা সহ' : 'Beauty · Curated by Beautiva'}
              </span>
              <h2 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#1E1815] mt-1">
                {isBn ? 'ত্বকের প্রয়োজন অনুযায়ী স্কিনকেয়ার' : 'Your Skin, Organized by Concern'}
              </h2>
            </div>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => navigate({ view: 'dept', dept: 'beauty', sub: 'routine' })}
                className="px-4 py-2 rounded-full bg-[#8B223C] text-white text-xs font-semibold flex items-center gap-1.5 hover:bg-[#6E182E] transition-colors cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>{isBn ? 'রুটিন বিল্ডার' : 'Build Your Routine'}</span>
              </button>
              <button
                type="button"
                onClick={() => navigate({ view: 'dept', dept: 'beauty', sub: 'all' })}
                className="text-xs sm:text-sm font-semibold text-[#1E1815] hover:text-[#8B223C] flex items-center gap-1 cursor-pointer"
              >
                <span>{isBn ? 'সব বিউটি' : 'All Beauty'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="flex flex-nowrap lg:flex-wrap gap-2 overflow-x-auto no-scrollbar mb-6">
            {BEAUTIVA_CONCERNS.slice(0, 8).map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => navigate({ view: 'dept', dept: 'beauty', sub: `con:${c.id}` })}
                className="px-4 py-2 rounded-full bg-white border border-[#E5DDD2] hover:border-[#8B223C] hover:text-[#8B223C] text-xs font-medium text-[#3B322C] whitespace-nowrap transition-colors cursor-pointer"
              >
                {isBn ? c.bn : c.en}
              </button>
            ))}
          </div>

          <HorizontalRail id="rail-beauty">
            {beautyItems.map((p) => (
              <ProductCard
                key={p.id}
                product={p}
                offers={offers}
                lang={lang}
                compact
                isWished={wishlist.has(p.id)}
                onToggleWish={onToggleWish}
                onQuickAdd={onQuickAdd}
                onOpenQuickView={onOpenQuickView}
                onOpenProduct={onOpenProduct}
              />
            ))}
          </HorizontalRail>
        </div>
      </section>

      {/* 7. YUMMY BY DRESS UP — Artisanal Pantry */}
      <section className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div className="flex items-end justify-between gap-4 mb-5">
          <div>
            <span className="text-[11px] uppercase tracking-[0.22em] text-[#8B223C] font-semibold">
              {isBn ? 'খাবার ও প্যান্ট্রি · ইয়াম্মি' : 'Food & Pantry · Yummy by Dress Up'}
            </span>
            <h2 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#1E1815] mt-1">
              {isBn ? 'খাঁটি মধু, ঘি ও প্রতিদিনের মসলা' : 'Pure Honey, Artisan Ghee & The Masala Shelf'}
            </h2>
          </div>
          <button
            type="button"
            onClick={() => navigate({ view: 'dept', dept: 'food', sub: 'all' })}
            className="text-xs sm:text-sm font-semibold text-[#8B223C] hover:text-[#6E182E] flex items-center gap-1 shrink-0 cursor-pointer"
          >
            <span>{isBn ? 'সব দেখুন' : 'Shop Pantry'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="flex flex-nowrap lg:flex-wrap gap-2 overflow-x-auto no-scrollbar mb-6">
          {DEPARTMENTS.find((d) => d.id === 'food').cats.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => navigate({ view: 'dept', dept: 'food', sub: cat })}
              className="px-4 py-2 rounded-full bg-white border border-[#E5DDD2] hover:border-[#8B223C] hover:text-[#8B223C] text-xs font-medium text-[#3B322C] whitespace-nowrap transition-colors cursor-pointer"
            >
              {isBn ? CAT_LABELS_BN[cat] || cat : cat}
            </button>
          ))}
        </div>

        <HorizontalRail id="rail-food">
          {foodItems.map((p) => (
            <ProductCard
              key={p.id}
              product={p}
              offers={offers}
              lang={lang}
              compact
              isWished={wishlist.has(p.id)}
              onToggleWish={onToggleWish}
              onQuickAdd={onQuickAdd}
              onOpenQuickView={onOpenQuickView}
              onOpenProduct={onOpenProduct}
            />
          ))}
        </HorizontalRail>
      </section>

      {/* 8. HERBAYUR & HOME LIVING — Editorial Dual World Sections */}
      <section className="bg-white border-y border-[#E5DDD2] py-12 sm:py-16">
        <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
          {/* Natural & Herbal */}
          <div>
            <div className="flex items-end justify-between gap-4 mb-5">
              <div>
                <span className="text-[11px] uppercase tracking-[0.22em] text-[#8B223C] font-semibold">
                  {isBn ? 'প্রাকৃতিক ও আয়ুর্বেদিক · হার্বায়ুর' : 'Natural & Ayurvedic · Herbayur'}
                </span>
                <h2 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#1E1815] mt-1">
                  {isBn ? 'বাংলার ঐতিহ্যবাহী ভেষজ যত্ন' : 'The Herbayur Botanical Ranges'}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => navigate({ view: 'dept', dept: 'natural', sub: 'all' })}
                className="text-xs sm:text-sm font-semibold text-[#8B223C] flex items-center gap-1 shrink-0 cursor-pointer"
              >
                <span>{isBn ? 'সব ভেষজ' : 'All Herbayur'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
            <HorizontalRail id="rail-natural">
              {naturalItems.map((p) => (
                <ProductCard
                  key={p.id}
                  product={p}
                  offers={offers}
                  lang={lang}
                  compact
                  isWished={wishlist.has(p.id)}
                  onToggleWish={onToggleWish}
                  onQuickAdd={onQuickAdd}
                  onOpenQuickView={onOpenQuickView}
                  onOpenProduct={onOpenProduct}
                />
              ))}
            </HorizontalRail>
          </div>

          {/* Home & Lifestyle (China Bazaar) */}
          <div className="pt-4 border-t border-[#ECE4D9]">
            <div className="flex items-end justify-between gap-4 mb-5">
              <div>
                <span className="text-[11px] uppercase tracking-[0.22em] text-[#8B223C] font-semibold">
                  {isBn ? 'হোম ও লিভিং · চায়না বাজার' : 'Home & Lifestyle · China Bazaar'}
                </span>
                <h2 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#1E1815] mt-1">
                  {isBn ? 'প্রতিটি ঘরের স্মার্ট সরঞ্জাম' : 'Useful Finds for Every Room'}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => navigate({ view: 'dept', dept: 'home', sub: 'all' })}
                className="text-xs sm:text-sm font-semibold text-[#8B223C] flex items-center gap-1 shrink-0 cursor-pointer"
              >
                <span>
                  {isBn
                    ? `সব ${byDept('home').length}টি পণ্য`
                    : `Shop All ${byDept('home').length} Items`}
                </span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
            <HorizontalRail id="rail-home">
              {homeItems.map((p) => (
                <ProductCard
                  key={p.id}
                  product={p}
                  offers={offers}
                  lang={lang}
                  compact
                  isWished={wishlist.has(p.id)}
                  onToggleWish={onToggleWish}
                  onQuickAdd={onQuickAdd}
                  onOpenQuickView={onOpenQuickView}
                  onOpenProduct={onOpenProduct}
                />
              ))}
            </HorizontalRail>
          </div>

          {/* Home Craft (Dress Up Home Decor Preview) */}
          <div className="pt-4 border-t border-[#ECE4D9]">
            <div className="flex items-end justify-between gap-4 mb-5">
              <div>
                <span className="text-[11px] uppercase tracking-[0.22em] text-[#B0843B] font-semibold">
                  {isBn ? 'ড্রেস আপ হোম ক্রাফট' : 'Dress Up Home Craft'}
                </span>
                <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#1E1815] mt-1">
                  {isBn ? 'অ্যাপ্লিক ও হাতের কাজের বেডশিট' : 'Hand-Worked Bed Sheets & Runners'}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => navigate({ view: 'dept', dept: 'decor', sub: 'all' })}
                className="text-xs sm:text-sm font-semibold text-[#8B223C] flex items-center gap-1 shrink-0 cursor-pointer"
              >
                <span>{isBn ? 'কালেকশন দেখুন' : 'View Craft Archive'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5 sm:gap-4">
              {decorItems.map((p) => (
                <ProductCard
                  key={p.id}
                  product={p}
                  offers={offers}
                  lang={lang}
                  isWished={wishlist.has(p.id)}
                  onToggleWish={onToggleWish}
                  onQuickAdd={onQuickAdd}
                  onOpenQuickView={onOpenQuickView}
                  onOpenProduct={onOpenProduct}
                />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 9. CURATED OFFERS & COMBO DEALS (Zero "SAMPLE" watermarks!) */}
      <section className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div className="flex items-end justify-between gap-4 mb-7">
          <div>
            <span className="text-[11px] uppercase tracking-[0.22em] text-[#8B223C] font-semibold">
              {isBn ? 'চলমান অফার ও বান্ডেল' : 'Privileges & Offers'}
            </span>
            <h2 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#1E1815] mt-1">
              {isBn ? 'আজকের সেরা ডিলসমূহ' : 'Deals Running Now'}
            </h2>
          </div>
          <button
            type="button"
            onClick={() => navigate({ view: 'offers' })}
            className="text-xs sm:text-sm font-semibold text-[#8B223C] flex items-center gap-1 cursor-pointer"
          >
            <span>{isBn ? 'সব অফার' : 'All Offers'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            {
              tab: 'flash',
              tagEn: `Ends in ${countdown}`,
              tagBn: `শেষ হতে ${countdown}`,
              titleEn: 'Featured Offers',
              titleBn: 'বিশেষ অফার',
              subEn: `${Object.keys(offers.flash || {}).length} live deals — up to 50% off & OFFERS picks`,
              subBn: `${Object.keys(offers.flash || {}).length}টি বিশেষ অফার — ৫০% পর্যন্ত ছাড়`,
              img: catalog.find((p) => p.id === Object.keys(offers.flash || {})[0])?.img || 'p-face-1',
              dark: true,
            },
            {
              tab: 'bogo',
              tagEn: 'Buy 1 Get 1 · 1+1',
              tagBn: 'বাই ১ গেট ১ · ১+১',
              titleEn: 'Buy 1 Get 1 Free',
              titleBn: 'একটি কিনলে একটি ফ্রি',
              subEn: `${(offers.bogo || []).length} official BOGO & 1+1 offers from the catalog`,
              subBn: `ক্যাটালগের ${(offers.bogo || []).length}টি আসল বাই ১ গেট ১ ও ১+১ অফার`,
              img: catalog.find((p) => p.id === (offers.bogo || [])[0])?.img || 'p-nbody-12',
              dark: false,
            },
            {
              tab: 'combo',
              tagEn: 'Combos & Baskets',
              tagBn: 'কম্বো ও বাস্কেট',
              titleEn: 'Save Together Combos',
              titleBn: 'একসাথে সাশ্রয়ী কম্বো',
              subEn: 'COSRX combo, henna packs & Year End Sale baskets',
              subBn: 'COSRX কম্বো, মেহেদি প্যাক ও ইয়ার এন্ড বাস্কেট',
              img: catalog.find((p) => p.id === offers.combos?.[0]?.items?.[0])?.img || 'p-honey-3',
              dark: false,
            },
            {
              tab: 'clear',
              tagEn: `${(offers.clear || []).length} Sale Picks`,
              tagBn: `${(offers.clear || []).length}টি ছাড়ের পণ্য`,
              titleEn: 'Clearance & Sale',
              titleBn: 'ক্লিয়ারেন্স ও ডিসকাউন্ট',
              subEn: 'Verified catalog price drops & cosmetic clearance',
              subBn: 'সকল ডিসকাউন্ট ও কসমেটিক ক্লিয়ারেন্স পণ্য',
              img: catalog.find((p) => p.id === (offers.clear || [])[0])?.img || 'p-saree-1',
              dark: false,
            },
          ].map((o) => (
            <button
              key={o.tab}
              type="button"
              onClick={() => navigate({ view: 'offers', tab: o.tab })}
              className={`group rounded-2xl p-5 text-left border transition-all flex flex-col justify-between overflow-hidden relative cursor-pointer ${
                o.dark
                  ? 'bg-[#8B223C] text-white border-[#8B223C] shadow-lg shadow-[#8B223C]/20'
                  : 'bg-white text-[#1E1815] border-[#E5DDD2] hover:border-[#8B223C]/50 hover:shadow-md'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span
                    className={`inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider px-2.5 py-1 rounded-full ${
                      o.dark
                        ? 'bg-white/15 text-[#FDE4C8]'
                        : 'bg-[#F7EAED] text-[#8B223C]'
                    }`}
                  >
                    {o.tab === 'flash' && <Clock className="w-3 h-3" />}
                    {isBn ? o.tagBn : o.tagEn}
                  </span>
                  <h3 className="font-editorial text-2xl font-semibold mt-3">
                    {isBn ? o.titleBn : o.titleEn}
                  </h3>
                  <p
                    className={`text-xs mt-1 leading-relaxed ${
                      o.dark ? 'text-white/80' : 'text-[#6B5E57]'
                    }`}
                  >
                    {isBn ? o.subBn : o.subEn}
                  </p>
                </div>
                <img
                  src={imgSrc(o.img)}
                  alt={o.titleEn}
                  className="w-16 h-16 rounded-xl object-cover shrink-0 border border-black/10 group-hover:scale-105 transition-transform"
                />
              </div>
              <div
                className={`mt-5 pt-3 border-t flex items-center justify-between text-xs font-semibold ${
                  o.dark ? 'border-white/15 text-white' : 'border-[#ECE4D9] text-[#8B223C]'
                }`}
              >
                <span>{isBn ? 'অফার দেখুন' : 'Explore Deal'}</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* 9.5. RECENTLY VIEWED RAIL (#8 — appears automatically once shopper browses 2+ products) */}
      {recentlyViewed.length >= 2 && (
        <section className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 pb-12 sm:pb-14">
          <div className="flex items-end justify-between gap-4 mb-5">
            <div>
              <span className="text-[11px] uppercase tracking-[0.22em] text-[#6B5E57] font-semibold">
                {isBn ? 'আপনার ব্রাউজ করা পণ্য' : 'Pick Up Where You Left Off'}
              </span>
              <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#1E1815] mt-0.5">
                {isBn ? 'সম্প্রতি দেখা পণ্যসমূহ' : 'Recently Viewed'}
              </h2>
            </div>
          </div>
          <HorizontalRail id="rail-recent">
            {recentlyViewed.map((p) => (
              <ProductCard
                key={p.id}
                product={p}
                offers={offers}
                lang={lang}
                compact
                isWished={wishlist.has(p.id)}
                onToggleWish={onToggleWish}
                onQuickAdd={onQuickAdd}
                onOpenQuickView={onOpenQuickView}
                onOpenProduct={onOpenProduct}
              />
            ))}
          </HorizontalRail>
        </section>
      )}

      {/* 10. VERIFIED BUYER STORIES (Replacing dashed wireframe slots!) */}
      <section className="bg-[#F2ECE3]/60 border-y border-[#E5DDD2] py-12 sm:py-16">
        <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <span className="text-[11px] uppercase tracking-[0.22em] text-[#8B223C] font-semibold">
              {isBn ? 'ভেরিফায়েড ক্রেতাদের মতামত' : 'Verified Community Reviews'}
            </span>
            <h2 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#1E1815] mt-1">
              {isBn ? 'আমাদের ক্রেতারা যা বলছেন' : 'Loved Across Bangladesh'}
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {VERIFIED_REVIEWS.map((r) => (
              <article
                key={r.id}
                className="bg-white rounded-2xl p-6 border border-[#E5DDD2] flex flex-col justify-between shadow-xs"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-0.5">
                      {Array.from({ length: r.rating }).map((_, idx) => (
                        <Star
                          key={idx}
                          className="w-4 h-4 fill-[#B0843B] text-[#B0843B]"
                        />
                      ))}
                    </div>
                    <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-[#2E6B47] bg-[#EAF5EE] px-2.5 py-0.5 rounded-full">
                      <CheckCircle2 className="w-3 h-3" />
                      {isBn ? 'ভেরিফায়েড অর্ডার' : 'Verified Order'}
                    </span>
                  </div>
                  <p className="text-sm text-[#3B322C] leading-relaxed">
                    “{isBn ? r.textBn : r.textEn}”
                  </p>
                </div>

                <div className="mt-5 pt-4 border-t border-[#ECE4D9] flex items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold text-[#1E1815]">{r.name}</p>
                    <p className="text-[11px] text-[#6B5E57]">
                      {r.city} · {r.date}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => navigate({ view: 'product', id: r.productId })}
                    className="text-[11px] font-semibold text-[#8B223C] hover:underline text-right max-w-[140px] truncate cursor-pointer"
                  >
                    {r.productName} →
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 11. SERVICE PROMISE & REAL SHOWROOM INFO (Zero [placeholder] brackets!) */}
      <section className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-12">
          <div className="p-6 rounded-2xl bg-white border border-[#E5DDD2]">
            <ShieldCheck className="w-6 h-6 text-[#8B223C] mb-3" />
            <h3 className="font-semibold text-sm text-[#1E1815]">
              {isBn ? 'নিরাপদ পেমেন্ট ও COD' : 'Cash on Delivery & Digital Pay'}
            </h3>
            <p className="text-xs text-[#6B5E57] mt-1.5 leading-relaxed">
              {isBn
                ? 'পণ্য হাতে পেয়ে টাকা দিন অথবা bKash, Nagad ও কার্ডে পেমেন্ট করুন।'
                : 'Pay at your doorstep anywhere in Bangladesh, or pay via bKash, Nagad, or card.'}
            </p>
          </div>
          <div className="p-6 rounded-2xl bg-white border border-[#E5DDD2]">
            <Truck className="w-6 h-6 text-[#8B223C] mb-3" />
            <h3 className="font-semibold text-sm text-[#1E1815]">
              {isBn ? 'দ্রুত সারাদেশে ডেলিভারি' : 'Fast Nationwide Delivery'}
            </h3>
            <p className="text-xs text-[#6B5E57] mt-1.5 leading-relaxed">
              {isBn
                ? 'ঢাকার ভেতরে ১–২ দিন (৳ ৮০) · ঢাকার বাইরে ৩–৫ দিন (৳ ১২০) — সারা বাংলাদেশে হোম ডেলিভারি।'
                : 'Inside Dhaka 1–2 days (৳ 80) · Outside Dhaka 3–5 days (৳ 120) — doorstep delivery nationwide.'}
            </p>
          </div>
          <div className="p-6 rounded-2xl bg-white border border-[#E5DDD2]">
            <RefreshCw className="w-6 h-6 text-[#8B223C] mb-3" />
            <h3 className="font-semibold text-sm text-[#1E1815]">
              {isBn ? '৭ দিনের সহজ এক্সচেঞ্জ' : '7-Day Easy Exchange'}
            </h3>
            <p className="text-xs text-[#6B5E57] mt-1.5 leading-relaxed">
              {isBn ? STORE_INFO.returnPolicy.bn : STORE_INFO.returnPolicy.en}
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenShowroom}
            className="p-6 rounded-2xl bg-white border border-[#E5DDD2] hover:border-[#8B223C] text-left transition-colors cursor-pointer"
          >
            <MapPin className="w-6 h-6 text-[#8B223C] mb-3" />
            <h3 className="font-semibold text-sm text-[#1E1815]">
              {isBn ? 'ধানমন্ডি ফ্ল্যাগশিপ শোরুম' : 'Dhanmondi Flagship Showroom'}
            </h3>
            <p className="text-xs text-[#6B5E57] mt-1.5 leading-relaxed">
              {isBn ? STORE_INFO.showroom.bn : STORE_INFO.showroom.en} ·{' '}
              {isBn ? STORE_INFO.showroom.hoursBn : STORE_INFO.showroom.hoursEn}
            </p>
          </button>
        </div>

        {/* Newsletter Bar — Properly Localized (No Bangla leak in EN mode!) */}
        <div className="rounded-2xl bg-[#1E1815] text-white p-7 sm:p-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div>
            <span className="text-[10px] uppercase tracking-[0.22em] text-[#E8C58E] font-semibold">
              {isBn ? 'প্রথম অ্যাক্সেস' : 'First Access · New Drops'}
            </span>
            <h3 className="font-editorial text-2xl sm:text-3xl font-semibold mt-1">
              {isBn
                ? 'নতুন কালেকশন ও উৎসবের অফার সবার আগে জানুন'
                : 'Get New Festive Drops & Private Offers First'}
            </h3>
            <p className="text-xs text-[#BEB3A7] mt-1 flex items-center gap-2">
              <Phone className="w-3.5 h-3.5 text-[#E8C58E]" />
              <span>
                {isBn ? `হটলাইন: ${STORE_INFO.hotline}` : `Need help? Call ${STORE_INFO.hotline}`}
              </span>
            </p>
          </div>

          <form onSubmit={handleSubscribe} className="w-full lg:w-auto flex flex-col sm:flex-row gap-2.5">
            <input
              type="tel"
              value={newsletterPhone}
              onChange={(e) => setNewsletterPhone(e.target.value)}
              placeholder={isBn ? 'আপনার মোবাইল নম্বর (01...)' : 'Mobile number (01XXXXXXXXX)'}
              className="px-4 py-3 rounded-full bg-white/10 border border-white/20 text-sm text-white placeholder-white/50 focus:outline-none focus:border-[#E8C58E] sm:w-64"
            />
            <button
              type="submit"
              className="px-6 py-3 rounded-full bg-[#8B223C] hover:bg-[#A62A48] text-white text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors cursor-pointer"
            >
              {subscribed
                ? isBn
                  ? 'যুক্ত হয়েছে ✓'
                  : 'Subscribed ✓'
                : isBn
                ? 'আমাকে জানান'
                : 'Notify Me'}
            </button>
          </form>
        </div>
      </section>
    </div>
  );
}
