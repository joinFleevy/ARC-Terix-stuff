import {
  COLORS,
  PRICE_1,
  PRICE_2,
  WILAYAS,
  computeOrderTotal,
  getColorById,
  getWilayaByCode,
  isValidPromoCode,
  normalizePromoCode,
} from './data/catalog.js?v=6';
import { STORE_CONFIG } from './data/config.js';

/* ==========================================================================
   Translations (Natural AR/Darja RTL + FR LTR)
   ========================================================================== */
const I18N = {
  ar: {
    skipToContent: 'الانتقال إلى المحتوى',
    navProduct: 'المنتج',
    navLookbook: 'الصور',
    navOrder: 'اطلب',
    currency: 'دج',
    heroLead: 'بوني جاكار شتوي بـ 6 ألوان. التوصيل لـ 58 ولاية والدفع عند الاستلام.',
    heroDuoInline: 'قطعتين 5\u00A0000\u00A0دج',
    heroCta: 'اختر اللون واطلب',
    heroLookbook: 'شوف الصور',
    packLegend: 'الكمية',
    pack1Title: 'قطعة واحدة',
    pack2Title: 'قطعتين',
    pack2Sub: 'توفير 400 دج · توصيل واحد',
    color1Label: 'اللون',
    color1LabelFirst: 'اللون الأول',
    color2Label: 'اللون الثاني',
    colorPreviewHint: 'اضغط على الصورة للتكبير',
    stageStudio: 'استوديو',
    stageWorn: 'ملبوس',
    stageDetail: 'عن قرب',
    spec1: 'مقاوم للماء',
    spec2: 'خفيف الوزن ومريح',
    spec3: 'نسيج مزدوج بتفاصيل منسوجة',
    spec4: 'يأتي مع كيس خاص للتخزين',
    spec5: 'متوفر بـ 6 ألوان',
    spec6: 'مقاس مرن يناسب الجميع',
    slot1Prefix: 'اللون 1',
    slot2Prefix: 'اللون 2',
    nameLabel: 'الاسم الكامل',
    namePlaceholder: 'أمين بن علي',
    nameError: 'اكتب الاسم الكامل (حرفين على الأقل).',
    phoneLabel: 'رقم الهاتف',
    phoneError: 'أدخل رقم هاتف جزائري صحيح (10 أرقام).',
    wilayaLabel: 'الولاية',
    wilayaPlaceholder: 'اختر الولاية...',
    wilayaError: 'اختر الولاية لحساب سعر التوصيل.',
    deliveryLegend: 'التوصيل',
    deskTitle: 'مكتب التوصيل',
    deskFrom: 'ابتداءً من 400\u00A0دج',
    homeTitle: 'توصيل للمنزل',
    homeFrom: 'ابتداءً من 500\u00A0دج',
    addressLabelOptional: 'البلدية / المكتب (اختياري)',
    addressLabelRequired: 'البلدية والعنوان',
    addressPlaceholder: 'البلدية، الحي...',
    addressError: 'أدخل البلدية والعنوان للتوصيل للمنزل.',
    promoLabel: 'كوبون التخفيض (5%)',
    promoOptional: '(اختياري)',
    couponTitle: 'كوبون خصم 5% هدية مع كل طلبية',
    couponSub: 'تستعملو في طلبيتك الجاية من Z1',
    promoPlaceholder: 'Z1-5-XXXX',
    promoApply: 'تطبيق',
    promoRemove: 'إزالة',
    promoApplied: 'تم تطبيق خصم 5% على سعر المنتج.',
    promoInvalid: 'هذا الكود غير صحيح. تأكد من الحروف وجرّب مجدداً.',
    promoDiscountLabel: 'كوبون التخفيض (5%)',
    sumColorsSingle: 'اللون',
    sumColorsDuo: 'الألوان',
    sumSubtotal: 'المنتج',
    sumShipping: 'التوصيل',
    sumSelectWilaya: 'اختر الولاية',
    sumTotal: 'الإجمالي عند الاستلام',
    submitLabelPrefix: 'تأكيد الطلب —',
    submitting: 'جاري الإرسال...',
    formTrustNote: 'الدفع عند الاستلام بعد فتح الطرد · كود خصم 5% على طلبيتك الجاية',
    successTitle: 'تم تسجيل طلبك',
    successDesc: 'سنتصل بك لتأكيد الطلب قبل الإرسال.',
    rewardTitle: 'هديتك: خصم 5% على طلبيتك الجاية من Z1',
    copyCode: 'نسخ الكود',
    copiedCode: 'تم النسخ',
    rewardNote: 'احتفظ بالكود ولا صوّرو باش تستعملو في أي طلبية جاية.',
    newOrderBtn: 'طلبية جديدة',
    errGeneric: 'تعذر إرسال الطلب حالياً. حاول مرة أخرى.',
    errNetwork: 'تعذر الاتصال بالشبكة. تحقق من الإنترنت وحاول مجدداً.',
    acc1Title: 'المواصفات والتغليف',
    acc1Body: 'بوني مقاوم للماء وخفيف الوزن، محبوك بنقشة جاكار مزدوجة (الشعار منسوج في القماش، وليس طباعة). مقاس واحد مرن يناسب الجميع. يأتي مع كيس خاص للتخزين، ويُشحن داخل علبة كرتون محمية وكيس شحن 30×40 مقاوم للماء.',
    acc2Title: 'التوصيل والدفع',
    acc2Body: 'التوصيل لـ 58 ولاية عبر World Express (24–48 ساعة للشمال والوسط، 24–72 ساعة للجنوب، 48–96 ساعة لأقصى الجنوب). الدفع نقداً عند الاستلام بعد فحص الطرد.',
    lookTitle: 'في الميدان',
    lookDesc: 'اضغط للتكبير',
    footerShipping: 'World Express · 58 ولاية',
  },
  fr: {
    skipToContent: 'Aller au contenu',
    navProduct: 'Produit',
    navLookbook: 'Lookbook',
    navOrder: 'Commander',
    currency: 'DA',
    heroLead: 'Bonnet jacquard d’hiver en 6 coloris. Livraison 58 wilayas, paiement à la livraison.',
    heroDuoInline: 'Les 2 à 5\u00A0000\u00A0DA',
    heroCta: 'Choisir et commander',
    heroLookbook: 'Voir le lookbook',
    packLegend: 'Quantité',
    pack1Title: '1 pièce',
    pack2Title: '2 pièces',
    pack2Sub: 'Économisez 400 DA · 1 livraison',
    color1Label: 'Coloris',
    color1LabelFirst: 'Coloris 1',
    color2Label: 'Coloris 2',
    colorPreviewHint: 'Touchez l’aperçu pour agrandir',
    stageStudio: 'Studio',
    stageWorn: 'Porté',
    stageDetail: 'Détail',
    spec1: 'Résistant à l’eau',
    spec2: 'Léger et confortable',
    spec3: 'Maille double face tissée',
    spec4: 'Livré avec pochette de rangement',
    spec5: 'Disponible en 6 coloris',
    spec6: 'Taille unique extensible',
    slot1Prefix: 'Coloris 1',
    slot2Prefix: 'Coloris 2',
    nameLabel: 'Nom complet',
    namePlaceholder: 'Amine Benali',
    nameError: 'Entrez votre nom complet (au moins 2 caractères).',
    phoneLabel: 'Téléphone',
    phoneError: 'Entrez un numéro algérien valide (10 chiffres).',
    wilayaLabel: 'Wilaya',
    wilayaPlaceholder: 'Choisir une wilaya...',
    wilayaError: 'Sélectionnez votre wilaya pour calculer la livraison.',
    deliveryLegend: 'Livraison',
    deskTitle: 'Stop Desk',
    deskFrom: 'dès 400\u00A0DA',
    homeTitle: 'À domicile',
    homeFrom: 'dès 500\u00A0DA',
    addressLabelOptional: 'Commune / Bureau (optionnel)',
    addressLabelRequired: 'Commune et adresse',
    addressPlaceholder: 'Commune, quartier...',
    addressError: 'Précisez la commune et l’adresse pour la livraison à domicile.',
    promoLabel: 'Code coupon (-5%)',
    promoOptional: '(optionnel)',
    couponTitle: 'Coupon -5% offert avec chaque commande',
    couponSub: 'Valable sur votre prochain achat Z1',
    promoPlaceholder: 'Z1-5-XXXX',
    promoApply: 'Appliquer',
    promoRemove: 'Retirer',
    promoApplied: 'Réduction de 5% appliquée sur le produit.',
    promoInvalid: 'Code promo invalide. Vérifiez et réessayez.',
    promoDiscountLabel: 'Coupon (-5%)',
    sumColorsSingle: 'Coloris',
    sumColorsDuo: 'Coloris',
    sumSubtotal: 'Sous-total',
    sumShipping: 'Livraison',
    sumSelectWilaya: 'Choisir wilaya',
    sumTotal: 'Total à payer',
    submitLabelPrefix: 'Confirmer —',
    submitting: 'Envoi...',
    formTrustNote: 'Paiement à la livraison après vérification · Code -5% offert pour la prochaine commande',
    successTitle: 'Commande enregistrée',
    successDesc: 'Nous vous appelons rapidement pour confirmer l’expédition.',
    rewardTitle: 'Cadeau : -5% sur votre prochaine commande Z1',
    copyCode: 'Copier le code',
    copiedCode: 'Copié',
    rewardNote: 'Gardez ce code ou faites une capture pour votre prochain achat.',
    newOrderBtn: 'Nouvelle commande',
    errGeneric: 'Impossible d’envoyer la commande. Réessayez.',
    errNetwork: 'Erreur réseau. Vérifiez votre connexion.',
    acc1Title: 'Détails & emballage',
    acc1Body: 'Bonnet résistant à l’eau et léger, en maille jacquard double face (logo tissé, pas imprimé). Taille unique extensible. Livré avec pochette de rangement, dans une boîte rigide et un sac étanche 30×40.',
    acc2Title: 'Livraison & paiement',
    acc2Body: '58 wilayas via World Express (24–48H Nord & Centre, 24–72H Sud, 48–96H Grand Sud). Paiement cash après ouverture et vérification du colis.',
    lookTitle: 'Lookbook',
    lookDesc: 'Touchez pour agrandir',
    footerShipping: 'World Express · 58 wilayas',
  },
};

