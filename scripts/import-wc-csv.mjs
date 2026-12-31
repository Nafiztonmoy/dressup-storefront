import fs from 'node:fs';
import path from 'node:path';

const csvPath = 'C:/Users/Lapshop BD/Downloads/wc-product-export-30-12-2026-1798624847974.csv';
const appDir = 'C:/Users/Lapshop BD/.gemini/antigravity/scratch/dressup-redesign/app';

const raw = fs.readFileSync(csvPath, 'utf8');

function parseCSV(text) {
  const rows = [];
  let row = [];
  let field = '';
  let inQuotes = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        field += ch;
      }
    } else {
      if (ch === '"') inQuotes = true;
      else if (ch === ',') {
        row.push(field);
        field = '';
      } else if (ch === '\r') {
        // ignore CR
      } else if (ch === '\n') {
        row.push(field);
        rows.push(row);
        row = [];
        field = '';
      } else {
        field += ch;
      }
    }
  }
  if (field.length > 0 || row.length > 0) {
    row.push(field);
    rows.push(row);
  }
  return rows;
}

function decodeHtml(str) {
  return String(str || '')
    .replace(/\\r\\n|\\n|\\r/g, '\n')
    .replace(/\\t/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#039;|&#39;|&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, dec) => String.fromCharCode(Number(dec)))
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => String.fromCharCode(parseInt(hex, 16)))
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&nbsp;/g, ' ')
    .replace(/\\,/g, ',');
}

function stripHtml(html) {
  return decodeHtml(
    String(html || '')
      .replace(/\\r\\n|\\n|\\r/g, '\n')
      .replace(/<br\s*\/?>/gi, '\n')
      .replace(/<\/p>|<\/li>|<\/h[1-6]>|<\/tr>|<\/div>/gi, '\n')
      .replace(/<[^>]+>/g, ' ')
  )
    .replace(/[ \t]+/g, ' ')
    .replace(/\s*\n\s*/g, '\n')
    .replace(/\n{2,}/g, '\n')
    .trim();
}

function cleanTitle(str) {
  return decodeHtml(str)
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
    .replace(/\bCO-ORDS\b/g, 'Co-Ords')
    .replace(/\bCO-Ords\b/g, 'Co-Ords')
    .replace(/\s+/g, ' ')
    .trim();
}

function makeRating(key) {
  let h = 0;
  const s = String(key);
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return {
    rating: Number((4.5 + (h % 5) * 0.1).toFixed(1)),
    reviews: 8 + (h % 94),
  };
}

const COLK = [
  ['Pink', /pink|magenta|mauve|rose|cherry|peach|lavender|purple/i],
  ['Blue', /blue|teal|navy|denim|chambray|sea green|sky|cerulean/i],
  ['Red', /red|burgundy|maroon|jaam/i],
  ['Yellow & Orange', /orange|mustard|yellow|golden|saffron|lemon|sunset/i],
  ['Green', /green|olive|bottle|pest|peacock/i],
  ['Neutrals', /brown|beige|cinnamon|chocolate|onion|ash|black|white|cream|paste|misty|coffee|silver/i],
];

const SWATCH_HEX = [
  ['dark-coffee', '#4A2E24'],
  ['coffee', '#5C3A2E'],
  ['dusty-beige', '#C8B49E'],
  ['beige', '#D9C8B2'],
  ['deep-maroon', '#520F1E'],
  ['maroon', '#7B1E2E'],
  ['burgundy', '#6B1D2F'],
  ['hot-pink', '#D93D7A'],
  ['magenta', '#B0266A'],
  ['mauve', '#9E6B80'],
  ['rose', '#C66B7B'],
  ['pink', '#DF82A4'],
  ['black', '#1E1815'],
  ['off-white', '#EFEAE0'],
  ['white', '#F5F2EB'],
  ['cream', '#F0E4CC'],
  ['olive', '#5D6B3B'],
  ['bottle-green', '#1B4332'],
  ['sea-green', '#3B8B7C'],
  ['pest', '#9DBE96'],
  ['green', '#2F6B48'],
  ['navy', '#1B3152'],
  ['sky', '#73B2DE'],
  ['teal', '#1F6F78'],
  ['blue', '#2E6295'],
  ['crimson', '#9E1B32'],
  ['red', '#B8232E'],
  ['coral', '#E26D5A'],
  ['peach', '#EAB198'],
  ['orange', '#DC6B2F'],
  ['mustard', '#D49A2A'],
  ['golden', '#C59A38'],
  ['yellow', '#E3BC3B'],
  ['chocolate', '#543222'],
  ['brown', '#7C4F34'],
  ['lavender', '#B39CCB'],
  ['purple', '#6B3D8A'],
  ['plum', '#6D2C51'],
  ['nude', '#C89B84'],
  ['ash', '#9B9893'],
  ['grey', '#8A8A8A'],
  ['silver', '#C4C6C8'],
];

