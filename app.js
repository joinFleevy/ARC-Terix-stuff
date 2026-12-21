import {
  COLORS,
  WILAYAS,
  computeOrderTotal,
  getColorById,
  getWilayaByCode,
} from './data/catalog.js';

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
    heroDuoInline: 'الزوج 5\u00A0400\u00A0دج',
    heroCta: 'اختر اللون واطلب',
    heroLookbook: 'شوف الصور',
    packLegend: 'الكمية',
    pack1Title: 'قطعة واحدة',
    pack2Title: 'قطعتان',
    pack2Sub: 'توفير 400 دج',
    color1Label: 'اللون',
    color1LabelFirst: 'اللون الأول',
    color2Label: 'اللون الثاني',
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
    homeTitle: 'توصيل للمنزل',
    addressLabelOptional: 'البلدية / المكتب (اختياري)',
    addressLabelRequired: 'البلدية والعنوان',
    addressPlaceholder: 'البلدية، الحي...',
    addressError: 'أدخل البلدية والعنوان للتوصيل للمنزل.',
    sumSubtotal: 'المنتج',
    sumShipping: 'التوصيل',
    sumSelectWilaya: 'اختر الولاية',
    sumTotal: 'الإجمالي عند الاستلام',
    submitLabelPrefix: 'تأكيد الطلب —',
    submitting: 'جاري الإرسال...',
    formTrustNote: 'الدفع عند الاستلام بعد فتح الطرد · توصيل World Express في علبة محمية',
    successTitle: 'تم تسجيل طلبك',
    successDesc: 'سنتصل بك لتأكيد الطلب قبل الإرسال.',
    newOrderBtn: 'طلبية جديدة',
    errGeneric: 'تعذر إرسال الطلب حالياً. حاول مرة أخرى.',
    errNetwork: 'تعذر الاتصال بالشبكة. تحقق من الإنترنت وحاول مجدداً.',
    acc1Title: 'المواصفات والتغليف',
    acc1Body: 'بوني محبوك بنقشة جاكار مزدوجة (الشعار منسوج في القماش، وليس طباعة). مقاس واحد مرن يناسب الجميع. يُشحن داخل علبة كرتون محمية وكيس شحن 30×40 مقاوم للماء.',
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
    heroDuoInline: 'Les 2 à 5\u00A0400\u00A0DA',
    heroCta: 'Choisir et commander',
    heroLookbook: 'Voir le lookbook',
    packLegend: 'Quantité',
    pack1Title: '1 pièce',
    pack2Title: '2 pièces',
    pack2Sub: 'Économisez 400 DA',
    color1Label: 'Coloris',
    color1LabelFirst: 'Coloris 1',
    color2Label: 'Coloris 2',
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
    homeTitle: 'À domicile',
    addressLabelOptional: 'Commune / Bureau (optionnel)',
    addressLabelRequired: 'Commune et adresse',
    addressPlaceholder: 'Commune, quartier...',
    addressError: 'Précisez la commune et l’adresse pour la livraison à domicile.',
    sumSubtotal: 'Sous-total',
    sumShipping: 'Livraison',
    sumSelectWilaya: 'Choisir wilaya',
    sumTotal: 'Total à payer',
    submitLabelPrefix: 'Confirmer —',
    submitting: 'Envoi...',
    formTrustNote: 'Paiement à la livraison après vérification · Expédié en boîte rigide via World Express',
    successTitle: 'Commande enregistrée',
    successDesc: 'Nous vous appelons rapidement pour confirmer l’expédition.',
    newOrderBtn: 'Nouvelle commande',
    errGeneric: 'Impossible d’envoyer la commande. Réessayez.',
    errNetwork: 'Erreur réseau. Vérifiez votre connexion.',
    acc1Title: 'Détails & emballage',
    acc1Body: 'Maille jacquard double face (logo tissé, pas imprimé). Taille unique extensible. Expédié dans une boîte rigide et un sac étanche 30×40.',
    acc2Title: 'Livraison & paiement',
    acc2Body: '58 wilayas via World Express (24–48H Nord & Centre, 24–72H Sud, 48–96H Grand Sud). Paiement cash après ouverture et vérification du colis.',
    lookTitle: 'Lookbook',
    lookDesc: 'Touchez pour agrandir',
    footerShipping: 'World Express · 58 wilayas',
  },
};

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
  submitting: false,
};

