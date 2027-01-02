import React, { useEffect } from 'react';
import { ArrowRight, Gift, Sparkles, Tag, Truck, X } from 'lucide-react';

export default function WelcomeOfferPopup({ open, lang, onClose, onNavigate }) {
  const isBn = lang === 'bn';

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[60] bg-[#1E1815]/70 backdrop-blur-[3px] flex items-center justify-center p-4 animate-backdrop"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Dress Up Seasonal Offer"
    >
      <div
        className="relative w-full max-w-[660px] animate-modal-in"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Minimal floating close X button right outside top-right corner (Aarong style) */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close offer popup"
          className="absolute -top-10 right-0 sm:-right-2 w-9 h-9 rounded-full bg-white/15 hover:bg-white/30 text-white flex items-center justify-center transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="rounded-2xl overflow-hidden bg-[#FAF7F2] shadow-2xl border border-white/15">
          {/* HD Editorial Campaign Banner */}
          <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#2B1F1B]">
            <img
              src="/hd/popup-offer.jpg"
              alt="Dress Up Winter Festive & Buy 1 Get 1 Offer"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#1E1815]/85 via-[#1E1815]/30 to-transparent" />

            <div className="absolute inset-x-0 bottom-0 p-5 sm:p-7 text-center text-white">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#8B223C]/90 text-[#FDE4C8] text-[10px] font-bold uppercase tracking-[0.22em] mb-2.5 shadow-sm">
                <Sparkles className="w-3 h-3" />
                <span>{isBn ? 'উইন্টার ফেস্টিভ ও গিফটিং অফার' : 'Winter Gifting & Festive Deals'}</span>
              </span>
              <h2 className="font-editorial text-3xl sm:text-4xl font-semibold leading-tight text-white drop-shadow-xs">
                {isBn
                  ? 'বাই ১ গেট ১ ফ্রি ও স্পেশাল কম্বো'
                  : 'Buy 1 Get 1 Free & Curated Combos'}
              </h2>
              <p className="text-xs sm:text-sm text-white/90 mt-1.5 max-w-md mx-auto">
                {isBn
                  ? 'ড্রেস আপের হাতের কাজ, ইয়াম্মি মধু, বিউটিভা স্কিনকেয়ার ও হার্বায়ুর — সব এক ডেলিভারিতে।'
                  : 'Celebrate the season with handcrafted textiles, pure honey, skincare & botanicals — delivered together.'}
              </p>
            </div>
          </div>

          {/* Crisp Offer Highlights + Action Buttons */}
          <div className="p-5 sm:p-6 bg-[#FAF7F2]">
            <div className="grid grid-cols-3 gap-2 sm:gap-3 mb-5 text-center">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onNavigate({ view: 'offers', tab: 'bogo' });
                }}
                className="p-2.5 rounded-xl bg-white border border-[#E5DDD2] hover:border-[#8B223C] transition-colors cursor-pointer"
              >
                <Tag className="w-4 h-4 text-[#8B223C] mx-auto mb-1" />
                <p className="text-[11px] font-bold text-[#1E1815]">
                  {isBn ? '১+১ ফ্রি' : 'Buy 1 Get 1'}
                </p>
                <p className="text-[10px] text-[#6B5E57]">
                  {isBn ? 'অটো ডিসকাউন্ট' : 'Auto in bag'}
                </p>
              </button>

              <button
                type="button"
                onClick={() => {
                  onClose();
                  onNavigate({ view: 'offers', tab: 'combo' });
                }}
                className="p-2.5 rounded-xl bg-white border border-[#E5DDD2] hover:border-[#8B223C] transition-colors cursor-pointer"
              >
                <Gift className="w-4 h-4 text-[#8B223C] mx-auto mb-1" />
                <p className="text-[11px] font-bold text-[#1E1815]">
                  {isBn ? 'কম্বো সেট' : 'Gift Combos'}
                </p>
                <p className="text-[10px] text-[#6B5E57]">
                  {isBn ? '৪টি স্পেশাল প্যাক' : '4 curated kits'}
                </p>
              </button>

              <button
                type="button"
                onClick={() => {
                  onClose();
                  onNavigate({ view: 'offers', tab: 'flash' });
                }}
                className="p-2.5 rounded-xl bg-white border border-[#E5DDD2] hover:border-[#8B223C] transition-colors cursor-pointer"
              >
                <Truck className="w-4 h-4 text-[#8B223C] mx-auto mb-1" />
                <p className="text-[11px] font-bold text-[#1E1815]">
                  {isBn ? 'দ্রুত ডেলিভারি' : 'Fast Delivery'}
                </p>
                <p className="text-[10px] text-[#6B5E57]">
                  {isBn ? 'ঢাকায় ৳ ৮০' : '৳ 80 Inside Dhaka'}
                </p>
              </button>
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-2.5">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onNavigate({ view: 'offers', tab: 'bogo' });
                }}
                className="w-full sm:flex-1 py-3 px-5 rounded-full bg-[#8B223C] hover:bg-[#6E182E] text-white text-xs sm:text-sm font-semibold tracking-wide flex items-center justify-center gap-2 shadow-md shadow-[#8B223C]/20 transition-colors cursor-pointer"
              >
                <span>{isBn ? 'বাই ১ গেট ১ অফার দেখুন' : 'Shop Buy 1 Get 1 Free'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onNavigate({ view: 'offers', tab: 'all' });
                }}
                className="w-full sm:w-auto py-3 px-5 rounded-full border border-[#1E1815]/25 bg-white hover:bg-[#1E1815] hover:text-white text-[#1E1815] text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
              >
                {isBn ? 'সব অফার দেখুন' : 'All Deals'}
              </button>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="block mx-auto mt-3 text-[11px] text-[#8E8178] hover:text-[#1E1815] cursor-pointer"
            >
              {isBn ? 'এখন নয়, মূল পেজে যান' : 'Continue to store'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