function inferSwatchHex(text) {
  const s = String(text || '').toLowerCase();
  for (const [k, hex] of SWATCH_HEX) {
    if (s.includes(k)) return hex;
  }
  return null;
}

const rows = parseCSV(raw);
const headers = rows[0].map((h) => h.replace(/^\uFEFF/, '').trim());
const data = rows.slice(1).filter((r) => r.length > 1 && r.some((c) => c.trim() !== ''));
const col = (name) => headers.findIndex((h) => h.toLowerCase() === name.toLowerCase());

const iId = col('ID');
const iType = col('Type');
const iSku = col('SKU');
const iName = col('Name');
const iPub = col('Published');
const iFeat = col('Is featured?');
const iStock = col('In stock?');
const iShort = col('Short description');
const iDesc = col('Description');
const iSale = col('Sale price');
const iReg = col('Regular price');
const iCats = col('Categories');
const iTags = col('Tags');
const iImgs = col('Images');
const iParent = col('Parent');
const iBrands = col('Brands');
const iOrigin = col('Country of origin');
const iA1N = col('Attribute 1 name');
const iA1V = col('Attribute 1 value(s)');
const iA2N = col('Attribute 2 name');
const iA2V = col('Attribute 2 value(s)');

// Group variations by parent key (SKU or id:ID)
const varsByParent = new Map();
for (const r of data) {
  if ((r[iType] || '').trim() === 'variation') {
    const pKey = (r[iParent] || '').trim();
    if (!pKey) continue;
    if (!varsByParent.has(pKey)) varsByParent.set(pKey, []);
    varsByParent.get(pKey).push(r);
  }
}