/* ==========================================================================
   First-Touch Attribution + Zero-LCP-Impact Analytics / Pixel Hooks
   ========================================================================== */
const pageEnteredAt = Date.now();
let initiatedCheckout = false;
let orderCompleted = false;
let visitSent = false;
let maxScrollPct = 0;
let furthestStep = 'hero';

function bumpStep(step) {
  const rank = { hero: 0, gallery: 1, form: 2 };
  if ((rank[step] ?? 0) > (rank[furthestStep] ?? 0)) {
    furthestStep = step;
  }
}

function updateScrollDepth() {
  const docH = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
  const pct = Math.min(100, Math.max(0, Math.round((window.scrollY / docH) * 100)));
  if (pct > maxScrollPct) maxScrollPct = pct;
}
window.addEventListener('scroll', updateScrollDepth, { passive: true });

function detectAttribution() {
  const cached = (() => {
    try {
      return JSON.parse(sessionStorage.getItem('z1_attr') || 'null');
    } catch {
      return null;
    }
  })();
  if (cached) return cached;

  const params = new URLSearchParams(window.location.search);
  const utmSource = (params.get('utm_source') || '').trim();
  const utmCampaign = (params.get('utm_campaign') || '').trim();
  const ref = document.referrer || '';
  const refLower = ref.toLowerCase();

  let source = 'Direct';
  if (utmSource) {
    source = utmSource;
  } else if (params.has('ttclid') || refLower.includes('tiktok')) {
    source = 'TikTok';
  } else if (refLower.includes('instagram')) {
    source = 'Instagram';
  } else if (params.has('fbclid') || refLower.includes('facebook') || refLower.includes('fb.com') || refLower.includes('messenger')) {
    source = 'Facebook';
  } else if (refLower.includes('whatsapp') || refLower.includes('wa.me')) {
    source = 'WhatsApp';
  } else if (refLower.includes('google.')) {
    source = 'Google';
  } else if (ref) {
    try {
      source = new URL(ref).hostname.replace(/^www\./, '');
    } catch {
      source = 'Referral';
    }
  }

  const device = window.matchMedia('(pointer: coarse)').matches ? 'Mobile' : 'Desktop';
  const attr = { source, referrer: ref.slice(0, 100), utmCampaign: utmCampaign.slice(0, 60), device };
  try {
    sessionStorage.setItem('z1_attr', JSON.stringify(attr));
  } catch {
    // Ignore storage restriction
  }
  return attr;
}

