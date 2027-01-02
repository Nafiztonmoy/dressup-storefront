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
    cardStyle: {
      background:
        'radial-gradient(circle at 50% 18%, #1C6457 0%, #0F3D35 55%, #08241F 100%)',
      color: '#FDF8EE',
      borderColor: 'rgba(232, 196, 107, 0.55)',
    },
    accentHex: '#F3D283',
    textHex: '#FDF8EE',
    subHex: '#D5EAE2',
    badgeBg: 'rgba(243, 210, 131, 0.16)',
    canvasColors: ['#18594D', '#0D352E', '#071E1A'],
    presetsEn: [
      'Eid Mubarak! Wishing you endless joy & warmth.',
      'Warm Eid wishes from our family to yours!',
    ],
    presetsBn: [
      'ঈদ মোবারক! আপনার জীবন আনন্দে ভরে উঠুক।',
      'পরিবারের সবার পক্ষ থেকে ঈদের শুভেচ্ছা!',
    ],
  },
  {
    id: 'birthday',
    labelEn: 'Birthday',
    labelBn: 'জন্মদিন',
    titleEn: 'Happy Birthday',
    titleBn: 'শুভ জন্মদিন',
    subtitleEn: 'Here’s to a radiant & unforgettable year ahead',
    subtitleBn: 'আগামী দিনগুলো হোক সুন্দর ও উজ্জ্বল',
    cardStyle: {
      background:
        'radial-gradient(circle at 50% 16%, #A62547 0%, #741730 56%, #450C1B 100%)',
      color: '#FFF8F4',
      borderColor: 'rgba(251, 224, 155, 0.55)',
    },
    accentHex: '#FCE19C',
    textHex: '#FFF8F4',
    subHex: '#F9DCE4',
    badgeBg: 'rgba(252, 225, 156, 0.16)',
    canvasColors: ['#9E2243', '#6E152D', '#3F0A18'],
    presetsEn: [
      'Happy Birthday! Hope your day is as special as you.',
      'Wishing you love, joy & timeless moments!',
    ],
    presetsBn: [
      'শুভ জন্মদিন! তোমার দিনটি হোক অনেক সুন্দর।',
      'অনেক ভালোবাসা ও শুভকামনা রইল!',
    ],
  },
  {
    id: 'wedding',
    labelEn: 'Wedding',
    labelBn: 'বিয়ে',
    titleEn: 'Wedding Wishes',
    titleBn: 'শুভ বিবাহ',
    subtitleEn: 'Celebrating a lifetime of love, grace & harmony',
    subtitleBn: 'সারাজীবনের ভালোবাসা ও সুখের কামনায়',
    cardStyle: {
      background:
        'radial-gradient(circle at 50% 18%, #FFFDF9 0%, #F7ECDC 58%, #EBD9BF 100%)',
      color: '#2B1F1A',
      borderColor: 'rgba(184, 134, 59, 0.65)',
    },
    accentHex: '#8B223C',
    goldHex: '#B8863B',
    textHex: '#2B1F1A',
    subHex: '#634F45',
    badgeBg: 'rgba(139, 34, 60, 0.1)',
    canvasColors: ['#FFFDF9', '#F6EADB', '#E8D4B8'],
    presetsEn: [
      'Congratulations on your wedding! Wishing you forever joy.',
      'May your new journey together be blessed with love!',
    ],
    presetsBn: [
      'শুভ বিবাহ! আপনাদের নতুন জীবনের জন্য অনেক শুভকামনা।',
      'চিরকাল সুখী ও সুন্দর থাকুন!',
    ],
  },
];

function getTheme(id) {
  return GIFT_THEMES.find((t) => t.id === id) || GIFT_THEMES[0];
}

