import React, { useState, useMemo, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import {
  SlidersHorizontal,
  X,
  Sparkles,
  Sun,
  Moon,
  ShoppingBag,
  ChevronRight,
  ChevronDown,
  Check,
  RotateCcw,
} from 'lucide-react';
import {
  BEAUTIVA_CONCERNS,
  BEAUTIVA_SKIN_TYPES,
  BEAUTIVA_STEPS,
  CAT_LABELS_BN,
  DEPARTMENTS,
} from '../data/storeConfig';
import { formatTk, imgSrc, searchCatalog } from '../utils/storeHelpers';
import ProductCard from './ProductCard';
import { WOMEN_EDIT_TYPES, WomenTypeIcon } from './WomenTypeIcons';

const COLOR_SWATCHES = {
  Pink: { hex: '#D97296', bn: 'গোলাপি' },
  Red: { hex: '#9E1F36', bn: 'লাল ও মেরুন' },
  'Yellow & Orange': { hex: '#E09432', bn: 'হলুদ ও কমলা' },
  Green: { hex: '#3B6E4C', bn: 'সবুজ' },
  Blue: { hex: '#2E6295', bn: 'নীল' },
  Neutrals: { hex: '#8A7B6E', bn: 'সাদা, কালো ও বেইজ' },
};

const COLOR_ORDER = ['Pink', 'Red', 'Yellow & Orange', 'Green', 'Blue', 'Neutrals'];

export default function DepartmentView({
  lang,
  route,
  catalog,
  offers,
  wishlist,
  navigate,
  onToggleWish,
  onQuickAdd,
  onOpenQuickView,
  onOpenProduct,
  onAddMultipleToCart,
}) {
  const isBn = lang === 'bn';
  const isSearch = route.view === 'search';
  const deptObj = !isSearch
    ? DEPARTMENTS.find((d) => d.id === route.dept) || DEPARTMENTS[0]
    : null;

  const [selectedSub, setSelectedSub] = useState(route.sub || 'all');
  const [sortBy, setSortBy] = useState('featured');
  const [sortOpen, setSortOpen] = useState(false);
  const sortRef = useRef(null);
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  const sortOptions = [
    { value: 'featured', en: 'Featured', bn: 'নির্বাচিত' },
    { value: 'newest', en: 'Newest First', bn: 'নতুন আগে' },
    { value: 'discount-desc', en: 'Biggest Discount', bn: 'সর্বোচ্চ ছাড় (%)' },
    { value: 'rating-desc', en: 'Top Rated', bn: 'সেরা রেটিং' },
    { value: 'price-asc', en: 'Price: Low to High', bn: 'দাম: কম থেকে বেশি' },
    { value: 'price-desc', en: 'Price: High to Low', bn: 'দাম: বেশি থেকে কম' },
  ];
  const activeSortObj = sortOptions.find((o) => o.value === sortBy) || sortOptions[0];

  useEffect(() => {
    if (!sortOpen) return;
    const onDocClick = (e) => {
      if (sortRef.current && !sortRef.current.contains(e.target)) setSortOpen(false);
    };
    const onKey = (e) => {
      if (e.key === 'Escape') setSortOpen(false);
    };
    document.addEventListener('mousedown', onDocClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      document.removeEventListener('keydown', onKey);
    };
  }, [sortOpen]);

  // Unified slider & facet filter state
  const [sizeIdx, setSizeIdx] = useState(0); // 0 = All sizes
  const [colorIdx, setColorIdx] = useState(0); // 0 = All colors
  const [maxPrice, setMaxPrice] = useState(null); // null = All prices
  const [selBrands, setSelBrands] = useState([]);
  const [selConcerns, setSelConcerns] = useState([]);
  const [inStockOnly, setInStockOnly] = useState(false);
  const [onSaleOnly, setOnSaleOnly] = useState(false);
  const [visibleCount, setVisibleCount] = useState(24);

  // Beautiva Routine Builder state
  const [routineTime, setRoutineTime] = useState('am');
  const [skinType, setSkinType] = useState('oily');
  const [routinePicks, setRoutinePicks] = useState({});
  const [showRoutine, setShowRoutine] = useState(route.sub === 'routine');

  // Sync sub when route changes
  useEffect(() => {
    setSelectedSub(route.sub === 'routine' ? 'all' : route.sub || 'all');
    setShowRoutine(route.sub === 'routine');
    setSizeIdx(0);
    setColorIdx(0);
    setMaxPrice(null);
    setSelBrands([]);
    setSelConcerns([]);
    setInStockOnly(false);
    setOnSaleOnly(false);
    setSortBy('featured');
    setVisibleCount(24);
  }, [route.dept, route.sub, route.query, route.view]);

  const baseProducts = useMemo(() => {
    if (isSearch) return searchCatalog(catalog, route.query || '');
    return catalog.filter((p) => p.dept === deptObj.id);
  }, [catalog, isSearch, route.query, deptObj]);

  const bannerImg = isSearch ? 'hd/craft-dhaka.jpg' : deptObj.heroImg;
  const isPortraitBanner = deptObj?.id === 'women' || deptObj?.id === 'men';

  // Available facet values from baseProducts (Body Size filter applies only to Apparel & Search)
  const availableSizes = useMemo(() => {
    if (!isSearch && deptObj?.id !== 'women' && deptObj?.id !== 'men') return [];
    const s = new Set();
    baseProducts.forEach((p) => (p.sizes || []).forEach((sz) => s.add(sz)));
    return [...s].sort((a, b) => Number(a) - Number(b));
  }, [baseProducts, isSearch, deptObj]);

  const availableColors = useMemo(() => {
    const present = new Set(baseProducts.map((p) => p.color).filter(Boolean));
    return COLOR_ORDER.filter((c) => present.has(c));
  }, [baseProducts]);

  const priceBounds = useMemo(() => {
    if (!baseProducts.length) return { min: 0, max: 5000 };
    const prices = baseProducts.map((p) => p.minPrice || p.price);
    const min = Math.floor(Math.min(...prices) / 100) * 100;
    const max = Math.ceil(Math.max(...prices) / 100) * 100;
    return { min, max: Math.max(min + 500, max) };
  }, [baseProducts]);

  const selectedSize = sizeIdx > 0 ? availableSizes[sizeIdx - 1] || null : null;
  const selectedColor = colorIdx > 0 ? availableColors[colorIdx - 1] || null : null;
  const effectiveMaxPrice = maxPrice ?? priceBounds.max;

  const availableBrands = useMemo(() => {
    if (deptObj?.id !== 'beauty') return [];
    return [...new Set(baseProducts.map((p) => p.brand).filter(Boolean))].sort();
  }, [baseProducts, deptObj]);

  const filtered = useMemo(() => {
    let list = baseProducts.filter((p) => {
      if (!isSearch && selectedSub && selectedSub !== 'all') {
        if (selectedSub === 'New arrivals') {
          if (!p.tags.includes('new')) return false;
        } else if (selectedSub === 'Hand embroidery') {
          if (!p.tags.includes('emb')) return false;
        } else if (selectedSub === 'Unstitched') {
          if (p.stitchType !== 'Unstitched') return false;
        } else if (selectedSub === 'Makeup') {
          const isMakeup =
            (p.wcCats || []).some((c) => /makeup|eyeliner|kajal|lipstick|foundation|concealer|mascara/i.test(c)) ||
            /\b(eyeliner|kajal|lipstick|mascara|foundation|concealer|primer|eyeshadow|highlighter|makeup)\b/i.test(p.name);
          if (!isMakeup) return false;
        } else if (selectedSub === 'Targeted Treatments') {
          const isTargeted =
            (p.wcCats || []).some((c) => /targeted|anti-aging|brightening|dry skin|oily skin|pore care|sensitive|sunburn|dandruff|colored hair/i.test(c)) ||
            (p.wcTags || []).some((t) => /targeted treatment/i.test(t));
          if (!isTargeted) return false;
        } else if (selectedSub === 'K-Beauty') {
          const isKBeauty =
            (p.wcCats || []).some((c) => /k-beauty/i.test(c)) ||
            (p.wcTags || []).some((t) => /k-beauty/i.test(t));
          if (!isKBeauty) return false;
        } else if (selectedSub.startsWith('con:')) {
          const con = selectedSub.slice(4);
          if (!(p.concerns || []).includes(con)) return false;
        } else if (p.category !== selectedSub) {
          return false;
        }
      }

      if (selectedSize) {
        const matchSize =
          p.stitchType === 'Unstitched' ||
          (p.sizes || []).includes(selectedSize);
        if (!matchSize) return false;
      }

      if (maxPrice !== null && maxPrice < priceBounds.max) {
        const effPrice = p.minPrice || p.price;
        if (effPrice > maxPrice) return false;
      }

      if (selectedColor && p.color !== selectedColor) return false;
      if (selBrands.length > 0 && !selBrands.includes(p.brand)) return false;
      if (
        selConcerns.length > 0 &&
        !(p.concerns || []).some((c) => selConcerns.includes(c))
      ) {
        return false;
      }
      if (inStockOnly && p.outOfStock) return false;
      if (onSaleOnly && !p.oldPrice && !offers.flash?.[p.id]) return false;

      return true;
    });

    if (sortBy === 'price-asc') {
      list = [...list].sort((a, b) => (a.minPrice || a.price) - (b.minPrice || b.price));
    } else if (sortBy === 'price-desc') {
      list = [...list].sort((a, b) => b.price - a.price);
    } else if (sortBy === 'discount-desc') {
      const disc = (p) =>
        p.oldPrice && p.oldPrice > p.price ? (p.oldPrice - p.price) / p.oldPrice : 0;
      list = [...list].sort((a, b) => disc(b) - disc(a) || Number(a.outOfStock) - Number(b.outOfStock));
    } else if (sortBy === 'rating-desc') {
      list = [...list].sort((a, b) => b.rating - a.rating || b.reviews - a.reviews);
    } else if (sortBy === 'newest') {
      list = [...list].sort(
        (a, b) => Number(b.tags.includes('new')) - Number(a.tags.includes('new')) || a.ord - b.ord
      );
    }
    return list;
  }, [
    baseProducts,
    isSearch,
    selectedSub,
    selectedSize,
    maxPrice,
    priceBounds.max,
    selectedColor,
    selBrands,
    selConcerns,
    inStockOnly,
    onSaleOnly,
    sortBy,
    offers,
  ]);

  useEffect(() => {
    setVisibleCount(24);
  }, [selectedSub, selectedSize, maxPrice, selectedColor, selBrands, selConcerns, inStockOnly, onSaleOnly, sortBy]);

  const inStockBaseCount = useMemo(
    () => baseProducts.filter((p) => !p.outOfStock).length,
    [baseProducts]
  );

  const visibleProducts = useMemo(
    () => filtered.slice(0, visibleCount),
    [filtered, visibleCount]
  );

  const activeFilterCount =
    (selectedSize ? 1 : 0) +
    (selectedColor ? 1 : 0) +
    (maxPrice !== null && maxPrice < priceBounds.max ? 1 : 0) +
    selBrands.length +
    selConcerns.length +
    (inStockOnly ? 1 : 0) +
    (onSaleOnly ? 1 : 0);

  const toggleArr = (setter, val) => {
    setter((prev) => (prev.includes(val) ? prev.filter((x) => x !== val) : [...prev, val]));
  };

  const resetFilters = () => {
    setSizeIdx(0);
    setColorIdx(0);
    setMaxPrice(null);
    setSelBrands([]);
    setSelConcerns([]);
    setInStockOnly(false);
    setOnSaleOnly(false);
    setSelectedSub('all');
  };

  // Beautiva routine step options
  const beautyCatalog = useMemo(() => catalog.filter((p) => p.dept === 'beauty'), [catalog]);
  const getStepOptions = (cat) => {
    const sk = BEAUTIVA_SKIN_TYPES.find((x) => x.id === skinType);
    return beautyCatalog
      .filter(
        (x) =>
          x.category === cat &&
          !x.outOfStock &&
          (x.areas || []).includes('face') &&
          !(routineTime === 'am' && (x.ingredients || []).includes('retinol')) &&
          !(skinType === 'dry' && (x.ingredients || []).includes('bha'))
      )
      .sort((a, b) => {
        const aMatch = sk?.concern && (a.concerns || []).includes(sk.concern) ? 0 : 1;
        const bMatch = sk?.concern && (b.concerns || []).includes(sk.concern) ? 0 : 1;
        return aMatch - bMatch || a.price - b.price;
      })
      .slice(0, 3);
  };

  const routineSteps = BEAUTIVA_STEPS[routineTime];
  const chosenRoutineProducts = routineSteps
    .map((st) => {
      const opts = getStepOptions(st.cat);
      const key = `${routineTime}-${skinType}-${st.key}`;
      return opts.find((o) => o.id === routinePicks[key]) || opts[0];
    })
    .filter(Boolean);

  const routineTotal = chosenRoutineProducts.reduce((s, p) => s + p.price, 0);

  const filterPanelContent = (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-xs font-bold uppercase tracking-[0.18em] text-[#1E1815]">
          {isBn ? 'ফিল্টার করুন' : 'Refine Selection'}
        </h3>
        {activeFilterCount > 0 && (
          <button
            type="button"
            onClick={resetFilters}
            className="text-xs font-semibold text-[#8B223C] hover:underline flex items-center gap-1 cursor-pointer"
          >
            <RotateCcw className="w-3 h-3" />
            {isBn ? 'সব মুছুন' : 'Reset'}
          </button>
        )}
      </div>

      {/* Quick toggles: In Stock Only + On Sale Only */}
      <div className="space-y-2">
        <label className="flex items-center justify-between py-2.5 px-3 rounded-xl bg-white border border-[#E5DDD2] cursor-pointer">
          <span className="text-xs font-medium text-[#1E1815]">
            {isBn ? `শুধু স্টকে আছে (${inStockBaseCount})` : `In Stock Only (${inStockBaseCount})`}
          </span>
          <input
            type="checkbox"
            checked={inStockOnly}
            onChange={(e) => setInStockOnly(e.target.checked)}
            className="accent-[#8B223C] w-4 h-4"
          />
        </label>

        <label className="flex items-center justify-between py-2.5 px-3 rounded-xl bg-white border border-[#E5DDD2] cursor-pointer">
          <span className="text-xs font-medium text-[#1E1815]">
            {isBn ? 'শুধু ছাড়ের পণ্য' : 'On Sale Only'}
          </span>
          <input
            type="checkbox"
            checked={onSaleOnly}
            onChange={(e) => setOnSaleOnly(e.target.checked)}
            className="accent-[#8B223C] w-4 h-4"
          />
        </label>
      </div>

      {/* Price Slider */}
      <div className="p-3.5 rounded-xl bg-white border border-[#E5DDD2]">
        <div className="flex items-center justify-between mb-2">
          <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#6B5E57]">
            {isBn ? 'সর্বোচ্চ দাম' : 'Max Price'}
          </span>
          <span className="text-xs font-bold text-[#8B223C] tabular-nums">
            {effectiveMaxPrice >= priceBounds.max
              ? isBn
                ? 'সব দাম'
                : 'Any Price'
              : `${isBn ? 'সর্বোচ্চ' : 'Up to'} ${formatTk(effectiveMaxPrice)}`}
          </span>
        </div>
        <input
          type="range"
          min={priceBounds.min}
          max={priceBounds.max}
          step={100}
          value={effectiveMaxPrice}
          onChange={(e) => {
            const val = Number(e.target.value);
            setMaxPrice(val >= priceBounds.max ? null : val);
          }}
          aria-label="Maximum price filter"
          className="w-full accent-[#8B223C] cursor-pointer h-1.5 rounded-lg"
        />
        <div className="flex justify-between text-[10px] text-[#8E8178] mt-1 tabular-nums">
          <span>{formatTk(priceBounds.min)}</span>
          <span>{formatTk(priceBounds.max)}</span>
        </div>
      </div>

      {/* Unified Segmented Size Bar (Clean Zara/Aarong style — no clunky slider!) */}
      {availableSizes.length > 0 && (
        <div className="p-3.5 rounded-xl bg-white border border-[#E5DDD2]">
          <div className="flex items-center justify-between mb-2.5">
            <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#6B5E57]">
              {isBn ? 'সাইজ' : 'Size'}
            </span>
            <span className="text-xs font-bold text-[#8B223C]">
              {selectedSize ? `${isBn ? 'সাইজ' : 'Size'} ${selectedSize}` : isBn ? 'সব সাইজ' : 'All'}
            </span>
          </div>
          <div className="grid grid-cols-5 gap-1 rounded-lg bg-[#FAF7F2] border border-[#E5DDD2] p-1">
            <button
              type="button"
              onClick={() => setSizeIdx(0)}
              className={`py-1.5 rounded-md text-[11px] font-semibold transition-all cursor-pointer ${
                sizeIdx === 0
                  ? 'bg-[#1E1815] text-white shadow-2xs'
                  : 'text-[#574B44] hover:text-[#8B223C]'
              }`}
            >
              {isBn ? 'সব' : 'All'}
            </button>
            {availableSizes.map((sz, i) => (
              <button
                key={sz}
                type="button"
                onClick={() => setSizeIdx(i + 1)}
                className={`py-1.5 rounded-md text-[11px] font-semibold transition-all cursor-pointer ${
                  sizeIdx === i + 1
                    ? 'bg-[#1E1815] text-white shadow-2xs'
                    : 'text-[#574B44] hover:text-[#8B223C]'
                }`}
              >
                {sz}
              </button>
            ))}
          </div>
          <p className="text-[10px] text-[#8E8178] mt-2">
            {isBn
              ? 'আনস্টিচড পোশাক সব সাইজের জন্যই দেখানো হয়।'
              : 'Unstitched suits appear for every size.'}
          </p>
        </div>
      )}

      {/* Clean Color Swatch Circles (No clunky slider!) */}
      {availableColors.length > 0 && (
        <div className="p-3.5 rounded-xl bg-white border border-[#E5DDD2]">
          <div className="flex items-center justify-between mb-2.5">
            <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#6B5E57]">
              {isBn ? 'রঙ' : 'Color'}
            </span>
            <span className="text-xs font-bold text-[#8B223C]">
              {selectedColor
                ? isBn
                  ? COLOR_SWATCHES[selectedColor]?.bn || selectedColor
                  : selectedColor
                : isBn
                ? 'সব রঙ'
                : 'All'}
            </span>
          </div>
          <div className="flex items-center justify-between gap-1.5 pt-0.5">
            <button
              type="button"
              onClick={() => setColorIdx(0)}
              title={isBn ? 'সব রঙ' : 'All Colors'}
              className={`w-6 h-6 rounded-full border transition-transform cursor-pointer ${
                colorIdx === 0
                  ? 'ring-2 ring-[#8B223C] ring-offset-2 scale-105 border-white'
                  : 'border-[#DDD3C5] hover:scale-110'
              }`}
              style={{
                background:
                  'conic-gradient(#D97296, #9E1F36, #E09432, #3B6E4C, #2E6295, #8A7B6E, #D97296)',
              }}
            />
            {availableColors.map((col, i) => (
              <button
                key={col}
                type="button"
                onClick={() => setColorIdx(i + 1)}
                title={isBn ? COLOR_SWATCHES[col]?.bn || col : col}
                className={`w-6 h-6 rounded-full border transition-transform cursor-pointer ${
                  colorIdx === i + 1
                    ? 'ring-2 ring-[#8B223C] ring-offset-2 scale-105 border-white'
                    : 'border-black/15 hover:scale-110'
                }`}
                style={{ backgroundColor: COLOR_SWATCHES[col]?.hex || '#8A7B6E' }}
              />
            ))}
          </div>
        </div>
      )}

      {/* Beauty Concerns */}
      {deptObj?.id === 'beauty' && (
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.15em] text-[#6B5E57] mb-2.5">
            {isBn ? 'ত্বক ও চুলের ধরন' : 'Skin & Hair Concern'}
          </p>
          <div className="space-y-2">
            {BEAUTIVA_CONCERNS.map((c) => (
              <label key={c.id} className="flex items-center gap-2.5 text-xs text-[#3B322C] cursor-pointer">
                <input
                  type="checkbox"
                  checked={selConcerns.includes(c.id)}
                  onChange={() => toggleArr(setSelConcerns, c.id)}
                  className="accent-[#8B223C] w-3.5 h-3.5"
                />
                <span>{isBn ? c.bn : c.en}</span>
              </label>
            ))}
          </div>
        </div>
      )}

      {/* Beauty Brands */}
      {availableBrands.length > 0 && (
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.15em] text-[#6B5E57] mb-2.5">
            {isBn ? 'ব্র্যান্ড' : 'Brand'}
          </p>
          <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
            {availableBrands.map((br) => (
              <label key={br} className="flex items-center gap-2.5 text-xs text-[#3B322C] cursor-pointer">
                <input
                  type="checkbox"
                  checked={selBrands.includes(br)}
                  onChange={() => toggleArr(setSelBrands, br)}
                  className="accent-[#8B223C] w-3.5 h-3.5"
                />
                <span>{br}</span>
              </label>
            ))}
          </div>
        </div>
      )}
    </div>
  );

  return (
    <div className="pb-20 lg:pb-12">
      {/* Department Editorial Header with Crisp Static HD Editorial Photo */}
      <div className="bg-gradient-to-r from-[#F6EFE5] via-[#FAF7F2] to-[#F3E9DD] text-[#1E1815] border-b border-[#E5DDD2] overflow-hidden">
        <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center">
            {/* Left: Breadcrumb, Title & Tagline */}
            <div className="lg:col-span-5">
              <div className="flex items-center gap-1.5 text-xs text-[#6B5E57] mb-2">
                <button
                  type="button"
                  onClick={() => navigate({ view: 'home' })}
                  className="hover:text-[#8B223C] transition-colors cursor-pointer"
                >
                  {isBn ? 'হোম' : 'Home'}
                </button>
                <ChevronRight className="w-3.5 h-3.5" />
                <span className="text-[#8B223C] font-semibold">
                  {isSearch
                    ? isBn
                      ? `খোঁজের ফলাফল: "${route.query}"`
                      : `Search: "${route.query}"`
                    : isBn
                    ? deptObj.nameBn
                    : deptObj.nameEn}
                </span>
              </div>

              {!isSearch && (
                <span className="text-[11px] uppercase tracking-[0.22em] text-[#8B223C] font-bold">
                  {deptObj.subBrand}
                </span>
              )}
              <h1 className="font-editorial text-3xl sm:text-5xl font-semibold text-[#1E1815] mt-1 leading-tight">
                {isSearch
                  ? isBn
                    ? `“${route.query}” এর ফলাফল`
                    : `Results for “${route.query}”`
                  : isBn
                  ? deptObj.nameBn
                  : deptObj.nameEn}
              </h1>
              {!isSearch && (
                <p className="text-sm text-[#574B44] mt-2 max-w-md leading-relaxed">
                  {isBn ? deptObj.taglineBn : deptObj.taglineEn}
                </p>
              )}

              <div className="mt-4 flex flex-wrap items-center gap-3">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/85 border border-[#E5DDD2] text-[11px] font-semibold text-[#4B413A]">
                  <Sparkles className="w-3 h-3 text-[#8B223C]" />
                  {baseProducts.length}{' '}
                  {isBn ? 'টি পণ্য স্টকে আছে' : baseProducts.length === 1 ? 'curated piece' : 'curated pieces'}
                </span>

                {deptObj?.id === 'beauty' && (
                  <button
                    type="button"
                    onClick={() => setShowRoutine((v) => !v)}
                    className="px-4 py-1.5 rounded-full bg-[#8B223C] hover:bg-[#6E182E] text-white text-xs font-semibold flex items-center gap-1.5 shadow-sm transition-all duration-200 hover:-translate-y-0.5 cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>
                      {showRoutine
                        ? isBn
                          ? 'রুটিন বিল্ডার বন্ধ করুন'
                          : 'Hide Routine Builder'
                        : isBn
                        ? 'স্কিনকেয়ার রুটিন বিল্ডার'
                        : 'Routine Builder'}
                    </span>
                  </button>
                )}
              </div>
            </div>

            {/* Right: One Bold Static HD Editorial Photograph (Aarong Flagship Look) */}
            <div className="lg:col-span-7">
              <div className="relative w-full h-[210px] sm:h-[260px] lg:h-[290px] rounded-2xl overflow-hidden border-2 border-white shadow-xl shadow-[#1E1815]/10 bg-[#EAE2D6]">
                <img
                  src={imgSrc(bannerImg)}
                  alt={isSearch ? 'Dress Up Collection' : deptObj.nameEn}
                  className={`w-full h-full object-cover ${
                    deptObj?.id === 'men'
                      ? 'object-[center_36%]'
                      : isPortraitBanner
                      ? 'object-[center_18%]'
                      : 'object-center'
                  }`}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 pt-6">
        {/* Interactive Beautiva Routine Builder */}
        {deptObj?.id === 'beauty' && showRoutine && (
          <div className="mb-8 rounded-2xl bg-white border border-[#E5DDD2] p-5 sm:p-7 shadow-sm animate-fade-up">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#ECE4D9]">
              <div>
                <span className="text-[10px] uppercase tracking-[0.2em] text-[#8B223C] font-bold">
                  {isBn ? 'বিউটিভা রুটিন বিল্ডার' : 'Beautiva Routine Builder'}
                </span>
                <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#1E1815]">
                  {isBn ? 'ধাপে ধাপে আপনার স্কিনকেয়ার রুটিন' : 'Build Your Step-by-Step Routine'}
                </h2>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div className="inline-flex rounded-full bg-[#F2ECE3] p-1">
                  <button
                    type="button"
                    onClick={() => setRoutineTime('am')}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1.5 cursor-pointer ${
                      routineTime === 'am' ? 'bg-[#1E1815] text-white' : 'text-[#6B5E57]'
                    }`}
                  >
                    <Sun className="w-3.5 h-3.5" />
                    {isBn ? 'সকাল (AM)' : 'Morning'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setRoutineTime('pm')}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1.5 cursor-pointer ${
                      routineTime === 'pm' ? 'bg-[#1E1815] text-white' : 'text-[#6B5E57]'
                    }`}
                  >
                    <Moon className="w-3.5 h-3.5" />
                    {isBn ? 'রাত (PM)' : 'Evening'}
                  </button>
                </div>

                <div className="flex gap-1.5">
                  {BEAUTIVA_SKIN_TYPES.map((sk) => (
                    <button
                      key={sk.id}
                      type="button"
                      onClick={() => setSkinType(sk.id)}
                      className={`px-3 py-1.5 rounded-full text-xs font-medium border cursor-pointer ${
                        skinType === sk.id
                          ? 'bg-[#8B223C] text-white border-[#8B223C]'
                          : 'bg-[#FAF7F2] border-[#E5DDD2] text-[#3B322C]'
                      }`}
                    >
                      {isBn ? sk.bn : sk.en}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mt-5">
              {routineSteps.map((st, idx) => {
                const opts = getStepOptions(st.cat);
                const key = `${routineTime}-${skinType}-${st.key}`;
                const selected = opts.find((o) => o.id === routinePicks[key]) || opts[0];
                return (
                  <div key={st.key} className="rounded-xl bg-[#FAF7F2] border border-[#E5DDD2] p-3.5">
                    <div className="flex items-center gap-2 mb-3">
                      <span className="w-6 h-6 rounded-full bg-[#1E1815] text-white text-xs font-bold flex items-center justify-center">
                        {idx + 1}
                      </span>
                      <span className="text-sm font-semibold text-[#1E1815]">
                        {isBn ? st.bn : st.en}
                      </span>
                    </div>
                    <div className="space-y-2">
                      {opts.map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() =>
                            setRoutinePicks((prev) => ({ ...prev, [key]: opt.id }))
                          }
                          className={`w-full p-2 rounded-lg border text-left flex items-center gap-2.5 transition-all cursor-pointer ${
                            selected?.id === opt.id
                              ? 'bg-white border-[#8B223C] ring-1 ring-[#8B223C]'
                              : 'bg-white/70 border-[#E5DDD2] hover:border-[#BEB3A7]'
                          }`}
                        >
                          <img
                            src={imgSrc(opt.img)}
                            alt={opt.name}
                            className="w-11 h-11 rounded-md object-cover shrink-0 bg-[#F2ECE3]"
                          />
                          <div className="min-w-0 flex-1">
                            <p className="text-[10px] font-semibold text-[#8B223C]">{opt.brand}</p>
                            <p className="text-xs font-medium text-[#1E1815] line-clamp-1">
                              {opt.name}
                            </p>
                            <p className="text-xs font-bold text-[#1E1815]">{formatTk(opt.price)}</p>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="mt-5 pt-4 border-t border-[#ECE4D9] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <p className="text-sm font-semibold text-[#1E1815]">
                  {isBn
                    ? `আপনার ${chosenRoutineProducts.length} ধাপের রুটিন · মোট ${formatTk(routineTotal)}`
                    : `Your ${chosenRoutineProducts.length}-Step Routine · ${formatTk(routineTotal)}`}
                </p>
                <p className="text-xs text-[#6B5E57]">
                  {isBn
                    ? 'এক ক্লিকেই পুরো রুটিন ব্যাগে যোগ করুন।'
                    : 'Add every selected step to your shopping bag in one click.'}
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  onAddMultipleToCart(
                    chosenRoutineProducts,
                    isBn
                      ? `রুটিনের ${chosenRoutineProducts.length}টি পণ্য ব্যাগে যোগ হয়েছে`
                      : `Added ${chosenRoutineProducts.length}-step routine to your bag`
                  )
                }
                className="px-6 py-3 rounded-full bg-[#1E1815] hover:bg-[#8B223C] text-white text-xs font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>{isBn ? 'পুরো রুটিন ব্যাগে যোগ করুন' : 'Add Full Routine to Bag'}</span>
              </button>
            </div>
          </div>
        )}

        {/* Category Bar — Pure Floating 12-Icon Logos for Women (Zero outer/inner boxes!), Pills for Others */}
        {!isSearch && deptObj.id === 'women' ? (
          <div className="grid grid-cols-4 sm:grid-cols-6 lg:grid-cols-12 gap-y-3 gap-x-2 mb-5">
            {WOMEN_EDIT_TYPES.map((t) => {
              const count = baseProducts.filter((p) => {
                if (t.id === 'all') return true;
                if (t.id === 'Hand embroidery') return p.tags.includes('emb');
                if (t.id === 'Unstitched') return p.stitchType === 'Unstitched';
                return p.category === t.id;
              }).length;
              const active = selectedSub === t.id;
              const isSig = t.id === 'Hand embroidery';
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setSelectedSub(t.id)}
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
                    className={`text-[10px] leading-none ${
                      active ? 'text-[#8B223C] font-semibold' : 'text-[#8E8178]'
                    }`}
                  >
                    ({count})
                  </span>
                </button>
              );
            })}
          </div>
        ) : (
          !isSearch &&
          deptObj.cats.length > 0 && (
            <div className="flex flex-nowrap lg:flex-wrap gap-2 overflow-x-auto no-scrollbar pb-4">
              <button
                type="button"
                onClick={() => setSelectedSub('all')}
                className={`px-4 py-2 rounded-full text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                  selectedSub === 'all'
                    ? 'bg-[#1E1815] text-white'
                    : 'bg-white border border-[#E5DDD2] text-[#3B322C] hover:border-[#8B223C]'
                }`}
              >
                {isBn ? 'সব' : 'All'} ({baseProducts.length})
              </button>
              {deptObj.cats.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedSub(cat)}
                  className={`px-4 py-2 rounded-full text-xs font-medium whitespace-nowrap transition-all cursor-pointer ${
                    selectedSub === cat
                      ? 'bg-[#8B223C] text-white'
                      : 'bg-white border border-[#E5DDD2] text-[#3B322C] hover:border-[#8B223C]'
                  }`}
                >
                  {isBn ? CAT_LABELS_BN[cat] || cat : cat}
                </button>
              ))}
            </div>
          )
        )}

        {/* Toolbar: Count, Mobile Filter Trigger & Sort */}
        <div className="flex items-center justify-between gap-3 py-3 border-y border-[#E5DDD2] mb-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileFilterOpen(true)}
              className="lg:hidden inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white border border-[#E5DDD2] text-xs font-semibold text-[#1E1815]"
            >
              <SlidersHorizontal className="w-3.5 h-3.5 text-[#8B223C]" />
              <span>{isBn ? 'ফিল্টার' : 'Filter'}</span>
              {activeFilterCount > 0 && (
                <span className="px-1.5 py-0.5 rounded-full bg-[#8B223C] text-white text-[10px]">
                  {activeFilterCount}
                </span>
              )}
            </button>
            <p className="text-xs sm:text-sm text-[#6B5E57]">
              <strong className="text-[#1E1815]">{filtered.length}</strong>{' '}
              {isBn ? 'টি পণ্য দেখানো হচ্ছে' : filtered.length === 1 ? 'product' : 'products'}
              {selectedSub.startsWith('con:') && (
                <span className="ml-2 inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#F7EAED] text-[#8B223C] text-xs font-semibold">
                  {BEAUTIVA_CONCERNS.find((c) => c.id === selectedSub.slice(4))?.en}
                  <button
                    type="button"
                    onClick={() => setSelectedSub('all')}
                    className="ml-1 cursor-pointer"
                  >
                    ×
                  </button>
                </span>
              )}
            </p>
          </div>

          <div className="flex items-center gap-2" ref={sortRef}>
            <span className="hidden sm:inline text-xs text-[#6B5E57]">
              {isBn ? 'সাজান:' : 'Sort by:'}
            </span>
            <div className="relative">
              <button
                type="button"
                onClick={() => setSortOpen((v) => !v)}
                aria-haspopup="listbox"
                aria-expanded={sortOpen}
                className={`inline-flex items-center justify-between gap-2.5 min-w-[148px] sm:min-w-[168px] px-3.5 py-2 rounded-xl bg-white border text-xs font-semibold text-[#1E1815] shadow-2xs transition-all duration-200 cursor-pointer ${
                  sortOpen
                    ? 'border-[#8B223C] ring-2 ring-[#8B223C]/15'
                    : 'border-[#DDD3C5] hover:border-[#8B223C]/60'
                }`}
              >
                <span className="truncate">{isBn ? activeSortObj.bn : activeSortObj.en}</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 text-[#6B5E57] shrink-0 transition-transform duration-200 ${
                    sortOpen ? 'rotate-180 text-[#8B223C]' : ''
                  }`}
                />
              </button>

              {sortOpen && (
                <div
                  role="listbox"
                  aria-label="Sort products"
                  className="absolute right-0 top-full mt-2 z-50 w-52 rounded-2xl bg-white border border-[#E5DDD2] shadow-xl shadow-[#1E1815]/12 p-1.5 animate-menu-content"
                >
                  {sortOptions.map((opt) => {
                    const selected = opt.value === sortBy;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        role="option"
                        aria-selected={selected}
                        onClick={() => {
                          setSortBy(opt.value);
                          setSortOpen(false);
                        }}
                        className={`w-full px-3 py-2 rounded-xl text-left text-xs flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                          selected
                            ? 'bg-[#F7EAED] text-[#8B223C] font-semibold'
                            : 'text-[#3B322C] hover:bg-[#FAF7F2] hover:text-[#1E1815] font-medium'
                        }`}
                      >
                        <span>{isBn ? opt.bn : opt.en}</span>
                        {selected && <Check className="w-3.5 h-3.5 text-[#8B223C] shrink-0" />}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Active Filter Chips Bar (#6 — one-tap removal right above the product grid!) */}
        {activeFilterCount > 0 && (
          <div className="flex flex-wrap items-center gap-2 mb-5">
            {inStockOnly && (
              <button
                type="button"
                onClick={() => setInStockOnly(false)}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F7EAED] text-[#8B223C] text-xs font-semibold cursor-pointer"
              >
                <span>{isBn ? 'শুধু স্টকে আছে' : 'In Stock Only'}</span>
                <X className="w-3 h-3" />
              </button>
            )}
            {onSaleOnly && (
              <button
                type="button"
                onClick={() => setOnSaleOnly(false)}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F7EAED] text-[#8B223C] text-xs font-semibold cursor-pointer"
              >
                <span>{isBn ? 'ছাড়ের পণ্য' : 'On Sale'}</span>
                <X className="w-3 h-3" />
              </button>
            )}
            {selectedSize && (
              <button
                type="button"
                onClick={() => setSizeIdx(0)}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F7EAED] text-[#8B223C] text-xs font-semibold cursor-pointer"
              >
                <span>{isBn ? `সাইজ ${selectedSize}` : `Size ${selectedSize}`}</span>
                <X className="w-3 h-3" />
              </button>
            )}
            {selectedColor && (
              <button
                type="button"
                onClick={() => setColorIdx(0)}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F7EAED] text-[#8B223C] text-xs font-semibold cursor-pointer"
              >
                <span>{isBn ? COLOR_SWATCHES[selectedColor]?.bn || selectedColor : selectedColor}</span>
                <X className="w-3 h-3" />
              </button>
            )}
            {maxPrice !== null && maxPrice < priceBounds.max && (
              <button
                type="button"
                onClick={() => setMaxPrice(null)}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F7EAED] text-[#8B223C] text-xs font-semibold cursor-pointer"
              >
                <span>{isBn ? `সর্বোচ্চ ${formatTk(maxPrice)}` : `Up to ${formatTk(maxPrice)}`}</span>
                <X className="w-3 h-3" />
              </button>
            )}
            {selBrands.map((br) => (
              <button
                key={br}
                type="button"
                onClick={() => toggleArr(setSelBrands, br)}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F7EAED] text-[#8B223C] text-xs font-semibold cursor-pointer"
              >
                <span>{br}</span>
                <X className="w-3 h-3" />
              </button>
            ))}
            {selConcerns.map((cid) => (
              <button
                key={cid}
                type="button"
                onClick={() => toggleArr(setSelConcerns, cid)}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F7EAED] text-[#8B223C] text-xs font-semibold cursor-pointer"
              >
                <span>{BEAUTIVA_CONCERNS.find((c) => c.id === cid)?.en || cid}</span>
                <X className="w-3 h-3" />
              </button>
            ))}
            <button
              type="button"
              onClick={resetFilters}
              className="text-xs font-semibold text-[#6B5E57] hover:text-[#8B223C] underline ml-1 cursor-pointer"
            >
              {isBn ? 'সব মুছুন' : 'Clear All'}
            </button>
          </div>
        )}

        {/* Main Grid with Desktop Faceted Sidebar */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <aside className="hidden lg:block lg:col-span-3">
            <div className="sticky top-28 p-5 rounded-2xl bg-[#F2ECE3]/65 border border-[#E5DDD2]">
              {filterPanelContent}
            </div>
          </aside>

          <div className="lg:col-span-9">
            {filtered.length > 0 ? (
              <>
                <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-3.5 sm:gap-4">
                  {visibleProducts.map((p) => (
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

                {/* Smooth Load More Pagination */}
                {visibleCount < filtered.length && (
                  <div className="mt-10 flex flex-col items-center gap-3">
                    <p className="text-xs text-[#6B5E57]">
                      {isBn
                        ? `${filtered.length}টি পণ্যের মধ্যে ${visibleProducts.length}টি দেখানো হচ্ছে`
                        : `Showing ${visibleProducts.length} of ${filtered.length} products`}
                    </p>
                    <div className="w-48 h-1 rounded-full bg-[#E5DDD2] overflow-hidden">
                      <div
                        className="h-full bg-[#8B223C] rounded-full transition-all duration-300"
                        style={{
                          width: `${Math.min(100, Math.round((visibleProducts.length / filtered.length) * 100))}%`,
                        }}
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => setVisibleCount((c) => c + 24)}
                      className="mt-1 px-8 py-3 rounded-full bg-[#1E1815] hover:bg-[#8B223C] text-white text-xs sm:text-sm font-semibold tracking-wide transition-all duration-200 hover:-translate-y-0.5 shadow-sm cursor-pointer"
                    >
                      {isBn
                        ? `আরও ${Math.min(24, filtered.length - visibleCount)}টি পণ্য দেখুন`
                        : `Load ${Math.min(24, filtered.length - visibleCount)} More Products`}
                    </button>
                  </div>
                )}
              </>
            ) : (
              <div className="py-16 px-6 text-center rounded-2xl bg-white border border-[#E5DDD2]">
                <p className="font-editorial text-2xl font-semibold text-[#1E1815] mb-2">
                  {isBn ? 'কোনো পণ্য পাওয়া যায়নি' : 'No matching pieces found'}
                </p>
                <p className="text-xs sm:text-sm text-[#6B5E57] mb-5">
                  {isBn
                    ? 'ফিল্টারগুলো পরিবর্তন করে আবার চেষ্টা করুন।'
                    : 'Try clearing one or more filters to see the full collection.'}
                </p>
                <button
                  type="button"
                  onClick={resetFilters}
                  className="px-6 py-2.5 rounded-full bg-[#1E1815] text-white text-xs font-semibold cursor-pointer"
                >
                  {isBn ? 'সব ফিল্টার মুছুন' : 'Reset All Filters'}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Filter Sheet (portaled to document.body so it always fills the true viewport!) */}
      {mobileFilterOpen &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Filter Products"
            className="fixed inset-0 z-[70] bg-[#1E1815]/55 backdrop-blur-xs lg:hidden flex justify-end animate-backdrop"
            onClick={() => setMobileFilterOpen(false)}
          >
            <div
              className="w-[88vw] max-w-sm bg-[#FAF7F2] h-[100dvh] flex flex-col shadow-2xl animate-slide-right"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="px-5 py-4 border-b border-[#E5DDD2] bg-white flex items-center justify-between shrink-0">
                <span className="font-semibold text-sm text-[#1E1815]">
                  {isBn ? 'ফিল্টার' : 'Filter Products'}
                </span>
                <button
                  type="button"
                  onClick={() => setMobileFilterOpen(false)}
                  aria-label="Close filters"
                  className="p-1.5 rounded-full hover:bg-[#F2ECE3] cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto p-5">{filterPanelContent}</div>
              <div className="p-4 border-t border-[#E5DDD2] bg-white shrink-0">
                <button
                  type="button"
                  onClick={() => setMobileFilterOpen(false)}
                  className="w-full py-3 rounded-full bg-[#1E1815] text-white text-xs font-semibold cursor-pointer"
                >
                  {isBn
                    ? `${filtered.length}টি পণ্য দেখুন`
                    : `Show ${filtered.length} Products`}
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
