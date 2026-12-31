import React, { useState, useEffect } from 'react';
import { Clock, Gift, ShoppingBag, Sparkles, Tag } from 'lucide-react';
import { formatTk, imgSrc } from '../utils/storeHelpers';
import ProductCard from './ProductCard';

export default function OffersView({
  lang,
  route,
  navigate,
  catalogById,
  offers,
  wishlist,
  onToggleWish,
  onQuickAdd,
  onOpenQuickView,
  onOpenProduct,
  onAddMultipleToCart,
}) {
  const isBn = lang === 'bn';
  const [tab, setTab] = useState(route.tab || 'all');
  const [countdown, setCountdown] = useState('');

  useEffect(() => {
    setTab(route.tab || 'all');
  }, [route.tab]);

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

  const flashProducts = Object.keys(offers.flash || {})
    .map((id) => catalogById[id])
    .filter(Boolean);
  const bogoProducts = (offers.bogo || []).map((id) => catalogById[id]).filter(Boolean);
  const comboSingleProducts = (offers.comboProducts || [])
    .map((id) => catalogById[id])
    .filter(Boolean);
  const clearProducts = (offers.clear || []).map((id) => catalogById[id]).filter(Boolean);
  const shortProducts = (offers.short || [])
    .map((item) => ({ ...item, product: catalogById[item.id] }))
    .filter((x) => x.product);

  const tabs = [
    { id: 'all', en: 'All Offers', bn: 'সব অফার' },
    { id: 'flash', en: 'Flash Sale', bn: 'ফ্ল্যাশ সেল' },
    { id: 'combo', en: 'Curated Combos', bn: 'কম্বো প্যাক' },
    { id: 'bogo', en: 'Buy 1 Get 1', bn: 'বাই ১ গেট ১' },
    { id: 'clear', en: 'Clearance', bn: 'ক্লিয়ারেন্স' },
    { id: 'short', en: 'Best-Before Deals', bn: 'মেয়াদ-কাছাকাছি ডিল' },
  ];

  const show = (section) => tab === 'all' || tab === section;

  return (
    <div className="pb-20 lg:pb-16">
      <div className="bg-[#8B223C] text-white">
        <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 text-[#FDE4C8] text-[11px] font-semibold uppercase tracking-[0.2em]">
            <Sparkles className="w-3.5 h-3.5" />
            <span>{isBn ? 'ড্রেস আপ প্রিভিলেজ ও অফার' : 'Dress Up Privileges & Deals'}</span>
          </div>
          <h1 className="font-editorial text-4xl sm:text-5xl font-semibold mt-2">
            {isBn ? 'চলমান অফার ও সাশ্রয়ী কম্বো' : 'Curated Offers, Bundles & Flash Steals'}
          </h1>
          <p className="text-sm text-white/85 mt-2 max-w-xl">
            {isBn
              ? 'ফ্ল্যাশ সেল, বাই ১ গেট ১ এবং কম্বো ডিসকাউন্ট আপনার ব্যাগে স্বয়ংক্রিয়ভাবে হিসাব হয়।'
              : 'Flash steals, Buy 1 Get 1 offers, and bundled savings calculate automatically in your bag.'}
          </p>

          <div className="flex flex-wrap gap-2 mt-5 sm:mt-6">
            {tabs.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => {
                  setTab(t.id);
                  navigate?.({ view: 'offers', tab: t.id });
                }}
                className={`px-3.5 sm:px-4 py-1.5 sm:py-2 rounded-full text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                  tab === t.id
                    ? 'bg-white text-[#8B223C]'
                    : 'bg-white/12 text-white hover:bg-white/22'
                }`}
              >
                {isBn ? t.bn : t.en}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 pt-10 space-y-14">
        {/* Flash Sale */}
        {show('flash') && (
          <section>
            <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
              <div>
                <span className="text-[11px] uppercase tracking-[0.2em] text-[#8B223C] font-semibold">
                  {isBn ? 'সীমিত সময়ের অফার' : 'Limited Time'}
                </span>
                <h2 className="font-editorial text-3xl font-semibold text-[#1E1815]">
                  {isBn ? 'মিডনাইট ফ্ল্যাশ সেল' : 'Midnight Flash Sale'}
                </h2>
              </div>
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#1E1815] text-[#E8C58E] text-xs font-mono font-semibold">
                <Clock className="w-4 h-4" />
                <span>{isBn ? `শেষ হতে বাকি ${countdown}` : `Ends in ${countdown}`}</span>
              </div>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 gap-3.5 sm:gap-4">
              {flashProducts.map((p) => (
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
          </section>
        )}

        {/* Curated Combos & CSV Combo Packs */}
        {show('combo') && (
          <section className="space-y-8">
            <div>
              <div className="mb-6">
                <span className="text-[11px] uppercase tracking-[0.2em] text-[#8B223C] font-semibold">
                  {isBn ? 'একসাথে কিনুন, বেশি বাঁচান' : 'Bundle & Save'}
                </span>
                <h2 className="font-editorial text-3xl font-semibold text-[#1E1815]">
                  {isBn ? 'কম্বো প্যাক ও বাস্কেট অফার' : 'Combo Packs & Basket Offers'}
                </h2>
              </div>

              {comboSingleProducts.length > 0 && (
                <div className="mb-8">
                  <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#6B5E57] mb-3.5">
                    {isBn ? 'ক্যাটালগ কম্বো অফার' : 'Ready-Made Combo Deals'}
                  </p>
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 gap-3.5 sm:gap-4">
                    {comboSingleProducts.map((p) => (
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
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {offers.combos.map((combo) => {
                const prods = combo.items.map((id) => catalogById[id]).filter(Boolean);
                const regularTotal = prods.reduce((s, p) => s + p.price, 0);
                const savings = Math.max(0, regularTotal - combo.price);
                return (
                  <div
                    key={combo.id}
                    className="rounded-2xl bg-white border border-[#E5DDD2] p-5 flex flex-col justify-between shadow-xs"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-3 mb-4">
                        <div>
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-[#F7EAED] text-[#8B223C]">
                            <Gift className="w-3 h-3" />
                            {isBn ? `সাশ্রয় ${formatTk(savings)}` : `Save ${formatTk(savings)}`}
                          </span>
                          <h3 className="font-editorial text-2xl font-semibold text-[#1E1815] mt-2">
                            {isBn ? combo.bn : combo.en}
                          </h3>
                        </div>
                        <div className="text-right">
                          <p className="text-xl font-bold text-[#8B223C]">{formatTk(combo.price)}</p>
                          <p className="text-xs text-[#9C8E84] line-through">
                            {formatTk(regularTotal)}
                          </p>
                        </div>
                      </div>

                      <div className="grid grid-cols-3 sm:grid-cols-4 gap-2.5 mb-5">
                        {prods.map((p) => (
                          <button
                            key={p.id}
                            type="button"
                            onClick={() => onOpenProduct(p)}
                            className="text-left group cursor-pointer"
                          >
                            <div className="aspect-square rounded-lg overflow-hidden bg-[#F4EFE7] border border-[#ECE4D9]">
                              <img
                                src={imgSrc(p.img)}
                                alt={p.name}
                                className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                              />
                            </div>
                            <p className="text-[11px] text-[#3B322C] line-clamp-2 mt-1 leading-tight">
                              {p.name}
                            </p>
                          </button>
                        ))}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        onAddMultipleToCart(
                          prods,
                          isBn
                            ? `${combo.bn} কম্বো ব্যাগে যোগ হয়েছে`
                            : `Added ${combo.en} combo to your bag`
                        )
                      }
                      className="w-full py-3 rounded-full bg-[#1E1815] hover:bg-[#8B223C] text-white text-xs font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
                    >
                      <ShoppingBag className="w-4 h-4" />
                      <span>
                        {isBn
                          ? `পুরো কম্বো ব্যাগে যোগ করুন (${formatTk(combo.price)})`
                          : `Add Full Combo to Bag · ${formatTk(combo.price)}`}
                      </span>
                    </button>
                  </div>
                );
              })}
              </div>
            </div>
          </section>
        )}

        {/* Buy 1 Get 1 */}
        {show('bogo') && (
          <section>
            <div className="mb-6">
              <span className="text-[11px] uppercase tracking-[0.2em] text-[#8B223C] font-semibold">
                {isBn ? '২টি নিন · ১টির দাম দিন' : 'Add 2 · Pay for 1'}
              </span>
              <h2 className="font-editorial text-3xl font-semibold text-[#1E1815]">
                {isBn ? 'বাই ১ গেট ১ ফ্রি' : 'Buy 1 Get 1 Free'}
              </h2>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 gap-3.5 sm:gap-4">
              {bogoProducts.map((p) => (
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
          </section>
        )}

        {/* Clearance */}
        {show('clear') && (
          <section>
            <div className="mb-6">
              <span className="text-[11px] uppercase tracking-[0.2em] text-[#8B223C] font-semibold">
                {isBn ? 'সীমিত স্টক' : 'Final Stock'}
              </span>
              <h2 className="font-editorial text-3xl font-semibold text-[#1E1815]">
                {isBn ? 'আর্কাইভ ক্লিয়ারেন্স' : 'Archive Clearance'}
              </h2>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 gap-3.5 sm:gap-4">
              {clearProducts.map((p) => (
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
          </section>
        )}

        {/* Short-dated transparent value lots */}
        {show('short') && (
          <section>
            <div className="mb-6">
              <span className="text-[11px] uppercase tracking-[0.2em] text-[#B0843B] font-semibold flex items-center gap-1">
                <Tag className="w-3.5 h-3.5" />
                {isBn ? 'স্বচ্ছ মেয়াদ ও কম দাম' : 'Transparent Best-Before Value'}
              </span>
              <h2 className="font-editorial text-3xl font-semibold text-[#1E1815]">
                {isBn ? 'মেয়াদ-কাছাকাছি ডিল' : 'Short-Dated Pantry & Care'}
              </h2>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
              {shortProducts.map(({ product, price, bestBefore }) => (
                <div
                  key={product.id}
                  className="bg-white rounded-xl border border-[#E5DDD2] p-3 flex flex-col justify-between"
                >
                  <div>
                    <button
                      type="button"
                      onClick={() => onOpenProduct(product)}
                      className="block w-full aspect-square rounded-lg overflow-hidden bg-[#F4EFE7] mb-2.5 cursor-pointer"
                    >
                      <img
                        src={imgSrc(product.img)}
                        alt={product.name}
                        className="w-full h-full object-cover"
                      />
                    </button>
                    <span className="inline-block text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[#FDF3E3] text-[#8E5B13] mb-1.5">
                      {isBn ? `মেয়াদ: ${bestBefore}` : `Best before ${bestBefore}`}
                    </span>
                    <p className="text-xs font-medium text-[#1E1815] line-clamp-2">{product.name}</p>
                  </div>
                  <div className="mt-3">
                    <div className="flex items-baseline gap-1.5 mb-2">
                      <span className="text-sm font-bold text-[#8B223C]">{formatTk(price)}</span>
                      <span className="text-xs text-[#9C8E84] line-through">
                        {formatTk(product.oldPrice || product.price)}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => onQuickAdd(product, `Best before ${bestBefore}`, price)}
                      className="w-full py-2 rounded-lg bg-[#1E1815] hover:bg-[#8B223C] text-white text-xs font-semibold transition-colors cursor-pointer"
                    >
                      {isBn ? 'ব্যাগে যোগ করুন' : 'Add to Bag'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