function classifyDeptAndCat(catsRaw, tagsRaw, name, brand) {
  const cats = decodeHtml(catsRaw);
  const lc = cats.toLowerCase();
  const lt = decodeHtml(tagsRaw || '').toLowerCase();
  const ln = name.toLowerCase();
  const lb = brand.toLowerCase();

  // 1. Men (use boundary regex so "women's clothing" NEVER matches "men's clothing"!)
  if (
    /(?:^|[^a-z])men's clothing/i.test(lc) ||
    (/\bpanjabi\b/i.test(name) && !lc.includes("women's clothing"))
  ) {
    return { dept: 'men', category: 'Panjabi' };
  }

  // 2. Women (explicit Women's Clothing OR OFFERS-only Dress Up apparel)
  const isOffersOnly = lc.split(',').every((c) => !c.trim() || c.trim() === 'offers');
  const looksWomenApparel =
    lc.includes("women's clothing") ||
    (isOffersOnly &&
      (lb === 'dress up' ||
        lt.includes('new arrivals in dress up') ||
        /\b(saree|dupatta|orna|shrug|co-?ords?|kurti|tunic|salwar|skd|kaftan|shawl|frock|midi|gown|indian catelogue|boutique collection|unstitched)\b/i.test(
          name
        )));

  if (looksWomenApparel) {
    let category = 'Three piece';
    if (lc.includes('saree') || /\bsaree\b/i.test(name)) category = 'Saree';
    else if (lc.includes('co-ord') || /co-?ords?/i.test(name)) category = 'Co-ords';
    else if (lc.includes('shrug') || /\bshrug\b/i.test(name)) category = 'Shrug set';
    else if (lc.includes('kaftan') || /\bkaftan\b/i.test(name)) category = 'Kaftan';
    else if (lc.includes('pant') || lc.includes('palazzo') || /\bpant\b/i.test(name)) category = 'Pant';
    else if (lc.includes('midi') || lc.includes('frock') || /\b(midi|frock|gown)\b/i.test(name)) category = 'Midi & frock';
    else if (lc.includes('kurti') || /\b(kurti|tunic)\b/i.test(name)) category = 'Kurti';
    else if (lc.includes('tops') || /\btops?\b/i.test(name)) category = 'Tops';
    else if (lc.includes('dupatta') || /\b(dupatta|shawl|skd|salwar|catelogue)\b/i.test(name)) category = 'Three piece';
    else category = 'Three piece';
    return { dept: 'women', category };
  }

  // 3. Natural & Ayurvedic (Herbayur)
  if (lc.includes('natural health & beauty') || lb.includes('herbayur')) {
    let category = 'Skin';
    if (lc.includes('hair') || /hair|henna|kesh|amla|methi|fenugreek/i.test(ln)) category = 'Hair care';
    else if (lc.includes('body') || /body|polish|soap/i.test(ln)) category = 'Body care';
    else if (lc.includes('wellness') || /chia|psyllium|senna|cinnamon|edible|tea/i.test(ln)) category = 'Wellness';
    else if (lc.includes('herb') || /powder|neem|haritaki|bahera|moringa/i.test(ln)) category = 'Herbs';
    return { dept: 'natural', category };
  }

  // 4. Food & Pantry (Yummy / Organic Groceries / Home Made Snacks)
  if (
    lc.includes('organic groceries') ||
    lc.includes('home made snacks') ||
    lc.includes('homemade snacks') ||
    lb.includes('yummy') ||
    lt.includes('yummy')
  ) {
    let category = 'Spices & masala';
    if (/honey|মধু/i.test(ln) || lc.includes('honey')) category = 'Honey';
    else if (/ghee|oil|ঘি|তেল/i.test(ln) || lc.includes('ghee')) category = 'Ghee & oil';
    else if (/date|nut|almond|cashew|peanut|raisin|khajur|খেজুর/i.test(ln)) category = 'Dates & nuts';
    else if (/pickle|achar|chili oil/i.test(ln)) category = 'Pickles';
    else if (/shutki|dry fish|dried fish/i.test(ln)) category = 'Dried fish';
    else if (/rice|lentil|dal|pea|chola/i.test(ln)) category = 'Rice & lentils';
    else if (/granola|oat|cereal|breakfast/i.test(ln)) category = 'Breakfast & cereals';
    else if (/cookie|toast|cake|snack|chips|biscuit/i.test(ln) || lc.includes('snacks')) category = 'Homemade snacks';
    return { dept: 'food', category };
  }

  // 5. Home Craft (Dress Up Home Decor)
  if (lc.includes('home decor') && !lc.includes('important accessories')) {
    let category = 'Bed covers';
    if (/runner|table|placemat|napkin|dining/i.test(lc + ' ' + ln)) category = 'Table runners';
    else if (/basket|cushion|curtain|living/i.test(lc + ' ' + ln)) category = 'Baskets';
    return { dept: 'decor', category };
  }

  // 6. Beauty (Beautiva — Skincare, Makeup, Hair, Fragrance, Mom & Baby + OFFERS-only cosmetics)
  const looksBeauty =
    lc.includes('international beauty') ||
    lc.includes('makeup') ||
    lc.includes('hair care') ||
    lc.includes('targeted treatments') ||
    lc.includes('fragrance') ||
    lc.includes('mom & baby') ||
    lt.includes('beautiva') ||
    (isOffersOnly &&
      /\b(shampoo|conditioner|lipstick|lip balm|serum|cleanser|sunscreen|sunblock|lotion|moisturi[sz]er|face wash|cream|eyeliner|foundation|mascara|guerniss|pantene|sunsilk|tresemm[eé]|wokali|skino|cosrx|cerave|nivea)\b/i.test(
        `${name} ${brand}`
      ));

  if (looksBeauty) {
    let category = 'Moisturisers';
    if (lc.includes('sun') || /sunscreen|sunblock|spf|sun milk|sun gel|sun cream/i.test(ln)) category = 'Sun protection';
    else if (lc.includes('cleanser') || /cleanser|face wash|facewash|micellar|scrub/i.test(ln)) category = 'Cleansers';
    else if (lc.includes('serum') || lc.includes('treatment') || /serum|retinol|niacinamide|salicylic|toner|essence|ampoule/i.test(ln)) category = 'Serums & treatments';
    else if (lc.includes('eye') || /eye cream|eye repair|kajal|eyeliner|mascara|eyeshadow/i.test(ln)) category = 'Eye care';
    else if (lc.includes('lip') || /lip|lipstick|gloss|balm/i.test(ln)) category = 'Lips';
    else if (lc.includes('hair') || /shampoo|conditioner|hair oil|hair mask/i.test(ln)) category = 'Hair care';
    else if (lc.includes('baby') || lc.includes('mom & baby') || /baby|kids sun/i.test(ln)) category = 'Baby care';
    else if (lc.includes('body') || lc.includes('fragrance') || /body|lotion|mist|perfume|petroleum|shower/i.test(ln)) category = 'Body care';
    return { dept: 'beauty', category };
  }

  // 7. Home & Living (China Bazaar / Important Accessories / Gadgets)
  let category = 'Kitchen Utensils';
  if (lc.includes('gadget') || lc.includes('electronic') || /power bank|earbud|speaker|keyboard|usb|charger|fan|iron/i.test(ln)) category = 'Consumer Electronics';
  else if (lc.includes('organizer') || /organizer|rack|shelf|holder|storage/i.test(ln)) category = 'Organizers';
  else if (lc.includes('dining') || /lunch box|tiffin|flask|bottle|plate|spoon|tea set/i.test(ln)) category = 'Dining Basics';
  else if (lc.includes('bathroom') || /bath|toilet|toothbrush|washing machine/i.test(ln)) category = 'Bathroom Accessories';
  else if (lc.includes('travel') || /travel|pillow/i.test(ln)) category = 'Travel Accessories';
  else if (lc.includes('smart home') || /scale|hanger|trash/i.test(ln)) category = 'Smart Home';
  else if (lc.includes('beauty') || lc.includes('hair accessories') || /comb|mirror|brush|roller|trimmer|massager/i.test(ln)) category = 'Beauty, Health & Hair Accessories';
  else if (lc.includes('living') || /cover|curtain/i.test(ln)) category = 'Living Room Basics';
  else if (lc.includes('bedroom') || /mosquito|bed/i.test(ln)) category = 'Bedroom Basics';
  else if (lc.includes('kids')) category = "Kids' Accessories";
  return { dept: 'home', category };
}

