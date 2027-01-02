import React, { useState, useRef, useEffect } from 'react';
import {
  Search,
  Heart,
  ShoppingBag,
  Menu,
  X,
  ChevronRight,
  ChevronDown,
  MapPin,
  Package,
  Sparkles,
  Home as HomeIcon,
  LayoutGrid,
  Tag,
  Sun,
  Moon,
  Download,
} from 'lucide-react';
import {
  CAT_LABELS_BN,
  DEPARTMENTS,
  OFFER_MENU_ITEMS,
  STORE_INFO,
} from '../data/storeConfig';
import { formatTk, imgSrc, searchCatalog } from '../utils/storeHelpers';

export default function Header({
  lang,
  setLang,
  darkMode = false,
  onToggleDark,
  route,
  navigate,
  catalog,
  catalogById,
  cartCount,
  wishCount,
  onOpenCart,
  onOpenWish,
  onOpenTrack,
  onOpenShowroom,
  onOpenConcierge,
  onInstallApp,
  isInstalled = false,
  searchOpen,
  setSearchOpen,
}) {
  const [megaDept, setMegaDept] = useState(null); // dept id, 'offers', or 'kids'
  const [renderedPanel, setRenderedPanel] = useState('women'); // keeps content alive during smooth fade-out
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileActiveDept, setMobileActiveDept] = useState('women');
  const [query, setQuery] = useState('');
  const searchInputRef = useRef(null);
  const megaTimerRef = useRef(null);

  const isBn = lang === 'bn';
  const catLabel = (c) => (isBn ? CAT_LABELS_BN[c] || c : c);

  useEffect(() => {
    if (searchOpen && searchInputRef.current) {
      setTimeout(() => searchInputRef.current?.focus(), 60);
    }
  }, [searchOpen]);

  useEffect(() => {
    setMegaDept(null);
    setMobileMenuOpen(false);
  }, [route]);

  const handleEnterMenu = (id) => {
    clearTimeout(megaTimerRef.current);
    if (id !== 'kids') setRenderedPanel(id);
    setMegaDept(id);
  };

  const handleLeaveHeader = () => {
    clearTimeout(megaTimerRef.current);
    megaTimerRef.current = setTimeout(() => setMegaDept(null), 160);
  };

  const searchResults = query.trim() ? searchCatalog(catalog, query).slice(0, 6) : [];
  const isMegaOpen = Boolean(megaDept && megaDept !== 'kids');
  const activeDeptObj = DEPARTMENTS.find((d) => d.id === renderedPanel);
  const mobileDeptObj = DEPARTMENTS.find((d) => d.id === mobileActiveDept);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (!query.trim()) return;
    navigate({ view: 'search', query: query.trim() });
    setSearchOpen(false);
  };

  const popularQueries = isBn
    ? ['শাড়ি', 'হাতের কাজ', 'মধু', 'সানস্ক্রিন', 'চন্দন', 'ঘি']
    : ['Hand embroidery', 'Saree', 'Honey', 'Sunscreen', 'CeraVe', 'Ghee'];

  return (
    <>
      <header
        className="sticky top-0 z-50 border-b border-[#E5DDD2] bg-[#FAF7F2] shadow-2xs"
        onMouseLeave={handleLeaveHeader}
      >
        {/* Tier 1: Refined Warm Rosewood Utility & Deals Bar */}
        <div className="bg-[#7A1E35] text-[#FDF8F4] text-[11px] sm:text-xs">
          <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 h-9 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => navigate({ view: 'offers', tab: 'bogo' })}
                className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white/18 hover:bg-white/28 text-white font-semibold shrink-0 transition-colors cursor-pointer"
              >
                <Tag className="w-3 h-3" />
                <span>{isBn ? 'বাই ১ গেট ১ ফ্রি' : 'Buy 1 Get 1 Free'}</span>
              </button>
              <p className="truncate tracking-wide text-[#F9E7EC]">
                <span className="sm:hidden">
                  {isBn
                    ? 'COD · bKash · ৳ ৩,০০০+ ফ্রি ডেলিভারি'
                    : 'COD · bKash · Free shipping ৳ 3,000+'}
                </span>
                <span className="hidden sm:inline">
                  {isBn
                    ? 'সারা বাংলাদেশে ক্যাশ অন ডেলিভারি · bKash ও Nagad · ৳ ৩,০০০+ ফ্রি ডেলিভারি'
                    : 'COD across Bangladesh · bKash & Nagad · Free shipping over ৳ 3,000'}
                </span>
              </p>
            </div>
            <div className="hidden md:flex items-center gap-5 shrink-0 text-[#F5D9E1]">
              <button
                type="button"
                onClick={onOpenTrack}
                className="flex items-center gap-1.5 hover:text-white transition-colors cursor-pointer"
              >
                <Package className="w-3.5 h-3.5" />
                <span>{isBn ? 'অর্ডার ট্র্যাক' : 'Track Order'}</span>
              </button>
              <button
                type="button"
                onClick={onOpenShowroom}
                className="flex items-center gap-1.5 hover:text-white transition-colors cursor-pointer"
              >
                <MapPin className="w-3.5 h-3.5" />
                <span>{isBn ? 'ধানমন্ডি শোরুম' : 'Dhanmondi Flagship'}</span>
              </button>
              <span className="text-white/30">|</span>
              <button
                type="button"
                onClick={() => setLang(isBn ? 'en' : 'bn')}
                className="font-semibold text-white hover:text-[#FDE4C8] transition-colors cursor-pointer"
              >
                {isBn ? 'English' : 'বাংলা'}
              </button>
            </div>
          </div>
        </div>

        {/* Tier 2: Editorial Main Navigation */}
        <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 h-16 lg:h-[70px] flex items-center justify-between gap-4">
          {/* Left: Mobile Menu + Brand Wordmark */}
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open menu"
              className="lg:hidden p-2 -ml-2 text-[#1E1815] hover:text-[#8B223C] transition-colors cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>

            <button
              type="button"
              onClick={() => {
                setQuery('');
                navigate({ view: 'home' });
              }}
              className="flex items-center gap-2.5 group shrink-0 cursor-pointer"
              aria-label="Dress Up Home"
            >
              <span className="inline-flex items-center rounded-lg shrink-0 dark-logo-pill">
                <img
                  src="/m/logo-dressup.png"
                  alt="Dress Up"
                  className="h-7 sm:h-8 w-auto max-w-none shrink-0 object-contain"
                />
              </span>
              <span className="hidden 2xl:inline-block text-[10px] uppercase tracking-[0.22em] text-[#6B5E57] border-l border-[#D8CEC2] pl-2.5 leading-tight text-left">
                Dhaka
                <br />
                Est. 2017
              </span>
            </button>
          </div>

          {/* Center: Clean Department Navigation + Interactive Offers & Deals Dropdown */}
          <nav className="hidden lg:flex items-center gap-0 xl:gap-1 shrink-0" aria-label="Departments">
            {DEPARTMENTS.map((dept) => {
              const isActive = route.view === 'dept' && route.dept === dept.id;
              return (
                <button
                  key={dept.id}
                  type="button"
                  onMouseEnter={() => handleEnterMenu(dept.id)}
                  onClick={() => navigate({ view: 'dept', dept: dept.id, sub: 'all' })}
                  className={`relative px-2 xl:px-2.5 py-2 text-[13px] font-medium tracking-wide whitespace-nowrap transition-colors duration-200 cursor-pointer ${
                    isActive || megaDept === dept.id
                      ? 'text-[#8B223C]'
                      : 'text-[#1E1815] hover:text-[#8B223C]'
                  }`}
                >
                  {isBn ? dept.shortBn : dept.shortEn}
                  <span
                    className={`absolute bottom-0 left-2 xl:left-3 right-2 xl:right-3 h-[2px] bg-[#8B223C] rounded-full origin-center transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                      isActive || megaDept === dept.id
                        ? 'opacity-100 scale-x-100'
                        : 'opacity-0 scale-x-0'
                    }`}
                  />
                </button>
              );
            })}

            {/* Kids — Hover / Click shows silky smooth "Coming Soon" popover */}
            <div
              className="relative shrink-0"
              onMouseEnter={() => handleEnterMenu('kids')}
              onMouseLeave={handleLeaveHeader}
            >
              <button
                type="button"
                onClick={() => setMegaDept((curr) => (curr === 'kids' ? null : 'kids'))}
                className={`relative px-2 xl:px-3 py-2 text-[13px] font-medium tracking-wide whitespace-nowrap transition-colors duration-200 cursor-pointer ${
                  megaDept === 'kids'
                    ? 'text-[#8B223C]'
                    : 'text-[#1E1815] hover:text-[#8B223C]'
                }`}
              >
                {isBn ? 'শিশু' : 'Kids'}
                <span
                  className={`absolute bottom-0 left-2 xl:left-3 right-2 xl:right-3 h-[2px] bg-[#8B223C] rounded-full origin-center transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    megaDept === 'kids' ? 'opacity-100 scale-x-100' : 'opacity-0 scale-x-0'
                  }`}
                />
              </button>

              <div
                aria-hidden={megaDept !== 'kids'}
                className={`absolute left-1/2 -translate-x-1/2 top-full pt-2 z-50 w-64 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  megaDept === 'kids'
                    ? 'opacity-100 translate-y-0 scale-100 pointer-events-auto'
                    : 'opacity-0 -translate-y-2 scale-95 pointer-events-none'
                }`}
              >
                <div className="rounded-2xl bg-[#FAF7F2] border border-[#E5DDD2] shadow-2xl shadow-[#1E1815]/15 p-4 text-center">
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#8B223C] text-white text-[10px] font-bold uppercase tracking-[0.18em]">
                    <Sparkles className="w-3 h-3" />
                    {isBn ? 'শীঘ্রই আসছে' : 'Coming Soon'}
                  </span>
                  <p className="font-editorial text-xl font-semibold text-[#1E1815] mt-2">
                    {isBn ? 'ড্রেস আপ কিডস' : 'Dress Up Kids'}
                  </p>
                  <p className="text-xs text-[#6B5E57] mt-1 leading-relaxed">
                    {isBn
                      ? 'নরম কটন ও উৎসবের ছোটদের পোশাক শীঘ্রই আসছে।'
                      : 'Soft breathable cottons & festive mini silhouettes — launching soon.'}
                  </p>
                </div>
              </div>
            </div>

            {/* Offers & Deals Dropdown Trigger (Always crisp single-line pill!) */}
            <button
              type="button"
              onMouseEnter={() => handleEnterMenu('offers')}
              onClick={() => navigate({ view: 'offers', tab: 'all' })}
              className={`relative px-3 py-1.5 ml-1.5 rounded-full text-[12.5px] font-semibold tracking-wide whitespace-nowrap shrink-0 transition-all duration-200 flex items-center gap-1 cursor-pointer ${
                route.view === 'offers' || megaDept === 'offers'
                  ? 'bg-[#8B223C] text-white shadow-xs'
                  : 'bg-[#F7EAED] text-[#8B223C] hover:bg-[#8B223C] hover:text-white'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5 shrink-0" />
              <span>{isBn ? 'অফার ও ডিল' : 'Deals & Offers'}</span>
              <ChevronDown className="w-3.5 h-3.5 shrink-0" />
            </button>
          </nav>

          {/* Right: Search, Dark Switch, Language (mobile), Wishlist & Bag */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="flex items-center gap-2 px-3 py-2 rounded-full border border-[#DDD3C5] bg-white hover:border-[#8B223C]/50 text-[#6B5E57] hover:text-[#1E1815] text-xs transition-all cursor-pointer"
              aria-label="Search store"
            >
              <Search className="w-4 h-4 text-[#1E1815] shrink-0" />
              <span className="hidden xl:inline max-w-[145px] truncate">
                {isBn
                  ? `${catalog.length.toLocaleString()}+ পণ্য খুঁজুন...`
                  : `Search ${catalog.length.toLocaleString()}+ items...`}
              </span>
            </button>

            <button
              type="button"
              role="switch"
              aria-checked={darkMode}
              onClick={onToggleDark}
              title={
                darkMode
                  ? isBn
                    ? 'লাইট মোড চালু করুন'
                    : 'Switch to Light Mode'
                  : isBn
                  ? 'ডার্ক মোড চালু করুন'
                  : 'Switch to Dark Mode'
              }
              aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
              className={`theme-toggle relative inline-flex items-center w-12 h-7 rounded-full p-0.5 border transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] shrink-0 cursor-pointer ${
                darkMode
                  ? 'bg-[#2A2220] border-[#4A3C36]'
                  : 'bg-[#EFE7DC] border-[#DDD3C5] hover:border-[#8B223C]/50'
              }`}
            >
              <span
                className={`w-5.5 h-5.5 rounded-full flex items-center justify-center shadow-xs transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  darkMode
                    ? 'translate-x-5 bg-[#8B223C] text-[#FDE4C8]'
                    : 'translate-x-0 bg-white text-[#B0843B]'
                }`}
              >
                {darkMode ? (
                  <Moon className="w-3.5 h-3.5 fill-current" />
                ) : (
                  <Sun className="w-3.5 h-3.5" />
                )}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setLang(isBn ? 'en' : 'bn')}
              className="md:hidden px-2.5 py-1.5 rounded-full border border-[#DDD3C5] bg-white text-xs font-medium text-[#1E1815] cursor-pointer"
            >
              {isBn ? 'EN' : 'বাংলা'}
            </button>

            <button
              type="button"
              onClick={onOpenWish}
              aria-label="Wishlist"
              className="hidden lg:flex relative p-2.5 rounded-full hover:bg-[#F2ECE3] text-[#1E1815] transition-colors cursor-pointer"
            >
              <Heart className="w-5 h-5 stroke-[1.7]" />
              {wishCount > 0 && (
                <span className="absolute top-1 right-1 min-w-[17px] h-[17px] px-1 rounded-full bg-[#8B223C] text-white text-[10px] font-semibold flex items-center justify-center">
                  {wishCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={onOpenCart}
              aria-label="Shopping Bag"
              className="hidden lg:flex items-center gap-2 pl-3 pr-3.5 py-2 rounded-full bg-[#1E1815] hover:bg-[#8B223C] text-white text-xs font-medium transition-colors cursor-pointer"
            >
              <ShoppingBag className="w-4 h-4" />
              <span>{isBn ? 'ব্যাগ' : 'Bag'}</span>
              <span className="min-w-[18px] h-[18px] px-1 rounded-full bg-white/20 text-[11px] font-semibold flex items-center justify-center">
                {cartCount}
              </span>
            </button>
          </div>
        </div>

        {/* Soft Backdrop Veil while Desktop Mega-Menu is Open */}
        <div
          aria-hidden="true"
          onClick={() => setMegaDept(null)}
          className={`hidden lg:block fixed inset-x-0 bottom-0 top-[106px] z-40 bg-[#1E1815]/20 backdrop-blur-[1px] transition-opacity duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            isMegaOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
          }`}
        />

        {/* Persistent Smoothly Animated Desktop Mega-Menu Container (zero snap on hover/leave!) */}
        <div
          aria-hidden={!isMegaOpen}
          onMouseEnter={() => clearTimeout(megaTimerRef.current)}
          onMouseLeave={handleLeaveHeader}
          className={`hidden lg:block absolute left-0 right-0 top-full z-50 bg-[#FAF7F2] border-b border-[#E5DDD2] shadow-2xl shadow-[#1E1815]/15 origin-top transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            isMegaOpen
              ? 'opacity-100 translate-y-0 pointer-events-auto'
              : 'opacity-0 -translate-y-2.5 pointer-events-none'
          }`}
        >
          {renderedPanel === 'offers' ? (
            <div key="mega-offers" className="max-w-[1380px] mx-auto px-8 py-7 animate-menu-content">
              <div className="flex items-center justify-between mb-5">
                <div>
                  <span className="text-[11px] uppercase tracking-[0.22em] text-[#8B223C] font-bold">
                    {isBn ? 'ড্রেস আপ অফার হাব' : 'Dress Up Deals & Privileges'}
                  </span>
                  <h3 className="font-editorial text-2xl font-semibold text-[#1E1815]">
                    {isBn
                      ? 'বাই ১ গেট ১, ফ্ল্যাশ সেল, কম্বো ও ক্লিয়ারেন্স'
                      : 'Buy 1 Get 1 Free, Flash Steals, Curated Combos & More'}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => navigate({ view: 'offers', tab: 'all' })}
                  className="px-4 py-2 rounded-full bg-[#1E1815] hover:bg-[#8B223C] text-white text-xs font-semibold flex items-center gap-1.5 transition-all duration-200 hover:-translate-y-0.5 cursor-pointer"
                >
                  <span>{isBn ? 'সব অফার দেখুন' : 'View All Deals'}</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="grid grid-cols-5 gap-4">
                {OFFER_MENU_ITEMS.map((item) => (
                  <button
                    key={item.tab}
                    type="button"
                    onClick={() => navigate({ view: 'offers', tab: item.tab })}
                    className={`group rounded-2xl p-4 text-left border transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1 flex flex-col justify-between cursor-pointer ${
                      item.tab === 'bogo'
                        ? 'bg-[#8B223C] text-white border-[#8B223C] shadow-md'
                        : 'bg-white text-[#1E1815] border-[#E5DDD2] hover:border-[#8B223C] hover:shadow-md'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-3">
                        <span
                          className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${
                            item.tab === 'bogo'
                              ? 'bg-white/20 text-white'
                              : 'bg-[#F7EAED] text-[#8B223C]'
                          }`}
                        >
                          {isBn ? item.badgeBn : item.badgeEn}
                        </span>
                        <img
                          src={imgSrc((item.productId && catalogById[item.productId]?.img) || item.img)}
                          alt={item.en}
                          className="w-11 h-11 rounded-lg object-cover border border-black/10 group-hover:scale-105 transition-transform duration-300"
                        />
                      </div>
                      <h4 className="font-editorial text-xl font-semibold leading-tight">
                        {isBn ? item.bn : item.en}
                      </h4>
                      <p
                        className={`text-xs mt-1.5 leading-snug ${
                          item.tab === 'bogo' ? 'text-white/85' : 'text-[#6B5E57]'
                        }`}
                      >
                        {isBn ? item.descBn : item.descEn}
                      </p>
                    </div>
                    <span
                      className={`mt-4 inline-flex items-center gap-1 text-xs font-semibold ${
                        item.tab === 'bogo' ? 'text-[#FDE4C8]' : 'text-[#8B223C]'
                      }`}
                    >
                      {isBn ? 'এখনই দেখুন' : 'Shop now'}
                      <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform duration-200" />
                    </span>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            activeDeptObj && (
              <div
                key={`mega-${activeDeptObj.id}`}
                className="max-w-[1380px] mx-auto px-8 py-7 grid grid-cols-12 gap-8 animate-menu-content"
              >
                <div className="col-span-5 border-r border-[#E5DDD2] pr-6">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[11px] uppercase tracking-[0.2em] text-[#8B223C] font-semibold">
                      {activeDeptObj.subBrand}
                    </span>
                    <button
                      type="button"
                      onClick={() => navigate({ view: 'dept', dept: activeDeptObj.id, sub: 'all' })}
                      className="text-xs font-semibold text-[#1E1815] hover:text-[#8B223C] flex items-center gap-1 transition-colors cursor-pointer"
                    >
                      {isBn ? 'সব দেখুন' : 'View All'}
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <h3 className="font-editorial text-2xl font-semibold text-[#1E1815] mb-1">
                    {isBn ? activeDeptObj.nameBn : activeDeptObj.nameEn}
                  </h3>
                  <p className="text-xs text-[#6B5E57] mb-5">
                    {isBn ? activeDeptObj.taglineBn : activeDeptObj.taglineEn}
                  </p>

                  <div className="grid grid-cols-2 gap-x-4 gap-y-1.5">
                    {activeDeptObj.cats.map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => navigate({ view: 'dept', dept: activeDeptObj.id, sub: cat })}
                        className="text-left text-sm text-[#3B322C] hover:text-[#8B223C] hover:translate-x-1 transition-all duration-200 py-1 cursor-pointer"
                      >
                        {catLabel(cat)}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="col-span-4 border-r border-[#E5DDD2] pr-6">
                  <span className="block text-[11px] uppercase tracking-[0.2em] text-[#6B5E57] font-semibold mb-4">
                    {isBn ? 'বাছাইকৃত পণ্য' : 'Curated Highlights'}
                  </span>
                  <div className="grid grid-cols-2 gap-4">
                    {(
                      activeDeptObj.featuredIds
                        .map((pid) => catalogById[pid])
                        .filter(Boolean)
                        .slice(0, 2)
                        .length > 0
                        ? activeDeptObj.featuredIds
                            .map((pid) => catalogById[pid])
                            .filter(Boolean)
                            .slice(0, 2)
                        : catalog.filter((x) => x.dept === activeDeptObj.id).slice(0, 2)
                    ).map((p) => {
                      return (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => navigate({ view: 'product', id: p.id })}
                          className="group text-left cursor-pointer"
                        >
                          <div className="aspect-[4/5] rounded-lg overflow-hidden bg-[#F2ECE3] mb-2">
                            <img
                              src={imgSrc(p.img)}
                              alt={p.name}
                              className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500 ease-out"
                            />
                          </div>
                          <p className="text-xs font-medium text-[#1E1815] line-clamp-2 group-hover:text-[#8B223C] transition-colors">
                            {p.name}
                          </p>
                          <p className="text-xs font-semibold text-[#8B223C] mt-0.5">
                            {formatTk(p.minPrice || p.price)}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="col-span-3 flex flex-col justify-between bg-[#F2ECE3] rounded-xl p-5">
                  <div>
                    <span className="text-[10px] uppercase tracking-[0.2em] text-[#8B223C] font-bold">
                      {isBn ? 'একই ডেলিভারিতে' : 'One Cart · Five Worlds'}
                    </span>
                    <h4 className="font-editorial text-xl font-semibold text-[#1E1815] mt-1 mb-2">
                      {isBn
                        ? 'ড্রেস আপের সব ব্র্যান্ড একসাথে অর্ডার করুন'
                        : 'Combine fashion, skincare, pantry & home in one delivery'}
                    </h4>
                    <p className="text-xs text-[#6B5E57] leading-relaxed">
                      {isBn
                        ? 'ঢাকার ভেতরে ১–২ দিনে ডেলিভারি (৳ ৮০), এবং ৳ ৩,০০০+ অর্ডারে ফ্রি ডেলিভারি।'
                        : 'Inside Dhaka 1–2 days (৳ 80), nationwide 3–5 days, free shipping over ৳ 3,000.'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => navigate({ view: 'offers', tab: 'bogo' })}
                    className="mt-4 w-full py-2.5 px-3 rounded-lg bg-[#8B223C] hover:bg-[#6E182E] text-white text-xs font-semibold text-center transition-all duration-200 hover:-translate-y-0.5 cursor-pointer"
                  >
                    {isBn ? 'বাই ১ গেট ১ ও অফার দেখুন →' : 'See Buy 1 Get 1 & Deals →'}
                  </button>
                </div>
              </div>
            )
          )}
        </div>
      </header>

      {/* Command Search Overlay */}
      {searchOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#1E1815]/50 backdrop-blur-sm flex items-start justify-center pt-6 sm:pt-16 px-4 animate-backdrop"
          onClick={() => setSearchOpen(false)}
        >
          <div
            className="w-full max-w-2xl bg-[#FAF7F2] rounded-2xl shadow-2xl border border-[#E5DDD2] overflow-hidden animate-modal-in"
            onClick={(e) => e.stopPropagation()}
          >
            <form
              onSubmit={handleSearchSubmit}
              className="flex items-center gap-3 px-5 py-4 border-b border-[#E5DDD2] bg-white"
            >
              <Search className="w-5 h-5 text-[#8B223C] shrink-0" />
              <input
                ref={searchInputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={
                  isBn
                    ? 'শাড়ি, মধু, সানস্ক্রিন, CeraVe, চন্দন খুঁজুন...'
                    : 'Search sarees, hand embroidery, honey, sunscreen, CeraVe (EN or বাংলা)...'
                }
                className="flex-1 bg-transparent text-sm sm:text-base text-[#1E1815] placeholder-[#8E8178] focus:outline-none"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  className="text-xs text-[#6B5E57] hover:text-[#1E1815] px-2 py-1 cursor-pointer"
                >
                  {isBn ? 'মুছুন' : 'Clear'}
                </button>
              )}
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                className="p-1.5 rounded-full hover:bg-[#F2ECE3] text-[#6B5E57] cursor-pointer"
                aria-label="Close search"
              >
                <X className="w-5 h-5" />
              </button>
            </form>

            <div className="p-5 max-h-[70vh] overflow-y-auto">
              {!query.trim() ? (
                <div>
                  <p className="text-[11px] uppercase tracking-[0.18em] text-[#6B5E57] font-semibold mb-3">
                    {isBn ? 'জনপ্রিয় খোঁজ' : 'Popular Searches'}
                  </p>
                  <div className="flex flex-wrap gap-2 mb-6">
                    {popularQueries.map((pq) => (
                      <button
                        key={pq}
                        type="button"
                        onClick={() => setQuery(pq)}
                        className="px-3.5 py-1.5 rounded-full bg-white border border-[#E5DDD2] hover:border-[#8B223C] text-xs font-medium text-[#1E1815] transition-colors cursor-pointer"
                      >
                        {pq}
                      </button>
                    ))}
                  </div>
                  <p className="text-[11px] uppercase tracking-[0.18em] text-[#6B5E57] font-semibold mb-3">
                    {isBn ? 'বিভাগ অনুযায়ী ব্রাউজ করুন' : 'Browse by World'}
                  </p>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                    {DEPARTMENTS.map((d) => (
                      <button
                        key={d.id}
                        type="button"
                        onClick={() => {
                          setSearchOpen(false);
                          navigate({ view: 'dept', dept: d.id, sub: 'all' });
                        }}
                        className="flex items-center gap-2.5 p-2.5 rounded-xl bg-white border border-[#E5DDD2] hover:border-[#8B223C]/50 text-left transition-all cursor-pointer"
                      >
                        <img
                          src={imgSrc(d.tileImg)}
                          alt={d.nameEn}
                          className="w-10 h-10 rounded-lg object-cover object-top shrink-0"
                        />
                        <div className="min-w-0">
                          <div className="text-xs font-semibold text-[#1E1815] truncate">
                            {isBn ? d.nameBn : d.nameEn}
                          </div>
                          <div className="text-[10px] text-[#6B5E57] truncate">{d.subBrand}</div>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              ) : searchResults.length > 0 ? (
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-[11px] uppercase tracking-[0.18em] text-[#6B5E57] font-semibold">
                      {isBn ? 'পণ্য পাওয়া গেছে' : 'Matching Products'}
                    </span>
                    <button
                      type="button"
                      onClick={handleSearchSubmit}
                      className="text-xs font-semibold text-[#8B223C] hover:underline cursor-pointer"
                    >
                      {isBn ? 'সব ফলাফল দেখুন' : 'View all results'} →
                    </button>
                  </div>
                  <div className="divide-y divide-[#E5DDD2]">
                    {searchResults.map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => {
                          setSearchOpen(false);
                          navigate({ view: 'product', id: p.id });
                        }}
                        className="w-full py-3 flex items-center gap-3.5 hover:bg-[#F2ECE3]/60 px-2 rounded-lg transition-colors text-left cursor-pointer"
                      >
                        <img
                          src={imgSrc(p.img)}
                          alt={p.name}
                          className="w-12 h-14 rounded-lg object-cover object-top bg-[#F2ECE3] shrink-0"
                        />
                        <div className="flex-1 min-w-0">
                          <p className="text-[11px] text-[#8B223C] font-medium">{p.brand}</p>
                          <p className="text-sm font-medium text-[#1E1815] truncate">{p.name}</p>
                          <p className="text-xs text-[#6B5E57]">{catLabel(p.category)}</p>
                        </div>
                        <div className="text-right shrink-0">
                          <p className="text-sm font-semibold text-[#1E1815]">
                            {p.minPrice ? `${formatTk(p.minPrice)}+` : formatTk(p.price)}
                          </p>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="py-10 text-center">
                  <p className="text-sm text-[#6B5E57] mb-3">
                    {isBn
                      ? `"${query}" এর জন্য কোনো পণ্য পাওয়া যায়নি।`
                      : `No products matched "${query}".`}
                  </p>
                  <button
                    type="button"
                    onClick={() => setQuery('')}
                    className="text-xs font-semibold text-[#8B223C] underline cursor-pointer"
                  >
                    {isBn ? 'জনপ্রিয় বিভাগ দেখুন' : 'Explore popular categories'}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Mobile Full Department & Deals Drawer */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#1E1815]/50 backdrop-blur-xs lg:hidden flex animate-backdrop"
          onClick={() => setMobileMenuOpen(false)}
        >
          <div
            className="w-full max-w-md bg-[#FAF7F2] h-full flex flex-col shadow-2xl animate-slide-left"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-4 py-3.5 border-b border-[#E5DDD2] bg-white flex items-center justify-between">
              <span className="inline-flex items-center rounded-lg dark-logo-pill">
                <img src="/m/logo-dressup.png" alt="Dress Up" className="h-7 w-auto" />
              </span>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="p-2 rounded-full hover:bg-[#F2ECE3]"
                aria-label="Close menu"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 flex overflow-hidden">
              <div className="w-28 bg-[#F2ECE3] border-r border-[#E5DDD2] overflow-y-auto py-2">
                <button
                  type="button"
                  onClick={() => setMobileActiveDept('offers')}
                  className={`w-full px-3 py-3 text-left text-xs font-bold border-l-2 transition-colors ${
                    mobileActiveDept === 'offers'
                      ? 'bg-[#FAF7F2] border-[#8B223C] text-[#8B223C]'
                      : 'border-transparent text-[#8B223C]'
                  }`}
                >
                  {isBn ? 'অফার ও ডিল' : 'Deals & BOGO'}
                </button>
                {DEPARTMENTS.map((d) => (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => setMobileActiveDept(d.id)}
                    className={`w-full px-3 py-3 text-left text-xs font-medium border-l-2 transition-colors ${
                      mobileActiveDept === d.id
                        ? 'bg-[#FAF7F2] border-[#8B223C] text-[#8B223C] font-semibold'
                        : 'border-transparent text-[#4B413A]'
                    }`}
                  >
                    {isBn ? d.shortBn : d.shortEn}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => setMobileActiveDept('kids')}
                  className={`w-full px-3 py-3 text-left text-xs font-medium border-l-2 transition-colors ${
                    mobileActiveDept === 'kids'
                      ? 'bg-[#FAF7F2] border-[#8B223C] text-[#8B223C] font-semibold'
                      : 'border-transparent text-[#4B413A]'
                  }`}
                >
                  {isBn ? 'শিশু' : 'Kids'}
                </button>
              </div>

              <div className="flex-1 p-4 overflow-y-auto">
                {mobileActiveDept === 'offers' ? (
                  <div>
                    <p className="text-[10px] uppercase tracking-[0.2em] text-[#8B223C] font-bold">
                      {isBn ? 'চলমান অফার' : 'Live Offers'}
                    </p>
                    <h3 className="font-editorial text-2xl font-semibold text-[#1E1815] mb-3">
                      {isBn ? 'ডিল ও কম্বো' : 'Deals & Privileges'}
                    </h3>
                    <div className="space-y-2.5">
                      {OFFER_MENU_ITEMS.map((item) => (
                        <button
                          key={item.tab}
                          type="button"
                          onClick={() => {
                            setMobileMenuOpen(false);
                            navigate({ view: 'offers', tab: item.tab });
                          }}
                          className="w-full p-3 rounded-xl bg-white border border-[#E5DDD2] text-left flex items-center gap-3"
                        >
                          <img
                            src={imgSrc((item.productId && catalogById[item.productId]?.img) || item.img)}
                            alt={item.en}
                            className="w-11 h-11 rounded-lg object-cover shrink-0"
                          />
                          <div className="min-w-0">
                            <p className="text-xs font-bold text-[#8B223C]">
                              {isBn ? item.bn : item.en}
                            </p>
                            <p className="text-[11px] text-[#6B5E57] line-clamp-2">
                              {isBn ? item.descBn : item.descEn}
                            </p>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                ) : mobileActiveDept === 'kids' ? (
                  <div className="py-8 text-center">
                    <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#8B223C] text-white text-[10px] font-bold uppercase tracking-[0.18em]">
                      <Sparkles className="w-3 h-3" />
                      {isBn ? 'শীঘ্রই আসছে' : 'Coming Soon'}
                    </span>
                    <h3 className="font-editorial text-2xl font-semibold text-[#1E1815] mt-3">
                      {isBn ? 'ড্রেস আপ কিডস' : 'Dress Up Kids'}
                    </h3>
                    <p className="text-xs text-[#6B5E57] mt-2 leading-relaxed">
                      {isBn
                        ? 'ছোটদের জন্য আরামদায়ক কটন ও উৎসবের পোশাকের কালেকশন শীঘ্রই আসছে।'
                        : 'Soft breathable cottons and festive kids wear crafted in Dhaka — launching soon.'}
                    </p>
                  </div>
                ) : (
                  mobileDeptObj && (
                    <div>
                      <p className="text-[10px] uppercase tracking-[0.2em] text-[#8B223C] font-semibold">
                        {mobileDeptObj.subBrand}
                      </p>
                      <h3 className="font-editorial text-2xl font-semibold text-[#1E1815] mb-1">
                        {isBn ? mobileDeptObj.nameBn : mobileDeptObj.nameEn}
                      </h3>
                      <p className="text-xs text-[#6B5E57] mb-4">
                        {isBn ? mobileDeptObj.taglineBn : mobileDeptObj.taglineEn}
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setMobileMenuOpen(false);
                          navigate({ view: 'dept', dept: mobileDeptObj.id, sub: 'all' });
                        }}
                        className="w-full mb-4 py-2.5 px-4 rounded-lg bg-[#1E1815] text-white text-xs font-medium flex items-center justify-between"
                      >
                        <span>
                          {isBn
                            ? `সব ${mobileDeptObj.nameBn} দেখুন`
                            : `Shop All ${mobileDeptObj.nameEn}`}
                        </span>
                        <ChevronRight className="w-4 h-4" />
                      </button>
                      <div className="space-y-1">
                        {mobileDeptObj.cats.map((c) => (
                          <button
                            key={c}
                            type="button"
                            onClick={() => {
                              setMobileMenuOpen(false);
                              navigate({ view: 'dept', dept: mobileDeptObj.id, sub: c });
                            }}
                            className="w-full py-2.5 px-3 rounded-lg hover:bg-white text-left text-sm text-[#1E1815] flex items-center justify-between border border-transparent hover:border-[#E5DDD2]"
                          >
                            <span>{catLabel(c)}</span>
                            <ChevronRight className="w-3.5 h-3.5 text-[#8E8178]" />
                          </button>
                        ))}
                      </div>
                    </div>
                  )
                )}

                <div className="mt-6 pt-4 border-t border-[#E5DDD2] space-y-2 text-xs text-[#6B5E57]">
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      onOpenTrack();
                    }}
                    className="flex items-center gap-2 py-1.5 text-[#1E1815] font-medium"
                  >
                    <Package className="w-4 h-4 text-[#8B223C]" />
                    {isBn ? 'অর্ডার ট্র্যাক করুন' : 'Track Your Order'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      onOpenShowroom();
                    }}
                    className="flex items-center gap-2 py-1.5 text-[#1E1815] font-medium"
                  >
                    <MapPin className="w-4 h-4 text-[#8B223C]" />
                    {STORE_INFO.showroom.en}
                  </button>
                  {onOpenConcierge && (
                    <button
                      type="button"
                      onClick={() => {
                        setMobileMenuOpen(false);
                        onOpenConcierge();
                      }}
                      className="flex items-center gap-2 py-1.5 text-[#8B223C] font-semibold"
                    >
                      <Sparkles className="w-4 h-4" />
                      {isBn ? 'লাইভ কনসিয়ার্জ চ্যাট' : 'Live Concierge Help'}
                    </button>
                  )}
                  {!isInstalled && onInstallApp && (
                    <button
                      type="button"
                      onClick={() => {
                        setMobileMenuOpen(false);
                        onInstallApp();
                      }}
                      className="flex items-center gap-2 py-1.5 text-[#1E1815] font-semibold"
                    >
                      <Download className="w-4 h-4 text-[#8B223C]" />
                      {isBn ? 'অ্যাপ হিসেবে ইনস্টল করুন' : 'Install Dress Up App'}
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Clean Mobile Bottom Bar (safe-area aware for installed PWA shortcut mode!) */}
      <nav
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#FAF7F2]/95 backdrop-blur-md border-t border-[#E5DDD2] px-2 pt-1.5 pb-[calc(0.375rem+env(safe-area-inset-bottom))] grid grid-cols-5"
        aria-label="Mobile quick navigation"
      >
        <button
          type="button"
          onClick={() => navigate({ view: 'home' })}
          className={`flex flex-col items-center justify-center gap-0.5 py-1 text-[10px] font-medium ${
            route.view === 'home' ? 'text-[#8B223C]' : 'text-[#6B5E57]'
          }`}
        >
          <HomeIcon className="w-5 h-5" />
          <span>{isBn ? 'হোম' : 'Home'}</span>
        </button>
        <button
          type="button"
          onClick={() => setMobileMenuOpen(true)}
          className={`flex flex-col items-center justify-center gap-0.5 py-1 text-[10px] font-medium ${
            route.view === 'dept' ? 'text-[#8B223C]' : 'text-[#6B5E57]'
          }`}
        >
          <LayoutGrid className="w-5 h-5" />
          <span>{isBn ? 'বিভাগ' : 'Shop'}</span>
        </button>
        <button
          type="button"
          onClick={() => setSearchOpen(true)}
          className="flex flex-col items-center justify-center gap-0.5 py-1 text-[10px] font-medium text-[#6B5E57]"
        >
          <Search className="w-5 h-5" />
          <span>{isBn ? 'খুঁজুন' : 'Search'}</span>
        </button>
        <button
          type="button"
          onClick={onOpenWish}
          className="relative flex flex-col items-center justify-center gap-0.5 py-1 text-[10px] font-medium text-[#6B5E57]"
        >
          <div className="relative">
            <Heart className="w-5 h-5" />
            {wishCount > 0 && (
              <span className="absolute -top-1 -right-2 min-w-[15px] h-[15px] px-1 rounded-full bg-[#8B223C] text-white text-[9px] font-bold flex items-center justify-center">
                {wishCount}
              </span>
            )}
          </div>
          <span>{isBn ? 'পছন্দ' : 'Saved'}</span>
        </button>
        <button
          type="button"
          onClick={onOpenCart}
          className="relative flex flex-col items-center justify-center gap-0.5 py-1 text-[10px] font-medium text-[#1E1815]"
        >
          <div className="relative">
            <ShoppingBag className="w-5 h-5" />
            {cartCount > 0 && (
              <span className="absolute -top-1 -right-2 min-w-[15px] h-[15px] px-1 rounded-full bg-[#8B223C] text-white text-[9px] font-bold flex items-center justify-center">
                {cartCount}
              </span>
            )}
          </div>
          <span>{isBn ? 'ব্যাগ' : 'Bag'}</span>
        </button>
      </nav>
    </>
  );
}
