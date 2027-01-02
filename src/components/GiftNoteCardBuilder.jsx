import React, { useState } from 'react';
import { Gift, Download, MessageCircle, Sparkles, Check, Printer, Smartphone } from 'lucide-react';

export const PHYSICAL_CARD_FEE = 100;

export const GIFT_THEMES = [
  {
    id: 'eid',
    labelEn: 'Eid',
    labelBn: 'ঈদ',
    titleEn: 'Eid Mubarak',
    titleBn: 'ঈদ মোবারক',
    subtitleEn: 'Wishing you joy, peace & festive elegance',
    subtitleBn: 'আনন্দ ও ভালোবাসায় ভরে উঠুক আপনার ঈদ',
    bgClass: 'bg-gradient-to-br from-[#13473E] via-[#0F3630] to-[#0B2521] text-[#FDF8EE]',
    borderClass: 'border-[#D6A954]/50',
    accentText: 'text-[#F3D283]',
    mutedText: 'text-[#CBE0D8]',
    canvasColors: ['#13473E', '#0B2521'],
    canvasAccent: '#F3D283',
    canvasText: '#FDF8EE',
    canvasSub: '#CBE0D8',
    presetsEn: ['Eid Mubarak! Wishing you endless joy.', 'Warm Eid wishes from our family to yours!'],
    presetsBn: ['ঈদ মোবারক! আপনার জীবন আনন্দে ভরে উঠুক।', 'পরিবারের সবার পক্ষ থেকে ঈদের শুভেচ্ছা!'],
  },
  {
    id: 'birthday',
    labelEn: 'Birthday',
    labelBn: 'জন্মদিন',
    titleEn: 'Happy Birthday',
    titleBn: 'শুভ জন্মদিন',
    subtitleEn: 'Here’s to a radiant year ahead',
    subtitleBn: 'আগামী দিনগুলো হোক সুন্দর ও উজ্জ্বল',
    bgClass: 'bg-gradient-to-br from-[#8B223C] via-[#6D182D] to-[#4A0F1E] text-[#FFF8F4]',
    borderClass: 'border-[#F0C878]/50',
    accentText: 'text-[#FBE09B]',
    mutedText: 'text-[#F5D6DF]',
    canvasColors: ['#8B223C', '#4A0F1E'],
    canvasAccent: '#FBE09B',
    canvasText: '#FFF8F4',
    canvasSub: '#F5D6DF',
    presetsEn: ['Happy Birthday! Hope your day is as special as you.', 'Wishing you love, health & happiness!'],
    presetsBn: ['শুভ জন্মদিন! তোমার দিনটি হোক অনেক সুন্দর।', 'অনেক ভালোবাসা ও শুভকামনা রইল!'],
  },
  {
    id: 'wedding',
    labelEn: 'Wedding',
    labelBn: 'বিয়ে',
    titleEn: 'Wedding Wishes',
    titleBn: 'শুভ বিবাহ',
    subtitleEn: 'Celebrating a lifetime of love & grace',
    subtitleBn: 'সারাজীবনের ভালোবাসা ও সুখের কামনায়',
    bgClass: 'bg-gradient-to-br from-[#FDF8EF] via-[#F6EBDC] to-[#EDE0CC] text-[#2A1F1B]',
    borderClass: 'border-[#C89B54]/65',
    accentText: 'text-[#8B223C]',
    mutedText: 'text-[#6B5B51]',
    canvasColors: ['#FDF8EF', '#EDE0CC'],
    canvasAccent: '#8B223C',
    canvasText: '#2A1F1B',
    canvasSub: '#6B5B51',
    presetsEn: ['Congratulations on your wedding! Wishing you forever joy.', 'May your new journey together be blessed!'],
    presetsBn: ['শুভ বিবাহ! আপনাদের নতুন জীবনের জন্য অনেক শুভকামনা।', 'চিরকাল সুখী ও সুন্দর থাকুন!'],
  },
];

function getTheme(id) {
  return GIFT_THEMES.find((t) => t.id === id) || GIFT_THEMES[0];
}

