import React, { useState, useEffect, useMemo } from 'react';
import {
  X,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  CheckCircle2,
  Truck,
  MapPin,
  Phone,
  Clock,
  MessageCircle,
  Send,
  Package,
  CreditCard,
  Smartphone,
  Banknote,
  Ruler,
  Heart,
  Tag,
  ChevronDown,
  ChevronUp,
  Sparkles,
  Gift,
  Share2,
  Link2,
} from 'lucide-react';
import { SIZE_GUIDE_ROWS, STORE_INFO } from '../data/storeConfig';
import {
  computeCartSummary,
  formatTk,
  getEffectivePrice,
  imgSrc,
  loadProductDetails,
  validatePromoCode,
} from '../utils/storeHelpers';
import VariantSelector from './VariantSelector';

/* 1. QUICK VIEW / VARIANT PICKER MODAL (Replaces confusing `v` chevron on cards!) */
export function QuickViewModal({
  product,
  offers,
  lang,
  onClose,
  onAddToCart,
  onOpenProduct,
  onOpenSizeGuide,
}) {
  const isBn = lang === 'bn';
  const [details, setDetails] = useState(null);
  const [selectedOpt, setSelectedOpt] = useState('');
  const [selectedPrice, setSelectedPrice] = useState(null);
  const [selectedImg, setSelectedImg] = useState(null);
  const [qty, setQty] = useState(1);

  useEffect(() => {
    if (!product) return;
    setSelectedOpt('');
    setSelectedPrice(null);
    setSelectedImg(null);
    setQty(1);
    let mounted = true;
    loadProductDetails().then((all) => {
      if (!mounted) return;
      setDetails(all[product.id] || null);
    });
    return () => {
      mounted = false;
    };
  }, [product]);

  if (!product) return null;
  const eff = getEffectivePrice(product, offers);
  const price = selectedPrice || eff.price;

  const handleConfirm = () => {
    onAddToCart(product, selectedOpt, price, qty);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#1E1815]/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4 animate-backdrop"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-lg bg-[#FAF7F2] rounded-t-3xl sm:rounded-2xl shadow-2xl border border-[#E5DDD2] overflow-hidden animate-modal-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-5 flex gap-4 bg-white border-b border-[#E5DDD2]">
          <img
            src={imgSrc(selectedImg || product.img)}
            alt={product.name}
            className="w-20 h-24 rounded-xl object-cover object-top bg-[#F2ECE3] shrink-0 transition-opacity duration-200"
          />
          <div className="flex-1 min-w-0">
            <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#8B223C]">
              {product.brand}
            </span>
            <h3 className="font-semibold text-sm sm:text-base text-[#1E1815] line-clamp-2 mt-0.5">
              {product.name}
            </h3>
            <p className="text-lg font-bold text-[#1E1815] mt-1 tabular-nums">{formatTk(price)}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="self-start p-1.5 rounded-full hover:bg-[#F2ECE3] cursor-pointer"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] space-y-5">
          <VariantSelector
            product={product}
            details={details}
            effPrice={eff.price}
            effOldPrice={eff.oldPrice}
            lang={lang}
            onSelect={(optLabel, p, _o, variantImg) => {
              setSelectedOpt(optLabel);
              setSelectedPrice(p);
              setSelectedImg(variantImg || null);
            }}
            onOpenSizeGuide={onOpenSizeGuide}
          />

          <div className="flex items-center gap-3">
            <div className="inline-flex items-center rounded-full border border-[#DDD3C5] bg-white p-1">
              <button
                type="button"
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                className="w-8 h-8 rounded-full hover:bg-[#F2ECE3] flex items-center justify-center cursor-pointer"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <span className="w-8 text-center text-sm font-semibold">{qty}</span>
              <button
                type="button"
                onClick={() => setQty((q) => Math.min(20, q + 1))}
                className="w-8 h-8 rounded-full hover:bg-[#F2ECE3] flex items-center justify-center cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
            <button
              type="button"
              onClick={handleConfirm}
              className="flex-1 py-3 px-5 rounded-full bg-[#8B223C] hover:bg-[#6E182E] text-white text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <ShoppingBag className="w-4 h-4" />
              <span>
                {isBn
                  ? `ব্যাগে যোগ করুন · ${formatTk(price * qty)}`
                  : `Add to Bag · ${formatTk(price * qty)}`}
              </span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenProduct(product);
            }}
            className="w-full text-center text-xs font-semibold text-[#6B5E57] hover:text-[#8B223C] underline cursor-pointer"
          >
            {isBn ? 'পণ্যের সম্পূর্ণ বিস্তারিত দেখুন' : 'View full product details →'}
          </button>
        </div>
      </div>
    </div>
  );
}

/* 2. SHOPPING BAG DRAWER (with Free-Shipping Upsells, Promo Code & Festive Gift Wrap) */
const GIFT_WRAP_FEE = 120;