const attribution = detectAttribution();

function trackEvent(eventName, params = {}) {
  try {
    if (typeof window.gtag === 'function') {
      window.gtag('event', eventName, params);
    }
    if (typeof window.fbq === 'function') {
      window.fbq('track', eventName, params);
    }
    if (window.ttq && typeof window.ttq.track === 'function') {
      window.ttq.track(eventName, params);
    }
  } catch {
    // Never break checkout flow for analytics
  }
}

function loadOptionalAnalytics() {
  const { ga4MeasurementId, metaPixelId, tiktokPixelId, cloudflareAnalyticsToken } = STORE_CONFIG;

  if (cloudflareAnalyticsToken) {
    const cf = document.createElement('script');
    cf.defer = true;
    cf.src = 'https://static.cloudflareinsights.com/beacon.min.js';
    cf.setAttribute('data-cf-beacon', JSON.stringify({ token: cloudflareAnalyticsToken }));
    document.head.appendChild(cf);
  }

  if (ga4MeasurementId) {
    window.dataLayer = window.dataLayer || [];
    window.gtag = function gtag() { window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    window.gtag('config', ga4MeasurementId, { anonymize_ip: true });
    const s = document.createElement('script');
    s.async = true;
    s.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(ga4MeasurementId)}`;
    document.head.appendChild(s);
  }

  if (metaPixelId) {
    /* eslint-disable */
    !(function (f, b, e, v, n, t, s) {
      if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); };
      if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = '2.0'; n.queue = [];
      t = b.createElement(e); t.async = !0; t.src = v; s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s);
    })(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');
    /* eslint-enable */
    window.fbq('init', metaPixelId);
    window.fbq('track', 'PageView');
    window.fbq('track', 'ViewContent', { currency: 'DZD', value: PRICE_1 });
  }

  if (tiktokPixelId) {
    const tt = document.createElement('script');
    tt.async = true;
    tt.src = 'https://analytics.tiktok.com/i18n/pixel/events.js';
    document.head.appendChild(tt);
  }
}

window.addEventListener('load', () => {
  const run = () => loadOptionalAnalytics();
  if ('requestIdleCallback' in window) window.requestIdleCallback(run, { timeout: 2500 });
  else setTimeout(run, 800);
});

/* ==========================================================================
   State
   ========================================================================== */
const state = {
  lang: localStorage.getItem('z1_lang') === 'fr' ? 'fr' : 'ar',
  qty: 1,
  color1: 'orca',
  color2: 'dark-magic',
  wilayaCode: '',
  deliveryType: 'stop_desk',
  previewColor: 'orca',
  previewSlide: 0, // 0 = Studio exact color, 1 = Real Worn / Macro Detail
  activeColorSlot: 1, // 1 or 2 when qty === 2
  promoCode: '',
  submitting: false,
};

const formatDA = (n) =>
  String(Math.round(Number(n) || 0)).replace(/\B(?=(\d{3})+(?!\d))/g, '\u00A0');
const t = (key) => I18N[state.lang][key] ?? key;
const colorLabel = (c, short = false) =>
  state.lang === 'fr' ? (short ? c.shortFr : c.fr) : (short ? c.shortAr : c.ar);
const money = (n) => `\u2066${formatDA(n)}\u2069\u00A0${t('currency')}`;

/* ==========================================================================
   DOM References
   ========================================================================== */
const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => [...document.querySelectorAll(sel)];

const form = $('#order-form');
const orderSuccess = $('#order-success');
const formAlert = $('#form-alert');
const wilayaSelect = $('#wilayaCode');
const addressInput = $('#address');
const addressLabelText = $('#address-label-text');
const color2Group = $('#color2-group');
const color1Legend = $('#color1-legend');
const color1SelectedText = $('#color1-selected-text');
const color2SelectedText = $('#color2-selected-text');
const color1PreviewBtn = $('#color1-preview-btn');
const color1PreviewImg = $('#color1-preview-img');
const color2PreviewBtn = $('#color2-preview-btn');
const color2PreviewImg = $('#color2-preview-img');
const color1Swatches = $('#color1-swatches');
const color2Swatches = $('#color2-swatches');
const stageFrame = $('#stage-frame');
const stageImg = $('#stage-img');
const stageName = $('#stage-name');
const stageSwatches = $('#stage-swatches');
const stageModeStudio = $('#stage-mode-studio');
const stageModeAlt = $('#stage-mode-alt');
const stageDot0 = $('#stage-dot-0');
const stageDot1 = $('#stage-dot-1');
const stageSlotTabs = $('#stage-slot-tabs');
const stageSlot1 = $('#stage-slot-1');
const stageSlot2 = $('#stage-slot-2');
const slotDot1 = $('#slot-dot-1');
const slotDot2 = $('#slot-dot-2');
const slotLabel1 = $('#slot-label-1');
const slotLabel2 = $('#slot-label-2');
const rateDesk = $('#rate-desk');
const rateHome = $('#rate-home');
const delayDesk = $('#delay-desk');
const delayHome = $('#delay-home');
const promoInput = $('#promo-input');
const promoApplyBtn = $('#promo-apply-btn');
const promoFeedback = $('#promo-feedback');
const sumColorsLabel = $('#sum-colors-label');
const sumColors = $('#sum-colors');
const sumSubtotal = $('#sum-subtotal');
const sumDiscountRow = $('#sum-discount-row');
const sumDiscountLabel = $('#sum-discount-label');
const sumDiscount = $('#sum-discount');
const sumShipping = $('#sum-shipping');
const sumTotal = $('#sum-total');
const headerLivePrice = $('#header-live-price');
const submitBtn = $('#submit-btn');
const submitBtnText = $('#submit-btn-text');
const stickyBar = $('#mobile-sticky-bar');
const stickyThumb = $('#sticky-thumb');
const stickyColor = $('#sticky-color');
const stickyPrice = $('#sticky-price');
const lightbox = $('#lightbox');
const lightboxImg = $('#lightbox-img');
const lightboxCaption = $('#lightbox-caption');
const rewardCodeEl = $('#reward-code');
const rewardCopyBtn = $('#reward-copy-btn');

/* ==========================================================================
   Render Gallery, Swatches & 58 Wilayas
   ========================================================================== */
const swatchGradient = (c) =>
  `linear-gradient(135deg, ${c.swatchPrimary} 50%, ${c.swatchAccent} 50%)`;

function renderSwatchRow(container, selectedId) {
  container.innerHTML = COLORS.map(
    (c) => `
      <button type="button" class="swatch-circle-btn" data-color="${c.id}" aria-label="${colorLabel(c)}" aria-pressed="${selectedId === c.id}">
        <span class="swatch-fill" style="background: ${swatchGradient(c)}" aria-hidden="true"></span>
      </button>
    `
  ).join('');
}

function renderWilayaOptions() {
  const prevVal = wilayaSelect.value || state.wilayaCode;
  const placeholder = `<option value="">${t('wilayaPlaceholder')}</option>`;
  const opts = WILAYAS.map((w) => {
    const code = String(w.code).padStart(2, '0');
    const name = state.lang === 'fr' ? w.fr : `${w.ar} — ${w.fr}`;
    const selected = String(w.code) === String(prevVal) ? ' selected' : '';
    return `<option value="${w.code}"${selected}>${code} — ${name}</option>`;
  }).join('');
  wilayaSelect.innerHTML = placeholder + opts;
}

/* ==========================================================================
   Update Stage, Pricing & Language
   ========================================================================== */
function getActiveStageColorId() {
  return state.qty === 2 && state.activeColorSlot === 2 ? state.color2 : state.color1;
}

function updateStage() {
  const c = getColorById(state.previewColor) || COLORS[0];
  const isAlt = state.previewSlide === 1 && Boolean(c.altImg);
  const altLabel = c.altKind === 'detail' ? t('stageDetail') : t('stageWorn');

  stageImg.src = isAlt ? c.altImg : c.img;
  stageImg.alt = `ARC'TERYX BEANIES — ${colorLabel(c)} (${isAlt ? altLabel : t('stageStudio')})`;
  stageImg.width = isAlt ? (c.altW || c.w) : c.w;
  stageImg.height = isAlt ? (c.altH || c.h) : c.h;
  stageImg.style.objectPosition = isAlt ? (c.altPos || '50% 30%') : '50% 42%';

  stageName.textContent = colorLabel(c);
  stageModeAlt.textContent = altLabel;
  stageModeStudio.setAttribute('aria-pressed', String(!isAlt));
  stageModeAlt.setAttribute('aria-pressed', String(isAlt));
  stageDot0.setAttribute('aria-pressed', String(!isAlt));
  stageDot1.setAttribute('aria-pressed', String(isAlt));

  const activeStageId = getActiveStageColorId();
  $$('#stage-swatches .swatch-circle-btn').forEach((btn) => {
    btn.setAttribute('aria-pressed', String(btn.dataset.color === activeStageId));
  });

  // 2-Piece slot tabs directly under the large preview
  const isDuo = state.qty === 2;
  stageSlotTabs.hidden = !isDuo;
  if (isDuo) {
    const c1 = getColorById(state.color1) || COLORS[0];
    const c2 = getColorById(state.color2) || COLORS[1];
    stageSlot1.setAttribute('aria-pressed', String(state.activeColorSlot === 1));
    stageSlot2.setAttribute('aria-pressed', String(state.activeColorSlot === 2));
    slotDot1.style.background = swatchGradient(c1);
    slotDot2.style.background = swatchGradient(c2);
    slotLabel1.textContent = `${t('slot1Prefix')}: ${colorLabel(c1, true)}`;
    slotLabel2.textContent = `${t('slot2Prefix')}: ${colorLabel(c2, true)}`;
  }
}

function updateOrderPricing() {
  const wilaya = getWilayaByCode(state.wilayaCode);
  const pricing = computeOrderTotal(state.qty, wilaya, state.deliveryType, state.promoCode);

  color2Group.hidden = state.qty !== 2;
  color1Legend.textContent = state.qty === 2 ? t('color1LabelFirst') : t('color1Label');

  const c1 = getColorById(state.color1) || COLORS[0];
  const c2 = getColorById(state.color2) || COLORS[1];
  color1SelectedText.textContent = colorLabel(c1);
  color2SelectedText.textContent = colorLabel(c2);
  color1PreviewImg.src = c1.thumb;
  color1PreviewImg.alt = colorLabel(c1);
  color2PreviewImg.src = c2.thumb;
  color2PreviewImg.alt = colorLabel(c2);

  $$('#color1-swatches .swatch-circle-btn').forEach((btn) => {
    btn.setAttribute('aria-pressed', String(btn.dataset.color === state.color1));
  });
  $$('#color2-swatches .swatch-circle-btn').forEach((btn) => {
    btn.setAttribute('aria-pressed', String(btn.dataset.color === state.color2));
  });

  if (wilaya) {
    rateDesk.textContent = money(wilaya.stopDesk);
    rateHome.textContent = money(wilaya.domicile);
    delayDesk.textContent = wilaya.delay;
    delayHome.textContent = wilaya.delay;
  } else {
    rateDesk.textContent = t('deskFrom');
    rateHome.textContent = t('homeFrom');
    delayDesk.textContent = 'World Express';
    delayHome.textContent = 'World Express';
  }

  const needAddr = state.deliveryType === 'domicile';
  addressInput.required = needAddr;
  addressLabelText.textContent = needAddr
    ? t('addressLabelRequired')
    : t('addressLabelOptional');

  if (!needAddr) {
    addressInput.classList.remove('user-invalid-fallback');
    syncAria(addressInput, false);
  }

  $('#hero-price-single').textContent = money(PRICE_1);
  $('#pack1-price').textContent = money(PRICE_1);
  $('#pack2-price').textContent = money(PRICE_2);
  headerLivePrice.textContent = money(pricing.discountedSubtotal);
  if (sumColorsLabel) {
    sumColorsLabel.textContent = state.qty === 2 ? t('sumColorsDuo') : t('sumColorsSingle');
  }
  if (sumColors) {
    sumColors.textContent =
      state.qty === 2 ? `${colorLabel(c1, true)} + ${colorLabel(c2, true)}` : colorLabel(c1, true);
  }
  sumSubtotal.textContent = money(pricing.subtotal);

  if (pricing.discount > 0 && pricing.promoCode) {
    sumDiscountRow.classList.add('is-applied');
    sumDiscountLabel.textContent = `${t('promoDiscountLabel')} (${pricing.promoCode})`;
    sumDiscount.textContent = `\u2066-${formatDA(pricing.discount)}\u2069\u00A0${t('currency')}`;
    promoApplyBtn.textContent = t('promoRemove');
  } else {
    sumDiscountRow.classList.remove('is-applied');
    sumDiscountLabel.textContent = t('promoDiscountLabel');
    sumDiscount.textContent = '—';
    promoApplyBtn.textContent = t('promoApply');
  }

  sumShipping.textContent = wilaya ? `${money(pricing.shipping)} (${wilaya.delay})` : t('sumSelectWilaya');
  sumTotal.textContent = money(pricing.total);

  if (!state.submitting) {
    submitBtnText.textContent = `${t('submitLabelPrefix')} ${money(pricing.total)}`;
  }

  stickyThumb.src = c1.thumb;
  stickyColor.textContent =
    state.qty === 2 ? `${colorLabel(c1, true)} + ${colorLabel(c2, true)}` : colorLabel(c1, true);
  stickyPrice.textContent = money(wilaya ? pricing.total : pricing.discountedSubtotal);
}

function applyLanguage(lang) {
  state.lang = lang === 'fr' ? 'fr' : 'ar';
  localStorage.setItem('z1_lang', state.lang);

  document.documentElement.lang = state.lang;
  document.documentElement.dir = state.lang === 'ar' ? 'rtl' : 'ltr';

  $$('.lang-btn').forEach((btn) => {
    btn.setAttribute('aria-pressed', String(btn.dataset.lang === state.lang));
  });

  $$('[data-i18n]').forEach((el) => {
    const key = el.dataset.i18n;
    if (I18N[state.lang][key]) el.textContent = I18N[state.lang][key];
  });

  $$('[data-i18n-placeholder]').forEach((el) => {
    const key = el.dataset.i18nPlaceholder;
    if (I18N[state.lang][key]) el.placeholder = I18N[state.lang][key];
  });

  renderSwatchRow(stageSwatches, getActiveStageColorId());
  renderSwatchRow(color1Swatches, state.color1);
  renderSwatchRow(color2Swatches, state.color2);
  renderWilayaOptions();
  updateStage();
  updateOrderPricing();
}

/* ==========================================================================
   Accessible Post-Interaction Validation (:user-invalid + ARIA)
   ========================================================================== */
const linkError = (el, shown) => {
  const errorId = el.dataset.error;
  if (!errorId) return;
  const ids = (el.getAttribute('aria-describedby') || '')
    .split(/\s+/)
    .filter((id) => id && id !== errorId);
  if (shown) ids.push(errorId);
  if (ids.length) el.setAttribute('aria-describedby', ids.join(' '));
  else el.removeAttribute('aria-describedby');
};

const announcer = document.createElement('div');
announcer.setAttribute('aria-live', 'polite');
announcer.className = 'visually-hidden';
document.body.append(announcer);
let announceTimer;

const supportsUserInvalid = CSS.supports('selector(:user-invalid)');
const dirtyState = new WeakMap();
const flagged = new WeakSet();
const announced = new WeakSet();

const syncAria = (el, announce = false) => {
  if (!el?.matches?.('input, select') || el.type === 'radio' || el.name === 'website' || el.id === 'promo-input') return;
  const invalid = supportsUserInvalid
    ? el.matches(':user-invalid')
    : el.classList.contains('user-invalid-fallback');
  if (invalid) {
    if (announce && !announced.has(el)) {
      const err = document.getElementById(el.dataset.error);
      if (err) {
        clearTimeout(announceTimer);
        announceTimer = setTimeout(() => {
          announcer.textContent = err.textContent.trim();
        }, 400);
      }
      announced.add(el);
    }
    el.setAttribute('aria-invalid', 'true');
    linkError(el, true);
    flagged.add(el);
  } else if (flagged.has(el) || el.getAttribute('aria-invalid') !== 'true') {
    el.setAttribute('aria-invalid', 'false');
    linkError(el, false);
    flagged.delete(el);
    announced.delete(el);
  }
};

form.querySelectorAll('input, select').forEach((el) => syncAria(el));

form.addEventListener(
  'focusin',
  (e) => {
    if (!initiatedCheckout && e.target.matches('input, select') && e.target.name !== 'website') {
      initiatedCheckout = true;
      bumpStep('form');
      trackEvent('InitiateCheckout', { currency: 'DZD', value: state.qty === 2 ? PRICE_2 : PRICE_1 });
    }
  },
  true
);

form.addEventListener(
  'blur',
  (e) => {
    const el = e.target;
    if (!supportsUserInvalid && el.matches?.('input, select')) {
      const s = dirtyState.get(el) || { hasInteracted: false, hasBlurred: false };
      s.hasBlurred = true;
      dirtyState.set(el, s);
      if (s.hasInteracted) {
        el.classList.toggle('user-invalid-fallback', !el.validity.valid);
        el.classList.toggle('user-valid-fallback', el.validity.valid);
      }
    }
    syncAria(el, true);
  },
  true
);

form.addEventListener('input', (e) => {
  const el = e.target;
  if (!supportsUserInvalid && el.matches?.('input, select')) {
    const s = dirtyState.get(el) || { hasInteracted: false, hasBlurred: false };
    s.hasInteracted = true;
    dirtyState.set(el, s);
    if (s.hasBlurred) {
      el.classList.toggle('user-invalid-fallback', !el.validity.valid);
      el.classList.toggle('user-valid-fallback', el.validity.valid);
    }
  }
  if (el.hasAttribute('aria-invalid')) syncAria(el);
});

form.addEventListener(
  'change',
  (e) => {
    const el = e.target;
    if (!supportsUserInvalid && el.matches?.('input, select')) {
      el.classList.toggle('user-invalid-fallback', !el.validity.valid);
      el.classList.toggle('user-valid-fallback', el.validity.valid);
    }
    syncAria(el, true);
  },
  true
);

/* ==========================================================================
   Promo Code Controls
   ========================================================================== */
function showPromoFeedback(message, isValid) {
  promoFeedback.textContent = message;
  promoFeedback.hidden = false;
  promoFeedback.classList.toggle('is-valid', isValid);
  promoFeedback.classList.toggle('is-error', !isValid);
}

promoApplyBtn.addEventListener('click', () => {
  if (state.promoCode) {
    state.promoCode = '';
    promoInput.value = '';
    promoInput.disabled = false;
    promoFeedback.hidden = true;
    updateOrderPricing();
    return;
  }

  const candidate = normalizePromoCode(promoInput.value);
  if (!candidate) {
    showPromoFeedback(t('promoInvalid'), false);
    promoInput.focus();
    return;
  }
  if (!isValidPromoCode(candidate)) {
    showPromoFeedback(t('promoInvalid'), false);
    promoInput.focus();
    return;
  }
  state.promoCode = candidate;
  promoInput.value = candidate;
  promoInput.disabled = true;
  showPromoFeedback(t('promoApplied'), true);
  updateOrderPricing();
});

promoInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && !e.isComposing) {
    e.preventDefault();
    promoApplyBtn.click();
  }
});

