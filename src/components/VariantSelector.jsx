import React, { useMemo, useEffect, useState } from 'react';
import { Check, Ruler } from 'lucide-react';
import { formatTk } from '../utils/storeHelpers';

const COLOR_HEX_MAP = {
  'dark-coffee': '#4A2E24',
  coffee: '#5C3A2E',
  'dusty-beige': '#C8B49E',
  beige: '#D9C8B2',
  maroon: '#7B1E2E',
  'deep-maroon': '#520F1E',
  burgundy: '#6B1D2F',
  'hot-pink': '#D93D7A',
  pink: '#DF82A4',
  'sweet-pink': '#E89EB8',
  'rose-brown': '#9B6462',
  mauve: '#9E6B80',
  magenta: '#B0266A',
  black: '#1E1815',
  white: '#F7F5F0',
  'off-white': '#EFEAE0',
  cream: '#F0E4CC',
  olive: '#5D6B3B',
  'dusty-olive': '#737D58',
  green: '#2F6B48',
  'bottle-green': '#1B4332',
  'dark-bottle-green': '#173A2B',
  pest: '#9DBE96',
  blue: '#2E6295',
  'navy-blue': '#1B3152',
  navy: '#1B3152',
  'sky-blue': '#73B2DE',
  'powder-blue': '#9EBCD6',
  teal: '#1F6F78',
  'sea-green': '#3B8B7C',
  red: '#B8232E',
  orange: '#DC6B2F',
  'burnt-orange': '#B84A24',
  mustard: '#D49A2A',
  yellow: '#E3BC3B',
  golden: '#C59A38',
  brown: '#7C4F34',
  chocolate: '#543222',
  cinnamon: '#9A5B3A',
  onion: '#B87A82',
  lavender: '#B39CCB',
  purple: '#6B3D8A',
  peach: '#EAB198',
  ash: '#9B9893',
  grey: '#8A8A8A',
  silver: '#C4C6C8',
  jaam: '#5A2246',
};

function getColorHex(slug) {
  const key = String(slug || '').toLowerCase().trim();
  if (COLOR_HEX_MAP[key]) return COLOR_HEX_MAP[key];
  for (const [k, hex] of Object.entries(COLOR_HEX_MAP)) {
    if (key.includes(k)) return hex;
  }
  return '#8B223C';
}

function isLightHex(hex) {
  const c = hex.replace('#', '');
  const r = parseInt(c.slice(0, 2), 16);
  const g = parseInt(c.slice(2, 4), 16);
  const b = parseInt(c.slice(4, 6), 16);
  return (r * 299 + g * 587 + b * 114) / 1000 > 185;
}

export function formatOptionLabel(raw) {
  return String(raw || '')
    .replace(/-/g, ' ')
    .replace(/\b\w/g, (ch) => ch.toUpperCase())
    .replace(/\bMl\b/g, 'ml')
    .replace(/\bGm\b/g, 'gm')
    .replace(/\bG\b/g, 'g')
    .trim();
}

function sortSizes(list) {
  return [...list].sort((a, b) => {
    const na = parseFloat(a);
    const nb = parseFloat(b);
    if (!Number.isNaN(na) && !Number.isNaN(nb)) return na - nb;
    return String(a).localeCompare(String(b));
  });
}

/**
 * Zara / Aarong Editorial Variant Selector:
 * - Color Swatch Circles (no text boxes, no sliders)
 * - One Unified Segmented Size / Option Bar
 */