// Bespoke ornate SVG artwork background for each card theme
function CardArtworkOverlay({ themeId }) {
  if (themeId === 'eid') {
    return (
      <svg
        viewBox="0 0 400 230"
        preserveAspectRatio="none"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 w-full h-full"
      >
        {/* Subtle glowing moon halo */}
        <circle cx="200" cy="36" r="54" fill="#F3D283" opacity="0.09" />
        {/* Double ornate gold frame + Mughal arch */}
        <rect x="8" y="8" width="384" height="214" rx="10" fill="none" stroke="#F3D283" strokeWidth="1" opacity="0.45" />
        <rect x="13" y="13" width="374" height="204" rx="7" fill="none" stroke="#F3D283" strokeWidth="0.6" opacity="0.28" />
        <path
          d="M28 214 V72 Q28 32 115 24 Q170 20 200 10 Q230 20 285 24 Q372 32 372 72 V214"
          fill="none"
          stroke="#F3D283"
          strokeWidth="0.9"
          opacity="0.32"
        />
        {/* Left Hanging Eid Lantern (Fanoos) */}
        <g stroke="#F3D283" fill="none" opacity="0.72">
          <line x1="48" y1="8" x2="48" y2="34" strokeWidth="1" />
          <path d="M42 36 Q48 28 54 36 L56 54 Q48 64 40 54 Z" fill="#F3D283" fillOpacity="0.18" strokeWidth="1.1" />
          <circle cx="48" cy="46" r="2.2" fill="#FFF3C4" stroke="none" />
          <line x1="48" y1="59" x2="48" y2="66" strokeWidth="0.9" />
        </g>
        {/* Right Hanging Eid Lantern (Fanoos) */}
        <g stroke="#F3D283" fill="none" opacity="0.72">
          <line x1="352" y1="8" x2="352" y2="42" strokeWidth="1" />
          <path d="M346 44 Q352 36 358 44 L360 61 Q352 70 344 61 Z" fill="#F3D283" fillOpacity="0.18" strokeWidth="1.1" />
          <circle cx="352" cy="53" r="2.2" fill="#FFF3C4" stroke="none" />
          <line x1="352" y1="66" x2="352" y2="73" strokeWidth="0.9" />
        </g>
        {/* Top-center glowing crescent moon & stars */}
        <g transform="translate(200 32)">
          <path
            d="M3 -13 A12 12 0 1 0 13 6 A9.5 9.5 0 1 1 3 -13 Z"
            fill="#F3D283"
          />
          <path d="M12 -9 v6 M9 -6 h6" stroke="#FFF4CE" strokeWidth="1.3" strokeLinecap="round" />
          <circle cx="-18" cy="-4" r="1.4" fill="#F3D283" opacity="0.8" />
          <circle cx="22" cy="-2" r="1.2" fill="#F3D283" opacity="0.75" />
        </g>
        {/* Bottom-corner filigree flourishes */}
        <path d="M16 196 Q24 206 38 208 M384 196 Q376 206 362 208" stroke="#F3D283" strokeWidth="1.1" fill="none" opacity="0.45" />
      </svg>
    );
  }

  if (themeId === 'birthday') {
    return (
      <svg
        viewBox="0 0 400 230"
        preserveAspectRatio="none"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 w-full h-full"
      >
        <circle cx="200" cy="40" r="64" fill="#FCE19C" opacity="0.09" />
        {/* Double champagne-gold boutique border */}
        <rect x="8" y="8" width="384" height="214" rx="10" fill="none" stroke="#FCE19C" strokeWidth="1" opacity="0.48" />
        <rect x="14" y="14" width="372" height="202" rx="7" fill="none" stroke="#FCE19C" strokeWidth="0.6" strokeDasharray="3 3" opacity="0.34" />
        {/* Sweeping champagne-gold corner celebration ribbons & confetti */}
        <path d="M16 58 Q46 38 78 16" fill="none" stroke="#FCE19C" strokeWidth="1" opacity="0.45" />
        <path d="M384 58 Q354 38 322 16" fill="none" stroke="#FCE19C" strokeWidth="1" opacity="0.45" />
        <g fill="#FCE19C">
          {/* 4-point celebration stars */}
          <path d="M44 40 L46 46 L52 48 L46 50 L44 56 L42 50 L36 48 L42 46 Z" opacity="0.85" />
          <path d="M356 42 L358 47 L363 49 L358 51 L356 56 L354 51 L349 49 L354 47 Z" opacity="0.85" />
          <path d="M72 26 L73.2 29.5 L76.5 30.7 L73.2 31.9 L72 35.5 L70.8 31.9 L67.5 30.7 L70.8 29.5 Z" opacity="0.65" />
          <path d="M326 28 L327.2 31.5 L330.5 32.7 L327.2 33.9 L326 37.5 L324.8 33.9 L321.5 32.7 L324.8 31.5 Z" opacity="0.65" />
          {/* Confetti dots */}
          <circle cx="56" cy="70" r="1.8" opacity="0.55" />
          <circle cx="344" cy="72" r="1.8" opacity="0.55" />
          <circle cx="36" cy="184" r="1.8" opacity="0.45" />
          <circle cx="364" cy="184" r="1.8" opacity="0.45" />
        </g>
        {/* Top-center celebratory bow / sparkle crest */}
        <g transform="translate(200 32)" stroke="#FCE19C" fill="none">
          <path d="M0 0 C-10 -10 -18 -5 -13 2 C-9 5 -4 3 0 0 Z" fill="#FCE19C" fillOpacity="0.28" strokeWidth="1.2" />
          <path d="M0 0 C10 -10 18 -5 13 2 C9 5 4 3 0 0 Z" fill="#FCE19C" fillOpacity="0.28" strokeWidth="1.2" />
          <circle cx="0" cy="0" r="2.6" fill="#FCE19C" />
          <path d="M-2 2 L-7 10 M2 2 L7 10" strokeWidth="1.1" strokeLinecap="round" />
        </g>
      </svg>
    );
  }

  // Wedding: Heirloom ivory & antique-gold floral bridal arch + interlocking rings
  return (
    <svg
      viewBox="0 0 400 230"
      preserveAspectRatio="none"
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 w-full h-full"
    >
      {/* Double antique-gold luxury stationery frame */}
      <rect x="8" y="8" width="384" height="214" rx="10" fill="none" stroke="#B8863B" strokeWidth="1.1" opacity="0.55" />
      <rect x="14" y="14" width="372" height="202" rx="7" fill="none" stroke="#B8863B" strokeWidth="0.6" opacity="0.35" />
      {/* Subtle bridal arch */}
      <path
        d="M32 212 V68 C32 26 112 18 200 18 C288 18 368 26 368 68 V212"
        fill="none"
        stroke="#C89B54"
        strokeWidth="0.85"
        opacity="0.38"
      />
      {/* Delicate gold botanical corner sprays */}
      <g stroke="#B8863B" fill="none" opacity="0.62">
        <path d="M18 58 Q30 34 56 22" strokeWidth="1.1" />
        <ellipse cx="32" cy="36" rx="5.5" ry="2.6" transform="rotate(-38 32 36)" fill="#C89B54" fillOpacity="0.28" />
        <ellipse cx="44" cy="27" rx="5" ry="2.3" transform="rotate(-18 44 27)" fill="#8B223C" fillOpacity="0.25" />
        <circle cx="24" cy="48" r="2.2" fill="#8B223C" fillOpacity="0.55" stroke="none" />

        <path d="M382 58 Q370 34 344 22" strokeWidth="1.1" />
        <ellipse cx="368" cy="36" rx="5.5" ry="2.6" transform="rotate(38 368 36)" fill="#C89B54" fillOpacity="0.28" />
        <ellipse cx="356" cy="27" rx="5" ry="2.3" transform="rotate(18 356 27)" fill="#8B223C" fillOpacity="0.25" />
        <circle cx="376" cy="48" r="2.2" fill="#8B223C" fillOpacity="0.55" stroke="none" />

        <path d="M18 176 Q28 198 52 208" strokeWidth="1" opacity="0.7" />
        <path d="M382 176 Q372 198 348 208" strokeWidth="1" opacity="0.7" />
      </g>
      {/* Top-center interlocking bridal rings + diamond */}
      <g transform="translate(200 32)" fill="none">
        <circle cx="-6" cy="2" r="8.5" stroke="#8B223C" strokeWidth="1.6" />
        <circle cx="6" cy="2" r="8.5" stroke="#B8863B" strokeWidth="1.6" />
        <path d="M0 -11 L3 -7.5 L0 -4 L-3 -7.5 Z" fill="#C89B54" />
      </g>
    </svg>
  );
}