/* ==========================================================================
   Controls (with progressive View Transitions)
   ========================================================================== */
const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
function withViewTransition(fn) {
  if (!document.startViewTransition || reducedMotionQuery.matches) {
    fn();
    return;
  }
  const vt = document.startViewTransition(fn);
  vt?.ready?.catch(() => {});
  vt?.finished?.catch(() => {});
}

$$('.lang-btn').forEach((btn) => {
  btn.addEventListener('click', () => applyLanguage(btn.dataset.lang));
});

function setStageSlide(slideIdx) {
  const next = slideIdx === 1 ? 1 : 0;
  if (next === state.previewSlide) return;
  bumpStep('gallery');
  withViewTransition(() => {
    state.previewSlide = next;
    updateStage();
  });
}

function toggleStageSlide() {
  setStageSlide(state.previewSlide === 0 ? 1 : 0);
}

$('#stage-prev').addEventListener('click', toggleStageSlide);
$('#stage-next').addEventListener('click', toggleStageSlide);
stageModeStudio.addEventListener('click', () => setStageSlide(0));
stageModeAlt.addEventListener('click', () => setStageSlide(1));
stageDot0.addEventListener('click', () => setStageSlide(0));
stageDot1.addEventListener('click', () => setStageSlide(1));

// Touch horizontal swipe on stage frame (Studio <-> Real Worn)
let touchStartX = null;
stageFrame.addEventListener('touchstart', (e) => {
  touchStartX = e.touches?.[0]?.clientX ?? null;
}, { passive: true });
stageFrame.addEventListener('touchend', (e) => {
  if (touchStartX === null) return;
  const endX = e.changedTouches?.[0]?.clientX ?? touchStartX;
  const dx = endX - touchStartX;
  touchStartX = null;
  if (Math.abs(dx) > 42) toggleStageSlide();
}, { passive: true });