const formatDA = (n) =>
  String(Math.round(Number(n) || 0)).replace(/\B(?=(\d{3})+(?!\d))/g, '\u00A0');
const t = (key) => I18N[state.lang][key] ?? key;
const colorLabel = (c, short = false) =>
  state.lang === 'fr' ? (short ? c.shortFr : c.fr) : (short ? c.shortAr : c.ar);
const money = (n) => `${formatDA(n)}\u00A0${t('currency')}`;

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
const thumbStrip = $('#thumb-strip');
const color1Swatches = $('#color1-swatches');
const color2Swatches = $('#color2-swatches');
const stageImg = $('#stage-img');
const stageName = $('#stage-name');
const stageCounter = $('#stage-counter');
const rateDesk = $('#rate-desk');
const rateHome = $('#rate-home');
const delayDesk = $('#delay-desk');
const delayHome = $('#delay-home');
const sumSubtotal = $('#sum-subtotal');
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

/* ==========================================================================
   Render Gallery, Swatches & 58 Wilayas
   ========================================================================== */
const swatchGradient = (c) =>
  `linear-gradient(135deg, ${c.swatchPrimary} 50%, ${c.swatchAccent} 50%)`;

function renderThumbStrip() {
  thumbStrip.innerHTML = COLORS.map(
    (c) => `
      <button type="button" class="thumb-btn" data-color="${c.id}" aria-label="${colorLabel(c)}" aria-pressed="${state.previewColor === c.id}">
        <img src="${c.thumb}" alt="${colorLabel(c)}" width="320" height="426" loading="lazy">
      </button>
    `
  ).join('');
}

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
function updateStage() {
  const idx = Math.max(0, COLORS.findIndex((c) => c.id === state.previewColor));
  const c = COLORS[idx];
  stageImg.src = c.img;
  stageImg.alt = `Arc'teryx Bird Head Toque — ${colorLabel(c)}`;
  stageImg.width = c.w;
  stageImg.height = c.h;
  stageName.textContent = colorLabel(c);
  stageCounter.textContent = `${idx + 1} / ${COLORS.length}`;

  $$('#thumb-strip .thumb-btn').forEach((btn) => {
    btn.setAttribute('aria-pressed', String(btn.dataset.color === c.id));
  });
}