// Wrap multiline text on HTML5 Canvas cleanly
function drawWrappedText(ctx, text, x, y, maxWidth, lineHeight, maxLines = 3) {
  const words = String(text || '').split(/\s+/);
  let line = '';
  const lines = [];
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

// Generate and download a crisp 900x540 PNG Digital Greeting Card with full luxury ornaments
export function downloadDigitalGiftCard(card, lang = 'en') {
  const theme = getTheme(card.theme);
  const isBn = lang === 'bn';
  const canvas = document.createElement('canvas');
  canvas.width = 900;
  canvas.height = 540;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Radial luxury backdrop matching the live card
  const rad = ctx.createRadialGradient(450, 110, 40, 450, 270, 560);
  rad.addColorStop(0, theme.canvasColors[0]);
  rad.addColorStop(0.58, theme.canvasColors[1]);
  rad.addColorStop(1, theme.canvasColors[2]);
  ctx.fillStyle = rad;
  ctx.fillRect(0, 0, 900, 540);

  const foil = theme.goldHex || theme.accentHex;

  // Outer & inner luxury foil borders
  ctx.strokeStyle = foil;
  ctx.globalAlpha = 0.6;
  ctx.lineWidth = 2.2;
  ctx.strokeRect(24, 24, 852, 492);
  ctx.globalAlpha = 0.32;
  ctx.lineWidth = 1;
  ctx.strokeRect(36, 36, 828, 468);

  // Corner decorative arcs
  ctx.globalAlpha = 0.5;
  ctx.lineWidth = 1.6;
  [
    [36, 36, 0, Math.PI / 2],
    [864, 36, Math.PI / 2, Math.PI],
    [864, 504, Math.PI, Math.PI * 1.5],
    [36, 504, Math.PI * 1.5, Math.PI * 2],
  ].forEach(([cx, cy, a0, a1]) => {
    ctx.beginPath();
    ctx.arc(cx, cy, 26, a0, a1);
    ctx.stroke();
  });
  ctx.globalAlpha = 1;

  // Theme-specific top emblem on canvas
  ctx.save();
  if (theme.id === 'eid') {
    // Glowing crescent moon
    ctx.fillStyle = foil;
    ctx.beginPath();
    ctx.arc(450, 82, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = theme.canvasColors[0];
    ctx.beginPath();
    ctx.arc(459, 76, 17, 0, Math.PI * 2);
    ctx.fill();
    // Hanging side lantern lines
    ctx.strokeStyle = foil;
    ctx.globalAlpha = 0.55;
    ctx.lineWidth = 1.8;
    [115, 785].forEach((lx) => {
      ctx.beginPath();
      ctx.moveTo(lx, 24);
      ctx.lineTo(lx, 96);
      ctx.stroke();
      ctx.fillStyle = foil;
      ctx.beginPath();
      ctx.ellipse(lx, 114, 14, 22, 0, 0, Math.PI * 2);
      ctx.fill();
    });
  } else if (theme.id === 'birthday') {
    // Festive gold ribbon bow + corner stars
    ctx.strokeStyle = foil;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.ellipse(432, 80, 16, 8, -0.35, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(468, 80, 16, 8, 0.35, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = foil;
    ctx.beginPath();
    ctx.arc(450, 82, 5, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Interlocking bridal rings
    ctx.strokeStyle = '#8B223C';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(438, 82, 16, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = '#B8863B';
    ctx.beginPath();
    ctx.arc(462, 82, 16, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();

  // Brand Atelier Kicker
  ctx.textAlign = 'center';
  ctx.fillStyle = theme.accentHex;
  ctx.font = '700 13px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('HOUSE OF DRESS UP  ·  DHAKA ATELIER', 450, 134);

  // Occasion Headline
  ctx.fillStyle = theme.textHex;
  ctx.font = 'italic 600 62px "Cormorant Garamond", Georgia, serif';
  ctx.fillText(isBn ? theme.titleBn : theme.titleEn, 450, 206);

  // Ornate divider: ─── ✦ ───
  ctx.strokeStyle = foil;
  ctx.globalAlpha = 0.6;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(335, 228);
  ctx.lineTo(432, 228);
  ctx.moveTo(468, 228);
  ctx.lineTo(565, 228);
  ctx.stroke();
  ctx.globalAlpha = 1;
  ctx.fillStyle = foil;
  ctx.font = '600 16px Georgia, serif';
  ctx.fillText('✦', 450, 234);

  // To line
  if (card.to?.trim()) {
    ctx.fillStyle = theme.accentHex;
    ctx.font = '600 20px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(
      isBn ? `প্রিয় ${card.to.trim()},` : `Dear ${card.to.trim()},`,
      450,
      276
    );
  }

  // Message
  const msg = card.note?.trim() || (isBn ? theme.subtitleBn : theme.subtitleEn);
  ctx.fillStyle = theme.textHex;
  ctx.font = 'italic 400 28px "Cormorant Garamond", Georgia, serif';
  drawWrappedText(ctx, `“${msg}”`, 450, card.to?.trim() ? 324 : 302, 680, 38, 3);

  // From signature
  if (card.from?.trim()) {
    ctx.fillStyle = theme.accentHex;
    ctx.font = 'italic 600 24px "Cormorant Garamond", Georgia, serif';
    ctx.fillText(
      isBn ? `— ভালোবাসাসহ, ${card.from.trim()}` : `— With love, ${card.from.trim()}`,
      450,
      438
    );
  }

  // Footer caption
  ctx.fillStyle = theme.subHex;
  ctx.globalAlpha = 0.78;
  ctx.font = '600 12px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(
    card.format === 'physical'
      ? 'PRINTED BOUTIQUE GIFT CARD  ·  DRESS UP BANGLADESH'
      : 'COMPLIMENTARY DIGITAL GIFT CARD  ·  DRESS UP BANGLADESH',
    450,
    482
  );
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
  const fromLine = card.from?.trim() ? `\n— ${card.from.trim()}` : '';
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
        style={theme.cardStyle}
        className={`keep-card-theme relative rounded-2xl border ${
          compact ? 'px-4 pt-9 pb-3.5' : 'px-5 pt-11 pb-4'
        } shadow-[0_14px_32px_-14px_rgba(30,24,21,0.45)] overflow-hidden text-center`}
      >
        {/* Bespoke Ornate Theme SVG Illustration & Arch Frame */}
        <CardArtworkOverlay themeId={theme.id} />

        {/* Subtle Luxury Foil Sheen Glide */}
        <div aria-hidden="true" className="du-gift-foil-sheen pointer-events-none absolute inset-0" />

        {/* Card Content */}
        <div className="relative z-10 flex flex-col items-center">
          <p
            style={{ color: theme.accentHex }}
            className="text-[8px] font-bold uppercase tracking-[0.26em] opacity-90"
          >
            {isPhysical
              ? isBn
                ? 'DRESS UP · প্রিন্টেড ফিজিক্যাল কার্ড'
                : 'DRESS UP · PRINTED PHYSICAL CARD'
              : 'DRESS UP · DHAKA ATELIER'}
          </p>

          <h4
            style={{ color: theme.textHex }}
            className={`font-editorial italic ${
              compact ? 'text-[23px]' : 'text-[26px]'
            } font-semibold leading-tight mt-0.5`}
          >
            {isBn ? theme.titleBn : theme.titleEn}
          </h4>

          {/* Ornate gold hairline divider */}
          <div className="flex items-center gap-2 my-1.5 opacity-80" aria-hidden="true">
            <span
              className="w-8 h-px"
              style={{ backgroundColor: theme.goldHex || theme.accentHex }}
            />
            <span
              className="text-[9px] leading-none"
              style={{ color: theme.goldHex || theme.accentHex }}
            >
              ✦
            </span>
            <span
              className="w-8 h-px"
              style={{ backgroundColor: theme.goldHex || theme.accentHex }}
            />
          </div>

          {card.to?.trim() && (
            <p
              style={{ color: theme.accentHex }}
              className="text-[11px] font-semibold tracking-wide"
            >
              {isBn ? `প্রিয় ${card.to.trim()},` : `Dear ${card.to.trim()},`}
            </p>
          )}

          <p
            style={{ color: theme.subHex }}
            className="font-editorial italic text-[14px] leading-snug max-w-[260px] mt-0.5 line-clamp-2"
          >
            “{card.note?.trim() || (isBn ? theme.subtitleBn : theme.subtitleEn)}”
          </p>

          <div className="w-full flex items-center justify-between gap-2 mt-3 pt-2 border-t border-current/12">
            <span
              style={{ backgroundColor: theme.badgeBg, color: theme.accentHex }}
              className="px-2 py-0.5 rounded-full text-[8.5px] font-bold uppercase tracking-[0.14em]"
            >
              {isPhysical
                ? isBn
                  ? 'ফিজিক্যাল · ৳ ১০০'
                  : `PHYSICAL · ৳ ${PHYSICAL_CARD_FEE}`
                : isBn
                ? 'ডিজিটাল · ফ্রি'
                : 'DIGITAL · FREE'}
            </span>

            {card.from?.trim() ? (
              <span
                style={{ color: theme.accentHex }}
                className="font-editorial italic text-[12.5px] font-semibold truncate"
              >
                — {card.from.trim()}
              </span>
            ) : (
              <span
                style={{ color: theme.subHex }}
                className="text-[8.5px] uppercase tracking-[0.2em] opacity-75"
              >
                Est. 2017
              </span>
            )}
          </div>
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

          {/* Luxury Foil-Embossed Live Card Preview + Download/WhatsApp */}
          <GiftCardPreview card={giftCard} lang={lang} compact={compact} showActions />
        </div>
      )}
    </div>
  );
}