// 2-Piece slot tabs right under the stage
stageSlot1.addEventListener('click', () => {
  if (state.activeColorSlot === 1 && state.previewColor === state.color1 && state.previewSlide === 0) return;
  withViewTransition(() => {
    state.activeColorSlot = 1;
    state.previewColor = state.color1;
    state.previewSlide = 0;
    updateStage();
  });
});

stageSlot2.addEventListener('click', () => {
  if (state.activeColorSlot === 2 && state.previewColor === state.color2 && state.previewSlide === 0) return;
  withViewTransition(() => {
    state.activeColorSlot = 2;
    state.previewColor = state.color2;
    state.previewSlide = 0;
    updateStage();
  });
});

// Stage swatches (zero-scroll Allbirds color picker)
stageSwatches.addEventListener('click', (e) => {
  const btn = e.target.closest('.swatch-circle-btn');
  if (!btn) return;
  const chosen = btn.dataset.color;
  bumpStep('gallery');
  withViewTransition(() => {
    if (state.qty === 2 && state.activeColorSlot === 2) {
      state.color2 = chosen;
    } else {
      state.color1 = chosen;
    }
    state.previewColor = chosen;
    state.previewSlide = 0;
    updateStage();
    updateOrderPricing();
  });
});

// Desktop hover-label preview (Allbirds polish)
function bindHoverColorPreview(container, labelEl, getSelectedId) {
  container.addEventListener('pointerover', (e) => {
    if (e.pointerType !== 'mouse') return;
    const btn = e.target.closest('.swatch-circle-btn');
    const c = btn ? getColorById(btn.dataset.color) : null;
    if (c) labelEl.textContent = colorLabel(c);
  });
  container.addEventListener('pointerleave', () => {
    const c = getColorById(getSelectedId()) || COLORS[0];
    labelEl.textContent = colorLabel(c);
  });
}

