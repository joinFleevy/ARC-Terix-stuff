export const PRICE_1 = 2800;
export const PRICE_2 = 5200;
export const PACK_2_SAVINGS = PRICE_1 * 2 - PRICE_2; // 400 DA
export const PROMO_DISCOUNT_RATE = 0.05; // 5% off product subtotal (not shipping)
export const VALID_STATIC_PROMOS = ['Z1VIP5', 'Z1NEXT5', 'ARC5', 'Z1VIP10', 'Z1NEXT10', 'ARC10'];

export function normalizePromoCode(raw) {
  return String(raw ?? '').trim().toUpperCase();
}

export function isValidPromoCode(raw, extraCodes = []) {
  const code = normalizePromoCode(raw);
  if (!code) return false;
  if (VALID_STATIC_PROMOS.includes(code)) return true;
  if (
    Array.isArray(extraCodes) &&
    extraCodes.some((c) => normalizePromoCode(c) === code)
  ) {
    return true;
  }
  return /^Z1-(?:5|10)-[A-Z0-9]{4}$/.test(code);
}

export function generateNextOrderCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  for (let i = 0; i < 4; i++) {
    suffix += chars[Math.floor(Math.random() * chars.length)];
  }
  return `Z1-5-${suffix}`;
}

export const COLORS = [
  {
    id: 'orca',
    code: '01',
    ar: 'أسود / أبيض',
    fr: 'Noir / Blanc (Orca)',
    shortAr: 'أسود / أبيض',
    shortFr: 'Noir / Blanc',
    swatchPrimary: '#111214',
    swatchAccent: '#F4F5F3',
    img: 'assets/images/col-orca.webp',
    thumb: 'assets/images/col-orca-thumb.webp',
    w: 864,
    h: 1151,
    altImg: 'assets/images/hero-gorpcore.webp',
    altW: 1400,
    altH: 1867,
    altPos: '50% 24%',
    altKind: 'worn',
  },
  {
    id: 'dark-magic',
    code: '02',
    ar: 'أسود / رمادي وذهبي',
    fr: 'Noir / Gris & Or',
    shortAr: 'أسود / ذهبي',
    shortFr: 'Noir / Or',
    swatchPrimary: '#111214',
    swatchAccent: '#D6A548',
    img: 'assets/images/col-dark-magic.webp',
    thumb: 'assets/images/col-dark-magic-thumb.webp',
    w: 864,
    h: 1151,
    altImg: 'assets/images/lookbook-ridge.webp',
    altW: 1200,
    altH: 1439,
    altPos: '50% 20%',
    altKind: 'worn',
  },
  {
    id: 'navy',
    code: '03',
    ar: 'كحلي / أبيض',
    fr: 'Bleu Marine / Blanc',
    shortAr: 'كحلي / أبيض',
    shortFr: 'Marine / Blanc',
    swatchPrimary: '#14233C',
    swatchAccent: '#F4F5F3',
    img: 'assets/images/col-navy.webp',
    thumb: 'assets/images/col-navy-thumb.webp',
    w: 960,
    h: 1280,
    altImg: 'assets/images/lookbook-duo-2.webp',
    altW: 1200,
    altH: 1600,
    altPos: '28% 28%',
    altKind: 'worn',
  },
  {
    id: 'charcoal',
    code: '04',
    ar: 'رمادي غامق / أسود',
    fr: 'Gris Anthracite / Noir',
    shortAr: 'رمادي / أسود',
    shortFr: 'Anthracite / Noir',
    swatchPrimary: '#494D4E',
    swatchAccent: '#111214',
    img: 'assets/images/col-charcoal.webp',
    thumb: 'assets/images/col-charcoal-thumb.webp',
    w: 960,
    h: 1280,
    altImg: 'assets/images/detail-knit.webp',
    altW: 864,
    altH: 1151,
    altPos: '50% 50%',
    altKind: 'detail',
  },
  {
    id: 'stone',
    code: '05',
    ar: 'رمادي فاتح / أبيض',
    fr: 'Gris Pierre / Blanc',
    shortAr: 'رمادي فاتح',
    shortFr: 'Gris Pierre',
    swatchPrimary: '#B8BAB4',
    swatchAccent: '#F4F5F3',
    img: 'assets/images/col-stone.webp',
    thumb: 'assets/images/col-stone-thumb.webp',
    w: 864,
    h: 1151,
    altImg: 'assets/images/lookbook-stone.webp',
    altW: 864,
    altH: 1151,
    altPos: '50% 34%',
    altKind: 'worn',
  },
  {
    id: 'chalk',
    code: '06',
    ar: 'أبيض كريمي / رمادي',
    fr: 'Blanc Craie / Gris',
    shortAr: 'أبيض كريمي',
    shortFr: 'Blanc Craie',
    swatchPrimary: '#ECECE8',
    swatchAccent: '#787B7A',
    img: 'assets/images/col-chalk.webp',
    thumb: 'assets/images/col-chalk-thumb.webp',
    w: 960,
    h: 1280,
    altImg: 'assets/images/lineup-flat.webp',
    altW: 864,
    altH: 1151,
    altPos: '50% 50%',
    altKind: 'detail',
  },
];

