import React, { useEffect, useState } from 'react';
import { Download, Share, PlusSquare, MoreVertical, X, Smartphone } from 'lucide-react';

const DISMISS_KEY = 'dressup_install_prompt_dismissed_v1';
const DISMISS_COOLDOWN_MS = 3 * 24 * 60 * 60 * 1000; // 3 days

function isIosDevice() {
  if (typeof navigator === 'undefined') return false;
  return (
    /iPad|iPhone|iPod/.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
  );
}

function wasRecentlyDismissed() {
  try {
    const raw = localStorage.getItem(DISMISS_KEY);
    if (!raw) return false;
    const ts = Number(raw);
    return Number.isFinite(ts) && Date.now() - ts < DISMISS_COOLDOWN_MS;
  } catch {
    return false;
  }
}

export default function MobileInstallPrompt({
  lang = 'en',
  isInstalled = false,
  canNativePrompt = false,
  blocked = false, // true when boot loader, welcome offer, or any drawer/modal is open
  onInstall,
}) {
  const isBn = lang === 'bn';
  const [visible, setVisible] = useState(false);
  const [dismissed, setDismissed] = useState(() => wasRecentlyDismissed());
  const [showSteps, setShowSteps] = useState(false);
  const ios = isIosDevice();

  useEffect(() => {
    if (isInstalled || dismissed || blocked) {
      setVisible(false);
      return undefined;
    }
    const timer = setTimeout(() => {
      setVisible(true);
    }, 1100);
    return () => clearTimeout(timer);
  }, [isInstalled, dismissed, blocked]);

  if (isInstalled || dismissed || !visible || blocked) return null;

  const handleDismiss = () => {
    setVisible(false);
    setDismissed(true);
    try {
      localStorage.setItem(DISMISS_KEY, String(Date.now()));
    } catch {}
  };

  const handlePrimaryClick = async () => {
    if (canNativePrompt) {
      await onInstall?.();
      handleDismiss();
    } else {
      setShowSteps((s) => !s);
    }
  };

  return (
    <div
      role="dialog"
      aria-label={isBn ? 'ড্রেস আপ অ্যাপ ইনস্টল' : 'Install Dress Up App'}
      className="md:hidden fixed bottom-[calc(70px+env(safe-area-inset-bottom))] left-3 right-3 z-[68] animate-fade-up"
    >
      <div className="relative rounded-2xl bg-white/95 backdrop-blur-md border border-[#E5DDD2] shadow-[0_18px_44px_-12px_rgba(30,24,21,0.32)] p-3.5 overflow-hidden">
        {/* Subtle top rosewood-gold accent bar */}
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-[2.5px] bg-gradient-to-r from-[#8B223C] via-[#D6A954] to-[#E4183C]"
        />

        {/* Close button */}
        <button
          type="button"
          onClick={handleDismiss}
          aria-label={isBn ? 'বন্ধ করুন' : 'Dismiss'}
          className="absolute top-2.5 right-2.5 w-7 h-7 rounded-full flex items-center justify-center text-[#6B5E57] hover:bg-[#F2ECE3] hover:text-[#1E1815] transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Main Row: Official Red DU Icon + Copy */}
        <div className="flex items-center gap-3 pr-7">
          <img
            src="/icons/icon-192.png"
            alt="Dress Up"
            className="w-12 h-12 rounded-[13px] shadow-md shrink-0"
          />
          <div className="min-w-0">
            <div className="inline-flex items-center gap-1 text-[9.5px] font-bold uppercase tracking-[0.16em] text-[#8B223C]">
              <Smartphone className="w-3 h-3" />
              <span>{isBn ? 'ড্রেস আপ মোবাইল অ্যাপ' : 'DRESS UP MOBILE APP'}</span>
            </div>
            <h3 className="text-[14px] font-bold text-[#1E1815] leading-snug mt-0.5">
              {isBn ? 'হোম স্ক্রিনে ড্রেস আপ ইনস্টল করুন' : 'Install Dress Up App'}
            </h3>
            <p className="text-[11.5px] text-[#6B5E57] leading-snug mt-0.5">
              {isBn
                ? '১ ট্যাপে দ্রুত শপিং, অফার ও অ্যাপের মতো অভিজ্ঞতা পান।'
                : '1-tap access, faster browsing & a full app experience.'}
            </p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="mt-3 flex items-center gap-2">
          <button
            type="button"
            onClick={handlePrimaryClick}
            className="flex-1 py-2.5 px-4 rounded-xl bg-[#8B223C] hover:bg-[#7A1E35] text-white text-xs font-semibold flex items-center justify-center gap-1.5 shadow-sm transition-colors cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>
              {canNativePrompt
                ? isBn
                  ? 'এখনই ইনস্টল করুন'
                  : 'Install App'
                : showSteps
                ? isBn
                  ? 'নির্দেশনা লুকান'
                  : 'Hide Steps'
                : isBn
                ? 'ইনস্টল করুন'
                : 'Install App'}
            </span>
          </button>

          <button
            type="button"
            onClick={handleDismiss}
            className="py-2.5 px-3.5 rounded-xl bg-[#F2ECE3] hover:bg-[#EAE2D6] text-[#4B413A] text-xs font-medium transition-colors cursor-pointer"
          >
            {isBn ? 'পরে' : 'Not Now'}
          </button>
        </div>

        {/* Fallback 2-step visual guide for iOS Safari or browsers without native prompt */}
        {showSteps && !canNativePrompt && (
          <div className="mt-3 pt-2.5 border-t border-[#ECE4D9] space-y-2 text-[11.5px] text-[#4B413A]">
            {ios ? (
              <>
                <div className="flex items-center gap-2">
                  <span className="w-5 h-5 rounded-full bg-[#F7EAED] text-[#8B223C] text-[10px] font-bold flex items-center justify-center shrink-0">
                    1
                  </span>
                  <span className="flex items-center gap-1 flex-wrap">
                    {isBn ? 'নিচের Safari বার থেকে' : 'Tap the'}
                    <Share className="w-3.5 h-3.5 text-[#8B223C] inline" />
                    <strong>{isBn ? 'Share বাটনে ট্যাপ করুন' : 'Share'}</strong>
                    {isBn ? '' : 'button in Safari'}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-5 h-5 rounded-full bg-[#F7EAED] text-[#8B223C] text-[10px] font-bold flex items-center justify-center shrink-0">
                    2
                  </span>
                  <span className="flex items-center gap-1 flex-wrap">
                    <PlusSquare className="w-3.5 h-3.5 text-[#8B223C] inline" />
                    <strong>“Add to Home Screen”</strong>
                    {isBn ? 'সিলেক্ট করে Add চাপুন' : '→ tap Add'}
                  </span>
                </div>
              </>
            ) : (
              <>
                <div className="flex items-center gap-2">
                  <span className="w-5 h-5 rounded-full bg-[#F7EAED] text-[#8B223C] text-[10px] font-bold flex items-center justify-center shrink-0">
                    1
                  </span>
                  <span className="flex items-center gap-1 flex-wrap">
                    {isBn ? 'ব্রাউজারের উপরের মেনু' : 'Tap browser menu'}
                    <MoreVertical className="w-3.5 h-3.5 text-[#8B223C] inline" />
                    {isBn ? 'ট্যাপ করুন' : 'at the top-right'}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-5 h-5 rounded-full bg-[#F7EAED] text-[#8B223C] text-[10px] font-bold flex items-center justify-center shrink-0">
                    2
                  </span>
                  <span>
                    <strong>“Install app”</strong> {isBn ? 'অথবা' : 'or'}{' '}
                    <strong>“Add to Home screen”</strong> {isBn ? 'ট্যাপ করুন' : '→ Install'}
                  </span>
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