bindHoverColorPreview(stageSwatches, stageName, () => state.previewColor);
bindHoverColorPreview(color1Swatches, color1SelectedText, () => state.color1);
bindHoverColorPreview(color2Swatches, color2SelectedText, () => state.color2);

color1Swatches.addEventListener('click', (e) => {
  const btn = e.target.closest('.swatch-circle-btn');
  if (!btn) return;
  withViewTransition(() => {
    state.color1 = btn.dataset.color;
    state.activeColorSlot = 1;
    state.previewColor = btn.dataset.color;
    state.previewSlide = 0;
    updateStage();
    updateOrderPricing();
  });
});

color2Swatches.addEventListener('click', (e) => {
  const btn = e.target.closest('.swatch-circle-btn');
  if (!btn) return;
  withViewTransition(() => {
    state.color2 = btn.dataset.color;
    state.activeColorSlot = 2;
    state.previewColor = btn.dataset.color;
    state.previewSlide = 0;
    updateStage();
    updateOrderPricing();
  });
});

$$('input[name="qty"]').forEach((radio) => {
  radio.addEventListener('change', () => {
    withViewTransition(() => {
      state.qty = Number(radio.value) === 2 ? 2 : 1;
      if (state.qty === 1) {
        state.activeColorSlot = 1;
        state.previewColor = state.color1;
      }
      updateStage();
      updateOrderPricing();
    });
  });
});

$$('input[name="deliveryType"]').forEach((radio) => {
  radio.addEventListener('change', () => {
    state.deliveryType = radio.value === 'domicile' ? 'domicile' : 'stop_desk';
    updateOrderPricing();
  });
});

wilayaSelect.addEventListener('change', () => {
  state.wilayaCode = wilayaSelect.value;
  updateOrderPricing();
});

/* ==========================================================================
   Order Submission (/api/order -> Telegram Bot Fan-Out)
   ========================================================================== */
function escapeText(s) {
  const div = document.createElement('div');
  div.textContent = String(s ?? '');
  return div.innerHTML;
}

