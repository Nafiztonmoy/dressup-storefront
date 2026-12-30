import React, { useMemo, useEffect, useState } from 'react';
import { Ruler } from 'lucide-react';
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
 * Unified Color + Size / Option Slider component for Product Detail Pages & Quick View.
 * Automatically splits compound "Colors / Body Sizes" (e.g. "dark-coffee / 40") into
 * one clean Color slider and one clean Size slider — zero cluttered boxes!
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

    // Case 1: Compound Color / Size options (e.g. Colors / Body Sizes or Colors / Size)
    const isCompound =
      values.length > 0 &&
      (values.some((v) => Array.isArray(v.k) && v.k.length >= 2) ||
        values.some((v) => String(v.l).includes(' / ')));

    if (isCompound) {
      const matrix = {}; // colorSlug -> { size -> variantObj }
      const colorList = [];
      values.forEach((v) => {
        const parts = Array.isArray(v.k) && v.k.length >= 2
          ? [v.k[0], v.k[1]]
          : String(v.l).split(' / ').map((s) => s.trim());
        const [col, sz] = parts;
        if (!matrix[col]) {
          matrix[col] = {};
          colorList.push(col);
        }
        matrix[col][sz] = v;
      });
      const allSizes = sortSizes(
        [...new Set(values.map((v) => (Array.isArray(v.k) ? v.k[1] : String(v.l).split(' / ')[1]?.trim())).filter(Boolean))]
      );
      return { mode: 'compound', colors: colorList, matrix, allSizes };
    }

    // Case 2: Single-axis options from details.opt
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

    // Case 3: Fallback sizes from catalog product.sizes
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

  // Reset indices when product changes
  useEffect(() => {
    setColorIdx(0);
    setSizeIdx(0);
    setSingleIdx(0);
  }, [product.id]);

  // Derived active values for compound mode
  const activeColor = parsed?.mode === 'compound' ? parsed.colors[colorIdx] || parsed.colors[0] : null;
  const colorSizes = useMemo(() => {
    if (parsed?.mode !== 'compound' || !activeColor) return [];
    return sortSizes(Object.keys(parsed.matrix[activeColor] || {}));
  }, [parsed, activeColor]);

  // Keep sizeIdx in bounds when color changes
  useEffect(() => {
    if (parsed?.mode === 'compound' && sizeIdx >= colorSizes.length) {
      setSizeIdx(0);
    }
  }, [parsed, colorSizes.length, sizeIdx]);

  // Notify parent whenever selection changes
  useEffect(() => {
    if (!parsed) {
      onSelect('', effPrice, effOldPrice);
      return;
    }
    if (parsed.mode === 'compound' && activeColor && colorSizes.length > 0) {
      const sz = colorSizes[Math.min(sizeIdx, colorSizes.length - 1)];
      const variant = parsed.matrix[activeColor]?.[sz];
      const label = `${formatOptionLabel(activeColor)} / ${sz}`;
      onSelect(label, variant?.p || effPrice, variant?.o || effOldPrice);
    } else if (parsed.values?.length > 0) {
      const v = parsed.values[Math.min(singleIdx, parsed.values.length - 1)];
      onSelect(formatOptionLabel(v.l), v.p || effPrice, v.o || effOldPrice);
    }
  }, [parsed, activeColor, colorSizes, sizeIdx, singleIdx, effPrice, effOldPrice]);

  if (!parsed) return null;

  const showSizeGuideBtn =
    product.dept === 'women' &&
    (parsed.mode === 'compound' || parsed.mode === 'size') &&
    onOpenSizeGuide;

  /* COMPOUND MODE: 1 Color Slider + 1 Size Slider */
  if (parsed.mode === 'compound') {
    const activeSz = colorSizes[Math.min(sizeIdx, colorSizes.length - 1)] || '';
    return (
      <div className="space-y-3.5">
        {/* 1. Unified Color Slider */}
        <div className="p-3.5 rounded-2xl bg-white border border-[#E5DDD2]">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold uppercase tracking-[0.15em] text-[#6B5E57]">
              {isBn ? 'রঙ বাছুন' : 'Color'}
            </span>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#8B223C]">
              <span
                className="w-3.5 h-3.5 rounded-full border border-black/15 shrink-0"
                style={{ backgroundColor: getColorHex(activeColor) }}
              />
              <span>{formatOptionLabel(activeColor)}</span>
            </span>
          </div>

          {parsed.colors.length > 1 && (
            <input
              type="range"
              min={0}
              max={parsed.colors.length - 1}
              step={1}
              value={colorIdx}
              onChange={(e) => setColorIdx(Number(e.target.value))}
              aria-label="Select color"
              className="w-full accent-[#8B223C] cursor-pointer h-1.5 rounded-lg"
            />
          )}

          <div className="flex items-center justify-between gap-2 mt-2.5 flex-wrap">
            {parsed.colors.map((col, idx) => {
              const active = idx === colorIdx;
              return (
                <button
                  key={col}
                  type="button"
                  onClick={() => setColorIdx(idx)}
                  className={`inline-flex items-center gap-1.5 text-xs transition-all cursor-pointer ${
                    active ? 'font-bold text-[#8B223C]' : 'text-[#6B5E57] hover:text-[#1E1815]'
                  }`}
                >
                  <span
                    className={`w-5 h-5 rounded-full border transition-transform ${
                      active
                        ? 'ring-2 ring-[#8B223C] ring-offset-1 scale-110 border-white'
                        : 'border-black/20 hover:scale-105'
                    }`}
                    style={{ backgroundColor: getColorHex(col) }}
                  />
                  <span className="text-[11px]">{formatOptionLabel(col)}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 2. Unified Size Slider (All sizes for this color in one clean track!) */}
        <div className="p-3.5 rounded-2xl bg-white border border-[#E5DDD2]">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold uppercase tracking-[0.15em] text-[#6B5E57]">
              {isBn ? 'সাইজ বাছুন' : 'Body Size'}:{' '}
              <strong className="text-[#8B223C] text-xs ml-1">{activeSz}</strong>
            </span>
            {showSizeGuideBtn && (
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

          {colorSizes.length > 1 && (
            <input
              type="range"
              min={0}
              max={colorSizes.length - 1}
              step={1}
              value={Math.min(sizeIdx, colorSizes.length - 1)}
              onChange={(e) => setSizeIdx(Number(e.target.value))}
              aria-label="Select size"
              className="w-full accent-[#8B223C] cursor-pointer h-1.5 rounded-lg"
            />
          )}

          <div className="flex items-center justify-between mt-2.5 px-0.5">
            {colorSizes.map((sz, idx) => {
              const active = idx === Math.min(sizeIdx, colorSizes.length - 1);
              return (
                <button
                  key={sz}
                  type="button"
                  onClick={() => setSizeIdx(idx)}
                  className={`min-w-[28px] py-0.5 rounded-md text-xs text-center transition-all cursor-pointer ${
                    active
                      ? 'bg-[#8B223C] text-white font-bold shadow-xs px-2'
                      : 'text-[#574B44] hover:text-[#8B223C] font-medium'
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

  /* SINGLE-AXIS MODE (Size-only, Color-only, or Weight/Volume Slider) */
  const activeItem = parsed.values[Math.min(singleIdx, parsed.values.length - 1)];
  return (
    <div className="p-3.5 rounded-2xl bg-white border border-[#E5DDD2]">
      <div className="flex items-center justify-between mb-2">
        <span className="text-[11px] font-bold uppercase tracking-[0.15em] text-[#6B5E57]">
          {parsed.label}:{' '}
          <strong className="text-[#8B223C] text-xs ml-1">
            {formatOptionLabel(activeItem.l)}
            {activeItem.p && parsed.values.some((x) => x.p !== activeItem.p)
              ? ` · ${formatTk(activeItem.p)}`
              : ''}
          </strong>
        </span>
        {showSizeGuideBtn && (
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

      {parsed.values.length > 1 && (
        <input
          type="range"
          min={0}
          max={parsed.values.length - 1}
          step={1}
          value={singleIdx}
          onChange={(e) => setSingleIdx(Number(e.target.value))}
          aria-label={`Select ${parsed.label}`}
          className="w-full accent-[#8B223C] cursor-pointer h-1.5 rounded-lg"
        />
      )}

      <div className="flex items-center justify-between gap-2 mt-2.5 flex-wrap">
        {parsed.values.map((v, idx) => {
          const active = idx === singleIdx;
          if (parsed.mode === 'color') {
            return (
              <button
                key={v.l}
                type="button"
                onClick={() => setSingleIdx(idx)}
                className={`inline-flex items-center gap-1.5 text-xs cursor-pointer ${
                  active ? 'font-bold text-[#8B223C]' : 'text-[#574B44]'
                }`}
              >
                <span
                  className={`w-5 h-5 rounded-full border ${
                    active ? 'ring-2 ring-[#8B223C] ring-offset-1 border-white' : 'border-black/20'
                  }`}
                  style={{ backgroundColor: getColorHex(v.l) }}
                />
                <span>{formatOptionLabel(v.l)}</span>
              </button>
            );
          }
          return (
            <button
              key={v.l}
              type="button"
              onClick={() => setSingleIdx(idx)}
              className={`min-w-[28px] py-0.5 rounded-md text-xs text-center transition-all cursor-pointer ${
                active
                  ? 'bg-[#8B223C] text-white font-bold shadow-xs px-2'
                  : 'text-[#574B44] hover:text-[#8B223C] font-medium'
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