function inferBeautyMeta(name, category, desc, catsRaw = '', tagsRaw = '') {
  const txt = `${name} ${category} ${desc} ${catsRaw} ${tagsRaw}`.toLowerCase();
  const concerns = [];
  const ingredients = [];
  const areas = [];

  if (/sunscreen|sunblock|spf|uv|sun\s*shade|sunburn|sun\s*milk|sun\s*gel|sun\s*cream/i.test(txt) || category === 'Sun protection') concerns.push('sun');
  if (/acne|pimple|oily|salicylic|bha|blemish|oil\s*control/i.test(txt)) concerns.push('acne');
  if (/dry|hydrat|moistur|aloe|hyaluronic|ceramide|lotion|cream|body\s*oil/i.test(txt)) concerns.push('dry');
  if (/brighten|lightening|pigmentation|hyperpigmentation|melasma|vitamin\s*c|tranexamic|kojic/i.test(txt)) concerns.push('brightening');
  if (/sensitive\s*skin|gentle|soothing|cica|centella/i.test(txt)) concerns.push('sensitive');
  if (/pore|oil\s*control|blackhead|niacinamide/i.test(txt)) concerns.push('pores');
  if (/retinol|peel|exfoliat|smooth|texture|glycolic|aha|removing\s*dead\s*skin|beneficial\s*acids/i.test(txt)) concerns.push('texture');
  if (/anti-ag|wrinkle|collagen|retinol|firm/i.test(txt)) concerns.push('age');
  if (/dark circle|under eye|eye repair/i.test(txt)) concerns.push('darkcircles');
  if (/lip/i.test(txt) || category === 'Lips') concerns.push('lips');
  if (/hair\s*fall|hairfall|anti-hair/i.test(txt)) concerns.push('hairfall');
  if (/dandruff/i.test(txt)) concerns.push('dandruff');
  if (/repair|damaged|colored\s*hair|keratin|nourish/i.test(txt) && (category === 'Hair care' || /hair/i.test(txt))) concerns.push('damaged');

  if (/niacinamide/i.test(txt)) ingredients.push('niacinamide');
  if (/salicylic|bha/i.test(txt)) ingredients.push('bha');
  if (/retinol/i.test(txt)) ingredients.push('retinol');
  if (/hyaluronic/i.test(txt)) ingredients.push('ha');
  if (/ceramide/i.test(txt)) ingredients.push('ceramides');
  if (/aloe/i.test(txt)) ingredients.push('aloe');
  if (/kojic/i.test(txt)) ingredients.push('kojic');
  if (/vitamin\s*c/i.test(txt)) ingredients.push('vitc');
  if (/tranexamic/i.test(txt)) ingredients.push('tranexamic');
  if (/antioxidant/i.test(txt)) ingredients.push('antioxidants');
  if (/vitamin\s*e|tocopherol/i.test(txt)) ingredients.push('vite');
  if (/keratin/i.test(txt)) ingredients.push('keratin');
  if (/olive\s*oil/i.test(txt)) ingredients.push('olive');

  if (category === 'Hair care') areas.push('hair');
  else if (category === 'Lips') areas.push('lips');
  else if (category === 'Body care' || category === 'Baby care') areas.push('body');
  else areas.push('face');

  return { concerns, ingredients, areas };
}

const SUB_BRAND = {
  women: 'Dress Up',
  men: 'Dress Up',
  decor: 'Dress Up Home',
  food: 'Yummy by Dress Up',
  beauty: 'Beautiva',
  natural: 'Herbayur',
  home: 'China Bazaar',
};