function showSuccessView(orderId, nextOrderCode, payload) {
  const wilaya = getWilayaByCode(payload.wilayaCode);
  const c1 = getColorById(payload.color1);
  const c2 = payload.qty === 2 ? getColorById(payload.color2) : null;
  const pricing = computeOrderTotal(payload.qty, wilaya, payload.deliveryType, payload.promoCode);
  const deliveryText = payload.deliveryType === 'domicile' ? t('homeTitle') : t('deskTitle');
  const wilayaText = wilaya
    ? `${String(wilaya.code).padStart(2, '0')} — ${state.lang === 'fr' ? wilaya.fr : wilaya.ar}`
    : '';
  const colorsText = c2 ? `${colorLabel(c1)} + ${colorLabel(c2)}` : colorLabel(c1);

  $('#success-ref').textContent = `#${orderId}`;
  rewardCodeEl.textContent = nextOrderCode || 'Z1NEXT5';
  rewardCopyBtn.textContent = t('copyCode');

  $('#success-summary').innerHTML = `
    <div><strong>${t('nameLabel')}:</strong> ${escapeText(payload.fullName)}</div>
    <div><strong>${t('phoneLabel')}:</strong> <span class="num">${escapeText(payload.phone)}</span></div>
    <div><strong>${t('wilayaLabel')}:</strong> ${escapeText(wilayaText)} · ${escapeText(deliveryText)}</div>
    <div><strong>${t('color1Label')}:</strong> ${escapeText(colorsText)}</div>
    ${pricing.discount > 0 ? `<div><strong>${t('promoDiscountLabel')}:</strong> <span class="num">-${money(pricing.discount)}</span></div>` : ''}
    <div><strong>${t('sumTotal')}:</strong> <span class="num">${money(pricing.total)}</span></div>
  `;

  form.hidden = true;
  orderSuccess.hidden = false;
  initiatedCheckout = true;
  orderCompleted = true;
  sendVisitBeacon();
  orderSuccess.focus();

  trackEvent('Purchase', {
    currency: 'DZD',
    value: pricing.total,
    transaction_id: orderId,
    num_items: payload.qty,
  });
}

rewardCopyBtn.addEventListener('click', async () => {
  const code = rewardCodeEl.textContent.trim();
  try {
    await navigator.clipboard.writeText(code);
    rewardCopyBtn.textContent = t('copiedCode');
    setTimeout(() => {
      rewardCopyBtn.textContent = t('copyCode');
    }, 2000);
  } catch {
    rewardCopyBtn.textContent = code;
  }
});

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  formAlert.hidden = true;
  formAlert.textContent = '';

  const fields = [$('#fullName'), $('#phone'), wilayaSelect, addressInput];
  let firstInvalid = null;
  for (const field of fields) {
    if (!field.validity.valid) {
      field.classList.add('user-invalid-fallback');
      announced.add(field);
      syncAria(field, false);
      if (!firstInvalid) firstInvalid = field;
    }
  }
  if (firstInvalid) {
    firstInvalid.focus();
    return;
  }

  const timeOnPageSec = Math.max(0, Math.round((Date.now() - pageEnteredAt) / 1000));
  const payload = {
    fullName: $('#fullName').value.trim(),
    phone: $('#phone').value.trim(),
    wilayaCode: Number(wilayaSelect.value),
    deliveryType: state.deliveryType,
    address: addressInput.value.trim(),
    qty: state.qty,
    color1: state.color1,
    color2: state.qty === 2 ? state.color2 : null,
    promoCode: state.promoCode || '',
    lang: state.lang,
    website: $('#website').value,
    tracking: { ...attribution, timeOnPageSec },
  };

  state.submitting = true;
  submitBtn.disabled = true;
  submitBtnText.textContent = t('submitting');

  try {
    const res = await fetch('/api/order', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.ok) {
      formAlert.textContent = data.error || t('errGeneric');
      formAlert.hidden = false;
      return;
    }
    showSuccessView(data.orderId, data.nextOrderCode, payload);
  } catch {
    formAlert.textContent = t('errNetwork');
    formAlert.hidden = false;
  } finally {
    state.submitting = false;
    submitBtn.disabled = false;
    updateOrderPricing();
  }
});

$('#new-order-btn').addEventListener('click', () => {
  form.reset();
  state.qty = 1;
  state.deliveryType = 'stop_desk';
  state.wilayaCode = '';
  state.promoCode = '';
  promoInput.disabled = false;
  promoFeedback.hidden = true;
  form.querySelectorAll('input, select').forEach((el) => {
    el.classList.remove('user-invalid-fallback', 'user-valid-fallback');
    dirtyState.delete(el);
    flagged.delete(el);
    announced.delete(el);
    if (el.hasAttribute('aria-invalid')) el.setAttribute('aria-invalid', 'false');
    linkError(el, false);
  });
  orderSuccess.hidden = true;
  form.hidden = false;
  formAlert.hidden = true;
  updateOrderPricing();
});

/* ==========================================================================
   Native Lightbox + Animated Top-Layer Exit Fallback + Safari closedby
   ========================================================================== */
let supportsDisplayTransition;
function canTransitionDisplay() {
  if (supportsDisplayTransition !== undefined) return supportsDisplayTransition;
  if (!window.CSS?.supports?.('transition-behavior', 'allow-discrete') || !document.body) {
    return false;
  }
  const probe = document.createElement('div');
  probe.style.cssText = 'transition: display 1s allow-discrete !important; display: block;';
  document.body.appendChild(probe);
  getComputedStyle(probe).display;
  probe.style.display = 'none';
  supportsDisplayTransition = getComputedStyle(probe).display === 'block';
  probe.remove();
  return supportsDisplayTransition;
}

function supportsTopLayerExit() {
  return Boolean(window.CSS?.supports?.('overlay', 'auto') && canTransitionDisplay());
}

async function closeTopLayer(dialog) {
  if (!dialog.open) return;
  if (!supportsTopLayerExit()) {
    dialog.setAttribute('data-closing', '');
    const animations = dialog.getAnimations({ subtree: true });
    if (animations.length > 0) {
      await Promise.race([
        Promise.allSettled(animations.map((a) => a.finished)),
        new Promise((r) => setTimeout(r, 1000)),
      ]);
    }
    if (!dialog.hasAttribute('data-closing')) return;
    dialog.removeAttribute('data-closing');
  }
  dialog.close();
}

const lookbookGrid = $('#lookbook-grid');
const lookCounter = $('#look-counter');
const lookItems = $$('#lookbook-grid .look-item');