export default function VariantSelector({
  product,
  details,
  effPrice,
  effOldPrice,
  lang,
  onSelect,
  onOpenSizeGuide,
}) {
  const isBn = lang === 'bn';

  const parsed = useMemo(() => {
    const rawOpt = details?.opt;
    const values = rawOpt?.v || [];

    const isCompound =
      values.length > 0 &&
      (values.some((v) => Array.isArray(v.k) && v.k.length >= 2) ||
        values.some((v) => String(v.l).includes(' / ')));

    if (isCompound) {
      const matrix = {};
      const colorList = [];
      values.forEach((v) => {
        const parts =
          Array.isArray(v.k) && v.k.length >= 2
            ? [v.k[0], v.k[1]]
            : String(v.l)
                .split(' / ')
                .map((s) => s.trim());
        const [col, sz] = parts;
        if (!matrix[col]) {
          matrix[col] = {};
          colorList.push(col);
        }
        matrix[col][sz] = v;
      });
      return { mode: 'compound', colors: colorList, matrix };
    }

    if (values.length > 0) {
      const name = rawOpt.n || 'Option';
      const isColorOnly = /color/i.test(name);
      const isSizeOnly = /size/i.test(name);
      const sorted = isSizeOnly
        ? [...values].sort((a, b) => (parseFloat(a.l) || 0) - (parseFloat(b.l) || 0))
        : [...values].sort((a, b) => (a.p || 0) - (b.p || 0));
      return {
        mode: isColorOnly ? 'color' : isSizeOnly ? 'size' : 'single',
        label: name,
        values: sorted,
      };
    }

    if (product.sizes?.length > 0) {
      const sorted = sortSizes(product.sizes).map((sz) => ({
        l: sz,
        p: effPrice,
        o: effOldPrice,
      }));
      return { mode: 'size', label: isBn ? 'সাইজ' : 'Size', values: sorted };
    }

    return null;
  }, [details, product, effPrice, effOldPrice, isBn]);

  const [colorIdx, setColorIdx] = useState(0);
  const [sizeIdx, setSizeIdx] = useState(0);
  const [singleIdx, setSingleIdx] = useState(0);

  useEffect(() => {
    setColorIdx(0);
    setSizeIdx(0);
    setSingleIdx(0);
  }, [product.id]);

  const activeColor =
    parsed?.mode === 'compound' ? parsed.colors[colorIdx] || parsed.colors[0] : null;
  const colorSizes = useMemo(() => {
    if (parsed?.mode !== 'compound' || !activeColor) return [];
    return sortSizes(Object.keys(parsed.matrix[activeColor] || {}));
  }, [parsed, activeColor]);

  useEffect(() => {
    if (parsed?.mode === 'compound' && sizeIdx >= colorSizes.length) {
      setSizeIdx(0);
    }
  }, [parsed, colorSizes.length, sizeIdx]);

  useEffect(() => {
    if (!parsed) {
      onSelect('', effPrice, effOldPrice, null);
      return;
    }
    if (parsed.mode === 'compound' && activeColor && colorSizes.length > 0) {
      const sz = colorSizes[Math.min(sizeIdx, colorSizes.length - 1)];
      const variant = parsed.matrix[activeColor]?.[sz];
      const colorFallbackImg = Object.values(parsed.matrix[activeColor] || {}).find((x) => x?.img)?.img || null;
      const label = `${formatOptionLabel(activeColor)} / ${sz}`;
      onSelect(label, variant?.p || effPrice, variant?.o || effOldPrice, variant?.img || colorFallbackImg);
    } else if (parsed.values?.length > 0) {
      const v = parsed.values[Math.min(singleIdx, parsed.values.length - 1)];
      onSelect(formatOptionLabel(v.l), v.p || effPrice, v.o || effOldPrice, v.img || null);
    }
  }, [parsed, activeColor, colorSizes, sizeIdx, singleIdx, effPrice, effOldPrice]);

  if (!parsed) return null;

  const showSizeGuideBtn =
    product.dept === 'women' &&
    (parsed.mode === 'compound' || parsed.mode === 'size') &&
    onOpenSizeGuide;

  /* COMPOUND MODE: Color Swatch Circles + One Unified Segmented Size Bar */
  if (parsed.mode === 'compound') {
    const safeSizeIdx = Math.min(sizeIdx, colorSizes.length - 1);
    const activeSz = colorSizes[safeSizeIdx] || '';

    return (
      <div className="space-y-4">
        {/* 1. Clean Color Swatch Circles */}
        <div>
          <div className="flex items-center gap-2 mb-2.5">
            <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#6B5E57]">
              {isBn ? 'রঙ:' : 'Color:'}
            </span>
            <span className="text-xs font-semibold text-[#1E1815]">
              {formatOptionLabel(activeColor)}
            </span>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            {parsed.colors.map((col, idx) => {
              const active = idx === colorIdx;
              const hex = getColorHex(col);
              const light = isLightHex(hex);
              return (
                <button
                  key={col}
                  type="button"
                  title={formatOptionLabel(col)}
                  aria-label={formatOptionLabel(col)}
                  aria-pressed={active}
                  onClick={() => setColorIdx(idx)}
                  className={`w-8 h-8 rounded-full p-[2.5px] border-2 flex items-center justify-center transition-colors cursor-pointer ${
                    active ? 'border-[#8B223C]' : 'border-transparent hover:border-[#D4C5B4]'
                  }`}
                >
                  <span
                    className="w-full h-full rounded-full border border-black/15 flex items-center justify-center"
                    style={{ backgroundColor: hex }}
                  >
                    {active && (
                      <Check
                        className={`w-3.5 h-3.5 stroke-[2.5] ${
                          light ? 'text-[#1E1815]' : 'text-white'
                        }`}
                      />
                    )}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 2. One Unified Segmented Size Bar (Size Guide flush-aligned with bar right edge!) */}
        <div className="inline-flex flex-col max-w-full">
          <div className="flex items-center justify-between gap-6 mb-2">
            <div className="flex items-baseline gap-1.5">
              <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#6B5E57]">
                {isBn ? 'সাইজ:' : 'Size:'}
              </span>
              <span className="text-xs font-bold text-[#1E1815] tracking-normal tabular-nums">
                {activeSz}
              </span>
            </div>
            {showSizeGuideBtn && (
              <button
                type="button"
                onClick={onOpenSizeGuide}
                className="text-xs font-semibold text-[#8B223C] hover:underline flex items-center gap-1 cursor-pointer shrink-0"
              >
                <Ruler className="w-3.5 h-3.5" />
                <span>{isBn ? 'সাইজ গাইড' : 'Size Guide'}</span>
              </button>
            )}
          </div>

          <div
            className="inline-flex flex-wrap items-center gap-0.5 rounded-xl bg-white border border-[#DDD3C5] p-1 shadow-2xs"
            role="radiogroup"
            aria-label="Select body size"
          >
            {colorSizes.map((sz, idx) => {
              const active = idx === safeSizeIdx;
              return (
                <button
                  key={sz}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => setSizeIdx(idx)}
                  className={`min-w-[40px] px-3 py-1.5 rounded-lg text-xs font-semibold tracking-normal tabular-nums transition-all cursor-pointer ${
                    active
                      ? 'bg-[#1E1815] text-white shadow-xs'
                      : 'text-[#4B413A] hover:text-[#8B223C] hover:bg-[#FAF7F2]'
                  }`}
                >
                  {sz}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  /* SINGLE-AXIS MODE: Color Circles OR Unified Segmented Bar */
  const activeItem = parsed.values[Math.min(singleIdx, parsed.values.length - 1)];
  const hasDifferentPrices = parsed.values.some((x) => x.p !== activeItem.p);

  if (parsed.mode === 'color') {
    return (
      <div>
        <div className="flex items-center gap-2 mb-2.5">
          <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#6B5E57]">
            {isBn ? 'রঙ:' : 'Color:'}
          </span>
          <span className="text-xs font-semibold text-[#1E1815]">
            {formatOptionLabel(activeItem.l)}
          </span>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          {parsed.values.map((v, idx) => {
            const active = idx === singleIdx;
            const hex = getColorHex(v.l);
            const light = isLightHex(hex);
            return (
              <button
                key={v.l}
                type="button"
                title={formatOptionLabel(v.l)}
                onClick={() => setSingleIdx(idx)}
                className={`w-8 h-8 rounded-full p-[2.5px] border-2 flex items-center justify-center transition-colors cursor-pointer ${
                  active ? 'border-[#8B223C]' : 'border-transparent hover:border-[#D4C5B4]'
                }`}
              >
                <span
                  className="w-full h-full rounded-full border border-black/15 flex items-center justify-center"
                  style={{ backgroundColor: hex }}
                >
                  {active && (
                    <Check
                      className={`w-3.5 h-3.5 stroke-[2.5] ${
                        light ? 'text-[#1E1815]' : 'text-white'
                      }`}
                    />
                  )}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div className="inline-flex flex-col max-w-full">
      <div className="flex items-center justify-between gap-6 mb-2">
        <div className="flex items-baseline gap-1.5">
          <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#6B5E57]">
            {parsed.label}:
          </span>
          <span className="text-xs font-bold text-[#1E1815] tracking-normal tabular-nums">
            {formatOptionLabel(activeItem.l)}
            {hasDifferentPrices && activeItem.p ? ` · ${formatTk(activeItem.p)}` : ''}
          </span>
        </div>
        {showSizeGuideBtn && (
          <button
            type="button"
            onClick={onOpenSizeGuide}
            className="text-xs font-semibold text-[#8B223C] hover:underline flex items-center gap-1 cursor-pointer shrink-0"
          >
            <Ruler className="w-3.5 h-3.5" />
            <span>{isBn ? 'সাইজ গাইড' : 'Size Guide'}</span>
          </button>
        )}
      </div>

      <div
        className="inline-flex flex-wrap items-center gap-0.5 rounded-xl bg-white border border-[#DDD3C5] p-1 shadow-2xs"
        role="radiogroup"
        aria-label={`Select ${parsed.label}`}
      >
        {parsed.values.map((v, idx) => {
          const active = idx === singleIdx;
          return (
            <button
              key={v.l}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => setSingleIdx(idx)}
              className={`min-w-[40px] px-3 py-1.5 rounded-lg text-xs font-semibold tracking-normal tabular-nums transition-all cursor-pointer ${
                active
                  ? 'bg-[#1E1815] text-white shadow-xs'
                  : 'text-[#4B413A] hover:text-[#8B223C] hover:bg-[#FAF7F2]'
              }`}
            >
              {formatOptionLabel(v.l)}
            </button>
          );
        })}
      </div>
    </div>
  );
}