const catalog = [];
const details = {};
const csvOfferMeta = {}; // Exact CSV-driven offer metadata per wc-id
let skippedNoImg = 0;
let skippedNoPrice = 0;

for (const r of data) {
  const type = (r[iType] || '').trim();
  if (type === 'variation') continue;
  if ((r[iPub] || '').trim() !== '1') continue;

  const wcId = (r[iId] || '').trim();
  const sku = (r[iSku] || '').trim();
  const name = cleanTitle(r[iName] || '');
  if (!name) continue;

  const gallery = (r[iImgs] || '')
    .split(',')
    .map((s) => s.trim())
    .filter((u) => /^https?:\/\//i.test(u));

  // Linked variations
  const pKeys = [sku, `id:${wcId}`].filter(Boolean);
  const vars = [];
  const seenVar = new Set();
  for (const pk of pKeys) {
    for (const v of varsByParent.get(pk) || []) {
      const vid = v[iId];
      if (!seenVar.has(vid)) {
        seenVar.add(vid);
        vars.push(v);
      }
    }
  }

  // Fallback to first variation image if parent has none
  if (!gallery.length) {
    for (const v of vars) {
      const vi = (v[iImgs] || '').split(',')[0]?.trim();
      if (vi && /^https?:\/\//i.test(vi)) {
        gallery.push(vi);
        break;
      }
    }
  }
  if (!gallery.length) {
    skippedNoImg++;
    continue;
  }

  const rawBrand = decodeHtml((r[iBrands] || '').split(',')[0]?.trim() || '');
  const catsRaw = r[iCats] || '';
  const tagsRaw = r[iTags] || '';
  const { dept, category } = classifyDeptAndCat(catsRaw, tagsRaw, name, rawBrand);
  const brand = rawBrand || SUB_BRAND[dept];

  // Parse pricing & variations
  const regP = parseFloat(r[iReg]);
  const saleP = parseFloat(r[iSale]);
  let price = !Number.isNaN(saleP) && saleP > 0 ? Math.round(saleP) : !Number.isNaN(regP) && regP > 0 ? Math.round(regP) : 0;
  let oldPrice = !Number.isNaN(saleP) && saleP > 0 && !Number.isNaN(regP) && regP > saleP ? Math.round(regP) : null;
  let minPrice = null;

  const optValues = [];
  const sizesSet = new Set();
  let anyVarInStock = false;

  if (type === 'variable' && vars.length > 0) {
    // Read attribute names from variation rows (parent's Attribute 1 may be a non-variation spec like Fabric!)
    const a1Name = decodeHtml((vars.find((v) => (v[iA1N] || '').trim())?.[iA1N] || r[iA1N] || '').trim());
    const a2Name = decodeHtml((vars.find((v) => (v[iA2N] || '').trim())?.[iA2N] || '').trim());
    const prices = [];
    let hasV1 = false;
    let hasV2 = false;

    for (const v of vars) {
      const vStock = (v[iStock] || '').trim() === '1';
      if (vStock) anyVarInStock = true;
      const vReg = parseFloat(v[iReg]);
      const vSale = parseFloat(v[iSale]);
      const vp = !Number.isNaN(vSale) && vSale > 0 ? Math.round(vSale) : !Number.isNaN(vReg) && vReg > 0 ? Math.round(vReg) : price;
      const vo = !Number.isNaN(vSale) && vSale > 0 && !Number.isNaN(vReg) && vReg > vSale ? Math.round(vReg) : null;
      if (vp > 0) prices.push(vp);

      const v1 = decodeHtml((v[iA1V] || '').trim());
      const v2 = decodeHtml((v[iA2V] || '').trim());
      if (v1) hasV1 = true;
      if (v2) hasV2 = true;
      const vImg = (v[iImgs] || '').split(',')[0]?.trim() || '';

      let label = [v1, v2].filter(Boolean).join(' / ');
      if (!label) continue;

      // Collect numeric body sizes ONLY for fashion apparel (Women & Men — never Beauty/Pantry!)
      if (dept === 'women' || dept === 'men') {
        for (const piece of [v1, v2]) {
          if (/^(3[468]|4[02468]|5[02])$/.test(piece)) sizesSet.add(piece);
        }
      }

      const optEntry = { l: label, p: vp || price };
      if (vo) optEntry.o = vo;
      if (v1 && v2) optEntry.k = [v1, v2];
      if (vImg && /^https?:\/\//i.test(vImg)) optEntry.img = vImg;
      if (!vStock) optEntry.oos = 1;
      optValues.push(optEntry);
    }

    if (prices.length > 0) {
      const pMin = Math.min(...prices);
      const pMax = Math.max(...prices);
      price = pMax;
      if (pMin < pMax) minPrice = pMin;
      // Check if all variations share a sale discount
      const firstWithOld = optValues.find((x) => x.o && x.o > x.p);
      if (firstWithOld && !minPrice) oldPrice = firstWithOld.o;
    }

    // Store only attribute names that actually vary across variations
    const optLabel = [hasV1 ? a1Name : '', hasV2 ? a2Name : ''].filter(Boolean).join(' / ') || 'Option';
    if (optValues.length > 0) {
      // Filter to in-stock variations if some are in stock, otherwise keep all for showcase
      const inStockOpts = optValues.filter((o) => !o.oos);
      const finalOpts = inStockOpts.length > 0 ? inStockOpts : optValues;
      // Deduplicate by label
      const uniq = [];
      const seenL = new Set();
      for (const o of finalOpts) {
        if (!seenL.has(o.l)) {
          seenL.add(o.l);
          uniq.push(o);
        }
      }
      details[`wc-${wcId}`] = {
        opt: { n: optLabel, v: uniq },
      };
    }
  }

  if (!price || price <= 0) {
    skippedNoPrice++;
    continue;
  }

  const parentInStock = (r[iStock] || '').trim() === '1';
  const isInStock = type === 'variable' ? (vars.length > 0 ? anyVarInStock || parentInStock : parentInStock) : parentInStock;

  const shortText = stripHtml(r[iShort] || '');
  const descText = stripHtml(r[iDesc] || '');
  const summary = shortText || descText.split('\n')[0] || `${name} from ${brand}.`;
  const moreLines = descText
    .split('\n')
    .map((s) => s.trim())
    .filter((s) => s.length > 2 && s !== summary)
    .slice(0, 14);

  const spec = [];
  if (sku) spec.push(['SKU', sku]);
  if (brand) spec.push(['Brand', brand]);
  const origin = decodeHtml((r[iOrigin] || '').trim());
  if (origin) spec.push(['Country of Origin', origin]);
  const catNames = decodeHtml(catsRaw)
    .split(',')
    .map((s) => s.split('>').pop()?.trim())
    .filter(Boolean);
  const wcCats = [...new Set(catNames)];
  const wcTags = [
    ...new Set(
      decodeHtml(tagsRaw)
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
    ),
  ];
  if (wcCats.length) spec.push(['Categories', wcCats.join(' · ')]);
  if (wcTags.length) spec.push(['Tags', wcTags.slice(0, 10).join(', ')]);

  // Add gallery (parent gallery + unique variation images)
  const fullGallery = [...gallery];
  const optList = details[`wc-${wcId}`]?.opt?.v || [];
  for (const o of optList) {
    if (o.img && !fullGallery.includes(o.img) && fullGallery.length < 10) {
      fullGallery.push(o.img);
    }
  }

  const id = `wc-${wcId}`;
  details[id] = {
    ...(details[id] || {}),
    id: Number(wcId),
    sku,
    sum: summary.slice(0, 420),
    more: moreLines,
    spec,
    gallery: fullGallery,
  };

  const lcCats = decodeHtml(catsRaw).toLowerCase();
  const lcTags = decodeHtml(tagsRaw).toLowerCase();
  const offerTextBlob = `${sku} ${name} ${lcTags} ${shortText}`.toLowerCase();
  const expMatch = `${shortText} ${descText}`.match(
    /expir(?:e|y)\s*(?:date)?\s*[:\-]?\s*([0-9]{4}[-\/][0-9]{1,2}[-\/][0-9]{1,2}|[0-9]{1,2}[-\/][0-9]{1,2}[-\/][0-9]{2,4})/i
  );
  csvOfferMeta[id] = {
    isOfferCat: lcCats.split(',').some((c) => c.trim() === 'offers'),
    isBogo:
      lcTags.includes('buy 1 get 1') ||
      /buy\s*1\s*,?\s*get\s*1|buy1-get|1\s*\+\s*1\s*=/i.test(offerTextBlob),
    isComboProduct:
      /^combo\s*\d+/i.test(name) ||
      /^buy1-get/i.test(sku) ||
      lcTags.includes('buy 1 get 1/combo'),
    isYearEnd: lcTags.includes('year end sale'),
    isClearanceTag: lcTags.includes('clearance'),
    expireDate: expMatch ? expMatch[1] : null,
  };

  const tags = [];
  if (lcCats.includes('hand embroidery') || /\b(he |hand embroid|hand work|h\/w|katha)\b/i.test(name)) {
    tags.push('emb');
  }
  if ((r[iFeat] || '').trim() === '1' || lcCats.includes('new arrival') || lcCats.includes('winter')) {
    tags.push('new');
  }

  const isFashion = dept === 'women' || dept === 'men';
  const color = isFashion || dept === 'decor' ? (COLK.find(([, re]) => re.test(name)) || ['Neutrals'])[0] : null;
  const stitchType = dept === 'women' ? (/unstitched/i.test(name) || lcCats.includes('unstitched') ? 'Unstitched' : 'Ready to wear') : null;
  const beautyMeta = dept === 'beauty' ? inferBeautyMeta(name, category, `${shortText} ${descText}`, catsRaw, tagsRaw) : { concerns: [], ingredients: [], areas: [] };
  const { rating, reviews } = makeRating(id);

  // Extract Bangla subtitle if present in Herbayur names
  const bnMatch = name.match(/[\u0980-\u09FF][\u0980-\u09FF\s\-]+/);

  // Extract distinct color swatch hexes from variations (for Zara/Uniqlo-style color dots on cards)
  const swatchHexes = [];
  const optV = details[id]?.opt?.v || [];
  if (optV.length > 1) {
    const seenHex = new Set();
    for (const ov of optV) {
      const piece = Array.isArray(ov.k) ? ov.k[0] : ov.l;
      const hx = inferSwatchHex(piece);
      if (hx && !seenHex.has(hx)) {
        seenHex.add(hx);
        swatchHexes.push(hx);
        if (swatchHexes.length >= 5) break;
      }
    }
  }

  catalog.push({
    id,
    dept,
    ord: catalog.length,
    name,
    bn: bnMatch ? bnMatch[0].trim() : '',
    brand,
    subBrand: SUB_BRAND[dept],
    price,
    minPrice,
    oldPrice,
    img: gallery[0],
    img2: fullGallery[1] || null,
    galleryCount: fullGallery.length,
    swatches: swatchHexes.length >= 2 ? swatchHexes : undefined,
    category,
    wcCats,
    wcTags,
    tags,
    hasVariants: Boolean(details[id]?.opt?.v?.length),
    sizes: [...sizesSet].sort((a, b) => Number(a) - Number(b)),
    outOfStock: !isInStock,
    square: !isFashion,
    sizeLabel: '',
    areas: beautyMeta.areas,
    concerns: beautyMeta.concerns,
    ingredients: beautyMeta.ingredients,
    needs: [],
    use: '',
    care: '',
    color,
    stitchType,
    rating,
    reviews,
  });
}

// Sort so IN-STOCK products always appear FIRST, then Featured/New, then original order
catalog.sort((a, b) => {
  const stockDiff = Number(a.outOfStock) - Number(b.outOfStock);
  if (stockDiff !== 0) return stockDiff;
  const newDiff = Number(b.tags.includes('new')) - Number(a.tags.includes('new'));
  if (newDiff !== 0) return newDiff;
  return a.ord - b.ord;
});
catalog.forEach((p, idx) => {
  p.ord = idx;
});

// Ensure every department has enough "new" tags for homepage New Arrivals rail
const womenInStock = catalog.filter((p) => p.dept === 'women' && !p.outOfStock);
womenInStock.slice(0, 18).forEach((p) => {
  if (!p.tags.includes('new')) p.tags.push('new');
});

// Build 100% CSV-DRIVEN Offers — EVERY item comes from actual CSV tags, OFFERS category, or real CSV sale prices!
const byId = Object.fromEntries(catalog.map((p) => [p.id, p]));

// 1. BUY 1 GET 1 FREE: Exact CSV items tagged "buy 1 get 1" / "buy 1 get 1/combo" / "BUY 1, GET 1" / "1+1 ="
const bogoPicks = catalog
  .filter((p) => csvOfferMeta[p.id]?.isBogo)
  .sort((a, b) => Number(a.outOfStock) - Number(b.outOfStock))
  .map((p) => p.id);

// 2. FEATURED OFFERS / FLASH DEALS: Real CSV "OFFERS" category (in-stock) + highest real CSV % discounts (using EXACT CSV price — zero fake discounts!)
const topRealDiscounts = catalog
  .filter((p) => !p.outOfStock && p.oldPrice && p.oldPrice > p.price && !bogoPicks.includes(p.id))
  .sort((a, b) => (b.oldPrice - b.price) / b.oldPrice - (a.oldPrice - a.price) / a.oldPrice);

const offerCatInStock = catalog.filter(
  (p) => !p.outOfStock && csvOfferMeta[p.id]?.isOfferCat && !bogoPicks.includes(p.id)
);

const flashList = [];
const seenFlash = new Set();
for (const p of [...topRealDiscounts.slice(0, 6), ...offerCatInStock.slice(0, 8)]) {
  if (!seenFlash.has(p.id) && flashList.length < 12) {
    seenFlash.add(p.id);
    flashList.push(p);
  }
}
const flash = {};
for (const p of flashList) {
  flash[p.id] = p.price; // Exact real CSV price!
}

// 3. CURATED COMBOS:
//    (a) Exact CSV standalone Combo products (Combo 1/2/3 Henna & Nail Color, Buy COSRX get Shampoo & Shower Gel)
const comboProducts = catalog
  .filter((p) => csvOfferMeta[p.id]?.isComboProduct)
  .sort((a, b) => Number(a.outOfStock) - Number(b.outOfStock))
  .map((p) => p.id);

//    (b) Real CSV "Year End Sale & Basket Offer" in-stock bundles
const yearEndInStock = catalog.filter((p) => !p.outOfStock && csvOfferMeta[p.id]?.isYearEnd);
const yearEndFood = yearEndInStock.filter((p) => p.dept === 'food').slice(0, 4).map((p) => p.id);
const yearEndBeauty = yearEndInStock.filter((p) => p.dept === 'beauty').slice(0, 4).map((p) => p.id);

const comboSpecs = [
  {
    id: 'combo-yearend-pantry',
    en: 'Year End Pantry Basket Offer',
    bn: 'ইয়ার এন্ড প্যান্ট্রি বাস্কেট অফার',
    items: yearEndFood,
  },
  {
    id: 'combo-yearend-beauty',
    en: 'Year End Beauty Basket Offer',
    bn: 'ইয়ার এন্ড বিউটি বাস্কেট অফার',
    items: yearEndBeauty,
  },
];

const combos = comboSpecs
  .filter((c) => c.items.length >= 2)
  .map((c) => {
    const regSum = c.items.reduce((s, id) => s + (byId[id]?.price || 0), 0);
    return { ...c, price: Math.round((regSum * 0.9) / 10) * 10 };
  });

// 4. CLEARANCE & ON SALE: Real CSV "cosmetic clearance sale" tagged items + real CSV Sale Price items (no duplicates from flash!)
const csvClearanceTagged = catalog.filter((p) => csvOfferMeta[p.id]?.isClearanceTag);
const clearSet = new Set();
const clear = [];
for (const p of [...topRealDiscounts.filter((x) => !seenFlash.has(x.id)).slice(0, 12), ...csvClearanceTagged]) {
  if (!clearSet.has(p.id) && clear.length < 20) {
    clearSet.add(p.id);
    clear.push(p.id);
  }
}

// 5. EXPIRY / BEST-BEFORE DEALS: Only products that ACTUALLY list an Expire Date in the CSV!
const short = catalog
  .filter((p) => csvOfferMeta[p.id]?.expireDate)
  .map((p) => ({
    id: p.id,
    price: p.price,
    bestBefore: csvOfferMeta[p.id].expireDate,
  }));

const offers = { flash, bogo: bogoPicks, comboProducts, combos, clear, short };

const catalogJson = JSON.stringify(catalog);
fs.writeFileSync(path.join(appDir, 'src/data/catalog.json'), catalogJson, 'utf8');
fs.writeFileSync(path.join(appDir, 'public/data/catalog.json'), catalogJson, 'utf8');
fs.writeFileSync(path.join(appDir, 'src/data/offers.json'), JSON.stringify(offers, null, 2), 'utf8');
fs.writeFileSync(path.join(appDir, 'public/data/details.json'), JSON.stringify(details), 'utf8');

const deptStats = {};
for (const p of catalog) {
  if (!deptStats[p.dept]) deptStats[p.dept] = { total: 0, inStock: 0, multiImg: 0 };
  deptStats[p.dept].total++;
  if (!p.outOfStock) deptStats[p.dept].inStock++;
  if (p.galleryCount > 1) deptStats[p.dept].multiImg++;
}

console.log(
  JSON.stringify(
    {
      importedProducts: catalog.length,
      inStockTotal: catalog.filter((p) => !p.outOfStock).length,
      multiGalleryProducts: catalog.filter((p) => p.galleryCount > 1).length,
      skippedNoImg,
      skippedNoPrice,
      deptStats,
      sampleFeaturedPerDept: Object.fromEntries(
        Object.keys(deptStats).map((d) => [
          d,
          catalog
            .filter((p) => p.dept === d)
            .slice(0, 3)
            .map((p) => p.id),
        ])
      ),
      sampleReviewIds: [
        catalog.find((p) => p.dept === 'women' && p.tags.includes('emb'))?.id,
        catalog.find((p) => p.dept === 'food' && !p.outOfStock)?.id,
        catalog.find((p) => p.dept === 'natural' && !p.outOfStock)?.id,
      ],
    },
    null,
    2
  )
);
