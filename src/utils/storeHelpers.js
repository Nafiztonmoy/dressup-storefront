import { SEARCH_SYNONYMS } from '../data/storeConfig';

export const formatTk = (amount) => {
  if (amount == null || Number.isNaN(Number(amount))) return '';
  return `৳ ${Number(amount).toLocaleString('en-IN', { maximumFractionDigits: 0 })}`;
};

export const imgSrc = (name) => {
  if (!name) return '';
  if (name.startsWith('/') || name.startsWith('http')) return name;
  if (name.startsWith('hd/')) return `/${name}`;
  return `/m/${name}.webp`;
};

export const discountPct = (price, oldPrice) => {
  if (!oldPrice || oldPrice <= price) return 0;
  return Math.round(((oldPrice - price) / oldPrice) * 100);
};

const synKeys = Object.keys(SEARCH_SYNONYMS).sort((a, b) => b.length - a.length);
const synRe = new RegExp(
  synKeys.map((k) => k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|'),
  'g'
);

export function normalizeQuery(raw) {
  return (' ' + String(raw || '').toLowerCase().trim() + ' ')
    .replace(synRe, (m) => ' ' + SEARCH_SYNONYMS[m] + ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function searchCatalog(catalog, rawQuery) {
  const q = normalizeQuery(rawQuery);
  if (!q) return [];
  const words = q.split(' ').filter((w) => w.length > 1 || /\d/.test(w));
  if (!words.length) return [];

  return catalog.filter((p) => {
    const hay = [
      p.name,
      p.bn,
      p.brand,
      p.subBrand,
      p.category,
      p.dept,
      p.color || '',
      p.stitchType || '',
      ...(p.concerns || []),
      ...(p.ingredients || []),
      ...(p.needs || []),
      ...(p.tags || []),
      ...(p.wcCats || []),
      ...(p.wcTags || []),
    ]
      .join(' ')
      .toLowerCase();

    return words.every((w) => hay.includes(w) || (w.endsWith('s') && hay.includes(w.slice(0, -1))));
  });
}

export const PROMO_CODES = {
  WELCOME10: {
    code: 'WELCOME10',
    type: 'pct',
    value: 10,
    minSubtotal: 0,
    en: '10% Welcome Discount (WELCOME10)',
    bn: '১০% ওয়েলকাম ছাড় (WELCOME10)',
  },
  EID15: {
    code: 'EID15',
    type: 'pct',
    value: 15,
    minSubtotal: 2500,
    en: '15% Festive Offer (EID15)',
    bn: '১৫% উৎসব ছাড় (EID15)',
  },
  DRESSUP200: {
    code: 'DRESSUP200',
    type: 'flat',
    value: 200,
    minSubtotal: 1500,
    en: '৳ 200 Off (DRESSUP200)',
    bn: '৳ ২০০ ছাড় (DRESSUP200)',
  },
  FREESHIP: {
    code: 'FREESHIP',
    type: 'freeship',
    value: 0,
    minSubtotal: 0,
    en: 'Free Delivery Unlocked (FREESHIP)',
    bn: 'ফ্রি ডেলিভারি আনলকড (FREESHIP)',
  },
};

export function validatePromoCode(rawCode, subtotal, isBn = false) {
  const code = String(rawCode || '').trim().toUpperCase();
  if (!code) return { valid: false, message: '' };
  const rule = PROMO_CODES[code];
  if (!rule) {
    return {
      valid: false,
      message: isBn
        ? 'কোডটি সঠিক নয়। চেষ্টা করুন: WELCOME10, DRESSUP200 বা FREESHIP'
        : 'Invalid code. Try WELCOME10, DRESSUP200, EID15, or FREESHIP.',
    };
  }
  if (subtotal < rule.minSubtotal) {
    return {
      valid: false,
      message: isBn
        ? `${code} ব্যবহার করতে ন্যূনতম ${formatTk(rule.minSubtotal)} অর্ডার প্রয়োজন।`
        : `${code} requires a minimum order of ${formatTk(rule.minSubtotal)}.`,
    };
  }
  return { valid: true, rule, message: isBn ? rule.bn : rule.en };
}

export function computeCartSummary(cart, offers, catalogById, promoCode = '') {
  const subtotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  const count = cart.reduce((sum, item) => sum + item.qty, 0);
  const discounts = [];

  // BOGO automatic discount
  let bogoSave = 0;
  for (const line of cart) {
    if (offers.bogo?.includes(line.id) && line.qty >= 2) {
      const freeUnits = Math.floor(line.qty / 2);
      bogoSave += freeUnits * line.price;
    }
  }
  if (bogoSave > 0) {
    discounts.push({
      id: 'bogo',
      en: 'Buy 1 Get 1 Offer',
      bn: 'বাই ১ গেট ১ অফার',
      amount: bogoSave,
    });
  }

  // Combo savings check
  for (const combo of offers.combos || []) {
    const hasAll = combo.items.every((id) => cart.some((line) => line.id === id && line.qty >= 1));
    if (hasAll) {
      const regularSum = combo.items.reduce((s, id) => {
        const p = catalogById[id];
        return s + (p ? p.price : 0);
      }, 0);
      const diff = regularSum - combo.price;
      if (diff > 0) {
        discounts.push({
          id: combo.id,
          en: `${combo.en} Combo Savings`,
          bn: `${combo.bn} কম্বো সাশ্রয়`,
          amount: diff,
        });
      }
    }
  }

  // Promo code discount
  let freeShipByPromo = false;
  const promoCheck = validatePromoCode(promoCode, subtotal);
  if (promoCheck.valid && promoCheck.rule) {
    const r = promoCheck.rule;
    if (r.type === 'pct') {
      const amt = Math.round((subtotal * r.value) / 100);
      if (amt > 0) discounts.push({ id: `promo-${r.code}`, en: r.en, bn: r.bn, amount: amt });
    } else if (r.type === 'flat') {
      discounts.push({ id: `promo-${r.code}`, en: r.en, bn: r.bn, amount: Math.min(subtotal, r.value) });
    } else if (r.type === 'freeship') {
      freeShipByPromo = true;
    }
  }

  const totalSavings = discounts.reduce((s, d) => s + d.amount, 0);
  const total = Math.max(0, subtotal - totalSavings);

  return { subtotal, count, discounts, totalSavings, total, freeShipByPromo };
}

export function getEffectivePrice(product, offers) {
  if (offers.flash && offers.flash[product.id]) {
    return {
      price: offers.flash[product.id],
      oldPrice: product.oldPrice || product.price,
      offerTag: 'FLASH',
    };
  }
  const shortLot = offers.short?.find((s) => s.id === product.id);
  if (shortLot) {
    return {
      price: shortLot.price,
      oldPrice: product.oldPrice || product.price,
      offerTag: 'SHORT',
      bestBefore: shortLot.bestBefore,
    };
  }
  if (offers.bogo?.includes(product.id)) {
    return {
      price: product.price,
      oldPrice: product.oldPrice,
      offerTag: 'BOGO',
    };
  }
  return {
    price: product.price,
    oldPrice: product.oldPrice,
    offerTag: null,
  };
}

let cachedCatalog = null;
let catalogPromise = null;

export async function loadCatalog() {
  if (cachedCatalog) return cachedCatalog;
  if (!catalogPromise) {
    catalogPromise = fetch('/data/catalog.json')
      .then((res) => res.json())
      .then((data) => {
        cachedCatalog = Array.isArray(data) ? data : [];
        return cachedCatalog;
      })
      .catch(() => []);
  }
  return catalogPromise;
}

let cachedDetails = null;
let detailsPromise = null;

export async function loadProductDetails() {
  if (cachedDetails) return cachedDetails;
  if (!detailsPromise) {
    detailsPromise = fetch('/data/details.json')
      .then((res) => res.json())
      .then((data) => {
        cachedDetails = data;
        return data;
      })
      .catch(() => ({}));
  }
  return detailsPromise;
}
