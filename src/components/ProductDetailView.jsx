import React, { useState, useEffect, useMemo, useRef } from 'react';
import { createPortal } from 'react-dom';
import {
  Bell,
  ChevronLeft,
  ChevronRight,
  Expand,
  Heart,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Star,
  Truck,
  RefreshCw,
  CheckCircle2,
  Share2,
  X,
  ZoomIn,
  ZoomOut,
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

const RESTOCK_KEY = 'dressup_restock_alerts_v1';
const REVIEWS_KEY = 'dressup_user_reviews_v1';

function readLocal(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

/**
 * Parse raw WooCommerce measurement bullets (e.g. "SIZE BUST WAIST LENGTH", "36 36\" 32\" 50\"")
 * into clean bullet lines + structured HTML table rows!
 */
function parseDescriptionLines(lines = []) {
  const bullets = [];
  const tableRows = [];

  for (const raw of lines) {
    const line = String(raw || '').trim();
    if (!line) continue;

    // Detect measurement header row (e.g. "SIZE BUST WAIST LENGTH" or "Size Chest Length Shoulder")
    const isHeader =
      /^(size|body\s*size)\b/i.test(line) &&
      /(bust|chest|waist|hip|length|shoulder|sleeve)/i.test(line) &&
      line.split(/\s+/).length >= 3 &&
      line.split(/\s+/).length <= 8;

    // Detect measurement numeric row (e.g. "36 36\" 32\" 50\"" or "40 40 36 44")
    const isDataRow =
      /^(?:3[468]|4[02468]|5[024]|xs|s|m|l|xl|xxl|2xl|3xl)\s+(?:\d{2}(?:\.\d+)?["”']?(?:\s*[-–]\s*\d{2}["”']?)?\s*){2,}/i.test(
        line
      );

    if (isHeader) {
      const cells = line.split(/\s{2,}|\t|\s+(?=[A-Z])/).filter(Boolean);
      tableRows.push({ isHeader: true, cells: cells.length >= 3 ? cells : line.split(/\s+/) });
    } else if (isDataRow) {
      tableRows.push({ isHeader: false, cells: line.split(/\s+/) });
    } else {
      bullets.push(line);
    }
  }

  return { bullets, tableRows: tableRows.length >= 2 ? tableRows : [] };
}

function buildSeedReviews(product) {
  const reviewers = [
    { name: 'Farhana Rahman', city: 'Dhanmondi, Dhaka', date: 'Dec 2026' },
    { name: 'Nusrat Jahan', city: 'Uttara, Dhaka', date: 'Dec 2026' },
    { name: 'Tasnim Chowdhury', city: 'Chattogram', date: 'Nov 2026' },
    { name: 'Maliha Kabir', city: 'Banani, Dhaka', date: 'Nov 2026' },
  ];
  let hash = 0;
  for (let i = 0; i < product.id.length; i++) hash = (hash * 31 + product.id.charCodeAt(i)) >>> 0;
  const pick1 = reviewers[hash % reviewers.length];
  const pick2 = reviewers[(hash + 1) % reviewers.length];

  const fashion = product.dept === 'women' || product.dept === 'men';
  const beauty = product.dept === 'beauty' || product.dept === 'natural';

  return [
    {
      id: `${product.id}-seed-1`,
      ...pick1,
      rating: 5,
      verified: true,
      text: fashion
        ? `Fabric quality and finishing on ${product.name} are genuinely neat — fits true to the size guide and arrived inside Dhaka within 24 hours.`
        : beauty
        ? `100% authentic sealed packaging for ${product.name}. Already seeing great results after a week of daily use.`
        : `Carefully packed and exactly as pictured. Great quality from ${product.brand}, will definitely reorder from Dress Up.`,
    },
    {
      id: `${product.id}-seed-2`,
      ...pick2,
      rating: product.rating >= 4.8 ? 5 : 4,
      verified: true,
      text: fashion
        ? `Colors match the photos accurately and stitching is clean. Ordered along with pantry essentials in a single delivery.`
        : `Prompt delivery and genuine product. Very happy with the value for money.`,
    },
  ];
}

export default function ProductDetailView({
  product,
  catalog,
  offers,
  lang,
  wishlist,
  recentlyViewedIds = [],
  navigate,
  onToggleWish,
  onAddToCart,
  onAddMultipleToCart,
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

  // Fullscreen Lightbox Gallery state (#5)
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxZoomed, setLightboxZoomed] = useState(false);
  const touchStartX = useRef(null);

  // Sticky Mobile Add-to-Bag bar observer (#1)
  const mainCtaRef = useRef(null);
  const tabsRef = useRef(null);
  const [showStickyCta, setShowStickyCta] = useState(false);

  // Back-in-Stock Notify Me state (#2)
  const [restockPhone, setRestockPhone] = useState('');
  const [restockSaved, setRestockSaved] = useState(() => {
    const map = readLocal(RESTOCK_KEY, {});
    return map[product.id] || '';
  });

  // Per-Product Interactive Reviews state (#9)
  const [userReviews, setUserReviews] = useState(() => {
    const all = readLocal(REVIEWS_KEY, {});
    return all[product.id] || [];
  });
  const [revName, setRevName] = useState('');
  const [revRating, setRevRating] = useState(5);
  const [revText, setRevText] = useState('');

  useEffect(() => {
    setSelectedOpt('');
    setSelectedPrice(null);
    setSelectedOldPrice(null);
    setActiveImg(product.img);
    setQty(1);
    setActiveTab('desc');
    setLightboxOpen(false);
    setLightboxZoomed(false);
    setRestockPhone('');
    setRestockSaved(readLocal(RESTOCK_KEY, {})[product.id] || '');
    setUserReviews(readLocal(REVIEWS_KEY, {})[product.id] || []);
    setRevName('');
    setRevRating(5);
    setRevText('');

    let mounted = true;
    loadProductDetails().then((all) => {
      if (!mounted) return;
      setDetails(all[product.id] || null);
    });
    return () => {
      mounted = false;
    };
  }, [product.id, product.img]);

  // Observe main CTA visibility for sticky mobile Add-to-Bag bar (#1)
  useEffect(() => {
    const el = mainCtaRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const obs = new IntersectionObserver(
      ([entry]) => setShowStickyCta(!entry.isIntersecting),
      { threshold: 0.1 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [product.id]);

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
    setLightboxZoomed(false);
  };

  // Keyboard arrows + Escape inside Fullscreen Lightbox (#5)
  useEffect(() => {
    if (!lightboxOpen) return;
    const onKey = (e) => {
      if (e.key === 'Escape') setLightboxOpen(false);
      else if (e.key === 'ArrowRight') stepGallery(1);
      else if (e.key === 'ArrowLeft') stepGallery(-1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxOpen, activeGalleryIdx, gallery.length]);

  const deptObj = DEPARTMENTS.find((d) => d.id === product.dept) || DEPARTMENTS[0];
  const eff = getEffectivePrice(product, offers);

  const displayPrice = selectedPrice || eff.price;
  const displayOldPrice = selectedOldPrice ?? eff.oldPrice;
  const pct = discountPct(displayPrice, displayOldPrice);

  const { bullets: descBullets, tableRows: measurementTable } = useMemo(
    () => parseDescriptionLines(details?.more || []),
    [details]
  );

  const allReviews = useMemo(
    () => [...userReviews, ...buildSeedReviews(product)],
    [userReviews, product]
  );

  const related = useMemo(
    () =>
      catalog
        .filter((p) => p.dept === product.dept && p.id !== product.id)
        .sort(
          (a, b) =>
            Number(b.category === product.category) - Number(a.category === product.category)
        )
        .slice(0, 8),
    [catalog, product.dept, product.id, product.category]
  );

  // Feature #2: "Frequently Bought Together / Complete the Look" Smart Complementary Pairings
  const bundleCompanions = useMemo(() => {
    if (product.outOfStock || !catalog.length) return [];
    const pool = catalog.filter((p) => !p.outOfStock && !p.hasVariants && p.id !== product.id);
    const picks = [];
    const pickOne = (pred) => {
      const m = pool.find((p) => !picks.some((x) => x.id === p.id) && pred(p));
      if (m) picks.push(m);
    };

    if (product.dept === 'women' || product.dept === 'men') {
      pickOne((p) => p.dept === 'beauty' && p.price <= 1600);
      pickOne((p) => p.dept === 'natural' && p.price <= 900);
      if (picks.length < 2) pickOne((p) => p.dept === 'food' && p.price <= 1000);
    } else if (product.dept === 'beauty') {
      pickOne((p) => p.dept === 'beauty' && p.category !== product.category);
      pickOne(
        (p) =>
          p.dept === 'beauty' &&
          p.category !== product.category &&
          p.category !== picks[0]?.category
      );
    } else {
      pickOne((p) => p.dept === product.dept && p.category !== product.category);
      pickOne((p) => p.dept === product.dept);
      if (picks.length < 2) pickOne((p) => p.dept === 'food' || p.dept === 'natural');
    }
    return picks.slice(0, 2);
  }, [catalog, product]);

  const [bundleChecked, setBundleChecked] = useState({});
  useEffect(() => {
    const init = { [product.id]: true };
    bundleCompanions.forEach((c) => {
      init[c.id] = true;
    });
    setBundleChecked(init);
  }, [product.id, bundleCompanions]);

  const bundleItems = useMemo(
    () => [product, ...bundleCompanions],
    [product, bundleCompanions]
  );
  const selectedBundleItems = bundleItems.filter((item) => bundleChecked[item.id]);
  const bundleRegularTotal = selectedBundleItems.reduce(
    (s, item) => s + (item.id === product.id ? displayPrice : getEffectivePrice(item, offers).price),
    0
  );
  const bundleDiscount =
    selectedBundleItems.length >= 2 ? Math.round(bundleRegularTotal * 0.05) : 0;
  const bundleFinalTotal = Math.max(0, bundleRegularTotal - bundleDiscount);

  const handleAddBundle = () => {
    if (!selectedBundleItems.length) return;
    if (selectedBundleItems.includes(product)) {
      onAddToCart(product, selectedOpt, displayPrice, 1);
    }
    const others = selectedBundleItems.filter((x) => x.id !== product.id);
    if (others.length > 0 && onAddMultipleToCart) {
      onAddMultipleToCart(
        others,
        isBn
          ? `${selectedBundleItems.length}টি পণ্যের বান্ডেল ব্যাগে যোগ হয়েছে!`
          : `Added ${selectedBundleItems.length}-piece curated bundle to your bag!`
      );
    }
  };

  const recentlyViewed = useMemo(() => {
    const byId = Object.fromEntries(catalog.map((p) => [p.id, p]));
    return recentlyViewedIds
      .filter((id) => id !== product.id && byId[id])
      .map((id) => byId[id])
      .slice(0, 8);
  }, [recentlyViewedIds, catalog, product.id]);

  const handleAdd = () => {
    onAddToCart(product, selectedOpt, displayPrice, qty);
  };

  const handleRestockSubmit = (e) => {
    e.preventDefault();
    const cleaned = restockPhone.trim();
    if (!/^01[3-9]\d{8}$/.test(cleaned)) {
      onNotifyToast(
        isBn
          ? '১১ সংখ্যার সঠিক মোবাইল নম্বর দিন (01 দিয়ে শুরু)'
          : 'Enter a valid 11-digit BD mobile number (01XXXXXXXXX)'
      );
      return;
    }
    const map = readLocal(RESTOCK_KEY, {});
    map[product.id] = cleaned;
    try {
      localStorage.setItem(RESTOCK_KEY, JSON.stringify(map));
    } catch {}
    setRestockSaved(cleaned);
    setRestockPhone('');
    onNotifyToast(
      isBn
        ? `রিস্টক অ্যালার্ট সেভ হয়েছে (${cleaned})`
        : `Back-in-stock alert saved for ${cleaned}`
    );
  };

  const handleReviewSubmit = (e) => {
    e.preventDefault();
    if (!revName.trim() || revText.trim().length < 5) {
      onNotifyToast(
        isBn ? 'আপনার নাম ও সংক্ষিপ্ত মতামত লিখুন' : 'Please enter your name and review.'
      );
      return;
    }
    const newRev = {
      id: `u-${Date.now()}`,
      name: revName.trim(),
      city: 'Bangladesh',
      date: 'Just now',
      rating: revRating,
      verified: true,
      text: revText.trim(),
    };
    const next = [newRev, ...userReviews];
    setUserReviews(next);
    const all = readLocal(REVIEWS_KEY, {});
    all[product.id] = next;
    try {
      localStorage.setItem(REVIEWS_KEY, JSON.stringify(all));
    } catch {}
    setRevName('');
    setRevText('');
    setRevRating(5);
    onNotifyToast(isBn ? 'আপনার রিভিউ যোগ হয়েছে!' : 'Thank you — your review is live!');
  };

  const handleShare = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href).catch(() => {});
    }
    onNotifyToast(isBn ? 'পণ্যের লিংক কপি করা হয়েছে' : 'Product link copied to clipboard');
  };

  const jumpToReviews = () => {
    setActiveTab('reviews');
    tabsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const isPortrait = !product.square;
  const totalReviewCount = product.reviews + userReviews.length;

  return (
    <div className="pb-32 lg:pb-16">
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
          <span className="text-[#1E1815] font-medium truncate max-w-[180px] sm:max-w-[240px]">
            {product.name}
          </span>
        </nav>

        {/* Main 2-Column Editorial Product Showcase */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Left: Interactive Multi-Photo Gallery with Fullscreen Lightbox & Variant Sync */}
          <div className="lg:col-span-5 flex flex-col items-center">
            <div
              onClick={() => {
                setLightboxOpen(true);
                setLightboxZoomed(false);
              }}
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
                className={`w-full h-full animate-page-in transition-transform duration-500 group-hover:scale-103 ${
                  isPortrait ? 'object-cover object-top' : 'object-contain object-center'
                }`}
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
                <Expand className="w-3.5 h-3.5" />
                <span>{isBn ? 'ফুলস্ক্রিন দেখুন' : 'Fullscreen'}</span>
              </span>
              {pct >= 5 && (
                <span className="absolute top-3.5 left-3.5 px-3 py-1 rounded-full bg-[#8B223C] text-white text-xs font-semibold">
                  {isBn ? `${pct}% ছাড়` : `Save ${pct}%`}
                </span>
              )}
            </div>

            {/* Thumbnail Strip */}
            {gallery.length > 1 && (
              <div className="w-full max-w-[440px] mt-3 flex gap-2.5 overflow-x-auto no-scrollbar pb-1">
                {gallery.map((gImg, idx) => {
                  const isCurr = gImg === activeImg;
                  return (
                    <button
                      key={`${gImg}-${idx}`}
                      type="button"
                      onClick={() => setActiveImg(gImg)}
                      aria-label={`View photo ${idx + 1}`}
                      className={`shrink-0 rounded-xl overflow-hidden border-2 transition-all duration-200 cursor-pointer ${
                        isPortrait
                          ? 'w-16 h-20 bg-[#F4EFE7]'
                          : 'w-16 h-16 bg-white p-1 keep-light-frame'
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
              <button
                type="button"
                onClick={jumpToReviews}
                className="flex items-center gap-1.5 text-xs hover:underline cursor-pointer"
              >
                <Star className="w-4 h-4 fill-[#B0843B] text-[#B0843B]" />
                <span className="font-semibold text-[#1E1815]">{product.rating}</span>
                <span className="text-[#6B5E57]">
                  ({totalReviewCount} {isBn ? 'রিভিউ' : 'reviews'})
                </span>
              </button>
            </div>

            <h1 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#1E1815] mt-2 leading-tight">
              {product.name}
            </h1>

            {product.bn && <p className="text-base text-[#6B5E57] mt-1">{product.bn}</p>}

            <div className="flex items-center flex-wrap gap-2.5 mt-3 text-xs text-[#6B5E57]">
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
            <div className="mt-5 pb-5 border-b border-[#E5DDD2] flex items-baseline gap-3 flex-wrap">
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

            {/* Color Swatches & Unified Segmented Size Bar */}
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
                  }
                }}
                onOpenSizeGuide={onOpenSizeGuide}
              />
            </div>

            {/* Primary CTA Area — In-Stock Add to Bag OR Out-of-Stock Notify Me (#2) */}
            <div ref={mainCtaRef} className="mt-6">
              {product.outOfStock ? (
                <div className="p-4 rounded-2xl bg-[#F2ECE3]/85 border border-[#E5DDD2] space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <span className="w-8 h-8 rounded-full bg-[#8B223C]/12 text-[#8B223C] flex items-center justify-center shrink-0">
                        <Bell className="w-4 h-4" />
                      </span>
                      <div>
                        <p className="text-xs sm:text-sm font-bold text-[#1E1815]">
                          {isBn ? 'স্টকে এলে সবার আগে জানুন' : 'Notify Me When Back in Stock'}
                        </p>
                        <p className="text-[11px] text-[#6B5E57]">
                          {isBn
                            ? 'আপনার মোবাইল/WhatsApp নম্বর দিন — রিস্টক হলেই মেসেজ পাবেন।'
                            : 'Leave your BD mobile or WhatsApp number for an instant restock alert.'}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => onToggleWish(product)}
                        aria-label="Save to wishlist"
                        className={`w-10 h-10 rounded-full border flex items-center justify-center transition-colors cursor-pointer ${
                          wishlist.has(product.id)
                            ? 'bg-[#F7EAED] border-[#8B223C] text-[#8B223C]'
                            : 'bg-white border-[#DDD3C5] text-[#1E1815] hover:border-[#8B223C]'
                        }`}
                      >
                        <Heart
                          className={`w-4 h-4 ${wishlist.has(product.id) ? 'fill-current' : ''}`}
                        />
                      </button>
                      <button
                        type="button"
                        onClick={handleShare}
                        aria-label="Share product"
                        className="w-10 h-10 rounded-full border border-[#DDD3C5] bg-white hover:border-[#8B223C] text-[#1E1815] flex items-center justify-center transition-colors cursor-pointer"
                      >
                        <Share2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {restockSaved ? (
                    <div className="px-3.5 py-2.5 rounded-xl bg-[#EAF5EE] text-[#2E6B47] text-xs font-semibold flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 shrink-0" />
                      <span>
                        {isBn
                          ? `অ্যালার্ট চালু আছে (${restockSaved}) — স্টকে এলেই জানানো হবে!`
                          : `Alert active for ${restockSaved} — we'll notify you the moment it restocks!`}
                      </span>
                    </div>
                  ) : (
                    <form onSubmit={handleRestockSubmit} className="flex flex-col sm:flex-row gap-2">
                      <input
                        type="tel"
                        maxLength={11}
                        value={restockPhone}
                        onChange={(e) => setRestockPhone(e.target.value)}
                        placeholder={isBn ? 'মোবাইল নম্বর (01XXXXXXXXX)' : 'Mobile / WhatsApp (01XXXXXXXXX)'}
                        className="flex-1 px-4 py-2.5 rounded-full bg-white border border-[#DDD3C5] text-xs sm:text-sm focus:outline-none focus:border-[#8B223C]"
                      />
                      <button
                        type="submit"
                        className="px-6 py-2.5 rounded-full bg-[#8B223C] hover:bg-[#6E182E] text-white text-xs sm:text-sm font-semibold whitespace-nowrap flex items-center justify-center gap-1.5 shadow-md shadow-[#8B223C]/20 transition-colors cursor-pointer"
                      >
                        <Bell className="w-3.5 h-3.5" />
                        <span>{isBn ? 'আমাকে জানান' : 'Notify Me'}</span>
                      </button>
                    </form>
                  )}
                </div>
              ) : (
                <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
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
                      <span className="w-10 text-center text-sm font-semibold tabular-nums">
                        {qty}
                      </span>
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
                        <Heart
                          className={`w-5 h-5 ${wishlist.has(product.id) ? 'fill-current' : ''}`}
                        />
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
                    onClick={handleAdd}
                    className="w-full sm:w-auto sm:flex-1 sm:min-w-[200px] sm:order-2 py-3.5 px-6 rounded-full bg-[#8B223C] hover:bg-[#6E182E] text-white text-sm font-semibold tracking-wide whitespace-nowrap flex items-center justify-center gap-2 shadow-lg shadow-[#8B223C]/20 transition-colors cursor-pointer"
                  >
                    <ShoppingBag className="w-4 h-4 shrink-0" />
                    <span>
                      {isBn
                        ? `ব্যাগে যোগ করুন · ${formatTk(displayPrice * qty)}`
                        : `Add to Bag · ${formatTk(displayPrice * qty)}`}
                    </span>
                  </button>
                </div>
              )}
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

            {/* Structured Tabs: Details / Specs / Reviews / Delivery */}
            <div ref={tabsRef} className="mt-7 scroll-mt-24">
              <div className="flex gap-3 sm:gap-5 border-b border-[#E5DDD2] overflow-x-auto no-scrollbar">
                {[
                  { id: 'desc', en: 'Details & Story', bn: 'বিবরণ' },
                  { id: 'use', en: 'Specs & Care', bn: 'স্পেসিফিকেশন' },
                  {
                    id: 'reviews',
                    en: `Reviews (${totalReviewCount})`,
                    bn: `রিভিউ (${totalReviewCount})`,
                  },
                  { id: 'ship', en: 'Delivery', bn: 'ডেলিভারি' },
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

              <div className="pt-4 text-sm text-[#3B322C] leading-relaxed space-y-3.5">
                {activeTab === 'desc' && (
                  <>
                    <p>
                      {details?.sum ||
                        `${product.name} from ${product.brand}. Carefully curated and quality-checked by Dress Up Group in Dhaka.`}
                    </p>

                    {descBullets.length > 0 && (
                      <ul className="space-y-1.5 list-disc pl-5 text-xs sm:text-sm text-[#4B413A]">
                        {descBullets.slice(0, 8).map((line, idx) => (
                          <li key={idx}>{line}</li>
                        ))}
                      </ul>
                    )}

                    {/* Auto-Formatted Measurement Table (#10) */}
                    {measurementTable.length > 0 && (
                      <div className="rounded-xl border border-[#E5DDD2] bg-white overflow-x-auto">
                        <table className="w-full text-xs text-left">
                          <tbody>
                            {measurementTable.map((row, rIdx) => (
                              <tr
                                key={rIdx}
                                className={
                                  row.isHeader
                                    ? 'bg-[#F2ECE3] font-bold text-[#1E1815] uppercase tracking-wider text-[11px]'
                                    : 'border-t border-[#ECE4D9] text-[#3B322C] tabular-nums'
                                }
                              >
                                {row.cells.map((cell, cIdx) => (
                                  <td
                                    key={cIdx}
                                    className={`px-3 py-2 whitespace-nowrap ${
                                      cIdx === 0 ? 'font-semibold text-[#1E1815]' : ''
                                    }`}
                                  >
                                    {cell}
                                  </td>
                                ))}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}

                    {product.wcTags?.length > 0 && (
                      <div className="pt-2 flex flex-wrap items-center gap-1.5">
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

                {/* Interactive Per-Product Reviews & Write a Review (#9) */}
                {activeTab === 'reviews' && (
                  <div className="space-y-5">
                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 p-4 rounded-2xl bg-white border border-[#E5DDD2] items-center">
                      <div className="sm:col-span-4 text-center sm:border-r border-[#ECE4D9] sm:pr-4">
                        <p className="font-editorial text-4xl font-bold text-[#1E1815] tabular-nums">
                          {product.rating}
                        </p>
                        <div className="flex items-center justify-center gap-0.5 my-1">
                          {[1, 2, 3, 4, 5].map((n) => (
                            <Star
                              key={n}
                              className={`w-3.5 h-3.5 ${
                                n <= Math.round(product.rating)
                                  ? 'fill-[#B0843B] text-[#B0843B]'
                                  : 'text-[#DDD3C5]'
                              }`}
                            />
                          ))}
                        </div>
                        <p className="text-[11px] text-[#6B5E57]">
                          {totalReviewCount} {isBn ? 'ভেরিফায়েড রিভিউ' : 'verified ratings'}
                        </p>
                      </div>
                      <div className="sm:col-span-8 space-y-1.5 text-[11px]">
                        {[
                          { star: 5, pct: 82 },
                          { star: 4, pct: 13 },
                          { star: 3, pct: 4 },
                          { star: 2, pct: 1 },
                          { star: 1, pct: 0 },
                        ].map((b) => (
                          <div key={b.star} className="flex items-center gap-2">
                            <span className="w-7 text-[#6B5E57] font-medium">{b.star}★</span>
                            <div className="flex-1 h-1.5 rounded-full bg-[#EFE7DC] overflow-hidden">
                              <div
                                className="h-full bg-[#B0843B] rounded-full"
                                style={{ width: `${b.pct}%` }}
                              />
                            </div>
                            <span className="w-8 text-right text-[#6B5E57] tabular-nums">
                              {b.pct}%
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-3">
                      {allReviews.map((r) => (
                        <div
                          key={r.id}
                          className="p-4 rounded-xl bg-white border border-[#E5DDD2] space-y-2"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                              <span className="text-xs font-bold text-[#1E1815]">{r.name}</span>
                              {r.verified && (
                                <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-[#2E6B47] bg-[#EAF5EE] px-2 py-0.5 rounded-full">
                                  <CheckCircle2 className="w-2.5 h-2.5" />
                                  {isBn ? 'ভেরিফায়েড' : 'Verified'}
                                </span>
                              )}
                            </div>
                            <span className="text-[11px] text-[#8E8178]">
                              {r.city} · {r.date}
                            </span>
                          </div>
                          <div className="flex items-center gap-0.5">
                            {Array.from({ length: r.rating }).map((_, i) => (
                              <Star
                                key={i}
                                className="w-3.5 h-3.5 fill-[#B0843B] text-[#B0843B]"
                              />
                            ))}
                          </div>
                          <p className="text-xs sm:text-sm text-[#3B322C] leading-relaxed">
                            {r.text}
                          </p>
                        </div>
                      ))}
                    </div>

                    {/* Write a Review Form */}
                    <form
                      onSubmit={handleReviewSubmit}
                      className="p-4 rounded-2xl bg-[#F2ECE3]/75 border border-[#E5DDD2] space-y-3"
                    >
                      <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#8B223C]">
                        {isBn ? 'আপনার মতামত লিখুন' : 'Write a Customer Review'}
                      </p>
                      <div className="flex items-center gap-1.5">
                        {[1, 2, 3, 4, 5].map((n) => (
                          <button
                            key={n}
                            type="button"
                            onClick={() => setRevRating(n)}
                            aria-label={`Rate ${n} stars`}
                            className="p-0.5 cursor-pointer"
                          >
                            <Star
                              className={`w-5 h-5 ${
                                n <= revRating
                                  ? 'fill-[#B0843B] text-[#B0843B]'
                                  : 'text-[#BEB3A7]'
                              }`}
                            />
                          </button>
                        ))}
                        <span className="text-xs text-[#6B5E57] ml-1.5">{revRating}.0 / 5</span>
                      </div>
                      <input
                        type="text"
                        value={revName}
                        onChange={(e) => setRevName(e.target.value)}
                        placeholder={isBn ? 'আপনার নাম' : 'Your name'}
                        className="w-full px-3.5 py-2 rounded-xl bg-white border border-[#DDD3C5] text-xs sm:text-sm focus:outline-none focus:border-[#8B223C]"
                      />
                      <textarea
                        rows={2}
                        value={revText}
                        onChange={(e) => setRevText(e.target.value)}
                        placeholder={
                          isBn
                            ? 'পণ্যটির মান, সাইজ বা অভিজ্ঞতা লিখুন...'
                            : 'Share your thoughts on quality, fit, or finish...'
                        }
                        className="w-full px-3.5 py-2 rounded-xl bg-white border border-[#DDD3C5] text-xs sm:text-sm focus:outline-none focus:border-[#8B223C]"
                      />
                      <button
                        type="submit"
                        className="px-5 py-2 rounded-full bg-[#1E1815] hover:bg-[#8B223C] text-white text-xs font-semibold transition-colors cursor-pointer"
                      >
                        {isBn ? 'রিভিউ পোস্ট করুন' : 'Submit Review'}
                      </button>
                    </form>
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
                      {isBn
                        ? '৳ ৩,০০০ বা তার বেশি অর্ডারে'
                        : 'Automatically applied on orders over ৳ 3,000'}
                    </p>
                    <p>
                      <strong>{isBn ? 'এক্সচেঞ্জ ও রিটার্ন:' : 'Returns:'}</strong>{' '}
                      {isBn ? STORE_INFO.returnPolicy.bn : STORE_INFO.returnPolicy.en}
                    </p>
                    <p className="text-[#6B5E57]">
                      {isBn ? 'শোরুম:' : 'Flagship Showroom:'}{' '}
                      {isBn ? STORE_INFO.showroom.bn : STORE_INFO.showroom.en} (
                      {STORE_INFO.showroom.hoursEn})
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Feature #2: Frequently Bought Together / Complete the Look Bundle Box */}
        {!product.outOfStock && bundleCompanions.length >= 2 && (
          <section className="mt-14 pt-10 border-t border-[#E5DDD2]">
            <div className="rounded-2xl bg-white border border-[#E5DDD2] p-5 sm:p-7 shadow-xs">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-5">
                <div>
                  <span className="text-[11px] uppercase tracking-[0.2em] text-[#8B223C] font-semibold">
                    {isBn ? 'একসাথে কিনুন · এক ডেলিভারিতে' : 'Frequently Bought Together'}
                  </span>
                  <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#1E1815] mt-0.5">
                    {isBn ? 'সম্পূর্ণ সেট বান্ডেল করুন' : 'Complete the Look & Save'}
                  </h2>
                </div>
                {bundleDiscount > 0 && (
                  <span className="inline-flex items-center self-start sm:self-auto px-3 py-1 rounded-full bg-[#EAF5EE] text-[#2E6B47] text-xs font-semibold">
                    {isBn
                      ? `বান্ডেল সেভিংস: ${formatTk(bundleDiscount)}`
                      : `Bundle Bonus: Save ${formatTk(bundleDiscount)}`}
                  </span>
                )}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
                {/* 3 Visual Paired Cards with "+" connectors */}
                <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {bundleItems.map((item, idx) => {
                    const checked = Boolean(bundleChecked[item.id]);
                    const itemPrice =
                      item.id === product.id ? displayPrice : getEffectivePrice(item, offers).price;
                    return (
                      <div
                        key={item.id}
                        className={`relative rounded-xl border p-3 transition-all flex sm:flex-col items-center sm:items-stretch gap-3 ${
                          checked
                            ? 'bg-[#FAF7F2] border-[#8B223C]/50'
                            : 'bg-white border-[#E5DDD2] opacity-55'
                        }`}
                      >
                        <label className="absolute top-2.5 right-2.5 z-10 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={(e) =>
                              setBundleChecked((prev) => ({
                                ...prev,
                                [item.id]: e.target.checked,
                              }))
                            }
                            aria-label={`Include ${item.name} in bundle`}
                            className="accent-[#8B223C] w-4 h-4 cursor-pointer"
                          />
                        </label>

                        <button
                          type="button"
                          onClick={() => item.id !== product.id && onOpenProduct(item)}
                          className={`w-16 h-16 sm:w-full sm:h-32 rounded-lg overflow-hidden shrink-0 ${
                            item.square ? 'bg-white p-1.5 keep-light-frame' : 'bg-[#F4EFE7]'
                          } ${item.id !== product.id ? 'cursor-pointer' : 'cursor-default'}`}
                        >
                          <img
                            src={imgSrc(item.img)}
                            alt={item.name}
                            loading="lazy"
                            className={`w-full h-full ${
                              item.square ? 'object-contain' : 'object-cover object-top'
                            }`}
                          />
                        </button>

                        <div className="min-w-0 flex-1 pr-5 sm:pr-0">
                          <p className="text-[10px] font-bold uppercase tracking-wider text-[#8B223C]">
                            {idx === 0
                              ? isBn
                                ? 'এই পণ্যটি'
                                : 'This Item'
                              : item.brand}
                          </p>
                          <p className="text-xs font-semibold text-[#1E1815] line-clamp-2 mt-0.5 leading-snug">
                            {item.name}
                          </p>
                          <p className="text-xs font-bold text-[#1E1815] mt-1 tabular-nums">
                            {formatTk(itemPrice)}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Bundle Total & 1-Click Add CTA */}
                <div className="lg:col-span-4 rounded-xl bg-[#F2ECE3]/75 border border-[#E5DDD2] p-5 space-y-3">
                  <p className="text-xs text-[#6B5E57]">
                    {isBn
                      ? `নির্বাচিত ${selectedBundleItems.length}টি পণ্যের মোট দাম:`
                      : `Total for ${selectedBundleItems.length} selected ${
                          selectedBundleItems.length === 1 ? 'piece' : 'pieces'
                        }:`}
                  </p>
                  <div className="flex items-baseline gap-2.5">
                    <span className="text-2xl font-bold text-[#1E1815] tabular-nums">
                      {formatTk(bundleFinalTotal)}
                    </span>
                    {bundleDiscount > 0 && (
                      <span className="text-sm text-[#9C8E84] line-through tabular-nums">
                        {formatTk(bundleRegularTotal)}
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-[#6B5E57] leading-relaxed">
                    {isBn
                      ? 'সবগুলো পণ্য একসাথে এক ডেলিভারিতে পাবেন — ৳ ৩,০০০+ হলে ডেলিভারি ফ্রি।'
                      : 'Delivered together in one box — unlock free shipping over ৳ 3,000.'}
                  </p>
                  <button
                    type="button"
                    disabled={selectedBundleItems.length === 0}
                    onClick={handleAddBundle}
                    className="w-full py-3 px-5 rounded-full bg-[#1E1815] hover:bg-[#8B223C] disabled:bg-[#BEB3A7] text-white text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    <ShoppingBag className="w-4 h-4" />
                    <span>
                      {isBn
                        ? `নির্বাচিত (${selectedBundleItems.length}) ব্যাগে যোগ করুন`
                        : `Add Selected (${selectedBundleItems.length}) to Bag`}
                    </span>
                  </button>
                </div>
              </div>
            </div>
          </section>
        )}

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

        {/* Recently Viewed Products Rail (#8) */}
        {recentlyViewed.length > 0 && (
          <section className="mt-12 pt-10 border-t border-[#E5DDD2]">
            <div className="mb-5">
              <span className="text-[11px] uppercase tracking-[0.2em] text-[#6B5E57] font-semibold">
                {isBn ? 'সম্প্রতি দেখেছেন' : 'Continue Comparing'}
              </span>
              <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#1E1815] mt-0.5">
                {isBn ? 'সম্প্রতি দেখা পণ্যসমূহ' : 'Recently Viewed'}
              </h2>
            </div>
            <div className="flex gap-3.5 overflow-x-auto no-scrollbar pb-2">
              {recentlyViewed.map((p) => (
                <ProductCard
                  key={p.id}
                  product={p}
                  offers={offers}
                  lang={lang}
                  compact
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

      {/* Sticky Mobile Add-to-Bag / Restock Bar (#1 — strictly lg:hidden so desktop is 100% untouched!) */}
      {showStickyCta && (
        <div className="lg:hidden fixed bottom-[58px] inset-x-0 z-30 bg-[#FAF7F2]/95 backdrop-blur-md border-t border-[#E5DDD2] px-3.5 py-2.5 shadow-xl animate-fade-up">
          <div className="flex items-center gap-3">
            <img
              src={imgSrc(activeImg || product.img)}
              alt={product.name}
              className="w-10 h-10 rounded-lg object-cover object-top bg-[#F2ECE3] shrink-0"
            />
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold text-[#1E1815] truncate">{product.name}</p>
              <p className="text-xs font-bold text-[#8B223C] tabular-nums">
                {formatTk(displayPrice)}
                {selectedOpt ? ` · ${selectedOpt}` : ''}
              </p>
            </div>
            {product.outOfStock ? (
              <button
                type="button"
                onClick={() => mainCtaRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' })}
                className="px-4 py-2.5 rounded-full bg-[#1E1815] text-white text-xs font-semibold whitespace-nowrap shrink-0 flex items-center gap-1.5"
              >
                <Bell className="w-3.5 h-3.5" />
                <span>{isBn ? 'অ্যালার্ট' : 'Notify Me'}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={handleAdd}
                className="px-5 py-2.5 rounded-full bg-[#8B223C] text-white text-xs font-semibold whitespace-nowrap shrink-0 flex items-center gap-1.5 shadow-md shadow-[#8B223C]/25"
              >
                <ShoppingBag className="w-3.5 h-3.5" />
                <span>{isBn ? 'ব্যাগে যোগ করুন' : 'Add to Bag'}</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* Fullscreen Swipeable Lightbox Gallery Modal (#5) */}
      {lightboxOpen &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Product photo gallery"
            className="fixed inset-0 z-[80] bg-black/95 flex flex-col justify-between p-4 sm:p-6 animate-backdrop"
            onClick={() => setLightboxOpen(false)}
            onTouchStart={(e) => {
              touchStartX.current = e.touches[0]?.clientX ?? null;
            }}
            onTouchEnd={(e) => {
              if (touchStartX.current === null) return;
              const dx = (e.changedTouches[0]?.clientX ?? 0) - touchStartX.current;
              touchStartX.current = null;
              if (Math.abs(dx) > 45) stepGallery(dx < 0 ? 1 : -1);
            }}
          >
            {/* Top Bar */}
            <div
              className="flex items-center justify-between text-white"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="min-w-0 pr-4">
                <p className="text-xs sm:text-sm font-semibold truncate">{product.name}</p>
                <p className="text-[11px] text-white/65 tabular-nums">
                  {activeGalleryIdx + 1} / {gallery.length}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setLightboxZoomed((z) => !z)}
                  aria-label="Toggle zoom"
                  className="w-10 h-10 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center cursor-pointer"
                >
                  {lightboxZoomed ? (
                    <ZoomOut className="w-4 h-4" />
                  ) : (
                    <ZoomIn className="w-4 h-4" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => setLightboxOpen(false)}
                  aria-label="Close fullscreen gallery"
                  className="w-10 h-10 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Main Lightbox Image */}
            <div
              className="relative flex-1 flex items-center justify-center overflow-hidden my-3"
              onClick={(e) => e.stopPropagation()}
            >
              <img
                src={imgSrc(activeImg || product.img)}
                alt={product.name}
                onClick={() => setLightboxZoomed((z) => !z)}
                className={`max-h-[76vh] max-w-full object-contain rounded-xl transition-transform duration-300 select-none ${
                  lightboxZoomed ? 'scale-175 cursor-zoom-out' : 'scale-100 cursor-zoom-in'
                }`}
              />

              {gallery.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() => stepGallery(-1)}
                    aria-label="Previous image"
                    className="absolute left-1 sm:left-4 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-white/15 hover:bg-white/30 text-white flex items-center justify-center cursor-pointer"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => stepGallery(1)}
                    aria-label="Next image"
                    className="absolute right-1 sm:right-4 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-white/15 hover:bg-white/30 text-white flex items-center justify-center cursor-pointer"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </>
              )}
            </div>

            {/* Bottom Thumbnail Strip */}
            {gallery.length > 1 && (
              <div
                className="flex items-center justify-center gap-2 overflow-x-auto no-scrollbar pb-1"
                onClick={(e) => e.stopPropagation()}
              >
                {gallery.map((gImg, idx) => (
                  <button
                    key={`lb-${gImg}-${idx}`}
                    type="button"
                    onClick={() => {
                      setActiveImg(gImg);
                      setLightboxZoomed(false);
                    }}
                    className={`w-12 h-14 rounded-lg overflow-hidden border-2 shrink-0 transition-all cursor-pointer ${
                      gImg === activeImg
                        ? 'border-white scale-105 opacity-100'
                        : 'border-white/25 opacity-55 hover:opacity-90'
                    }`}
                  >
                    <img
                      src={imgSrc(gImg)}
                      alt=""
                      className="w-full h-full object-cover object-top"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>,
          document.body
        )}
    </div>
  );
}
