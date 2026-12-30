import React, { useState, useEffect } from 'react';
import {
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
  const [qty, setQty] = useState(1);
  const [activeTab, setActiveTab] = useState('desc');
  const [sizeError, setSizeError] = useState(false);
  const [zoomed, setZoomed] = useState(false);

  useEffect(() => {
    setSelectedOpt('');
    setQty(1);
    setSizeError(false);
    setActiveTab('desc');
    setZoomed(false);
    let mounted = true;
    loadProductDetails().then((all) => {
      if (!mounted) return;
      const d = all[product.id] || null;
      setDetails(d);
      // Pre-select first non-size variation (e.g., weight 250g/500g) for convenience
      if (d?.opt?.v?.length && d.opt.n !== 'Size') {
        setSelectedOpt(d.opt.v[0].l);
      }
    });
    return () => {
      mounted = false;
    };
  }, [product.id]);

  const deptObj = DEPARTMENTS.find((d) => d.id === product.dept) || DEPARTMENTS[0];
  const eff = getEffectivePrice(product, offers);

  // Build unified options list from details.opt or product.sizes
  const optionGroup = details?.opt?.v?.length
    ? { label: details.opt.n || 'Option', values: details.opt.v }
    : product.sizes?.length
    ? {
        label: isBn ? 'সাইজ' : 'Size',
        values: product.sizes.map((sz) => ({ l: sz, p: eff.price, o: eff.oldPrice })),
      }
    : null;

  const activeVariantObj = optionGroup?.values.find((v) => v.l === selectedOpt);
  const displayPrice = activeVariantObj?.p || eff.price;
  const displayOldPrice = activeVariantObj?.o || eff.oldPrice;
  const pct = discountPct(displayPrice, displayOldPrice);

  const related = catalog
    .filter((p) => p.dept === product.dept && p.id !== product.id)
    .sort((a, b) => Number(b.category === product.category) - Number(a.category === product.category))
    .slice(0, 8);

  const handleAdd = () => {
    if (optionGroup && !selectedOpt) {
      setSizeError(true);
      return;
    }
    setSizeError(false);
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
        {/* Breadcrumb */}
        <nav className="flex items-center flex-wrap gap-1.5 text-xs text-[#6B5E57] mb-6">
          <button
            type="button"
            onClick={() => navigate({ view: 'home' })}
            className="hover:text-[#8B223C] cursor-pointer"
          >
            {isBn ? 'হোম' : 'Home'}
          </button>
          <ChevronRight className="w-3.5 h-3.5" />
          <button
            type="button"
            onClick={() => navigate({ view: 'dept', dept: deptObj.id, sub: 'all' })}
            className="hover:text-[#8B223C] cursor-pointer"
          >
            {isBn ? deptObj.nameBn : deptObj.nameEn}
          </button>
          <ChevronRight className="w-3.5 h-3.5" />
          <button
            type="button"
            onClick={() => navigate({ view: 'dept', dept: deptObj.id, sub: product.category })}
            className="hover:text-[#8B223C] cursor-pointer"
          >
            {product.category}
          </button>
          <ChevronRight className="w-3.5 h-3.5" />
          <span className="text-[#1E1815] font-medium truncate max-w-[240px]">{product.name}</span>
        </nav>

        {/* Main 2-Column Editorial Product Showcase (Compact image frame so photos stay crisp!) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Left: Product Image Gallery with Zoom */}
          <div className="lg:col-span-5 flex justify-center">
            <div
              onClick={() => setZoomed((z) => !z)}
              className={`relative w-full max-w-[440px] rounded-2xl overflow-hidden border border-[#E5DDD2] cursor-zoom-in group ${
                isPortrait
                  ? 'aspect-[4/4.8] bg-[#F4EFE7]'
                  : 'aspect-square bg-white p-5'
              }`}
            >
              <img
                src={imgSrc(product.img)}
                alt={product.name}
                className={`w-full h-full transition-transform duration-500 ${
                  isPortrait
                    ? 'object-cover object-top'
                    : 'object-contain object-center'
                } ${zoomed ? 'scale-150 cursor-zoom-out' : 'group-hover:scale-103'}`}
              />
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

            {/* Option / Size Selector */}
            {optionGroup && (
              <div className="mt-5">
                <div className="flex items-center justify-between mb-2.5">
                  <span className="text-xs font-semibold uppercase tracking-[0.14em] text-[#1E1815]">
                    {optionGroup.label}:{' '}
                    <span className="text-[#8B223C]">{selectedOpt || (isBn ? 'বেছে নিন' : 'Choose one')}</span>
                  </span>
                  {product.dept === 'women' && (
                    <button
                      type="button"
                      onClick={onOpenSizeGuide}
                      className="text-xs font-semibold text-[#8B223C] hover:underline flex items-center gap-1 cursor-pointer"
                    >
                      <Ruler className="w-3.5 h-3.5" />
                      <span>{isBn ? 'সাইজ গাইড' : 'Size Guide'}</span>
                    </button>
                  )}
                </div>
                <div className="flex flex-wrap gap-2">
                  {optionGroup.values.map((opt) => (
                    <button
                      key={opt.l}
                      type="button"
                      onClick={() => {
                        setSelectedOpt(opt.l);
                        setSizeError(false);
                      }}
                      className={`min-w-[48px] px-3.5 py-2.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                        selectedOpt === opt.l
                          ? 'bg-[#1E1815] text-white border-[#1E1815] shadow-sm'
                          : 'bg-white border-[#DDD3C5] text-[#1E1815] hover:border-[#8B223C]'
                      }`}
                    >
                      <span>{opt.l}</span>
                      {opt.p && opt.p !== product.price && (
                        <span className="ml-1.5 opacity-75 font-normal">{formatTk(opt.p)}</span>
                      )}
                    </button>
                  ))}
                </div>
                {sizeError && (
                  <p className="text-xs font-semibold text-[#8B223C] mt-2" role="alert">
                    {isBn
                      ? 'দয়া করে আগে একটি সাইজ বা অপশন বেছে নিন।'
                      : `Please select a ${optionGroup.label.toLowerCase()} first.`}
                  </p>
                )}
              </div>
            )}

            {/* Quantity & Primary CTAs */}
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <div className="inline-flex items-center rounded-full border border-[#DDD3C5] bg-white px-1 py-1">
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

              <button
                type="button"
                disabled={product.outOfStock}
                onClick={handleAdd}
                className="flex-1 min-w-[200px] py-3.5 px-6 rounded-full bg-[#8B223C] hover:bg-[#6E182E] disabled:bg-[#BEB3A7] text-white text-sm font-semibold tracking-wide flex items-center justify-center gap-2 shadow-lg shadow-[#8B223C]/20 transition-colors cursor-pointer"
              >
                <ShoppingBag className="w-4 h-4" />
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

              <button
                type="button"
                onClick={() => onToggleWish(product)}
                aria-label="Save to wishlist"
                className={`w-12 h-12 rounded-full border flex items-center justify-center transition-colors cursor-pointer ${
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
                className="w-12 h-12 rounded-full border border-[#DDD3C5] bg-white hover:border-[#8B223C] text-[#1E1815] flex items-center justify-center transition-colors cursor-pointer"
              >
                <Share2 className="w-4 h-4" />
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

            {/* Clean Structured Tabs (Description / Specs & Use / Delivery) */}
            <div className="mt-7">
              <div className="flex gap-5 border-b border-[#E5DDD2]">
                {[
                  { id: 'desc', en: 'Details & Story', bn: 'বিবরণ ও বৈশিষ্ট্য' },
                  { id: 'use', en: 'Specifications & Care', bn: 'স্পেসিফিকেশন ও যত্ন' },
                  { id: 'ship', en: 'Delivery & Returns', bn: 'ডেলিভারি ও রিটার্ন' },
                ].map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setActiveTab(t.id)}
                    className={`pb-3 text-xs sm:text-sm font-semibold border-b-2 transition-colors cursor-pointer ${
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
