import React, { useState, useEffect, useMemo } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Heart,
  Minus,
  Plus,
  Ruler,
  ShieldCheck,
  ShoppingBag,
  Star,
  Truck,
  RefreshCw,
  CheckCircle2,
  Share2,
  ZoomIn,
} from 'lucide-react';
import { DEPARTMENTS, STORE_INFO } from '../data/storeConfig';
import {
  discountPct,
  formatTk,
  getEffectivePrice,
  imgSrc,
  loadProductDetails,
} from '../utils/storeHelpers';
import ProductCard from './ProductCard';
import VariantSelector from './VariantSelector';

export default function ProductDetailView({
  product,
  catalog,
  offers,
  lang,
  wishlist,
  navigate,
  onToggleWish,
  onAddToCart,
  onOpenQuickView,
  onOpenProduct,
  onOpenSizeGuide,
  onNotifyToast,
}) {
  const isBn = lang === 'bn';
  const [details, setDetails] = useState(null);
  const [selectedOpt, setSelectedOpt] = useState('');
  const [selectedPrice, setSelectedPrice] = useState(null);
  const [selectedOldPrice, setSelectedOldPrice] = useState(null);
  const [activeImg, setActiveImg] = useState(product.img);
  const [qty, setQty] = useState(1);
  const [activeTab, setActiveTab] = useState('desc');
  const [zoomed, setZoomed] = useState(false);

  useEffect(() => {
    setSelectedOpt('');
    setSelectedPrice(null);
    setSelectedOldPrice(null);
    setActiveImg(product.img);
    setQty(1);
    setActiveTab('desc');
    setZoomed(false);
    let mounted = true;
    loadProductDetails().then((all) => {
      if (!mounted) return;
      setDetails(all[product.id] || null);
    });
    return () => {
      mounted = false;
    };
  }, [product.id, product.img]);

  const gallery = useMemo(() => {
    const raw = details?.gallery?.length ? details.gallery : [product.img];
    const uniq = [...new Set(raw.filter(Boolean))];
    if (activeImg && !uniq.includes(activeImg)) uniq.unshift(activeImg);
    return uniq;
  }, [details, product.img, activeImg]);

  const activeGalleryIdx = Math.max(0, gallery.indexOf(activeImg));
  const stepGallery = (dir) => {
    if (gallery.length <= 1) return;
    const nextIdx = (activeGalleryIdx + dir + gallery.length) % gallery.length;
    setActiveImg(gallery[nextIdx]);
    setZoomed(false);
  };

  const deptObj = DEPARTMENTS.find((d) => d.id === product.dept) || DEPARTMENTS[0];
  const eff = getEffectivePrice(product, offers);

  const displayPrice = selectedPrice || eff.price;
  const displayOldPrice = selectedOldPrice ?? eff.oldPrice;
  const pct = discountPct(displayPrice, displayOldPrice);

  const related = catalog
    .filter((p) => p.dept === product.dept && p.id !== product.id)
    .sort((a, b) => Number(b.category === product.category) - Number(a.category === product.category))
    .slice(0, 8);

  const handleAdd = () => {
    onAddToCart(product, selectedOpt, displayPrice, qty);
  };

  const handleShare = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href).catch(() => {});
    }
    onNotifyToast(isBn ? 'পণ্যের লিংক কপি করা হয়েছে' : 'Product link copied to clipboard');
  };

  const isPortrait = !product.square;

  return (
    <div className="pb-20 lg:pb-16">
      <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 pt-6">
        {/* Breadcrumb (single scrollable line on mobile, normal wrap on desktop) */}
        <nav className="flex items-center flex-nowrap sm:flex-wrap overflow-x-auto no-scrollbar whitespace-nowrap gap-1.5 text-xs text-[#6B5E57] mb-5 sm:mb-6">
          <button
            type="button"
            onClick={() => navigate({ view: 'home' })}
            className="hover:text-[#8B223C] shrink-0 cursor-pointer"
          >
            {isBn ? 'হোম' : 'Home'}
          </button>
          <ChevronRight className="w-3.5 h-3.5 shrink-0" />
          <button
            type="button"
            onClick={() => navigate({ view: 'dept', dept: deptObj.id, sub: 'all' })}
            className="hover:text-[#8B223C] shrink-0 cursor-pointer"
          >
            {isBn ? deptObj.nameBn : deptObj.nameEn}
          </button>
          <ChevronRight className="w-3.5 h-3.5 shrink-0" />
          <button
            type="button"
            onClick={() => navigate({ view: 'dept', dept: deptObj.id, sub: product.category })}
            className="hover:text-[#8B223C] shrink-0 cursor-pointer"
          >
            {product.category}
          </button>
          <ChevronRight className="w-3.5 h-3.5 shrink-0" />
          <span className="text-[#1E1815] font-medium truncate max-w-[180px] sm:max-w-[240px]">{product.name}</span>
        </nav>

        {/* Main 2-Column Editorial Product Showcase (Compact image frame so photos stay crisp!) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Left: Interactive Multi-Photo Gallery with Zoom & Variant Photo Sync */}
          <div className="lg:col-span-5 flex flex-col items-center">
            <div
              onClick={() => setZoomed((z) => !z)}
              className={`relative w-full max-w-[440px] rounded-2xl overflow-hidden border border-[#E5DDD2] cursor-zoom-in group ${
                isPortrait
                  ? 'aspect-[4/4.8] bg-[#F4EFE7]'
                  : 'aspect-square bg-white p-5 keep-light-frame'
              }`}
            >
              <img
                key={activeImg}
                src={imgSrc(activeImg || product.img)}
                alt={product.name}
                className={`w-full h-full animate-page-in transition-transform duration-500 ${
                  isPortrait
                    ? 'object-cover object-top'
                    : 'object-contain object-center'
                } ${zoomed ? 'scale-150 cursor-zoom-out' : 'group-hover:scale-103'}`}
              />

              {/* Prev / Next Gallery Arrows */}
              {gallery.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      stepGallery(-1);
                    }}
                    aria-label="Previous photo"
                    className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/90 hover:bg-[#1E1815] text-[#1E1815] hover:text-white border border-[#E5DDD2] shadow-md flex items-center justify-center transition-all duration-200 cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      stepGallery(1);
                    }}
                    aria-label="Next photo"
                    className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/90 hover:bg-[#1E1815] text-[#1E1815] hover:text-white border border-[#E5DDD2] shadow-md flex items-center justify-center transition-all duration-200 cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                  <span className="absolute bottom-3.5 left-3.5 px-2.5 py-1 rounded-full bg-[#1E1815]/80 text-white text-[11px] font-semibold tabular-nums backdrop-blur-xs">
                    {activeGalleryIdx + 1} / {gallery.length}
                  </span>
                </>
              )}

              <span className="absolute bottom-3.5 right-3.5 px-3 py-1.5 rounded-full bg-white/95 border border-[#E5DDD2] text-[#1E1815] text-[11px] font-medium flex items-center gap-1.5 shadow-sm">
                <ZoomIn className="w-3.5 h-3.5" />
                <span>{zoomed ? (isBn ? 'সাধারণ ভিউ' : 'Reset Zoom') : isBn ? 'জুম করুন' : 'Tap to Zoom'}</span>
              </span>
              {pct >= 5 && (
                <span className="absolute top-3.5 left-3.5 px-3 py-1 rounded-full bg-[#8B223C] text-white text-xs font-semibold">
                  {isBn ? `${pct}% ছাড়` : `Save ${pct}%`}
                </span>
              )}
            </div>

            {/* Thumbnail Strip (when multiple photos exist) */}
            {gallery.length > 1 && (
              <div className="w-full max-w-[440px] mt-3 flex gap-2.5 overflow-x-auto no-scrollbar pb-1">
                {gallery.map((gImg, idx) => {
                  const isCurr = gImg === activeImg;
                  return (
                    <button
                      key={`${gImg}-${idx}`}
                      type="button"
                      onClick={() => {
                        setActiveImg(gImg);
                        setZoomed(false);
                      }}
                      aria-label={`View photo ${idx + 1}`}
                      className={`shrink-0 rounded-xl overflow-hidden border-2 transition-all duration-200 cursor-pointer ${
                        isPortrait ? 'w-16 h-20 bg-[#F4EFE7]' : 'w-16 h-16 bg-white p-1 keep-light-frame'
                      } ${
                        isCurr
                          ? 'border-[#8B223C] ring-2 ring-[#8B223C]/25 scale-[1.03]'
                          : 'border-[#E5DDD2] opacity-75 hover:opacity-100 hover:border-[#BEB3A7]'
                      }`}
                    >
                      <img
                        src={imgSrc(gImg)}
                        alt={`${product.name} view ${idx + 1}`}
                        loading="lazy"
                        className={`w-full h-full ${
                          isPortrait ? 'object-cover object-top' : 'object-contain object-center'
                        }`}
                      />
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Right: Purchase & Details Column */}
          <div className="lg:col-span-7 flex flex-col">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#8B223C]">
                {product.brand}
              </span>
              <div className="flex items-center gap-1.5 text-xs">
                <Star className="w-4 h-4 fill-[#B0843B] text-[#B0843B]" />
                <span className="font-semibold text-[#1E1815]">{product.rating}</span>
                <span className="text-[#6B5E57]">
                  ({product.reviews} {isBn ? 'রিভিউ' : 'reviews'})
                </span>
              </div>
            </div>

            <h1 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#1E1815] mt-2 leading-tight">
              {product.name}
            </h1>

            {product.bn && (
              <p className="text-base text-[#6B5E57] mt-1">{product.bn}</p>
            )}

            <div className="flex items-center gap-3 mt-3 text-xs text-[#6B5E57]">
              <span>{product.category}</span>
              {details?.sku && (
                <>
                  <span>·</span>
                  <span className="font-mono text-[11px]">SKU: {details.sku}</span>
                </>
              )}
              <span>·</span>
              {product.outOfStock ? (
                <span className="text-[#8B223C] font-semibold">
                  {isBn ? 'স্টকে নেই (শীঘ্রই আসছে)' : 'Currently Restocking'}
                </span>
              ) : (
                <span className="text-[#2E6B47] font-semibold inline-flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  {isBn ? 'স্টকে আছে' : 'In Stock · Ready to Ship'}
                </span>
              )}
            </div>

            {/* Price Block */}
            <div className="mt-5 pb-5 border-b border-[#E5DDD2] flex items-baseline gap-3">
              <span className="text-2xl sm:text-3xl font-bold text-[#1E1815] tabular-nums">
                {formatTk(displayPrice)}
              </span>
              {displayOldPrice && displayOldPrice > displayPrice && (
                <span className="text-base text-[#9C8E84] line-through tabular-nums">
                  {formatTk(displayOldPrice)}
                </span>
              )}
              {eff.offerTag === 'BOGO' && (
                <span className="px-2.5 py-1 rounded-full bg-[#1E1815] text-white text-[11px] font-semibold">
                  {isBn ? 'বাই ১ গেট ১ ফ্রি' : 'Buy 1 Get 1 Free'}
                </span>
              )}
            </div>

            {/* Color Swatches & Unified Segmented Size Bar (syncs live with gallery photo!) */}
            <div className="mt-5">
              <VariantSelector
                product={product}
                details={details}
                effPrice={eff.price}
                effOldPrice={eff.oldPrice}
                lang={lang}
                onSelect={(optLabel, p, o, variantImg) => {
                  setSelectedOpt(optLabel);
                  setSelectedPrice(p);
                  setSelectedOldPrice(o);
                  if (variantImg) {
                    setActiveImg(variantImg);
                    setZoomed(false);
                  }
                }}
                onOpenSizeGuide={onOpenSizeGuide}
              />
            </div>

            {/* Quantity & Primary CTAs (Clean stacked 1-line CTA on mobile, exact inline row on sm+/desktop!) */}
            <div className="mt-6 flex flex-wrap items-center gap-2.5 sm:gap-3">
              <div className="flex items-center justify-between sm:justify-start gap-2.5 w-full sm:w-auto sm:contents">
                <div className="inline-flex items-center rounded-full border border-[#DDD3C5] bg-white px-1 py-1 sm:order-1">
                  <button
                    type="button"
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                    className="w-9 h-9 rounded-full hover:bg-[#F2ECE3] flex items-center justify-center cursor-pointer"
                    aria-label="Decrease quantity"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="w-10 text-center text-sm font-semibold tabular-nums">{qty}</span>
                  <button
                    type="button"
                    onClick={() => setQty((q) => Math.min(20, q + 1))}
                    className="w-9 h-9 rounded-full hover:bg-[#F2ECE3] flex items-center justify-center cursor-pointer"
                    aria-label="Increase quantity"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>

                <div className="flex items-center gap-2 sm:contents">
                  <button
                    type="button"
                    onClick={() => onToggleWish(product)}
                    aria-label="Save to wishlist"
                    className={`w-11 h-11 sm:w-12 sm:h-12 rounded-full border flex items-center justify-center transition-colors cursor-pointer sm:order-3 ${
                      wishlist.has(product.id)
                        ? 'bg-[#F7EAED] border-[#8B223C] text-[#8B223C]'
                        : 'bg-white border-[#DDD3C5] text-[#1E1815] hover:border-[#8B223C]'
                    }`}
                  >
                    <Heart className={`w-5 h-5 ${wishlist.has(product.id) ? 'fill-current' : ''}`} />
                  </button>

                  <button
                    type="button"
                    onClick={handleShare}
                    aria-label="Share product"
                    className="w-11 h-11 sm:w-12 sm:h-12 rounded-full border border-[#DDD3C5] bg-white hover:border-[#8B223C] text-[#1E1815] flex items-center justify-center transition-colors cursor-pointer sm:order-4"
                  >
                    <Share2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <button
                type="button"
                disabled={product.outOfStock}
                onClick={handleAdd}
                className="w-full sm:w-auto sm:flex-1 sm:min-w-[200px] sm:order-2 py-3.5 px-6 rounded-full bg-[#8B223C] hover:bg-[#6E182E] disabled:bg-[#BEB3A7] text-white text-sm font-semibold tracking-wide whitespace-nowrap flex items-center justify-center gap-2 shadow-lg shadow-[#8B223C]/20 transition-colors cursor-pointer"
              >
                <ShoppingBag className="w-4 h-4 shrink-0" />
                <span>
                  {product.outOfStock
                    ? isBn
                      ? 'স্টকে নেই'
                      : 'Currently Out of Stock'
                    : isBn
                    ? `ব্যাগে যোগ করুন · ${formatTk(displayPrice * qty)}`
                    : `Add to Bag · ${formatTk(displayPrice * qty)}`}
                </span>
              </button>
            </div>

            {/* Trust Micro-Cards */}
            <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-2.5 p-4 rounded-2xl bg-[#F2ECE3]/75 border border-[#E5DDD2] text-xs">
              <div className="flex items-start gap-2">
                <Truck className="w-4 h-4 text-[#8B223C] shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-[#1E1815]">
                    {isBn ? 'দ্রুত ডেলিভারি' : '1–2 Days Dhaka'}
                  </p>
                  <p className="text-[11px] text-[#6B5E57]">৳ 60 Dhaka · ৳ 120 BD</p>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <ShieldCheck className="w-4 h-4 text-[#8B223C] shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-[#1E1815]">
                    {isBn ? 'ক্যাশ অন ডেলিভারি' : 'COD · bKash · Nagad'}
                  </p>
                  <p className="text-[11px] text-[#6B5E57]">
                    {isBn ? '১০০% অরিজিনাল' : '100% Authentic'}
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <RefreshCw className="w-4 h-4 text-[#8B223C] shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-[#1E1815]">
                    {isBn ? '৭ দিনের এক্সচেঞ্জ' : '7-Day Exchange'}
                  </p>
                  <p className="text-[11px] text-[#6B5E57]">
                    {isBn ? 'সহজ রিটার্ন সুবিধা' : 'Hassle-free support'}
                  </p>
                </div>
              </div>
            </div>

            {/* Clean Structured Tabs (single horizontal line on mobile, unchanged on desktop) */}
            <div className="mt-7">
              <div className="flex gap-3 sm:gap-5 border-b border-[#E5DDD2] overflow-x-auto no-scrollbar">
                {[
                  { id: 'desc', en: 'Details & Story', bn: 'বিবরণ ও বৈশিষ্ট্য' },
                  { id: 'use', en: 'Specifications & Care', bn: 'স্পেসিফিকেশন ও যত্ন' },
                  { id: 'ship', en: 'Delivery & Returns', bn: 'ডেলিভারি ও রিটার্ন' },
                ].map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setActiveTab(t.id)}
                    className={`pb-3 text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 border-b-2 transition-colors cursor-pointer ${
                      activeTab === t.id
                        ? 'border-[#8B223C] text-[#8B223C]'
                        : 'border-transparent text-[#6B5E57] hover:text-[#1E1815]'
                    }`}
                  >
                    {isBn ? t.bn : t.en}
                  </button>
                ))}
              </div>

              <div className="pt-4 text-sm text-[#3B322C] leading-relaxed space-y-3">
                {activeTab === 'desc' && (
                  <>
                    <p>
                      {details?.sum ||
                        `${product.name} from ${product.brand}. Carefully curated and quality-checked by Dress Up Group in Dhaka.`}
                    </p>
                    {details?.more?.length > 0 && (
                      <ul className="space-y-1.5 list-disc pl-5 text-xs sm:text-sm text-[#4B413A]">
                        {details.more.slice(0, 8).map((line, idx) => (
                          <li key={idx}>{line}</li>
                        ))}
                      </ul>
                    )}
                    {product.wcTags?.length > 0 && (
                      <div className="pt-3 flex flex-wrap items-center gap-1.5">
                        <span className="text-[11px] font-semibold uppercase tracking-wider text-[#6B5E57] mr-1">
                          {isBn ? 'ট্যাগ:' : 'Tags:'}
                        </span>
                        {product.wcTags.slice(0, 12).map((tag) => (
                          <button
                            key={tag}
                            type="button"
                            onClick={() => navigate({ view: 'search', query: tag })}
                            className="px-2.5 py-1 rounded-full bg-[#F2ECE3] hover:bg-[#8B223C] text-[#4B413A] hover:text-white text-[11px] font-medium transition-colors cursor-pointer"
                          >
                            #{tag}
                          </button>
                        ))}
                      </div>
                    )}
                  </>
                )}

                {activeTab === 'use' && (
                  <div className="space-y-3">
                    {product.use && (
                      <div className="p-3.5 rounded-xl bg-white border border-[#E5DDD2]">
                        <p className="text-xs font-bold uppercase tracking-wider text-[#8B223C] mb-1">
                          {isBn ? 'ব্যবহারের নিয়ম' : 'How to Use'}
                        </p>
                        <p className="text-xs sm:text-sm">{product.use}</p>
                      </div>
                    )}
                    {product.care && (
                      <div className="p-3.5 rounded-xl bg-[#F7EAED]/60 border border-[#8B223C]/20">
                        <p className="text-xs font-bold uppercase tracking-wider text-[#8B223C] mb-1">
                          {isBn ? 'সতর্কতা' : 'Care Note'}
                        </p>
                        <p className="text-xs sm:text-sm">{product.care}</p>
                      </div>
                    )}
                    {details?.spec?.length > 0 && (
                      <dl className="divide-y divide-[#ECE4D9] border border-[#E5DDD2] rounded-xl bg-white overflow-hidden">
                        {details.spec.map(([k, v], i) => (
                          <div key={i} className="grid grid-cols-3 px-4 py-2.5 text-xs">
                            <dt className="font-semibold text-[#6B5E57]">{k}</dt>
                            <dd className="col-span-2 text-[#1E1815]">{v}</dd>
                          </div>
                        ))}
                      </dl>
                    )}
                    {!product.use && !details?.spec?.length && (
                      <p className="text-xs text-[#6B5E57]">
                        {isBn
                          ? 'হালকা ডিটারজেন্টে হাতে ধুয়ে ছায়ায় শুকান।'
                          : 'Gentle hand wash recommended. Dry in shade to preserve color and embroidery.'}
                      </p>
                    )}
                  </div>
                )}

                {activeTab === 'ship' && (
                  <div className="space-y-2.5 text-xs sm:text-sm">
                    <p>
                      <strong>{isBn ? 'ঢাকার ভেতরে:' : 'Inside Dhaka:'}</strong>{' '}
                      {isBn ? '১–২ কার্যদিবস · ৳ ৬০' : '1–2 business days · ৳ 60'}
                    </p>
                    <p>
                      <strong>{isBn ? 'ঢাকার বাইরে:' : 'Outside Dhaka:'}</strong>{' '}
                      {isBn ? '৩–৫ কার্যদিবস · ৳ ১২০' : '3–5 business days · ৳ 120'}
                    </p>
                    <p>
                      <strong>{isBn ? 'ফ্রি ডেলিভারি:' : 'Free Shipping:'}</strong>{' '}
                      {isBn ? '৳ ৩,০০০ বা তার বেশি অর্ডারে' : 'Automatically applied on orders over ৳ 3,000'}
                    </p>
                    <p>
                      <strong>{isBn ? 'এক্সচেঞ্জ ও রিটার্ন:' : 'Returns:'}</strong>{' '}
                      {isBn ? STORE_INFO.returnPolicy.bn : STORE_INFO.returnPolicy.en}
                    </p>
                    <p className="text-[#6B5E57]">
                      {isBn ? 'শোরুম:' : 'Flagship Showroom:'}{' '}
                      {isBn ? STORE_INFO.showroom.bn : STORE_INFO.showroom.en} ({STORE_INFO.showroom.hoursEn})
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Related Products */}
        {related.length > 0 && (
          <section className="mt-16 pt-12 border-t border-[#E5DDD2]">
            <div className="flex items-end justify-between mb-6">
              <div>
                <span className="text-[11px] uppercase tracking-[0.2em] text-[#8B223C] font-semibold">
                  {isBn ? 'একই বিভাগ থেকে' : 'Complete the Look'}
                </span>
                <h2 className="font-editorial text-3xl font-semibold text-[#1E1815] mt-1">
                  {isBn ? 'আপনার আরও পছন্দ হতে পারে' : 'You May Also Like'}
                </h2>
              </div>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-5">
              {related.map((p) => (
                <ProductCard
                  key={p.id}
                  product={p}
                  offers={offers}
                  lang={lang}
                  isWished={wishlist.has(p.id)}
                  onToggleWish={onToggleWish}
                  onQuickAdd={(prod, opt, price) => onAddToCart(prod, opt, price, 1)}
                  onOpenQuickView={onOpenQuickView}
                  onOpenProduct={onOpenProduct}
                />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