function renderThemeMotif(themeId) {
  if (themeId === 'eid') {
    return (
      <svg viewBox="0 0 48 48" fill="none" className="w-7 h-7 shrink-0">
        <path
          d="M27 10a13 13 0 1 0 11 19.8A10.5 10.5 0 1 1 27 10z"
          fill="#F3D283"
        />
        <path d="M35 13v5M32.5 15.5h5" stroke="#F3D283" strokeWidth="1.8" strokeLinecap="round" />
        <circle cx="39" cy="22" r="1.4" fill="#F3D283" />
      </svg>
    );
  }
  if (themeId === 'birthday') {
    return (
      <svg viewBox="0 0 48 48" fill="none" className="w-7 h-7 shrink-0">
        <path d="M24 10v7M17 14l2.5 3.5M31 14l-2.5 3.5" stroke="#FBE09B" strokeWidth="1.8" strokeLinecap="round" />
        <rect x="13" y="21" width="22" height="15" rx="3" stroke="#FBE09B" strokeWidth="1.9" />
        <path d="M13 27c3 2 6-2 11 0s8-2 11 0" stroke="#FBE09B" strokeWidth="1.7" />
        <circle cx="24" cy="9" r="1.8" fill="#FBE09B" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 48 48" fill="none" className="w-7 h-7 shrink-0">
      <circle cx="20" cy="26" r="8.5" stroke="#8B223C" strokeWidth="2" />
      <circle cx="28" cy="26" r="8.5" stroke="#C89B54" strokeWidth="2" />
      <path d="M24 11l2.2 3.4L24 17.8l-2.2-3.4L24 11z" fill="#C89B54" />
    </svg>
  );
}

// Wrap multiline text on HTML5 Canvas cleanly
function drawWrappedText(ctx, text, x, y, maxWidth, lineHeight, maxLines = 3) {
  const words = String(text || '').split(/\s+/);
  let line = '';
  let lines = [];
  for (let i = 0; i < words.length; i++) {
    const test = line ? `${line} ${words[i]}` : words[i];
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = words[i];
      if (lines.length === maxLines - 1) break;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  lines.forEach((ln, idx) => {
    ctx.fillText(ln, x, y + idx * lineHeight);
  });
}

// Generate and download a crisp 900x540 PNG Digital Greeting Card directly in the browser (zero print cost!)
export function downloadDigitalGiftCard(card, lang = 'en') {
  const theme = getTheme(card.theme);
  const isBn = lang === 'bn';
  const canvas = document.createElement('canvas');
  canvas.width = 900;
  canvas.height = 540;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Gradient card canvas
  const grad = ctx.createLinearGradient(0, 0, 900, 540);
  grad.addColorStop(0, theme.canvasColors[0]);
  grad.addColorStop(1, theme.canvasColors[1]);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 900, 540);

  // Subtle double gold luxury frame
  ctx.strokeStyle = theme.canvasAccent;
  ctx.globalAlpha = 0.55;
  ctx.lineWidth = 2;
  ctx.strokeRect(26, 26, 848, 488);
  ctx.globalAlpha = 0.28;
  ctx.lineWidth = 1;
  ctx.strokeRect(38, 38, 824, 464);
  ctx.globalAlpha = 1;

  // Top House of Dress Up mark
  ctx.textAlign = 'center';
  ctx.fillStyle = theme.canvasAccent;
  ctx.font = '600 16px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('DRESS UP  ·  DHAKA ATELIER', 450, 86);

  // Divider line
  ctx.beginPath();
  ctx.moveTo(370, 106);
  ctx.lineTo(530, 106);
  ctx.strokeStyle = theme.canvasAccent;
  ctx.globalAlpha = 0.5;
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.globalAlpha = 1;

  // Occasion Headline
  ctx.fillStyle = theme.canvasText;
  ctx.font = 'italic 600 58px "Cormorant Garamond", Georgia, serif';
  ctx.fillText(isBn ? theme.titleBn : theme.titleEn, 450, 186);

  // To line
  if (card.to?.trim()) {
    ctx.fillStyle = theme.canvasAccent;
    ctx.font = '600 20px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(
      isBn ? `প্রিয় ${card.to.trim()},` : `Dear ${card.to.trim()},`,
      450,
      238
    );
  }

  // Personal message (or warm theme subtitle fallback)
  const msg = card.note?.trim() || (isBn ? theme.subtitleBn : theme.subtitleEn);
  ctx.fillStyle = theme.canvasText;
  ctx.font = '400 26px "Cormorant Garamond", Georgia, serif';
  drawWrappedText(ctx, `“${msg}”`, 450, card.to?.trim() ? 290 : 270, 680, 38, 3);

  // From signature
  if (card.from?.trim()) {
    ctx.fillStyle = theme.canvasAccent;
    ctx.font = 'italic 600 22px "Cormorant Garamond", Georgia, serif';
    ctx.fillText(
      isBn ? `— ভালোবাসাসহ, ${card.from.trim()}` : `— With love, ${card.from.trim()}`,
      450,
      432
    );
  }

  // Subtle bottom watermark
  ctx.fillStyle = theme.canvasSub;
  ctx.globalAlpha = 0.78;
  ctx.font = '500 13px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('COMPLIMENTARY DIGITAL GIFT CARD  ·  DRESS UP BANGLADESH', 450, 482);
  ctx.globalAlpha = 1;

  const link = document.createElement('a');
  link.download = `dressup-${theme.id}-gift-card.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
}

export function shareGiftCardWhatsApp(card, lang = 'en') {
  const theme = getTheme(card.theme);
  const isBn = lang === 'bn';
  const headline = isBn ? theme.titleBn : theme.titleEn;
  const toLine = card.to?.trim() ? (isBn ? `প্রিয় ${card.to.trim()},\n` : `Dear ${card.to.trim()},\n`) : '';
  const msg = card.note?.trim() || (isBn ? theme.subtitleBn : theme.subtitleEn);
  const fromLine = card.from?.trim() ? (isBn ? `\n— ${card.from.trim()}` : `\n— ${card.from.trim()}`) : '';
  const text = `✨ ${headline} ✨\n\n${toLine}${msg}${fromLine}\n\n🎁 Sent with a Dress Up gift · dressupdemo1.netlify.app`;
  window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer');
}

export function GiftCardPreview({ card, lang = 'en', showActions = true, compact = false }) {
  const isBn = lang === 'bn';
  const theme = getTheme(card.theme);
  const isPhysical = card.format === 'physical';
  const [downloaded, setDownloaded] = useState(false);

  const handleDownload = () => {
    downloadDigitalGiftCard(card, lang);
    setDownloaded(true);
    setTimeout(() => setDownloaded(false), 1800);
  };

  return (
    <div className="space-y-2">
      <div
        className={`keep-card-theme relative rounded-xl border ${theme.borderClass} ${theme.bgClass} ${
          compact ? 'p-3' : 'p-4'
        } shadow-sm overflow-hidden`}
      >
        {/* Inner decorative hairline frame */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-1.5 rounded-[9px] border ${theme.borderClass} opacity-50`}
        />

        <div className="relative z-10 flex items-start justify-between gap-2">
          <div>
            <p className={`text-[8.5px] font-bold uppercase tracking-[0.22em] ${theme.accentText}`}>
              {isPhysical
                ? isBn
                  ? 'DRESS UP · প্রিন্টেড ফিজিক্যাল কার্ড'
                  : 'DRESS UP · PRINTED PHYSICAL CARD'
                : 'DRESS UP · DIGITAL CARD'}
            </p>
            <h4 className={`font-editorial ${compact ? 'text-lg' : 'text-xl'} font-semibold leading-tight mt-0.5`}>
              {isBn ? theme.titleBn : theme.titleEn}
            </h4>
          </div>
          {renderThemeMotif(theme.id)}
        </div>

        <div className="relative z-10 mt-2 space-y-1">
          {card.to?.trim() && (
            <p className={`text-[10.5px] font-semibold ${theme.accentText}`}>
              {isBn ? `প্রিয় ${card.to.trim()},` : `Dear ${card.to.trim()},`}
            </p>
          )}
          <p className={`text-[11.5px] italic leading-relaxed ${theme.mutedText} line-clamp-2`}>
            “{card.note?.trim() || (isBn ? theme.subtitleBn : theme.subtitleEn)}”
          </p>
          {card.from?.trim() && (
            <p className={`text-[10.5px] font-semibold text-right pt-0.5 ${theme.accentText}`}>
              — {card.from.trim()}
            </p>
          )}
        </div>
      </div>

      {showActions && (
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={handleDownload}
            className="flex-1 py-1.5 px-2.5 rounded-lg bg-white border border-[#D8CBB9] hover:border-[#8B223C] text-[11px] font-semibold text-[#1E1815] flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
          >
            {downloaded ? (
              <>
                <Check className="w-3.5 h-3.5 text-[#2E6B47]" />
                <span className="text-[#2E6B47]">{isBn ? 'ডাউনলোড হয়েছে' : 'Saved PNG'}</span>
              </>
            ) : (
              <>
                <Download className="w-3.5 h-3.5 text-[#8B223C]" />
                <span>{isBn ? 'কার্ড ডাউনলোড' : 'Download Card'}</span>
              </>
            )}
          </button>
          <button
            type="button"
            onClick={() => shareGiftCardWhatsApp(card, lang)}
            className="flex-1 py-1.5 px-2.5 rounded-lg bg-[#EAF5EE] border border-[#2E6B47]/25 hover:bg-[#2E6B47] hover:text-white text-[11px] font-semibold text-[#2E6B47] flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
          >
            <MessageCircle className="w-3.5 h-3.5" />
            <span>{isBn ? 'WhatsApp-এ পাঠান' : 'Send on WhatsApp'}</span>
          </button>
        </div>
      )}
    </div>
  );
}

