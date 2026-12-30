import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const refDir = 'C:/Users/Lapshop BD/.gemini/antigravity/scratch/dressup-redesign/reference';
const appDir = 'C:/Users/Lapshop BD/.gemini/antigravity/scratch/dressup-redesign/app';

function cleanTitle(str) {
  if (!str) return str;
  return str
    .replace(/\bFlaneel\b/gi, 'Flannel')
    .replace(/\bEmbroided\b/gi, 'Embroidered')
    .replace(/\bEmroidered\b/gi, 'Embroidered')
    .replace(/\bUnstiched\b/gi, 'Unstitched')
    .replace(/\bKurty\b/gi, 'Kurti')
    .replace(/\bMegenta\b/gi, 'Magenta')
    .replace(/\bLamon\b/gi, 'Lemon')
    .replace(/\bCapsul\b/gi, 'Capsule')
    .replace(/\bTablewear\b/gi, 'Tableware')
    .replace(/\bAplicator\b/gi, 'Applicator')
    .replace(/\bFourable\b/gi, 'Pourable')
    .replace(/\bMultifunctional Greater\b/gi, 'Multifunctional Grater')
    .replace(/\bCO-ORDS\b/g, 'Co-Ords')
    .replace(/\bCO-Ords\b/g, 'Co-Ords')
    .replace(/\s+/g, ' ')
    .trim();
}

function cleanText(str) {
  if (!str || typeof str !== 'string') return str;
  return str
    .replace(/\s*\(written as\s*[“"][^”"]*[”"]\)/gi, '')
    .replace(/\s*\(highlighted on sheet[^)]*\)/gi, '')
    .replace(/\s*\(marked\/crossed out[^)]*\)/gi, '')
    .replace(/\bFlaneel\b/gi, 'Flannel')
    .replace(/\bShall Collar\b/gi, 'Shawl Collar')
    .replace(/\s+/g, ' ')
    .trim();
}

// Deterministic pseudo-random rating from product img key
function makeRating(key) {
  let h = 0;
  for (let i = 0; i < key.length; i++) h = (h * 31 + key.charCodeAt(i)) >>> 0;
  const rating = Number((4.5 + (h % 5) * 0.1).toFixed(1));
  const reviews = 12 + (h % 86);
  return { rating, reviews };
}

const COLK = [
  ['Pink', /pink|magenta|mauve|rose|cherry|peach|lavender|purple/i],
  ['Blue', /blue|teal|navy|denim|chambray|sea green|sky|cerulean/i],
  ['Red', /red|burgundy|maroon|jaam/i],
  ['Yellow & Orange', /orange|mustard|yellow|golden|saffron|lemon|sunset/i],
  ['Green', /green|olive|bottle|pest|peacock/i],
  ['Neutrals', /brown|beige|cinnamon|chocolate|onion|ash|black|white|cream|paste|misty|coffee|silver/i],
];

// 1. Load products.js
const prodSrc = fs.readFileSync(path.join(refDir, 'js/products.js'), 'utf8');
const prodCtx = {};
vm.runInNewContext(
  prodSrc + '\n__OUT = { W, F, B, N, H, MEN, DC, wtabs };',
  prodCtx
);

const BRAND_BY_DEPT = {
  women: 'Dress Up',
  men: 'Dress Up',
  decor: 'Dress Up Home',
  food: 'Yummy by Dress Up',
  beauty: 'Beautiva',
  natural: 'Herbayur',
  home: 'China Bazaar',
};

const deptEntries = [
  ['women', prodCtx.__OUT.W],
  ['beauty', prodCtx.__OUT.B],
  ['food', prodCtx.__OUT.F],
  ['home', prodCtx.__OUT.H],
  ['natural', prodCtx.__OUT.N],
  ['men', prodCtx.__OUT.MEN],
  ['decor', prodCtx.__OUT.DC],
];

const products = [];
for (const [dept, arr] of deptEntries) {
  arr.forEach((item, index) => {
    const name = cleanTitle(item.n);
    const { rating, reviews } = makeRating(item.img);
    const color =
      dept === 'women' || dept === 'men' || dept === 'decor'
        ? (COLK.find(([, re]) => re.test(name)) || ['Neutrals'])[0]
        : null;
    const stitchType =
      dept === 'women'
        ? /unstitched/i.test(name)
          ? 'Unstitched'
          : 'Ready to wear'
        : null;

    products.push({
      id: item.img,
      dept,
      ord: index,
      name,
      bn: item.bn || '',
      brand: item.br || BRAND_BY_DEPT[dept],
      subBrand: BRAND_BY_DEPT[dept],
      price: item.p,
      minPrice: item.pmin || null,
      oldPrice: item.o || null,
      img: item.img,
      category: item.c,
      tags: item.t || [],
      hasVariants: Boolean(item.v),
      sizes: item.zs || [],
      outOfStock: Boolean(item.x),
      square: Boolean(item.sq),
      sizeLabel: item.sz || '',
      areas: item.ar || [],
      concerns: item.con || [],
      ingredients: item.ing || [],
      needs: item.need || [],
      use: item.use || '',
      care: item.care || '',
      color,
      stitchType,
      rating,
      reviews,
    });
  });
}

fs.writeFileSync(
  path.join(appDir, 'src/data/catalog.json'),
  JSON.stringify(products, null, 2),
  'utf8'
);

// 2. Load offers.js
const offersSrc = fs.readFileSync(path.join(refDir, 'js/offers.js'), 'utf8');
const offersCtx = {};
vm.runInNewContext(offersSrc + '\n__OUT = { OFFERS, OFFER_TXT };', offersCtx);
const rawOffers = offersCtx.__OUT.OFFERS;

const offersData = {
  flash: rawOffers.flash,
  bogo: rawOffers.bogo,
  combos: rawOffers.combos.map(([en, bn, items, price], i) => ({
    id: `combo-${i + 1}`,
    en,
    bn,
    items,
    price,
  })),
  clear: rawOffers.clear,
  short: rawOffers.short.map(([id, price, bestBefore]) => ({
    id,
    price,
    bestBefore,
  })),
};

fs.writeFileSync(
  path.join(appDir, 'src/data/offers.json'),
  JSON.stringify(offersData, null, 2),
  'utf8'
);

// 3. Load and clean details.js -> public/data/details.json
const detailsSrc = fs.readFileSync(path.join(refDir, 'data/details.js'), 'utf8');
const detailsCtx = { window: {} };
vm.runInNewContext(detailsSrc, detailsCtx);
const rawDetails = detailsCtx.window.DU_DETAILS || {};
const cleanDetails = {};

for (const [k, v] of Object.entries(rawDetails)) {
  const cleanedMore = (v.more || [])
    .map((line) => cleanText(line))
    .filter((line) => line && !/^Top \/ Co-ord Measurements \(in Inches\):?$/i.test(line));
  cleanDetails[k] = {
    ...v,
    sum: cleanText(v.sum || ''),
    more: cleanedMore,
    spec: (v.spec || []).map(([sk, sv]) => [cleanText(sk), cleanText(sv)]),
  };
}

fs.writeFileSync(
  path.join(appDir, 'public/data/details.json'),
  JSON.stringify(cleanDetails),
  'utf8'
);

console.log(
  `Converted ${products.length} products, ${Object.keys(cleanDetails).length} detail records, and offers.`
);