// Exact World Express (Djelfa) "Sans compte" 58-wilaya tariff table
export const WILAYAS = [
  { code: 1, fr: 'Adrar', ar: 'أدرار', stopDesk: 1200, domicile: 1500, delay: '48 - 96H' },
  { code: 2, fr: 'Chlef', ar: 'الشلف', stopDesk: 500, domicile: 900, delay: '24 - 48H' },
  { code: 3, fr: 'Laghouat', ar: 'الأغواط', stopDesk: 800, domicile: 1100, delay: '24 - 48H' },
  { code: 4, fr: 'Oum El Bouaghi', ar: 'أم البواقي', stopDesk: 550, domicile: 900, delay: '24 - 48H' },
  { code: 5, fr: 'Batna', ar: 'باتنة', stopDesk: 550, domicile: 900, delay: '24 - 48H' },
  { code: 6, fr: 'Béjaïa', ar: 'بجاية', stopDesk: 550, domicile: 900, delay: '24 - 48H' },
  { code: 7, fr: 'Biskra', ar: 'بسكرة', stopDesk: 700, domicile: 1000, delay: '24 - 48H' },
  { code: 8, fr: 'Béchar', ar: 'بشار', stopDesk: 1200, domicile: 1500, delay: '48 - 96H' },
  { code: 9, fr: 'Blida', ar: 'البليدة', stopDesk: 500, domicile: 900, delay: '24 - 48H' },
  { code: 10, fr: 'Bouira', ar: 'البويرة', stopDesk: 500, domicile: 900, delay: '24 - 48H' },
  { code: 11, fr: 'Tamanrasset', ar: 'تمنراست', stopDesk: 1600, domicile: 2000, delay: '48 - 96H' },
  { code: 12, fr: 'Tébessa', ar: 'تبسة', stopDesk: 700, domicile: 1000, delay: '24 - 48H' },
  { code: 13, fr: 'Tlemcen', ar: 'تلمسان', stopDesk: 550, domicile: 900, delay: '24 - 48H' },
  { code: 14, fr: 'Tiaret', ar: 'تيارت', stopDesk: 550, domicile: 900, delay: '24 - 48H' },
  { code: 15, fr: 'Tizi Ouzou', ar: 'تيزي وزو', stopDesk: 500, domicile: 900, delay: '24 - 48H' },
  { code: 16, fr: 'Alger', ar: 'الجزائر', stopDesk: 500, domicile: 900, delay: '24 - 48H' },
  { code: 17, fr: 'Djelfa', ar: 'الجلفة', stopDesk: 400, domicile: 500, delay: '24 - 48H' },
  { code: 18, fr: 'Jijel', ar: 'جيجل', stopDesk: 550, domicile: 900, delay: '24 - 48H' },
  { code: 19, fr: 'Sétif', ar: 'سطيف', stopDesk: 500, domicile: 900, delay: '24 - 48H' },
  { code: 20, fr: 'Saïda', ar: 'سعيدة', stopDesk: 650, domicile: 1000, delay: '24 - 48H' },
  { code: 21, fr: 'Skikda', ar: 'سكيكدة', stopDesk: 550, domicile: 900, delay: '24 - 48H' },
  { code: 22, fr: 'Sidi Bel Abbès', ar: 'سيدي بلعباس', stopDesk: 550, domicile: 900, delay: '24 - 48H' },
  { code: 23, fr: 'Annaba', ar: 'عنابة', stopDesk: 550, domicile: 900, delay: '24 - 48H' },
  { code: 24, fr: 'Guelma', ar: 'قالمة', stopDesk: 650, domicile: 1000, delay: '24 - 48H' },
  { code: 25, fr: 'Constantine', ar: 'قسنطينة', stopDesk: 500, domicile: 900, delay: '24 - 48H' },
  { code: 26, fr: 'Médéa', ar: 'المدية', stopDesk: 500, domicile: 900, delay: '24 - 48H' },
  { code: 27, fr: 'Mostaganem', ar: 'مستغانم', stopDesk: 550, domicile: 900, delay: '24 - 48H' },
  { code: 28, fr: "M'Sila", ar: 'المسيلة', stopDesk: 550, domicile: 900, delay: '24 - 48H' },
  { code: 29, fr: 'Mascara', ar: 'معسكر', stopDesk: 650, domicile: 1000, delay: '24 - 48H' },
  { code: 30, fr: 'Ouargla', ar: 'ورقلة', stopDesk: 900, domicile: 1200, delay: '24 - 72H' },
  { code: 31, fr: 'Oran', ar: 'وهران', stopDesk: 500, domicile: 900, delay: '24 - 48H' },
  { code: 32, fr: 'El Bayadh', ar: 'البيض', stopDesk: 900, domicile: 1200, delay: '24 - 72H' },
  { code: 33, fr: 'Illizi', ar: 'إليزي', stopDesk: 2000, domicile: 2200, delay: '48 - 96H' },
  { code: 34, fr: 'Bordj Bou Arreridj', ar: 'برج بوعريريج', stopDesk: 500, domicile: 900, delay: '24 - 48H' },
  { code: 35, fr: 'Boumerdès', ar: 'بومرداس', stopDesk: 500, domicile: 900, delay: '24 - 48H' },
  { code: 36, fr: 'El Tarf', ar: 'الطارف', stopDesk: 700, domicile: 1000, delay: '24 - 48H' },
  { code: 37, fr: 'Tindouf', ar: 'تندوف', stopDesk: 1600, domicile: 2000, delay: '48 - 96H' },
  { code: 38, fr: 'Tissemsilt', ar: 'تيسمسيلت', stopDesk: 550, domicile: 900, delay: '24 - 48H' },
  { code: 39, fr: 'El Oued', ar: 'الوادي', stopDesk: 900, domicile: 1200, delay: '24 - 72H' },
  { code: 40, fr: 'Khenchela', ar: 'خنشلة', stopDesk: 650, domicile: 1000, delay: '24 - 48H' },
  { code: 41, fr: 'Souk Ahras', ar: 'سوق أهراس', stopDesk: 650, domicile: 1000, delay: '24 - 48H' },
  { code: 42, fr: 'Tipaza', ar: 'تيبازة', stopDesk: 500, domicile: 900, delay: '24 - 48H' },
  { code: 43, fr: 'Mila', ar: 'ميلة', stopDesk: 550, domicile: 900, delay: '24 - 48H' },
  { code: 44, fr: 'Aïn Defla', ar: 'عين الدفلى', stopDesk: 500, domicile: 900, delay: '24 - 48H' },
  { code: 45, fr: 'Naâma', ar: 'النعامة', stopDesk: 900, domicile: 1200, delay: '24 - 72H' },
  { code: 46, fr: 'Aïn Témouchent', ar: 'عين تموشنت', stopDesk: 650, domicile: 1000, delay: '24 - 48H' },
  { code: 47, fr: 'Ghardaïa', ar: 'غرداية', stopDesk: 900, domicile: 1200, delay: '24 - 72H' },
  { code: 48, fr: 'Relizane', ar: 'غليزان', stopDesk: 550, domicile: 900, delay: '24 - 48H' },
  { code: 49, fr: 'Timimoun', ar: 'تيميمون', stopDesk: 1200, domicile: 1500, delay: '48 - 96H' },
  { code: 50, fr: 'Bordj Badji Mokhtar', ar: 'برج باجي مختار', stopDesk: 2000, domicile: 2200, delay: '48 - 96H' },
  { code: 51, fr: 'Ouled Djellal', ar: 'أولاد جلال', stopDesk: 800, domicile: 1100, delay: '24 - 72H' },
  { code: 52, fr: 'Beni Abbes', ar: 'بني عباس', stopDesk: 1200, domicile: 1500, delay: '48 - 96H' },
  { code: 53, fr: 'In Salah', ar: 'عين صالح', stopDesk: 1200, domicile: 1500, delay: '48 - 96H' },
  { code: 54, fr: 'In Guezzam', ar: 'عين قزام', stopDesk: 2000, domicile: 2200, delay: '48 - 96H' },
  { code: 55, fr: 'Touggourt', ar: 'تقرت', stopDesk: 900, domicile: 1200, delay: '24 - 72H' },
  { code: 56, fr: 'Djanet', ar: 'جانت', stopDesk: 2000, domicile: 2200, delay: '48 - 96H' },
  { code: 57, fr: "El M'Ghair", ar: 'المغير', stopDesk: 900, domicile: 1200, delay: '24 - 72H' },
  { code: 58, fr: 'El Meniaa', ar: 'المنيعة', stopDesk: 1100, domicile: 1400, delay: '24 - 72H' },
];

export function getColorById(id) {
  return COLORS.find((c) => c.id === id) || null;
}

export function getWilayaByCode(code) {
  const num = Number(code);
  return WILAYAS.find((w) => w.code === num) || null;
}

export function computeOrderTotal(qty, wilaya, deliveryType, promoCode = '', extraCodes = []) {
  const normalizedQty = Number(qty) === 2 ? 2 : 1;
  const subtotal = normalizedQty === 2 ? PRICE_2 : PRICE_1;
  const cleanCode = normalizePromoCode(promoCode);
  const promoApplied = cleanCode && isValidPromoCode(cleanCode, extraCodes) ? cleanCode : null;
  const discount = promoApplied ? Math.round(subtotal * PROMO_DISCOUNT_RATE) : 0;
  const discountedSubtotal = subtotal - discount;
  const shipping = wilaya
    ? deliveryType === 'domicile'
      ? wilaya.domicile
      : wilaya.stopDesk
    : 0;
  return {
    qty: normalizedQty,
    subtotal,
    promoCode: promoApplied,
    discount,
    discountedSubtotal,
    shipping,
    total: discountedSubtotal + shipping,
    delay: wilaya ? wilaya.delay : null,
  };
}