function updateOrderPricing() {
  const wilaya = getWilayaByCode(state.wilayaCode);
  const pricing = computeOrderTotal(state.qty, wilaya, state.deliveryType);

  color2Group.hidden = state.qty !== 2;
  color1Legend.textContent = state.qty === 2 ? t('color1LabelFirst') : t('color1Label');

  const c1 = getColorById(state.color1) || COLORS[0];
  const c2 = getColorById(state.color2) || COLORS[1];
  color1SelectedText.textContent = colorLabel(c1);
  color2SelectedText.textContent = colorLabel(c2);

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
    rateDesk.textContent = '—';
    rateHome.textContent = '—';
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

  $('#hero-price-single').textContent = money(2900);
  $('#pack1-price').textContent = money(2900);
  $('#pack2-price').textContent = money(5400);
  headerLivePrice.textContent = money(pricing.subtotal);
  sumSubtotal.textContent = money(pricing.subtotal);
  sumShipping.textContent = wilaya ? `${money(pricing.shipping)} (${wilaya.delay})` : t('sumSelectWilaya');
  sumTotal.textContent = money(pricing.total);

  if (!state.submitting) {
    submitBtnText.textContent = `${t('submitLabelPrefix')} \u2066${money(pricing.total)}\u2069`;
  }

  stickyThumb.src = c1.thumb;
  stickyColor.textContent =
    state.qty === 2 ? `${colorLabel(c1, true)} + ${colorLabel(c2, true)}` : colorLabel(c1, true);
  stickyPrice.textContent = money(wilaya ? pricing.total : pricing.subtotal);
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

  renderThumbStrip();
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
  if (!el?.matches?.('input, select') || el.type === 'radio' || el.name === 'website') return;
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
   Controls (with progressive View Transitions)
   ========================================================================== */
const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
function withViewTransition(fn) {
  if (!document.startViewTransition || reducedMotionQuery.matches) {
    fn();
    return;
  }
  document.startViewTransition(fn);
}

$$('.lang-btn').forEach((btn) => {
  btn.addEventListener('click', () => applyLanguage(btn.dataset.lang));
});

thumbStrip.addEventListener('click', (e) => {
  const btn = e.target.closest('.thumb-btn');
  if (!btn || btn.dataset.color === state.previewColor) return;
  withViewTransition(() => {
    state.previewColor = btn.dataset.color;
    state.color1 = btn.dataset.color;
    updateStage();
    updateOrderPricing();
  });
});

function stepPreview(dir) {
  const idx = COLORS.findIndex((c) => c.id === state.previewColor);
  const nextColor = COLORS[(idx + dir + COLORS.length) % COLORS.length].id;
  withViewTransition(() => {
    state.previewColor = nextColor;
    state.color1 = nextColor;
    updateStage();
    updateOrderPricing();
  });
}
$('#stage-prev').addEventListener('click', () => stepPreview(-1));
$('#stage-next').addEventListener('click', () => stepPreview(1));

color1Swatches.addEventListener('click', (e) => {
  const btn = e.target.closest('.swatch-circle-btn');
  if (!btn || (btn.dataset.color === state.color1 && btn.dataset.color === state.previewColor)) return;
  withViewTransition(() => {
    state.color1 = btn.dataset.color;
    state.previewColor = btn.dataset.color;
    updateStage();
    updateOrderPricing();
  });
});

color2Swatches.addEventListener('click', (e) => {
  const btn = e.target.closest('.swatch-circle-btn');
  if (!btn || (btn.dataset.color === state.color2 && btn.dataset.color === state.previewColor)) return;
  withViewTransition(() => {
    state.color2 = btn.dataset.color;
    state.previewColor = btn.dataset.color;
    updateStage();
    updateOrderPricing();
  });
});

$$('input[name="qty"]').forEach((radio) => {
  radio.addEventListener('change', () => {
    withViewTransition(() => {
      state.qty = Number(radio.value) === 2 ? 2 : 1;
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

function showSuccessView(orderId, payload) {
  const wilaya = getWilayaByCode(payload.wilayaCode);
  const c1 = getColorById(payload.color1);
  const c2 = payload.qty === 2 ? getColorById(payload.color2) : null;
  const pricing = computeOrderTotal(payload.qty, wilaya, payload.deliveryType);
  const deliveryText = payload.deliveryType === 'domicile' ? t('homeTitle') : t('deskTitle');
  const wilayaText = wilaya
    ? `${String(wilaya.code).padStart(2, '0')} — ${state.lang === 'fr' ? wilaya.fr : wilaya.ar}`
    : '';
  const colorsText = c2 ? `${colorLabel(c1)} + ${colorLabel(c2)}` : colorLabel(c1);

  $('#success-ref').textContent = `#${orderId}`;
  $('#success-summary').innerHTML = `
    <div><strong>${t('nameLabel')}:</strong> ${escapeText(payload.fullName)}</div>
    <div><strong>${t('phoneLabel')}:</strong> <span class="num">${escapeText(payload.phone)}</span></div>
    <div><strong>${t('wilayaLabel')}:</strong> ${escapeText(wilayaText)} · ${escapeText(deliveryText)}</div>
    <div><strong>${t('color1Label')}:</strong> ${escapeText(colorsText)}</div>
    <div><strong>${t('sumTotal')}:</strong> <span class="num">${money(pricing.total)}</span></div>
  `;

  form.hidden = true;
  orderSuccess.hidden = false;
  orderSuccess.focus();
}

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

  const payload = {
    fullName: $('#fullName').value.trim(),
    phone: $('#phone').value.trim(),
    wilayaCode: Number(wilayaSelect.value),
    deliveryType: state.deliveryType,
    address: addressInput.value.trim(),
    qty: state.qty,
    color1: state.color1,
    color2: state.qty === 2 ? state.color2 : null,
    lang: state.lang,
    website: $('#website').value,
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
    showSuccessView(data.orderId, payload);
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

$('#lookbook-grid').addEventListener('click', (e) => {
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
if ('IntersectionObserver' in window && heroSection && orderSection && stickyBar) {
  let heroVisible = true;
  let orderVisible = false;
  const syncSticky = () => {
    stickyBar.classList.toggle('is-hidden', heroVisible || orderVisible);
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
      orderVisible = entries[0].isIntersecting;
      syncSticky();
    },
    { threshold: 0.08 }
  ).observe(orderSection);
}

/* ==========================================================================
   Boot
   ========================================================================== */
applyLanguage(state.lang);