function getActiveLookIndex() {
  if (!lookItems.length) return 0;
  const gridRect = lookbookGrid.getBoundingClientRect();
  const centerX = gridRect.left + gridRect.width / 2;
  let bestIdx = 0;
  let bestDist = Infinity;
  lookItems.forEach((item, idx) => {
    const r = item.getBoundingClientRect();
    const dist = Math.abs(r.left + r.width / 2 - centerX);
    if (dist < bestDist) {
      bestDist = dist;
      bestIdx = idx;
    }
  });
  return bestIdx;
}

function updateLookCounter() {
  if (!lookCounter || !lookItems.length) return;
  lookCounter.textContent = `${getActiveLookIndex() + 1} / ${lookItems.length}`;
}

function scrollLookBy(dir) {
  const idx = getActiveLookIndex();
  const next = Math.max(0, Math.min(lookItems.length - 1, idx + dir));
  lookItems[next]?.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'start' });
}

$('#look-prev')?.addEventListener('click', () => scrollLookBy(-1));
$('#look-next')?.addEventListener('click', () => scrollLookBy(1));
lookbookGrid.addEventListener('scroll', updateLookCounter, { passive: true });
updateLookCounter();

function openColorLightbox(colorId) {
  const c = getColorById(colorId) || COLORS[0];
  const caption = colorLabel(c);
  lightboxImg.src = c.img;
  lightboxImg.alt = caption;
  lightboxCaption.textContent = caption;
  lightbox.removeAttribute('data-closing');
  lightbox.showModal();
}

color1PreviewBtn?.addEventListener('click', () => openColorLightbox(state.color1));
color2PreviewBtn?.addEventListener('click', () => openColorLightbox(state.color2));
stageImg?.addEventListener('click', () => {
  const c = getColorById(state.previewColor) || COLORS[0];
  const isAlt = state.previewSlide === 1 && Boolean(c.altImg);
  const caption = isAlt
    ? `${colorLabel(c)} — ${c.altKind === 'detail' ? t('stageDetail') : t('stageWorn')}`
    : colorLabel(c);
  lightboxImg.src = isAlt ? c.altImg : c.img;
  lightboxImg.alt = caption;
  lightboxCaption.textContent = caption;
  lightbox.removeAttribute('data-closing');
  lightbox.showModal();
});

const detailStrip = $('#detail-strip');
if (detailStrip) {
  detailStrip.addEventListener('click', (e) => {
    const btn = e.target.closest('.detail-btn');
    if (!btn) return;
    const caption = state.lang === 'fr' ? btn.dataset.captionFr : btn.dataset.captionAr;
    lightboxImg.src = btn.dataset.full;
    lightboxImg.alt = caption;
    lightboxCaption.textContent = caption;
    lightbox.removeAttribute('data-closing');
    lightbox.showModal();
  });
}

lookbookGrid.addEventListener('click', (e) => {
  const item = e.target.closest('.look-item');
  if (!item) return;
  const caption = state.lang === 'fr' ? item.dataset.captionFr : item.dataset.captionAr;
  lightboxImg.src = item.dataset.full;
  lightboxImg.alt = caption;
  lightboxCaption.textContent = caption;
  lightbox.removeAttribute('data-closing');
  lightbox.showModal();
});

$('#lightbox-close').addEventListener('click', () => closeTopLayer(lightbox));

lightbox.addEventListener('cancel', (event) => {
  event.preventDefault();
  closeTopLayer(lightbox);
});

if (!('closedBy' in HTMLDialogElement.prototype)) {
  lightbox.addEventListener('click', (event) => {
    if (event.target !== lightbox) return;
    const rect = lightbox.getBoundingClientRect();
    const inside =
      rect.top <= event.clientY &&
      event.clientY <= rect.top + rect.height &&
      rect.left <= event.clientX &&
      event.clientX <= rect.left + rect.width;
    if (!inside) closeTopLayer(lightbox);
  });
}

/* ==========================================================================
   Sticky Mobile Bottom Bar Visibility (only after Hero & outside Checkout)
   ========================================================================== */
const heroSection = $('.hero');
const orderSection = $('#order-section');
if ('IntersectionObserver' in window && heroSection && form && stickyBar) {
  let heroVisible = true;
  let formVisible = false;
  const syncSticky = () => {
    stickyBar.classList.toggle('is-hidden', heroVisible || formVisible);
  };
  new IntersectionObserver(
    (entries) => {
      heroVisible = entries[0].isIntersecting;
      syncSticky();
    },
    { threshold: 0.15 }
  ).observe(heroSection);
  new IntersectionObserver(
    (entries) => {
      formVisible = entries[0].isIntersecting;
      syncSticky();
    },
    { threshold: 0.05 }
  ).observe(form);
  if (orderSection) {
    new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) bumpStep('gallery');
      },
      { threshold: 0.08 }
    ).observe(orderSection);
  }
}

/* ==========================================================================
   Silent Visitor Tracking Beacon -> /api/visit (Telegram Bot)
   ========================================================================== */
function sendVisitBeacon() {
  if (visitSent) return;
  try {
    if (sessionStorage.getItem('z1_visit_sent') === '1') return;
  } catch {
    // ignore
  }
  updateScrollDepth();
  const timeOnPageSec = Math.max(0, Math.round((Date.now() - pageEnteredAt) / 1000));
  if (timeOnPageSec < 2 && !orderCompleted && !initiatedCheckout) return;
  visitSent = true;
  try {
    sessionStorage.setItem('z1_visit_sent', '1');
  } catch {
    // ignore
  }

  const payload = {
    source: attribution.source,
    utmCampaign: attribution.utmCampaign,
    timeOnPageSec: Math.max(1, timeOnPageSec),
    device: attribution.device,
    lang: state.lang,
    maxScrollPct,
    formStarted: Boolean(initiatedCheckout || orderCompleted),
  };

  try {
    const blob = new Blob([JSON.stringify(payload)], { type: 'application/json' });
    const queued = navigator.sendBeacon ? navigator.sendBeacon('/api/visit', blob) : false;
    if (!queued) {
      fetch('/api/visit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        keepalive: true,
      }).catch(() => {});
    }
  } catch {
    // Ignore unload beacon failures
  }
}

document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden') sendVisitBeacon();
});
window.addEventListener('pagehide', sendVisitBeacon);
window.addEventListener('beforeunload', sendVisitBeacon);

/* ==========================================================================
   Boot
   ========================================================================== */
applyLanguage(state.lang);
