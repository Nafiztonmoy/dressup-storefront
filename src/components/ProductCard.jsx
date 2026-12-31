import React, { useState } from 'react';
import { Heart, Images, Plus, SlidersHorizontal, Star } from 'lucide-react';
import { discountPct, formatTk, getEffectivePrice, imgSrc } from '../utils/storeHelpers';

export default function ProductCard({
  product,
  offers,
  lang,
  isWished,
  onToggleWish,
  onQuickAdd,
  onOpenQuickView,
  onOpenProduct,
  compact = false,
}) {
  const isBn = lang === 'bn';
  const [imgLoaded, setImgLoaded] = useState(false);
  const eff = getEffectivePrice(product, offers);
  const pct = discountPct(eff.price, eff.oldPrice);
  const isPortrait = !product.square;

  const badge = eff.offerTag === 'FLASH'
    ? { text: isBn ? 'ফ্ল্যাশ সেল' : 'Flash Sale', cls: 'bg-[#8B223C] text-white' }
    : eff.offerTag === 'BOGO'
    ? { text: isBn ? '১+১ ফ্রি' : 'Buy 1 Get 1', cls: 'bg-[#1E1815] text-[#F2ECE3]' }
    : pct >= 5
    ? { text: `−${pct}%`, cls: 'bg-[#8B223C] text-white' }
    : product.tags.includes('emb')
    ? { text: isBn ? 'হাতের কাজ' : 'Handcrafted', cls: 'bg-[#1E1815]/90 text-[#F2ECE3]' }
    : product.tags.includes('new')
    ? { text: isBn ? 'নতুন' : 'New In', cls: 'bg-white/95 text-[#1E1815] border border-[#E5DDD2]' }
    : null;

  return (
    <article
      className={`group flex flex-col bg-white rounded-xl border border-[#ECE4D9] hover:border-[#D4C5B4] hover:shadow-lg hover:shadow-[#1E1815]/8 hover:-translate-y-1 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] overflow-hidden ${
        compact ? 'w-[180px] sm:w-[202px] shrink-0' : 'w-full'
      }`}
    >
      {/* Crisp Tightened Image Container (seamless white bg for square product cutouts!) */}
      <div
        className={`relative overflow-hidden ${
          isPortrait ? 'aspect-[4/4.7] bg-[#F5F0E8]' : 'aspect-square bg-white p-2.5 keep-light-frame'
        }`}
      >
        <button
          type="button"
          onClick={() => onOpenProduct(product)}
          className="relative block w-full h-full cursor-pointer"
          aria-label={product.name}
        >
          {!imgLoaded && (
            <span
              aria-hidden="true"
              className="skeleton-shimmer absolute inset-0 rounded-lg"
            />
          )}
          <img
            src={imgSrc(product.img)}
            alt={product.name}
            loading="lazy"
            decoding="async"
            onLoad={() => setImgLoaded(true)}
            onError={(e) => {
              e.currentTarget.onerror = null;
              e.currentTarget.src = '/hd/craft-dhaka.jpg';
              setImgLoaded(true);
            }}
            className={`w-full h-full transition-all duration-500 ease-out group-hover:scale-104 ${
              imgLoaded ? 'opacity-100' : 'opacity-0'
            } ${
              product.outOfStock ? 'blur-[1.5px] opacity-85' : ''
            } ${
              product.img2 && !product.outOfStock ? 'group-hover:opacity-0' : ''
            } ${
              isPortrait
                ? 'object-cover object-top'
                : 'object-contain object-center rounded-lg'
            }`}
          />
          {product.img2 && (
            <img
              src={imgSrc(product.img2)}
              alt=""
              aria-hidden="true"
              loading="lazy"
              decoding="async"
              className={`absolute inset-0 w-full h-full opacity-0 group-hover:opacity-100 group-hover:scale-104 transition-all duration-500 ease-out ${
                isPortrait
                  ? 'object-cover object-top'
                  : 'object-contain object-center rounded-lg'
              }`}
            />
          )}
        </button>

        {/* Subtle Multi-Photo Gallery Badge (fades cleanly on hover when Quick Add rises) */}
        {product.galleryCount > 1 && !product.outOfStock && (
          <span className="pointer-events-none absolute bottom-2 right-2 px-2 py-0.5 rounded-full bg-white/90 text-[#4B413A] border border-[#E5DDD2] text-[10px] font-semibold flex items-center gap-1 shadow-2xs sm:group-hover:opacity-0 transition-opacity duration-200">
            <Images className="w-2.5 h-2.5 text-[#8B223C]" />
            <span>{product.galleryCount}</span>
          </span>
        )}

        {/* Top-left editorial badge */}
        {badge && (
          <span
            className={`absolute top-2.5 left-2.5 px-2.5 py-1 rounded-full text-[10px] font-semibold uppercase tracking-[0.12em] shadow-xs ${badge.cls}`}
          >
            {badge.text}
          </span>
        )}

        {/* Out of stock frosted blur overlay (product remains softly visible in both Light & Dark mode!) */}
        {product.outOfStock && (
          <div className="oos-overlay pointer-events-none absolute inset-0 bg-[#FAF7F2]/50 backdrop-blur-[2.5px] flex items-center justify-center p-2">
            <span className="oos-badge px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-full bg-[#1E1815]/88 text-white text-[10px] sm:text-[11px] font-semibold uppercase tracking-wider whitespace-nowrap shadow-sm">
              <span className="sm:hidden">{isBn ? 'স্টকে নেই' : 'Restocking'}</span>
              <span className="hidden sm:inline">{isBn ? 'স্টকে নেই' : 'Showcase · Restocking'}</span>
            </span>
          </div>
        )}

        {/* Top-right Wishlist Heart */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onToggleWish(product);
          }}
          aria-label={isWished ? 'Remove from wishlist' : 'Save to wishlist'}
          className={`absolute top-2.5 right-2.5 w-8 h-8 rounded-full flex items-center justify-center transition-all shadow-xs cursor-pointer ${
            isWished
              ? 'bg-[#8B223C] text-white'
              : 'bg-white/90 hover:bg-white text-[#1E1815]'
          }`}
        >
          <Heart className={`w-4 h-4 ${isWished ? 'fill-current' : ''}`} />
        </button>

        {/* Desktop Hover Quick Action Bar (Silky smooth slide-up) */}
        {!product.outOfStock && (
          <div className="hidden sm:block absolute inset-x-2.5 bottom-2.5 translate-y-3 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]">
            {product.hasVariants ? (
              <button
                type="button"
                onClick={() => onOpenQuickView(product)}
                className="w-full py-2.5 px-3 rounded-lg bg-[#1E1815]/95 hover:bg-[#8B223C] text-white text-xs font-medium tracking-wide flex items-center justify-center gap-1.5 shadow-md transition-colors cursor-pointer"
              >
                <SlidersHorizontal className="w-3.5 h-3.5" />
                <span>{isBn ? 'সাইজ / অপশন বাছুন' : 'Select Options'}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => onQuickAdd(product, '', eff.price)}
                className="w-full py-2.5 px-3 rounded-lg bg-[#1E1815]/95 hover:bg-[#8B223C] text-white text-xs font-medium tracking-wide flex items-center justify-center gap-1.5 shadow-md transition-colors cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{isBn ? 'ব্যাগে যোগ করুন' : 'Quick Add'}</span>
              </button>
            )}
          </div>
        )}
      </div>

      {/* Card Body (Compact, tight editorial spacing) */}
      <div className="p-2.5 sm:p-3 flex-1 flex flex-col">
        <div className="flex items-center justify-between gap-2 mb-1">
          <span className="text-[10px] uppercase tracking-[0.14em] text-[#8B223C] font-semibold truncate">
            {product.brand}
          </span>
          <span className="flex items-center gap-0.5 text-[11px] text-[#6B5E57] shrink-0">
            <Star className="w-3 h-3 fill-[#B0843B] text-[#B0843B]" />
            <span className="font-medium text-[#1E1815]">{product.rating}</span>
          </span>
        </div>

        <button
          type="button"
          onClick={() => onOpenProduct(product)}
          className="text-left text-[13px] sm:text-sm font-medium text-[#1E1815] hover:text-[#8B223C] line-clamp-2 leading-snug transition-colors cursor-pointer"
        >
          {product.name}
        </button>

        {product.bn && (
          <p className="text-xs text-[#6B5E57] mt-0.5 truncate">{product.bn}</p>
        )}

        <p className="text-[11px] text-[#8E8178] mt-1">
          {product.category}
          {product.sizeLabel ? ` · ${product.sizeLabel}` : ''}
          {product.sizes.length > 0 && !product.sizeLabel
            ? ` · ${product.sizes.length} ${isBn ? 'সাইজ' : product.sizes.length === 1 ? 'size' : 'sizes'}`
            : ''}
        </p>

        {/* Zara / Uniqlo Color Swatch Dots when product has multiple colors */}
        {product.swatches?.length >= 2 && (
          <div className="flex items-center gap-1.5 mt-1.5" aria-label="Available colors">
            {product.swatches.map((hex, i) => (
              <span
                key={`${hex}-${i}`}
                className="w-3 h-3 rounded-full border border-black/20 shadow-2xs"
                style={{ backgroundColor: hex }}
              />
            ))}
          </div>
        )}

        {/* Price Row */}
        <div className="mt-auto pt-2.5 flex items-baseline justify-between gap-2">
          <div className="flex items-baseline gap-1.5 flex-wrap">
            <span className="text-sm sm:text-[15px] font-bold text-[#1E1815] tabular-nums">
              {product.minPrice && !eff.offerTag
                ? `${formatTk(product.minPrice)} – ${formatTk(product.price)}`
                : formatTk(eff.price)}
            </span>
            {eff.oldPrice && !product.minPrice && eff.oldPrice > eff.price && (
              <span className="text-xs text-[#9C8E84] line-through tabular-nums">
                {formatTk(eff.oldPrice)}
              </span>
            )}
          </div>
        </div>

        {/* Mobile Clean Action Button (below content so swiping never causes accidental taps!) */}
        {!product.outOfStock && (
          <div className="sm:hidden mt-2.5">
            {product.hasVariants ? (
              <button
                type="button"
                onClick={() => onOpenQuickView(product)}
                className="w-full py-2 rounded-lg border border-[#D8CEC2] text-[#1E1815] hover:border-[#8B223C] text-[11px] font-semibold flex items-center justify-center gap-1"
              >
                <SlidersHorizontal className="w-3 h-3" />
                <span>{isBn ? 'অপশন বাছুন' : 'Select Options'}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => onQuickAdd(product, '', eff.price)}
                className="w-full py-2 rounded-lg bg-[#1E1815] text-white text-[11px] font-semibold flex items-center justify-center gap-1"
              >
                <Plus className="w-3 h-3" />
                <span>{isBn ? 'ব্যাগে যোগ করুন' : 'Add to Bag'}</span>
              </button>
            )}
          </div>
        )}
      </div>
    </article>
  );
}