export default function GiftNoteCardBuilder({
  lang = 'en',
  giftCard,
  onChange,
  compact = false,
}) {
  const isBn = lang === 'bn';
  const theme = getTheme(giftCard.theme);
  const update = (patch) => onChange({ ...giftCard, ...patch });

  return (
    <div className={compact ? 'pb-2.5 border-b border-[#D8CBB9]' : 'p-3.5 rounded-xl bg-white border border-[#E5DDD2]'}>
      <label className="flex items-center justify-between gap-2 cursor-pointer">
        <span className="flex items-center gap-2 text-xs font-semibold text-[#1E1815] flex-wrap">
          <Gift className="w-4 h-4 text-[#8B223C] shrink-0" />
          <span>{isBn ? 'গিফট নোট ও কার্ড যুক্ত করুন' : 'Add Gift Note & Card'}</span>
          {giftCard.enabled && giftCard.format === 'physical' ? (
            <span className="px-1.5 py-0.5 rounded-full bg-[#F7EAED] text-[#8B223C] text-[9.5px] font-bold tracking-wider">
              {isBn ? '+৳ ১০০' : `+৳ ${PHYSICAL_CARD_FEE}`}
            </span>
          ) : (
            <span className="px-1.5 py-0.5 rounded-full bg-[#EAF5EE] text-[#2E6B47] text-[9.5px] font-bold uppercase tracking-wider">
              {isBn ? 'ডিজিটাল ফ্রি' : 'DIGITAL FREE'}
            </span>
          )}
        </span>
        <input
          type="checkbox"
          checked={Boolean(giftCard.enabled)}
          onChange={(e) => update({ enabled: e.target.checked })}
          className="accent-[#8B223C] w-4 h-4 cursor-pointer"
        />
      </label>

      {giftCard.enabled && (
        <div className="mt-2.5 space-y-2.5 animate-menu-content">
          {/* Format Toggle: Free Digital Card vs Printed Physical Card (+৳ 100) */}
          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={() => update({ format: 'digital' })}
              className={`p-2 rounded-xl border text-left transition-all cursor-pointer ${
                (giftCard.format || 'digital') === 'digital'
                  ? 'border-[#2E6B47] bg-[#EAF5EE]/75 text-[#1E1815]'
                  : 'border-[#DDD3C5] bg-white text-[#574B44] hover:border-[#8B223C]/40'
              }`}
            >
              <div className="flex items-center justify-between gap-1">
                <span className="inline-flex items-center gap-1 text-[11px] font-bold">
                  <Smartphone className="w-3.5 h-3.5 text-[#2E6B47]" />
                  {isBn ? 'ডিজিটাল কার্ড' : 'Digital Card'}
                </span>
                <span className="text-[10px] font-bold text-[#2E6B47]">
                  {isBn ? 'ফ্রি' : 'FREE'}
                </span>
              </div>
              <p className="text-[10px] text-[#6B5E57] mt-0.5 leading-tight">
                {isBn ? 'PNG ডাউনলোড ও WhatsApp' : 'Instant PNG & WhatsApp'}
              </p>
            </button>

            <button
              type="button"
              onClick={() => update({ format: 'physical' })}
              className={`p-2 rounded-xl border text-left transition-all cursor-pointer ${
                giftCard.format === 'physical'
                  ? 'border-[#8B223C] bg-[#F7EAED] text-[#1E1815]'
                  : 'border-[#DDD3C5] bg-white text-[#574B44] hover:border-[#8B223C]/40'
              }`}
            >
              <div className="flex items-center justify-between gap-1">
                <span className="inline-flex items-center gap-1 text-[11px] font-bold">
                  <Printer className="w-3.5 h-3.5 text-[#8B223C]" />
                  {isBn ? 'ফিজিক্যাল কার্ড' : 'Physical Card'}
                </span>
                <span className="text-[10px] font-bold text-[#8B223C]">
                  {isBn ? '+৳ ১০০' : `+৳ ${PHYSICAL_CARD_FEE}`}
                </span>
              </div>
              <p className="text-[10px] text-[#6B5E57] mt-0.5 leading-tight">
                {isBn ? 'প্রিন্টেড কার্ড পার্সেলে যাবে' : 'Printed card inside parcel'}
              </p>
            </button>
          </div>

          {/* Card Occasion Theme Selector (Eid / Birthday / Wedding) */}
          <div className="grid grid-cols-3 gap-1.5">
            {GIFT_THEMES.map((t) => {
              const active = giftCard.theme === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => update({ theme: t.id })}
                  className={`py-1.5 px-2 rounded-lg border text-[11px] font-semibold flex items-center justify-center gap-1 transition-all cursor-pointer ${
                    active
                      ? 'border-[#8B223C] bg-[#F7EAED] text-[#8B223C]'
                      : 'border-[#DDD3C5] bg-white text-[#574B44] hover:border-[#8B223C]/50'
                  }`}
                >
                  <Sparkles className="w-3 h-3 shrink-0" />
                  <span>{isBn ? t.labelBn : t.labelEn}</span>
                </button>
              );
            })}
          </div>

          {/* Optional To / From */}
          <div className="grid grid-cols-2 gap-1.5">
            <input
              type="text"
              maxLength={32}
              value={giftCard.to || ''}
              onChange={(e) => update({ to: e.target.value })}
              placeholder={isBn ? 'যার জন্য (ঐচ্ছিক)' : 'To (optional)'}
              className="px-2.5 py-1.5 rounded-lg bg-white border border-[#D4C4B0] text-xs focus:outline-none focus:border-[#8B223C]"
            />
            <input
              type="text"
              maxLength={32}
              value={giftCard.from || ''}
              onChange={(e) => update({ from: e.target.value })}
              placeholder={isBn ? 'আপনার নাম (ঐচ্ছিক)' : 'From (optional)'}
              className="px-2.5 py-1.5 rounded-lg bg-white border border-[#D4C4B0] text-xs focus:outline-none focus:border-[#8B223C]"
            />
          </div>

          {/* Personal Note + Quick Theme Presets */}
          <input
            type="text"
            maxLength={140}
            value={giftCard.note || ''}
            onChange={(e) => update({ note: e.target.value })}
            placeholder={
              isBn
                ? 'আপনার শুভেচ্ছা বার্তা লিখুন...'
                : 'Write your personal gift message...'
            }
            className="w-full px-3 py-1.5 rounded-lg bg-white border border-[#D4C4B0] text-xs focus:outline-none focus:border-[#8B223C]"
          />

          <div className="flex flex-wrap gap-1">
            {(isBn ? theme.presetsBn : theme.presetsEn).map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => update({ note: preset })}
                className="text-[10px] px-2 py-0.5 rounded-full bg-[#F7EAED] text-[#8B223C] font-medium hover:bg-[#8B223C] hover:text-white transition-colors cursor-pointer"
              >
                {preset}
              </button>
            ))}
          </div>

          {/* Live Digital Card Preview + Download/WhatsApp (Zero printing required!) */}
          <GiftCardPreview card={giftCard} lang={lang} compact={compact} showActions />
        </div>
      )}
    </div>
  );
}
