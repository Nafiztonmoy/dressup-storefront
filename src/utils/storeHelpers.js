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

export function computeCartSummary(cart, offers, catalogById) {
  const subtotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  const count = cart.reduce((sum, item) => sum + item.qty, 0);
  const discounts = [];

  // Flash sale automatic price adjustment note or BOGO discount
  let bogoSave = 0;
  for (const line of cart) {
    if (offers.bogo.includes(line.id) && line.qty >= 2) {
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
  for (const combo of offers.combos) {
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

  const totalSavings = discounts.reduce((s, d) => s + d.amount, 0);
  const total = Math.max(0, subtotal - totalSavings);

  return { subtotal, count, discounts, totalSavings, total };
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