export function CartDrawer({
  open,
  lang,
  cart,
  offers,
  catalog = [],
  catalogById,
  promoCode = '',
  onApplyPromo,
  giftWrap = false,
  onToggleGiftWrap,
  giftNote = '',
  onChangeGiftNote,
  onQuickAdd,
  onClose,
  onUpdateQty,
  onRemove,
  onCheckout,
  onOpenProduct,
}) {
  const [promoInput, setPromoInput] = useState(promoCode);
  const [promoMsg, setPromoMsg] = useState('');

  useEffect(() => {
    setPromoInput(promoCode);
  }, [promoCode]);

  const isBn = lang === 'bn';
  const summary = computeCartSummary(cart, offers, catalogById, promoCode);
  const freeTarget = STORE_INFO.delivery.freeThreshold;
  const remaining = summary.freeShipByPromo ? 0 : Math.max(0, freeTarget - summary.total);
  const progressPct = summary.freeShipByPromo
    ? 100
    : Math.min(100, Math.round((summary.total / freeTarget) * 100));

  // Smart impulse add-ons to help reach free shipping (Sephora/ASOS style!)
  const upsells = useMemo(() => {
    if (!open || cart.length === 0 || remaining <= 0 || !catalog.length) return [];
    const inCart = new Set(cart.map((l) => l.id));
    const maxP = Math.max(remaining + 350, 900);
    return catalog
      .filter(
        (p) =>
          !p.outOfStock &&
          !p.hasVariants &&
          !inCart.has(p.id) &&
          p.price >= 180 &&
          p.price <= maxP &&
          (p.dept === 'food' || p.dept === 'beauty' || p.dept === 'natural')
      )
      .sort((a, b) => Math.abs(a.price - remaining) - Math.abs(b.price - remaining))
      .slice(0, 3);
  }, [open, cart, remaining, catalog]);

  if (!open) return null;

  const handlePromoSubmit = (e) => {
    e.preventDefault();
    const res = validatePromoCode(promoInput, summary.subtotal, isBn);
    if (!res.valid) {
      setPromoMsg(res.message);
      return;
    }
    setPromoMsg('');
    onApplyPromo?.(res.rule.code);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#1E1815]/55 backdrop-blur-xs flex justify-end animate-backdrop"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-[#FAF7F2] h-full flex flex-col shadow-2xl animate-slide-right"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-4 bg-white border-b border-[#E5DDD2] flex items-center justify-between">
          <div>
            <h2 className="font-editorial text-2xl font-semibold text-[#1E1815]">
              {isBn ? 'আপনার ব্যাগ' : 'Shopping Bag'}
            </h2>
            <p className="text-xs text-[#6B5E57]">
              {summary.count} {isBn ? 'টি পণ্য' : summary.count === 1 ? 'item' : 'items'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-full hover:bg-[#F2ECE3] cursor-pointer"
            aria-label="Close bag"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Free shipping progress bar */}
        {cart.length > 0 && (
          <div className="px-5 py-3 bg-[#F2ECE3] border-b border-[#E5DDD2]">
            <div className="flex items-center justify-between text-xs mb-1.5">
              <span className="font-medium text-[#1E1815] flex items-center gap-1.5">
                <Truck className="w-3.5 h-3.5 text-[#8B223C]" />
                {remaining === 0
                  ? isBn
                    ? 'অভিনন্দন! আপনি ফ্রি ডেলিভারি পেয়েছেন'
                    : 'Unlocked Free Nationwide Delivery!'
                  : isBn
                  ? `ফ্রি ডেলিভারির জন্য আর ${formatTk(remaining)} যোগ করুন`
                  : `Add ${formatTk(remaining)} more for Free Delivery`}
              </span>
              <span className="text-[11px] font-semibold text-[#8B223C]">{progressPct}%</span>
            </div>
            <div className="h-1.5 rounded-full bg-[#DDD3C5] overflow-hidden">
              <div
                className="h-full bg-[#8B223C] rounded-full transition-all duration-500"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>
        )}

        {/* Line Items */}
        <div className="flex-1 overflow-y-auto p-5 space-y-3">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <ShoppingBag className="w-12 h-12 text-[#BEB3A7] mb-3 stroke-[1.3]" />
              <p className="font-editorial text-2xl font-semibold text-[#1E1815]">
                {isBn ? 'আপনার ব্যাগ খালি' : 'Your bag is empty'}
              </p>
              <p className="text-xs text-[#6B5E57] mt-1 max-w-xs">
                {isBn
                  ? 'পোশাক, স্কিনকেয়ার, খাঁটি মধু বা হোম পণ্য একসাথে যোগ করুন।'
                  : 'Combine fashion, Beautiva skincare, Yummy pantry & home essentials in one delivery.'}
              </p>
              <button
                type="button"
                onClick={onClose}
                className="mt-5 px-6 py-2.5 rounded-full bg-[#1E1815] text-white text-xs font-semibold cursor-pointer"
              >
                {isBn ? 'কেনাকাটা শুরু করুন' : 'Continue Exploring'}
              </button>
            </div>
          ) : (
            cart.map((item, idx) => {
              const p = catalogById[item.id];
              if (!p) return null;
              return (
                <div
                  key={`${item.id}-${item.option}`}
                  className="p-3 rounded-xl bg-white border border-[#E5DDD2] flex gap-3.5"
                >
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenProduct(p);
                    }}
                    className="w-16 h-20 rounded-lg overflow-hidden bg-[#F2ECE3] shrink-0 cursor-pointer"
                  >
                    <img
                      src={imgSrc(p.img)}
                      alt={p.name}
                      className="w-full h-full object-cover object-top"
                    />
                  </button>
                  <div className="flex-1 min-w-0">
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-[#8B223C]">
                      {p.brand}
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onOpenProduct(p);
                      }}
                      className="text-left text-xs font-semibold text-[#1E1815] line-clamp-2 hover:text-[#8B223C] cursor-pointer"
                    >
                      {p.name}
                    </button>
                    {item.option && (
                      <span className="inline-block mt-1 text-[10px] px-2 py-0.5 rounded bg-[#F2ECE3] text-[#4B413A] font-medium">
                        {item.option}
                      </span>
                    )}
                    <div className="mt-2.5 flex items-center justify-between">
                      <div className="inline-flex items-center rounded-full border border-[#E5DDD2] bg-[#FAF7F2]">
                        <button
                          type="button"
                          onClick={() => onUpdateQty(idx, -1)}
                          className="w-7 h-7 flex items-center justify-center hover:text-[#8B223C] cursor-pointer"
                          aria-label="Decrease"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="w-6 text-center text-xs font-semibold">{item.qty}</span>
                        <button
                          type="button"
                          onClick={() => onUpdateQty(idx, 1)}
                          className="w-7 h-7 flex items-center justify-center hover:text-[#8B223C] cursor-pointer"
                          aria-label="Increase"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                      <div className="flex items-center gap-2.5">
                        <span className="text-sm font-bold text-[#1E1815] tabular-nums">
                          {formatTk(item.price * item.qty)}
                        </span>
                        <button
                          type="button"
                          onClick={() => onRemove(idx)}
                          className="text-[#8E8178] hover:text-[#8B223C] cursor-pointer"
                          aria-label="Remove item"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })
          )}

          {/* Free-Shipping Smart Add-On Upsells (#3) */}
          {upsells.length > 0 && onQuickAdd && (
            <div className="pt-3 mt-2 border-t border-[#E5DDD2]">
              <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#8B223C] flex items-center gap-1.5 mb-2.5">
                <Sparkles className="w-3.5 h-3.5" />
                <span>
                  {isBn
                    ? `আর ${formatTk(remaining)} যোগ করে ফ্রি ডেলিভারি নিন`
                    : `Quick Add-Ons for Free Delivery`}
                </span>
              </p>
              <div className="space-y-2">
                {upsells.map((u) => {
                  const eff = getEffectivePrice(u, offers);
                  return (
                    <div
                      key={u.id}
                      className="p-2.5 rounded-xl bg-white border border-[#E5DDD2] flex items-center gap-2.5"
                    >
                      <img
                        src={imgSrc(u.img)}
                        alt={u.name}
                        className="w-11 h-11 rounded-lg object-contain bg-white keep-light-frame shrink-0"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-medium text-[#1E1815] line-clamp-1">{u.name}</p>
                        <p className="text-xs font-bold text-[#8B223C] tabular-nums">
                          {formatTk(eff.price)}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onQuickAdd(u, '', eff.price)}
                        className="px-3 py-1.5 rounded-full bg-[#1E1815] hover:bg-[#8B223C] text-white text-[11px] font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer"
                      >
                        + {isBn ? 'যোগ' : 'Add'}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Sticky Footer Summary + Promo Code Input (#3) */}
        {cart.length > 0 && (
          <div className="p-5 bg-white border-t border-[#E5DDD2] space-y-2.5">
            {/* Promo Code Box */}
            {onApplyPromo && (
              <div className="pb-2.5 border-b border-[#ECE4D9]">
                {promoCode ? (
                  <div className="flex items-center justify-between px-3 py-2 rounded-xl bg-[#EAF5EE] text-[#2E6B47] text-xs font-semibold">
                    <span className="flex items-center gap-1.5">
                      <Tag className="w-3.5 h-3.5" />
                      <span>{promoCode} {isBn ? 'প্রয়োগ হয়েছে' : 'applied'}</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        onApplyPromo('');
                        setPromoInput('');
                        setPromoMsg('');
                      }}
                      className="text-[11px] underline cursor-pointer"
                    >
                      {isBn ? 'সরান' : 'Remove'}
                    </button>
                  </div>
                ) : (
                  <>
                    <form onSubmit={handlePromoSubmit} className="flex gap-1.5">
                      <input
                        type="text"
                        value={promoInput}
                        onChange={(e) => {
                          setPromoInput(e.target.value);
                          setPromoMsg('');
                        }}
                        placeholder={isBn ? 'প্রোমো কোড (যেমন WELCOME10)' : 'Promo code (e.g. WELCOME10)'}
                        className="flex-1 px-3 py-2 rounded-xl bg-[#FAF7F2] border border-[#DDD3C5] text-xs uppercase focus:outline-none focus:border-[#8B223C]"
                      />
                      <button
                        type="submit"
                        className="px-4 py-2 rounded-xl bg-[#1E1815] hover:bg-[#8B223C] text-white text-xs font-semibold transition-colors cursor-pointer"
                      >
                        {isBn ? 'প্রয়োগ' : 'Apply'}
                      </button>
                    </form>
                    <div className="flex items-center gap-1.5 mt-1.5 flex-wrap">
                      <span className="text-[10px] text-[#8E8178]">{isBn ? 'কোড:' : 'Try:'}</span>
                      {['WELCOME10', 'DRESSUP200', 'FREESHIP'].map((c) => (
                        <button
                          key={c}
                          type="button"
                          onClick={() => {
                            setPromoInput(c);
                            const res = validatePromoCode(c, summary.subtotal, isBn);
                            if (res.valid) {
                              setPromoMsg('');
                              onApplyPromo(c);
                            } else {
                              setPromoMsg(res.message);
                            }
                          }}
                          className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded bg-[#F2ECE3] hover:bg-[#8B223C] text-[#4B413A] hover:text-white transition-colors cursor-pointer"
                        >
                          {c}
                        </button>
                      ))}
                    </div>
                    {promoMsg && <p className="text-[11px] text-[#8B223C] mt-1">{promoMsg}</p>}
                  </>
                )}
              </div>
            )}

            {/* Feature #4: Aarong-Style Festive Gift Wrap (+৳ 120) & Personal Note */}
            {onToggleGiftWrap && (
              <div className="pb-2.5 border-b border-[#ECE4D9]">
                <label className="flex items-center justify-between gap-2 cursor-pointer">
                  <span className="flex items-center gap-2 text-xs font-semibold text-[#1E1815]">
                    <Gift className="w-4 h-4 text-[#8B223C] shrink-0" />
                    <span>
                      {isBn
                        ? `ফেস্টিভ গিফট বক্স ও কার্ড (+${formatTk(GIFT_WRAP_FEE)})`
                        : `Add Festive Gift Box & Card (+${formatTk(GIFT_WRAP_FEE)})`}
                    </span>
                  </span>
                  <input
                    type="checkbox"
                    checked={giftWrap}
                    onChange={(e) => onToggleGiftWrap(e.target.checked)}
                    className="accent-[#8B223C] w-4 h-4 cursor-pointer"
                  />
                </label>
                {giftWrap && onChangeGiftNote && (
                  <div className="mt-2 space-y-1.5 animate-menu-content">
                    <input
                      type="text"
                      maxLength={120}
                      value={giftNote}
                      onChange={(e) => onChangeGiftNote(e.target.value)}
                      placeholder={
                        isBn
                          ? 'গিফট কার্ডের মেসেজ লিখুন (ঐচ্ছিক)...'
                          : 'Personal gift card note (optional)...'
                      }
                      className="w-full px-3 py-1.5 rounded-lg bg-[#FAF7F2] border border-[#DDD3C5] text-xs focus:outline-none focus:border-[#8B223C]"
                    />
                    <div className="flex flex-wrap gap-1">
                      {(isBn
                        ? ['ঈদ মোবারক!', 'শুভ জন্মদিন!', 'ভালোবাসাসহ']
                        : ['Eid Mubarak!', 'Happy Birthday!', 'With Love']
                      ).map((preset) => (
                        <button
                          key={preset}
                          type="button"
                          onClick={() => onChangeGiftNote(preset)}
                          className="text-[10px] px-2 py-0.5 rounded-full bg-[#F7EAED] text-[#8B223C] font-medium hover:bg-[#8B223C] hover:text-white transition-colors cursor-pointer"
                        >
                          {preset}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            <div className="flex justify-between text-xs text-[#6B5E57]">
              <span>{isBn ? 'সাবটোটাল' : 'Subtotal'}</span>
              <span className="font-semibold text-[#1E1815] tabular-nums">
                {formatTk(summary.subtotal)}
              </span>
            </div>
            {giftWrap && (
              <div className="flex justify-between text-xs text-[#6B5E57]">
                <span>{isBn ? 'ফেস্টিভ গিফট বক্স ও কার্ড' : 'Festive Gift Box & Card'}</span>
                <span className="font-semibold text-[#1E1815] tabular-nums">
                  + {formatTk(GIFT_WRAP_FEE)}
                </span>
              </div>
            )}
            {summary.discounts.map((d) => (
              <div key={d.id} className="flex justify-between text-xs text-[#2E6B47] font-semibold">
                <span>{isBn ? d.bn : d.en}</span>
                <span>− {formatTk(d.amount)}</span>
              </div>
            ))}
            <div className="flex justify-between text-base font-bold text-[#1E1815] pt-2 border-t border-[#ECE4D9]">
              <span>{isBn ? 'মোট' : 'Estimated Total'}</span>
              <span className="tabular-nums">
                {formatTk(summary.total + (giftWrap ? GIFT_WRAP_FEE : 0))}
              </span>
            </div>
            <button
              type="button"
              onClick={onCheckout}
              className="w-full mt-2 py-3.5 rounded-full bg-[#8B223C] hover:bg-[#6E182E] text-white text-sm font-semibold tracking-wide shadow-lg shadow-[#8B223C]/20 transition-colors cursor-pointer"
            >
              {isBn ? 'চেকআউট করুন' : 'Proceed to Checkout'} →
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

/* 3. WISHLIST DRAWER (with Feature #6b Shareable Shortlist Link & WhatsApp Share) */
export function WishlistDrawer({
  open,
  lang,
  wishlist,
  catalogById,
  offers,
  onClose,
  onToggleWish,
  onQuickAdd,
  onOpenQuickView,
  onOpenProduct,
  onNotifyToast,
}) {
  if (!open) return null;
  const isBn = lang === 'bn';
  const items = [...wishlist].map((id) => catalogById[id]).filter(Boolean);

  const shareUrl = `${window.location.origin}/?wish=${encodeURIComponent(
    items.map((p) => p.id).join(',')
  )}`;

  const handleCopyShortlist = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(shareUrl).catch(() => {});
    }
    onNotifyToast?.(
      isBn
        ? 'পছন্দের তালিকার শেয়ার লিংক কপি হয়েছে!'
        : 'Shareable shortlist link copied to clipboard!'
    );
  };

  const handleWhatsAppShortlist = () => {
    const lines = items
      .slice(0, 8)
      .map((p, i) => `${i + 1}. ${p.name} — ${formatTk(getEffectivePrice(p, offers).price)}`);
    const text = `My Dress Up Shortlist (${items.length} pieces):\n${lines.join('\n')}\n\nView all: ${shareUrl}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer');
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#1E1815]/55 backdrop-blur-xs flex justify-end animate-backdrop"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-[#FAF7F2] h-full flex flex-col shadow-2xl animate-slide-right"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-4 bg-white border-b border-[#E5DDD2] flex items-center justify-between">
          <div>
            <h2 className="font-editorial text-2xl font-semibold text-[#1E1815]">
              {isBn ? 'পছন্দের তালিকা' : 'Saved Pieces'}
            </h2>
            <p className="text-xs text-[#6B5E57]">
              {items.length} {isBn ? 'টি পণ্য' : items.length === 1 ? 'item' : 'items'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-full hover:bg-[#F2ECE3] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-3">
          {items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <Heart className="w-12 h-12 text-[#BEB3A7] mb-3 stroke-[1.3]" />
              <p className="font-editorial text-2xl font-semibold text-[#1E1815]">
                {isBn ? 'কোনো পণ্য সেভ করা নেই' : 'Nothing saved yet'}
              </p>
              <p className="text-xs text-[#6B5E57] mt-1">
                {isBn
                  ? 'যেকোনো পণ্যের হার্ট আইকনে ট্যাপ করে এখানে সংরক্ষণ করুন।'
                  : 'Tap the heart on any item to keep your shortlist here.'}
              </p>
            </div>
          ) : (
            items.map((p) => {
              const eff = getEffectivePrice(p, offers);
              return (
                <div
                  key={p.id}
                  className="p-3 rounded-xl bg-white border border-[#E5DDD2] flex gap-3.5"
                >
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenProduct(p);
                    }}
                    className="w-16 h-20 rounded-lg overflow-hidden bg-[#F2ECE3] shrink-0 cursor-pointer"
                  >
                    <img
                      src={imgSrc(p.img)}
                      alt={p.name}
                      className="w-full h-full object-cover object-top"
                    />
                  </button>
                  <div className="flex-1 min-w-0">
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-[#8B223C]">
                      {p.brand}
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onOpenProduct(p);
                      }}
                      className="text-left text-xs font-semibold text-[#1E1815] line-clamp-2 hover:text-[#8B223C] cursor-pointer"
                    >
                      {p.name}
                    </button>
                    <p className="text-sm font-bold text-[#1E1815] mt-1">
                      {formatTk(p.minPrice || eff.price)}
                    </p>
                    <div className="mt-2 flex items-center gap-2">
                      {!p.outOfStock && (
                        <button
                          type="button"
                          onClick={() => {
                            onClose();
                            if (p.hasVariants) onOpenQuickView(p);
                            else onQuickAdd(p, '', eff.price);
                          }}
                          className="px-3 py-1.5 rounded-full bg-[#1E1815] hover:bg-[#8B223C] text-white text-[11px] font-semibold cursor-pointer"
                        >
                          {p.hasVariants
                            ? isBn
                              ? 'অপশন বাছুন'
                              : 'Select Options'
                            : isBn
                            ? 'ব্যাগে যোগ করুন'
                            : 'Move to Bag'}
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => onToggleWish(p)}
                        className="text-[11px] text-[#6B5E57] hover:text-[#8B223C] cursor-pointer"
                      >
                        {isBn ? 'সরান' : 'Remove'}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Shareable Shortlist Footer (#6b) */}
        {items.length > 0 && (
          <div className="p-4 bg-white border-t border-[#E5DDD2] space-y-2">
            <p className="text-[11px] font-semibold text-[#6B5E57] flex items-center gap-1.5">
              <Share2 className="w-3.5 h-3.5 text-[#8B223C]" />
              <span>
                {isBn
                  ? 'বন্ধু বা পরিবারের মতামতের জন্য শেয়ার করুন'
                  : 'Share your shortlist with family or friends'}
              </span>
            </p>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={handleCopyShortlist}
                className="py-2.5 px-3 rounded-full border border-[#DDD3C5] bg-[#FAF7F2] hover:border-[#8B223C] text-[#1E1815] text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <Link2 className="w-3.5 h-3.5 text-[#8B223C]" />
                <span>{isBn ? 'লিংক কপি করুন' : 'Copy Link'}</span>
              </button>
              <button
                type="button"
                onClick={handleWhatsAppShortlist}
                className="py-2.5 px-3 rounded-full bg-[#1E1815] hover:bg-[#8B223C] text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                <span>WhatsApp</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/* 4. CHECKOUT DRAWER — STICKY BOTTOM SUMMARY & FULL COD / bKash / Nagad / Card UI! */
export function CheckoutDrawer({
  open,
  lang,
  cart,
  offers,
  catalogById,
  promoCode = '',
  onApplyPromo,
  giftWrap = false,
  onToggleGiftWrap,
  giftNote = '',
  onChangeGiftNote,
  onClose,
  onOrderPlaced,
}) {
  const isBn = lang === 'bn';
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [zone, setZone] = useState('inside');
  const [address, setAddress] = useState('');
  const [payment, setPayment] = useState('cod');
  const [showItems, setShowItems] = useState(false);
  const [promoInput, setPromoInput] = useState(promoCode);
  const [promoMsg, setPromoMsg] = useState('');
  const [error, setError] = useState('');
  const [placedOrder, setPlacedOrder] = useState(null);

  useEffect(() => {
    if (open) {
      setError('');
      setPlacedOrder(null);
      setShowItems(false);
      setPromoInput(promoCode);
      setPromoMsg('');
    }
  }, [open, promoCode]);

  if (!open) return null;

  const summary = computeCartSummary(cart, offers, catalogById, promoCode);
  const selectedZone = STORE_INFO.delivery.zones.find((z) => z.id === zone);
  const isFreeDelivery =
    summary.total >= STORE_INFO.delivery.freeThreshold || summary.freeShipByPromo;
  const deliveryFee = isFreeDelivery ? 0 : selectedZone.charge;
  const giftFee = giftWrap ? GIFT_WRAP_FEE : 0;
  const grandTotal = summary.total + deliveryFee + giftFee;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim()) {
      setError(isBn ? 'আপনার নাম লিখুন' : 'Please enter your full name.');
      return;
    }
    if (!/^01[3-9]\d{8}$/.test(phone.trim())) {
      setError(
        isBn
          ? '১১ সংখ্যার বাংলাদেশি মোবাইল নম্বর দিন (01 দিয়ে শুরু)'
          : 'Enter a valid 11-digit Bangladesh mobile number starting with 01.'
      );
      return;
    }
    if (address.trim().length < 8) {
      setError(isBn ? 'সম্পূর্ণ ডেলিভারি ঠিকানা লিখুন' : 'Please provide your full delivery address.');
      return;
    }

    const orderId = `DU-2026-${Math.floor(1000 + Math.random() * 9000)}`;
    const record = {
      id: orderId,
      name: name.trim(),
      phone: phone.trim(),
      zone: selectedZone.en,
      address: address.trim(),
      payment,
      total: grandTotal,
      itemCount: summary.count,
      giftWrap,
      giftNote: giftWrap ? giftNote.trim() : '',
      date: new Date().toLocaleDateString('en-GB'),
      status: 'Confirmed · Preparing at Dhaka Atelier',
    };

    setPlacedOrder(record);
    onOrderPlaced(record);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#1E1815]/60 backdrop-blur-xs flex justify-end animate-backdrop"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg bg-[#FAF7F2] h-full flex flex-col shadow-2xl animate-slide-right"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-4 bg-white border-b border-[#E5DDD2] flex items-center justify-between shrink-0">
          <div>
            <h2 className="font-editorial text-2xl font-semibold text-[#1E1815]">
              {isBn ? 'নিরাপদ চেকআউট' : 'Express Checkout'}
            </h2>
            <p className="text-[11px] text-[#6B5E57]">
              {isBn
                ? 'ক্যাশ অন ডেলিভারি · bKash · Nagad · কার্ড'
                : 'Cash on Delivery · bKash · Nagad · Cards'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-full hover:bg-[#F2ECE3] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {placedOrder ? (
          <div className="flex-1 p-6 flex flex-col items-center justify-center text-center">
            <div className="w-16 h-16 rounded-full bg-[#EAF5EE] text-[#2E6B47] flex items-center justify-center mb-4">
              <CheckCircle2 className="w-9 h-9" />
            </div>
            <span className="text-[11px] uppercase tracking-[0.2em] text-[#8B223C] font-bold">
              {isBn ? 'অর্ডার নিশ্চিত হয়েছে' : 'Order Confirmed'}
            </span>
            <h3 className="font-editorial text-3xl font-semibold text-[#1E1815] mt-1">
              {placedOrder.id}
            </h3>
            <p className="text-xs sm:text-sm text-[#6B5E57] mt-2 max-w-sm leading-relaxed">
              {isBn
                ? `ধন্যবাদ ${placedOrder.name}! আপনার ${formatTk(placedOrder.total)} টাকার অর্ডারটি আমাদের ঢাকা স্টুডিওতে প্রস্তুত হচ্ছে। আপনি হেডারের "অর্ডার ট্র্যাক" থেকে এটি ট্র্যাক করতে পারবেন।`
                : `Thank you, ${placedOrder.name}! Your order (${formatTk(placedOrder.total)}) is confirmed and being prepared at our Dhaka hub. You can look up ${placedOrder.id} anytime in Track Order.`}
            </p>
            <div className="mt-5 w-full max-w-sm p-4 rounded-xl bg-white border border-[#E5DDD2] text-left text-xs space-y-1.5">
              <p>
                <strong>{isBn ? 'ডেলিভারি:' : 'Zone:'}</strong> {placedOrder.zone}
              </p>
              <p>
                <strong>{isBn ? 'পেমেন্ট:' : 'Payment:'}</strong> {placedOrder.payment.toUpperCase()}
              </p>
              <p>
                <strong>{isBn ? 'ঠিকানা:' : 'Address:'}</strong> {placedOrder.address}
              </p>
              {placedOrder.giftWrap && (
                <p className="text-[#8B223C]">
                  <strong>{isBn ? 'গিফট বক্স:' : 'Festive Gift Box:'}</strong>{' '}
                  {placedOrder.giftNote || (isBn ? 'যুক্ত করা হয়েছে' : 'Included')}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={onClose}
              className="mt-6 px-7 py-3 rounded-full bg-[#1E1815] text-white text-xs font-semibold cursor-pointer"
            >
              {isBn ? 'কেনাকাটায় ফিরুন' : 'Continue Shopping'}
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex-1 flex flex-col overflow-hidden">
            {/* Scrollable Form Fields */}
            <div className="flex-1 overflow-y-auto p-5 space-y-5">
              {/* Expandable Order Summary Accordion (#4) */}
              <div className="rounded-2xl bg-white border border-[#E5DDD2] overflow-hidden">
                <button
                  type="button"
                  onClick={() => setShowItems((v) => !v)}
                  className="w-full px-4 py-3 flex items-center justify-between text-xs font-semibold text-[#1E1815] cursor-pointer"
                >
                  <span className="flex items-center gap-2">
                    <ShoppingBag className="w-4 h-4 text-[#8B223C]" />
                    <span>
                      {isBn
                        ? `অর্ডার সামারি (${summary.count}টি পণ্য)`
                        : `Order Summary (${summary.count} ${summary.count === 1 ? 'item' : 'items'})`}
                    </span>
                  </span>
                  <span className="flex items-center gap-1.5 text-[#8B223C] font-bold tabular-nums">
                    <span>{formatTk(grandTotal)}</span>
                    {showItems ? (
                      <ChevronUp className="w-4 h-4" />
                    ) : (
                      <ChevronDown className="w-4 h-4" />
                    )}
                  </span>
                </button>
                {showItems && (
                  <div className="px-4 pb-3.5 pt-1 border-t border-[#ECE4D9] space-y-2.5">
                    {cart.map((line) => {
                      const p = catalogById[line.id];
                      if (!p) return null;
                      return (
                        <div
                          key={`${line.id}-${line.option}`}
                          className="flex items-center gap-2.5 text-xs"
                        >
                          <img
                            src={imgSrc(p.img)}
                            alt={p.name}
                            className="w-10 h-12 rounded-lg object-cover object-top bg-[#F2ECE3] shrink-0"
                          />
                          <div className="min-w-0 flex-1">
                            <p className="font-medium text-[#1E1815] line-clamp-1">{p.name}</p>
                            <p className="text-[11px] text-[#6B5E57]">
                              {line.option ? `${line.option} · ` : ''}Qty {line.qty}
                            </p>
                          </div>
                          <span className="font-semibold text-[#1E1815] tabular-nums shrink-0">
                            {formatTk(line.price * line.qty)}
                          </span>
                        </div>
                      );
                    })}

                    {/* Quick Promo Code inside Checkout */}
                    {onApplyPromo && (
                      <div className="pt-2 border-t border-[#ECE4D9]">
                        {promoCode ? (
                          <div className="flex items-center justify-between text-[11px] text-[#2E6B47] font-semibold">
                            <span>Promo: {promoCode}</span>
                            <button
                              type="button"
                              onClick={() => onApplyPromo('')}
                              className="underline cursor-pointer"
                            >
                              {isBn ? 'সরান' : 'Remove'}
                            </button>
                          </div>
                        ) : (
                          <div className="flex gap-1.5">
                            <input
                              type="text"
                              value={promoInput}
                              onChange={(e) => {
                                setPromoInput(e.target.value);
                                setPromoMsg('');
                              }}
                              placeholder={isBn ? 'প্রোমো কোড' : 'Promo code'}
                              className="flex-1 px-2.5 py-1.5 rounded-lg bg-[#FAF7F2] border border-[#DDD3C5] text-xs uppercase"
                            />
                            <button
                              type="button"
                              onClick={() => {
                                const res = validatePromoCode(promoInput, summary.subtotal, isBn);
                                if (res.valid) {
                                  setPromoMsg('');
                                  onApplyPromo(res.rule.code);
                                } else {
                                  setPromoMsg(res.message);
                                }
                              }}
                              className="px-3 py-1.5 rounded-lg bg-[#1E1815] text-white text-xs font-semibold cursor-pointer"
                            >
                              {isBn ? 'প্রয়োগ' : 'Apply'}
                            </button>
                          </div>
                        )}
                        {promoMsg && <p className="text-[11px] text-[#8B223C] mt-1">{promoMsg}</p>}
                      </div>
                    )}
                  </div>
                )}
              </div>

              <div className="space-y-3">
                <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#8B223C]">
                  {isBn ? '১. যোগাযোগের তথ্য' : '1. Contact Details'}
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <label className="block">
                    <span className="text-xs font-medium text-[#3B322C]">
                      {isBn ? 'পূর্ণ নাম' : 'Full Name'}
                    </span>
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder={isBn ? 'আপনার নাম' : 'e.g. Farhana Rahman'}
                      className="mt-1 w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#DDD3C5] text-sm focus:outline-none focus:border-[#8B223C]"
                    />
                  </label>
                  <label className="block">
                    <span className="text-xs font-medium text-[#3B322C]">
                      {isBn ? 'মোবাইল নম্বর' : 'Mobile Number'}
                    </span>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="01XXXXXXXXX"
                      maxLength={11}
                      className="mt-1 w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#DDD3C5] text-sm focus:outline-none focus:border-[#8B223C]"
                    />
                  </label>
                </div>
              </div>

              <div className="space-y-3">
                <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#8B223C]">
                  {isBn ? '২. ডেলিভারি এলাকা ও ঠিকানা' : '2. Delivery Zone & Address'}
                </p>
                <div className="grid grid-cols-2 gap-2.5">
                  {STORE_INFO.delivery.zones.map((z) => (
                    <button
                      key={z.id}
                      type="button"
                      onClick={() => setZone(z.id)}
                      className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                        zone === z.id
                          ? 'bg-white border-[#8B223C] ring-1 ring-[#8B223C]'
                          : 'bg-white/70 border-[#DDD3C5]'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-[#1E1815]">
                          {isBn ? z.bn : z.en}
                        </span>
                        <span className="text-xs font-bold text-[#8B223C]">
                          {isFreeDelivery ? (isBn ? 'ফ্রি' : 'Free') : formatTk(z.charge)}
                        </span>
                      </div>
                      <p className="text-[11px] text-[#6B5E57] mt-0.5">
                        {isBn ? z.etaBn : z.etaEn}
                      </p>
                    </button>
                  ))}
                </div>
                <label className="block">
                  <span className="text-xs font-medium text-[#3B322C]">
                    {isBn ? 'বাসা, রোড ও এলাকা' : 'Full Delivery Address'}
                  </span>
                  <textarea
                    rows={2}
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder={
                      isBn
                        ? 'বাসা নং, রোড, এলাকা, জেলা'
                        : 'House, Road, Area, District (e.g. House 14, Road 7, Dhanmondi, Dhaka)'
                    }
                    className="mt-1 w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#DDD3C5] text-sm focus:outline-none focus:border-[#8B223C]"
                  />
                </label>
              </div>

              <div className="space-y-3">
                <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#8B223C]">
                  {isBn ? '৩. পেমেন্ট মাধ্যম' : '3. Payment Method'}
                </p>
                <div className="grid grid-cols-2 gap-2.5">
                  {[
                    { id: 'cod', label: isBn ? 'ক্যাশ অন ডেলিভারি' : 'Cash on Delivery', icon: Banknote },
                    { id: 'bkash', label: 'bKash', icon: Smartphone },
                    { id: 'nagad', label: 'Nagad', icon: Smartphone },
                    { id: 'card', label: isBn ? 'ভিসা / মাস্টারকার্ড' : 'Visa / Mastercard', icon: CreditCard },
                  ].map((pm) => {
                    const Icon = pm.icon;
                    return (
                      <button
                        key={pm.id}
                        type="button"
                        onClick={() => setPayment(pm.id)}
                        className={`p-3 rounded-xl border text-left flex items-center gap-2.5 transition-all cursor-pointer ${
                          payment === pm.id
                            ? 'bg-white border-[#8B223C] ring-1 ring-[#8B223C] text-[#1E1815]'
                            : 'bg-white/70 border-[#DDD3C5] text-[#4B413A]'
                        }`}
                      >
                        <Icon className="w-4 h-4 text-[#8B223C] shrink-0" />
                        <span className="text-xs font-semibold">{pm.label}</span>
                      </button>
                    );
                  })}
                </div>
                {payment !== 'cod' && (
                  <p className="text-[11px] text-[#6B5E57] bg-[#F2ECE3] px-3 py-2 rounded-lg">
                    {isBn
                      ? `অর্ডার নিশ্চিত করার পর নিরাপদ ${payment.toUpperCase()} পেমেন্ট গেটওয়েতে নিয়ে যাওয়া হবে (ডেমো মোড)।`
                      : `Simulated ${payment.toUpperCase()} instant checkout — no real charge is made in this preview.`}
                  </p>
                )}
              </div>

              {/* Festive Gift Wrap & Personal Note inside Checkout (#4) */}
              {onToggleGiftWrap && (
                <div className="p-3.5 rounded-xl bg-white border border-[#E5DDD2] space-y-2">
                  <label className="flex items-center justify-between gap-2 cursor-pointer">
                    <span className="flex items-center gap-2 text-xs font-semibold text-[#1E1815]">
                      <Gift className="w-4 h-4 text-[#8B223C] shrink-0" />
                      <span>
                        {isBn
                          ? `ফেস্টিভ গিফট বক্স ও কার্ড (+${formatTk(GIFT_WRAP_FEE)})`
                          : `Festive Gift Box & Personal Card (+${formatTk(GIFT_WRAP_FEE)})`}
                      </span>
                    </span>
                    <input
                      type="checkbox"
                      checked={giftWrap}
                      onChange={(e) => onToggleGiftWrap(e.target.checked)}
                      className="accent-[#8B223C] w-4 h-4 cursor-pointer"
                    />
                  </label>
                  {giftWrap && onChangeGiftNote && (
                    <input
                      type="text"
                      maxLength={120}
                      value={giftNote}
                      onChange={(e) => onChangeGiftNote(e.target.value)}
                      placeholder={
                        isBn
                          ? 'গিফট কার্ডের মেসেজ লিখুন (যেমন: ঈদ মোবারক!)'
                          : 'Gift card message (e.g. Eid Mubarak!)'
                      }
                      className="w-full px-3 py-2 rounded-lg bg-[#FAF7F2] border border-[#DDD3C5] text-xs focus:outline-none focus:border-[#8B223C]"
                    />
                  )}
                </div>
              )}

              {error && (
                <p className="text-xs font-semibold text-[#8B223C] bg-[#F7EAED] px-3.5 py-2.5 rounded-xl">
                  {error}
                </p>
              )}
            </div>

            {/* Sticky Bottom Summary & Place Order CTA (NEVER cut off!) */}
            <div className="p-5 bg-white border-t border-[#E5DDD2] shrink-0 space-y-2">
              <div className="flex justify-between text-xs text-[#6B5E57]">
                <span>
                  {isBn ? 'সাবটোটাল' : 'Subtotal'} ({summary.count})
                </span>
                <span className="font-semibold text-[#1E1815] tabular-nums">
                  {formatTk(summary.subtotal)}
                </span>
              </div>
              {summary.totalSavings > 0 && (
                <div className="flex justify-between text-xs text-[#2E6B47] font-semibold">
                  <span>{isBn ? 'অফার সাশ্রয়' : 'Offer Savings'}</span>
                  <span>− {formatTk(summary.totalSavings)}</span>
                </div>
              )}
              <div className="flex justify-between text-xs text-[#6B5E57]">
                <span>{isBn ? 'ডেলিভারি চার্জ' : 'Delivery'}</span>
                <span className="font-semibold text-[#1E1815]">
                  {deliveryFee === 0 ? (isBn ? 'ফ্রি' : 'Free') : formatTk(deliveryFee)}
                </span>
              </div>
              {giftWrap && (
                <div className="flex justify-between text-xs text-[#6B5E57]">
                  <span>{isBn ? 'ফেস্টিভ গিফট বক্স ও কার্ড' : 'Festive Gift Box & Card'}</span>
                  <span className="font-semibold text-[#1E1815] tabular-nums">
                    + {formatTk(GIFT_WRAP_FEE)}
                  </span>
                </div>
              )}
              <div className="flex justify-between items-baseline pt-2 border-t border-[#ECE4D9]">
                <span className="text-sm font-bold text-[#1E1815]">
                  {isBn ? 'সর্বমোট' : 'Total Payable'}
                </span>
                <span className="text-lg font-bold text-[#8B223C] tabular-nums">
                  {formatTk(grandTotal)}
                </span>
              </div>
              <button
                type="submit"
                className="w-full mt-2 py-3.5 rounded-full bg-[#8B223C] hover:bg-[#6E182E] text-white text-sm font-semibold shadow-lg shadow-[#8B223C]/20 transition-colors cursor-pointer"
              >
                {isBn
                  ? `অর্ডার নিশ্চিত করুন · ${formatTk(grandTotal)}`
                  : `Place Order · ${formatTk(grandTotal)}`}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

/* 5. TRACK ORDER MODAL */
export function TrackOrderModal({ open, lang, orders, onClose }) {
  const [orderInput, setOrderInput] = useState('');
  const [found, setFound] = useState(null);
  const [searched, setSearched] = useState(false);

  if (!open) return null;
  const isBn = lang === 'bn';

  const handleTrack = (e) => {
    e.preventDefault();
    setSearched(true);
    const q = orderInput.trim().toUpperCase();
    const match = orders.find((o) => o.id.toUpperCase() === q || o.phone === orderInput.trim());
    setFound(match || null);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#1E1815]/60 backdrop-blur-xs flex items-center justify-center p-4 animate-backdrop"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-[#FAF7F2] rounded-2xl border border-[#E5DDD2] p-6 shadow-2xl animate-modal-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Package className="w-5 h-5 text-[#8B223C]" />
            <h3 className="font-editorial text-2xl font-semibold text-[#1E1815]">
              {isBn ? 'অর্ডার ট্র্যাক করুন' : 'Track Your Order'}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-[#F2ECE3] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleTrack} className="flex gap-2 mb-4">
          <input
            type="text"
            value={orderInput}
            onChange={(e) => setOrderInput(e.target.value)}
            placeholder={isBn ? 'অর্ডার আইডি (DU-2026-...)' : 'Order ID (e.g. DU-2026-...) or Phone'}
            className="flex-1 px-3.5 py-2.5 rounded-xl bg-white border border-[#DDD3C5] text-sm focus:outline-none focus:border-[#8B223C]"
          />
          <button
            type="submit"
            className="px-4 py-2.5 rounded-xl bg-[#1E1815] text-white text-xs font-semibold cursor-pointer"
          >
            {isBn ? 'খুঁজুন' : 'Track'}
          </button>
        </form>

        {found ? (
          <div className="p-4 rounded-xl bg-white border border-[#E5DDD2] text-xs space-y-2">
            <div className="flex justify-between">
              <span className="font-bold text-[#8B223C]">{found.id}</span>
              <span className="text-[#2E6B47] font-semibold">{found.status}</span>
            </div>
            <p className="text-[#3B322C]">
              {found.name} · {found.itemCount} items · {formatTk(found.total)}
            </p>
            <p className="text-[#6B5E57]">{found.address}</p>
          </div>
        ) : searched ? (
          <p className="text-xs text-[#8B223C] bg-[#F7EAED] p-3 rounded-xl">
            {isBn
              ? 'এই আইডিতে কোনো অর্ডার পাওয়া যায়নি। হটলাইনে কল করুন: 09678 180480'
              : 'No matching order found. Place a test order or call 09678 180480 for assistance.'}
          </p>
        ) : null}

        {orders.length > 0 && (
          <div className="mt-4 pt-4 border-t border-[#E5DDD2]">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#6B5E57] mb-2">
              {isBn ? 'আপনার সাম্প্রতিক অর্ডার' : 'Your Recent Orders'}
            </p>
            <div className="space-y-2">
              {orders.slice(0, 3).map((o) => (
                <button
                  key={o.id}
                  type="button"
                  onClick={() => {
                    setOrderInput(o.id);
                    setFound(o);
                    setSearched(true);
                  }}
                  className="w-full p-2.5 rounded-lg bg-white border border-[#E5DDD2] hover:border-[#8B223C] flex justify-between text-xs cursor-pointer"
                >
                  <span className="font-semibold text-[#1E1815]">{o.id}</span>
                  <span className="text-[#8B223C] font-semibold">{formatTk(o.total)}</span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/* 6. SHOWROOM MODAL */
export function ShowroomModal({ open, lang, onClose }) {
  if (!open) return null;
  const isBn = lang === 'bn';
  return (
    <div
      className="fixed inset-0 z-50 bg-[#1E1815]/60 backdrop-blur-xs flex items-center justify-center p-4 animate-backdrop"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-[#FAF7F2] rounded-2xl border border-[#E5DDD2] p-6 shadow-2xl animate-modal-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-4">
          <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#8B223C]">
            {isBn ? 'ফ্ল্যাগশিপ শোরুম' : 'Flagship Experience'}
          </span>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-[#F2ECE3] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <h3 className="font-editorial text-3xl font-semibold text-[#1E1815]">
          {isBn ? 'ধানমন্ডি শোরুম, ঢাকা' : 'Dhanmondi Flagship, Dhaka'}
        </h3>
        <div className="mt-4 space-y-3 text-sm text-[#3B322C]">
          <p className="flex items-start gap-2.5">
            <MapPin className="w-4 h-4 text-[#8B223C] shrink-0 mt-1" />
            <span>{isBn ? STORE_INFO.showroom.bn : STORE_INFO.showroom.en}</span>
          </p>
          <p className="flex items-center gap-2.5">
            <Clock className="w-4 h-4 text-[#8B223C] shrink-0" />
            <span>{isBn ? STORE_INFO.showroom.hoursBn : STORE_INFO.showroom.hoursEn}</span>
          </p>
          <p className="flex items-center gap-2.5">
            <Phone className="w-4 h-4 text-[#8B223C] shrink-0" />
            <span>{STORE_INFO.hotline}</span>
          </p>
        </div>
        <p className="mt-4 text-xs text-[#6B5E57] bg-[#F2ECE3] p-3.5 rounded-xl leading-relaxed">
          {isBn
            ? 'ড্রেস আপের হাতের কাজের থ্রি-পিস, শাড়ি, বিউটিভা স্কিনকেয়ার ও ইয়াম্মি প্যান্ট্রি সরাসরি দেখে কিনতে চলে আসুন।'
            : 'Visit us to experience our Dhaka hand-embroidered collections, try Beautiva skincare testers, and pick up online orders.'}
        </p>
      </div>
    </div>
  );
}

/* 7. SIZE GUIDE MODAL */
export function SizeGuideModal({ open, lang, onClose }) {
  if (!open) return null;
  const isBn = lang === 'bn';
  return (
    <div
      className="fixed inset-0 z-50 bg-[#1E1815]/60 backdrop-blur-xs flex items-center justify-center p-4 animate-backdrop"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg bg-[#FAF7F2] rounded-2xl border border-[#E5DDD2] p-6 shadow-2xl animate-modal-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-editorial text-2xl font-semibold text-[#1E1815]">
            {isBn ? 'ড্রেস আপ সাইজ গাইড (ইঞ্চি)' : 'Dress Up Size Guide (Inches)'}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-[#F2ECE3] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="overflow-x-auto rounded-xl border border-[#E5DDD2] bg-white">
          <table className="w-full text-xs text-left">
            <thead className="bg-[#F2ECE3] text-[#1E1815]">
              <tr>
                <th className="px-3.5 py-2.5">Size</th>
                <th className="px-3.5 py-2.5">Chest / Bust</th>
                <th className="px-3.5 py-2.5">Waist</th>
                <th className="px-3.5 py-2.5">Hip</th>
                <th className="px-3.5 py-2.5">Length</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#ECE4D9]">
              {SIZE_GUIDE_ROWS.map((r) => (
                <tr key={r.size}>
                  <td className="px-3.5 py-2 font-semibold text-[#8B223C]">{r.size}</td>
                  <td className="px-3.5 py-2">{r.bust}</td>
                  <td className="px-3.5 py-2">{r.waist}</td>
                  <td className="px-3.5 py-2">{r.hip}</td>
                  <td className="px-3.5 py-2">{r.length}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-[11px] text-[#6B5E57] mt-3">
          {isBn
            ? 'আনস্টিচড থ্রি-পিসে যথেষ্ট কাপড় দেওয়া থাকে, যা যেকোনো সাইজে দর্জি দিয়ে বানানো যায়।'
            : 'Unstitched three-piece sets include generous fabric allowance to tailor for any size.'}
        </p>
      </div>
    </div>
  );
}

/* 8. FLOATING CONCIERGE CHAT (Floating button on lg+ desktop; opened from Mobile Menu on phones so cards are never covered!) */
export function ConciergeChat({ lang, open: controlledOpen, setOpen: setControlledOpen }) {
  const isBn = lang === 'bn';
  const [internalOpen, setInternalOpen] = useState(false);
  const open = controlledOpen !== undefined ? controlledOpen : internalOpen;
  const setOpen = setControlledOpen || setInternalOpen;
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState([
    {
      from: 'bot',
      text: 'আসসালামু আলাইকুম! Welcome to Dress Up Concierge. Ask me about sizes, delivery charges, bKash/COD, or our Dhanmondi flagship.',
    },
  ]);

  const replyFor = (text) => {
    const q = text.toLowerCase();
    if (/size|সাইজ|36|38|40|42|44|46/.test(q)) {
      return isBn
        ? 'আমাদের রেডি-টু-ওয়্যার পোশাক সাইজ ৩৬ থেকে ৫০ পর্যন্ত পাওয়া যায়। প্রতিটি পণ্যের পেজে "সাইজ গাইড" দেখতে পারবেন।'
        : 'Our ready-to-wear pieces range from size 36 (XS) to 50 (4XL), and unstitched suits can be tailored to any fit.';
    }
    if (/deliver|charge|ডেলিভারি|dhaka|ঢাকা/.test(q)) {
      return isBn
        ? 'ঢাকার ভেতরে ১–২ দিন (৳ ৬০) এবং ঢাকার বাইরে ৩–৫ দিন (৳ ১২০)। ৳ ৩,০০০+ অর্ডারে ডেলিভারি সম্পূর্ণ ফ্রি!'
        : 'Inside Dhaka: 1–2 business days (৳ 60). Outside Dhaka: 3–5 business days (৳ 120). Orders over ৳ 3,000 ship FREE!';
    }
    if (/showroom|address|ধানমন্ডি|location/.test(q)) {
      return `${STORE_INFO.showroom.en} (${STORE_INFO.showroom.hoursEn}). Hotline: ${STORE_INFO.hotline}`;
    }
    return isBn
      ? `ধন্যবাদ! বিস্তারিত সহায়তার জন্য আমাদের হটলাইন ${STORE_INFO.hotline} এ কল করুন বা আপনার অর্ডার আইডি দিন।`
      : `Thanks for reaching out! Our Dhaka support team can also assist immediately at ${STORE_INFO.hotline} or WhatsApp ${STORE_INFO.whatsapp}.`;
  };

  const sendMsg = (txt) => {
    const clean = txt.trim();
    if (!clean) return;
    setMessages((prev) => [
      ...prev,
      { from: 'user', text: clean },
      { from: 'bot', text: replyFor(clean) },
    ]);
    setInput('');
  };

  return (
    <div className="fixed bottom-20 lg:bottom-6 right-4 lg:right-6 z-40">
      {open ? (
        <div className="w-[330px] sm:w-[360px] rounded-2xl bg-[#FAF7F2] border border-[#E5DDD2] shadow-2xl overflow-hidden origin-bottom-right animate-modal-in">
          <div className="px-4 py-3.5 bg-[#1E1815] text-white flex items-center justify-between">
            <div>
              <p className="text-sm font-semibold">Dress Up Concierge</p>
              <p className="text-[11px] text-[#E8C58E]">
                {isBn ? 'এআই সহায়ক · টিম সাপোর্ট' : 'Instant Assistant · Dhaka Team'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="p-1.5 rounded-full hover:bg-white/10 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="h-64 overflow-y-auto p-3.5 space-y-2.5">
            {messages.map((m, i) => (
              <div
                key={i}
                className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed ${
                  m.from === 'user'
                    ? 'ml-auto bg-[#8B223C] text-white'
                    : 'bg-white border border-[#E5DDD2] text-[#1E1815]'
                }`}
              >
                {m.text}
              </div>
            ))}
          </div>

          <div className="px-3 pb-2 flex flex-wrap gap-1.5">
            {[
              isBn ? 'ডেলিভারি চার্জ কত?' : 'Delivery charge?',
              isBn ? 'সাইজ সাহায্য' : 'Size help',
              isBn ? 'ধানমন্ডি শোরুম' : 'Dhanmondi showroom',
            ].map((chip) => (
              <button
                key={chip}
                type="button"
                onClick={() => sendMsg(chip)}
                className="px-2.5 py-1 rounded-full bg-white border border-[#DDD3C5] hover:border-[#8B223C] text-[11px] text-[#3B322C] cursor-pointer"
              >
                {chip}
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMsg(input);
            }}
            className="p-2.5 bg-white border-t border-[#E5DDD2] flex gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={isBn ? 'বাংলা বা ইংরেজিতে লিখুন...' : 'Ask in English or Bangla...'}
              className="flex-1 px-3 py-2 rounded-full bg-[#FAF7F2] border border-[#E5DDD2] text-xs focus:outline-none focus:border-[#8B223C]"
            />
            <button
              type="submit"
              className="w-9 h-9 rounded-full bg-[#8B223C] text-white flex items-center justify-center cursor-pointer"
              aria-label="Send"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Open Dress Up Concierge"
          className="hidden lg:flex h-12 px-4 rounded-full bg-[#1E1815] hover:bg-[#8B223C] text-white shadow-xl items-center gap-2 text-xs font-semibold transition-colors cursor-pointer"
        >
          <MessageCircle className="w-4 h-4 text-[#E8C58E]" />
          <span>{isBn ? 'সাহায্য চাই?' : 'Concierge'}</span>
        </button>
      )}
    </div>
  );
}
