import {
  COLORS,
  PRICE_1,
  PRICE_2,
  WILAYAS,
  computeOrderTotal,
  getColorById,
  getWilayaByCode,
} from './data/catalog.js';

/* ==========================================================================
   Translations (Arabic/Darja RTL + French LTR)
   ========================================================================== */
const I18N = {
  ar: {
    skipToContent: 'الانتقال إلى المحتوى',
    brandSub: 'ARCHIVE 26',
    navOrder: 'اطلب الآن',
    currency: 'دج',
    heroEyebrow: 'DROP HIVER 2026 • 58 WILAYAS COD',
    heroLead: 'بوني جاكار شتوي خشن وثقيل، 6 ألوان متوفرة ديريكت. تشوف وتتفقد قبل ما تخلّص.',
    heroSingleLabel: 'القطعة',
    heroDuoLabel: 'باك 2 قطع',
    save400: 'خصم 400 دج',
    heroCta: 'اختَر لونك واطلب الآن',
    heroLookbook: 'شوف الصور فالميدان',
    metaDelivery: 'توصيل سريع 58 ولاية — World Express',
    metaCod: 'الدفع عند الاستلام + فتح الكولي',
    metaBox: 'تغليف فـ علبة محمية وكيس 30×40',
    configTag: '01 / STUDIO & COMMANDE',
    configTitle: 'اختر اللون وكمّل الطلب في 30 ثانية',
    configDesc: 'سعر التوصيل يتحسب تلقائياً حسب ولايتك من جدول World Express الجلفة.',
    specKnit: 'JACQUARD KNIT',
    specFit: 'ONE SIZE FITS ALL',
    specReady: 'متوفر',
    formTitle: 'استمارة الطلب المباشر',
    packLegend: 'اختر العرض',
    pack1Title: 'قطعة واحدة (1 pc)',
    pack1Sub: 'اختَر لون واحد من الـ 6',
    pack2Title: 'باك ديو (2 pcs)',
    pack2Sub: 'خلّط أي لونين كيما تحب',
    color1Label: 'اللون المختار',
    color1LabelFirst: 'اللون الأول',
    color2Label: 'اللون الثاني (باك ديو)',
    nameLabel: 'الاسم واللقب',
    namePlaceholder: 'مثال: أمين بن علي',
    nameError: 'اكتب الاسم واللقب (حرفين على الأقل).',
    phoneLabel: 'رقم الهاتف',
    phoneHint: '10 أرقام يبدأ بـ 05 / 06 / 07',
    phoneError: 'أدخل رقم جزائري صحيح (05 / 06 / 07 متبوع بـ 8 أرقام).',
    wilayaLabel: 'الولاية (58 ولاية)',
    wilayaPlaceholder: 'اختر ولايتك...',
    wilayaError: 'اختر الولاية باش يتحسب سعر التوصيل.',
    deliveryLegend: 'نوع التوصيل (World Express)',
    deskTitle: 'مكتب Stop Desk',
    deskSub: 'تستلم من مكتب World Express',
    homeTitle: 'للمنزل Domicile',
    homeSub: 'حتى لباب الدار أو العمل',
    addressLabelOptional: 'البلدية / المكتب (اختياري لـ Stop Desk)',
    addressLabelRequired: 'البلدية والعنوان للتوصيل',
    addressPlaceholder: 'مثال: باب الزوار، حي ...',
    addressError: 'اكتب البلدية والعنوان باش يوصل لك الليفرور.',
    sumSubtotal: 'سعر السلعة',
    sumShipping: 'التوصيل',
    sumTotal: 'المجموع عند الاستلام',
    sumSelectWilaya: 'اختر الولاية',
    submitLabelPrefix: 'أكّد الطلب —',
    submitting: 'جاري إرسال الطلب...',
    formTrustNote: 'الدفع عند الاستلام فقط. نعيّطولك نأكدو الطلبية قبل ما نبعثو الكولي.',
    successTitle: 'تم تسجيل طلبك بنجاح',
    successDesc: 'وصلتنا الطلبية. راح نتواصلو معاك في أقرب وقت لتأكيد الإرسال.',
    newOrderBtn: 'دير طلبية أخرى',
    errGeneric: 'ما قدرناش نبعثو الطلب درك. عاود جرّب بعد لحظة.',
    errNetwork: 'مشكل في الأنترنت. تأكد من الاتصال وعاود ابعث.',
    craftTag: '02 / QUALITÉ & EMBALLAGE',
    craftTitle: 'حياكة جاكار أصلية التفاصيل، موش طباعة',
    craftCap1: 'خيط جاكار مخيط داخل النسيج ما يقشرش',
    craftCap2: '6 ألوان متناسقة مع كل لبسة ستريت وير وشتاء',
    craftCap3: 'مقاس موحّد مطاطي مريح وثابت على الرأس',
    proof1Title: 'نسيج جاكار ثقيل',
    proof1Body: 'الشعار مخدوم بالحياكة المزدوجة ماشي طباعة رخيصة تروح مع الغسيل.',
    proof2Title: 'مقاس واحد يناسب الجميع',
    proof2Body: 'قصة مريحة ومطاطية تشدّ بلا ما تزير، تصلح مع الكابيشون والنظارات.',
    proof3Title: 'تغليف محمي فـ علبة',
    proof3Body: 'توصلك في علبة صلبة داخل كيس شحن بلاستيكي 30×40 ضد المطر والغبار.',
    proof4Title: 'افتح وتفقد قبل الدفع',
    proof4Body: 'تخلّص غير كي تشوف السلعة بعينك عند الليفرور أو مكتب World Express.',
    lookTag: '03 / LOOKBOOK TERRAIN',
    lookTitle: 'كيفاش تبان فـ الحقيقة',
    lookDesc: 'اضغط على أي صورة باش تكبّرها وتشوف التفاصيل.',
    closingTag: 'STOCK LIMITÉ',
    closingTitle: 'خذ لونك قبل ما يكمل الدروب',
    closingDesc: '2 900 دج للقطعة — أو 5 400 دج للزوج وتوفّر 400 دج.',
    closingBtn: 'رجع للاستمارة واطلب',
    footerShipping: 'توصيل لـ 58 ولاية عبر World Express • الدفع عند الاستلام',
  },
  fr: {
    skipToContent: 'Aller au contenu',
    brandSub: 'ARCHIVE 26',
    navOrder: 'Commander',
    currency: 'DA',
    heroEyebrow: 'DROP HIVER 2026 • 58 WILAYAS COD',
    heroLead: 'Bonnet jacquard épais en 6 coloris en stock. Vous vérifiez le colis avant de payer.',
    heroSingleLabel: '1 pièce',
    heroDuoLabel: 'Pack Duo',
    save400: '-400 DA',
    heroCta: 'Choisir et commander',
    heroLookbook: 'Voir sur le terrain',
    metaDelivery: 'Livraison 58 wilayas — World Express',
    metaCod: 'Paiement à la livraison + ouverture colis',
    metaBox: 'Boîte rigide + poly mailer 30×40',
    configTag: '01 / STUDIO & COMMANDE',
    configTitle: 'Choisissez votre coloris et commandez en 30 s',
    configDesc: 'Frais de livraison calculés automatiquement selon le tarif officiel World Express Djelfa.',
    specKnit: 'JACQUARD KNIT',
    specFit: 'ONE SIZE FITS ALL',
    specReady: 'DISPO',
    formTitle: 'Commande directe (COD)',
    packLegend: 'Choisissez le pack',
    pack1Title: '1 pièce',
    pack1Sub: '1 coloris au choix parmi 6',
    pack2Title: 'Pack Duo (2 pcs)',
    pack2Sub: 'Mixez 2 coloris librement',
    color1Label: 'Coloris choisi',
    color1LabelFirst: 'Coloris 1',
    color2Label: 'Coloris 2 (Pack Duo)',
    nameLabel: 'Nom complet',
    namePlaceholder: 'Ex : Amine Benali',
    nameError: 'Entrez votre nom complet (au moins 2 caractères).',
    phoneLabel: 'Téléphone',
    phoneHint: '10 chiffres commençant par 05 / 06 / 07',
    phoneError: 'Entrez un numéro algérien valide (05 / 06 / 07 + 8 chiffres).',
    wilayaLabel: 'Wilaya (58 wilayas)',
    wilayaPlaceholder: 'Choisissez votre wilaya...',
    wilayaError: 'Sélectionnez votre wilaya pour calculer la livraison.',
    deliveryLegend: 'Mode de livraison (World Express)',
    deskTitle: 'Stop Desk',
    deskSub: 'Retrait au bureau World Express',
    homeTitle: 'À domicile',
    homeSub: 'Livraison porte-à-porte',
    addressLabelOptional: 'Commune / Bureau (optionnel en Stop Desk)',
    addressLabelRequired: 'Commune et adresse de livraison',
    addressPlaceholder: 'Ex : Bab Ezzouar, cité...',
    addressError: 'Précisez la commune / adresse pour la livraison à domicile.',
    sumSubtotal: 'Sous-total',
    sumShipping: 'Livraison',
    sumTotal: 'Total à payer (COD)',
    sumSelectWilaya: 'Choisir wilaya',
    submitLabelPrefix: 'Confirmer —',
    submitting: 'Envoi en cours...',
    formTrustNote: 'Paiement à la livraison uniquement. Appel de confirmation avant expédition.',
    successTitle: 'Commande enregistrée',
    successDesc: 'Merci ! Nous vous appelons très vite pour confirmer l’expédition.',
    newOrderBtn: 'Passer une autre commande',
    errGeneric: 'Impossible d’envoyer la commande pour le moment. Réessayez.',
    errNetwork: 'Erreur réseau. Vérifiez votre connexion et réessayez.',
    craftTag: '02 / QUALITÉ & EMBALLAGE',
    craftTitle: 'Vraie maille jacquard, aucune impression bon marché',
    craftCap1: 'Logo jacquard tricoté dans la fibre, ne s’efface pas',
    craftCap2: '6 coloris faciles à assortir hiver & streetwear',
    craftCap3: 'Coupe universelle extensible et chaude',
    proof1Title: 'Maille jacquard épaisse',
    proof1Body: 'Le motif est tissé en double maille, pas un flocage qui craque au lavage.',
    proof2Title: 'Taille unique confortable',
    proof2Body: 'Tient bien sans serrer, pensée pour être portée avec capuche et lunettes.',
    proof3Title: 'Emballage protégé en boîte',
    proof3Body: 'Expédié dans une boîte rigide glissée dans un sac étanche 30×40.',
    proof4Title: 'Vérifiez avant de payer',
    proof4Body: 'Paiement cash uniquement après inspection devant le livreur ou au bureau.',
    lookTag: '03 / LOOKBOOK TERRAIN',
    lookTitle: 'Rendu réel en extérieur',
    lookDesc: 'Touchez une photo pour l’agrandir en plein écran.',
    closingTag: 'STOCK LIMITÉ',
    closingTitle: 'Sécurisez votre coloris avant rupture',
    closingDesc: '2 900 DA la pièce — ou 5 400 DA le Pack Duo (-400 DA).',
    closingBtn: 'Retour au formulaire',
    footerShipping: 'Livraison 58 wilayas via World Express • Paiement à la livraison',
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

const formatDA = (n) => String(Math.round(Number(n) || 0)).replace(/\B(?=(\d{3})+(?!\d))/g, '\u00A0');
const t = (key) => I18N[state.lang][key] ?? key;
const colorLabel = (c, short = false) =>
  state.lang === 'fr' ? (short ? c.shortFr : c.fr) : (short ? c.shortAr : c.ar);
const money = (n) => `${formatDA(n)} ${t('currency')}`;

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
const addressReqMark = $('#address-req-mark');
const color2Group = $('#color2-group');
const color1Legend = $('#color1-legend');
const color1SelectedText = $('#color1-selected-text');
const color2SelectedText = $('#color2-selected-text');
const swatchGallery = $('#swatch-gallery');
const color1Pills = $('#color1-pills');
const color2Pills = $('#color2-pills');
const stageImg = $('#stage-img');
const stageCode = $('#stage-code');
const stageName = $('#stage-name');
const stageSwatchPair = $('#stage-swatch-pair');
const rateDesk = $('#rate-desk');
const rateHome = $('#rate-home');
const delayDesk = $('#delay-desk');
const delayHome = $('#delay-home');
const sumSubtotal = $('#sum-subtotal');
const sumShipping = $('#sum-shipping');
const sumEta = $('#sum-eta');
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
   Render Color Pickers & Wilaya Options
   ========================================================================== */
function makeSwatchGradient(c) {
  return `linear-gradient(135deg, ${c.swatchPrimary} 50%, ${c.swatchAccent} 50%)`;
}

function renderSwatchGallery() {
  swatchGallery.innerHTML = COLORS.map(
    (c) => `
      <button type="button" class="swatch-btn" data-color="${c.id}" aria-pressed="${state.previewColor === c.id}">
        <span class="swatch-thumb-wrap">
          <img src="${c.thumb}" alt="${colorLabel(c)}" width="320" height="426" loading="lazy">
        </span>
        <span class="swatch-btn-meta">
          <span class="swatch-dot" style="background: ${makeSwatchGradient(c)}" aria-hidden="true"></span>
          <span class="swatch-btn-label">${colorLabel(c, true)}</span>
        </span>
      </button>
    `
  ).join('');
}

function renderColorPills(container, selectedId, slot) {
  container.innerHTML = COLORS.map(
    (c) => `
      <button type="button" class="color-pill" data-slot="${slot}" data-color="${c.id}" aria-pressed="${selectedId === c.id}">
        <span class="swatch-dot" style="background: ${makeSwatchGradient(c)}" aria-hidden="true"></span>
        <span class="color-pill-name">${colorLabel(c, true)}</span>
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
   Update Dynamic UI (Stage, Totals, Language)
   ========================================================================== */
function updateStage() {
  const c = getColorById(state.previewColor) || COLORS[0];
  stageImg.src = c.img;
  stageImg.alt = `Arc'teryx Bird Head Toque — ${colorLabel(c)}`;
  stageImg.width = c.w;
  stageImg.height = c.h;
  stageCode.textContent = `${c.code} / 06`;
  stageName.textContent = colorLabel(c);
  stageSwatchPair.style.background = makeSwatchGradient(c);

  $$('#swatch-gallery .swatch-btn').forEach((btn) => {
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

  $$('#color1-pills .color-pill').forEach((btn) => {
    btn.setAttribute('aria-pressed', String(btn.dataset.color === state.color1));
  });
  $$('#color2-pills .color-pill').forEach((btn) => {
    btn.setAttribute('aria-pressed', String(btn.dataset.color === state.color2));
  });

  // Delivery options labels
  if (wilaya) {
    rateDesk.textContent = money(wilaya.stopDesk);
    rateHome.textContent = money(wilaya.domicile);
    delayDesk.textContent = `${t('deskSub')} (${wilaya.delay})`;
    delayHome.textContent = `${t('homeSub')} (${wilaya.delay})`;
  } else {
    rateDesk.textContent = '—';
    rateHome.textContent = '—';
    delayDesk.textContent = t('deskSub');
    delayHome.textContent = t('homeSub');
  }

  // Dynamic address requirement
  const needAddr = state.deliveryType === 'domicile';
  addressInput.required = needAddr;
  addressReqMark.hidden = !needAddr;
  addressLabelText.textContent = needAddr
    ? t('addressLabelRequired')
    : t('addressLabelOptional');

  // Clear stale error when switching back to optional Stop Desk
  if (!needAddr) {
    addressInput.classList.remove('user-invalid-fallback');
    syncAria(addressInput, false);
  }

  // Summary box
  headerLivePrice.innerHTML = `${formatDA(pricing.subtotal)} <small>${t('currency')}</small>`;
  sumSubtotal.textContent = money(pricing.subtotal);

  if (wilaya) {
    sumShipping.textContent = money(pricing.shipping);
    sumEta.textContent = wilaya.delay;
    sumEta.hidden = false;
  } else {
    sumShipping.textContent = t('sumSelectWilaya');
    sumEta.hidden = true;
  }

  sumTotal.textContent = money(pricing.total);
  if (!state.submitting) {
    submitBtnText.textContent = `${t('submitLabelPrefix')} \u2066${money(pricing.total)}\u2069`;
  }

  // Mobile sticky bar
  stickyThumb.src = c1.thumb;
  stickyColor.textContent = state.qty === 2 ? `${colorLabel(c1, true)} + ${colorLabel(c2, true)}` : colorLabel(c1, true);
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
    if (I18N[state.lang][key]) {
      el.textContent = I18N[state.lang][key];
    }
  });

  $$('[data-i18n-placeholder]').forEach((el) => {
    const key = el.dataset.i18nPlaceholder;
    if (I18N[state.lang][key]) {
      el.placeholder = I18N[state.lang][key];
    }
  });

  renderSwatchGallery();
  renderColorPills(color1Pills, state.color1, '1');
  renderColorPills(color2Pills, state.color2, '2');
  renderWilayaOptions();
  updateStage();
  updateOrderPricing();
}

/* ==========================================================================
   Accessible Validation (:user-invalid + ARIA Sync + Polite Announcer)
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
let announcedField;

const spokenText = (node) => {
  const copy = node.cloneNode(true);
  copy.querySelectorAll('[aria-hidden="true"]').forEach((n) => n.remove());
  copy.querySelectorAll('[role="img"][aria-label]').forEach((n) => n.replaceWith(`${n.getAttribute('aria-label')}: `));
  return copy.textContent.replace(/\s+/g, ' ').trim();
};

const announceError = (el) => {
  const error = document.getElementById(el.dataset.error);
  if (!error) return;
  const label = el.labels?.[0] ? `${spokenText(el.labels[0])}: ` : '';
  clearTimeout(announceTimer);
  announcer.textContent = '';
  announcedField = el;
  announceTimer = setTimeout(() => {
    announcer.textContent = label + spokenText(error);
  }, 500);
};

const supportsUserInvalid = CSS.supports('selector(:user-invalid)');
const dirtyState = new WeakMap();
const flagged = new WeakSet();
const announced = new WeakSet();

const syncAria = (el, announce = false) => {
  if (!el?.matches?.('input, select, textarea') || el.type === 'radio' || el.name === 'website') return;
  const invalid = supportsUserInvalid
    ? el.matches(':user-invalid')
    : el.classList.contains('user-invalid-fallback');
  if (invalid) {
    if (announce && !announced.has(el)) {
      announceError(el);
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
    if (announcedField === el) {
      clearTimeout(announceTimer);
      announcer.textContent = '';
    }
  }
};

form.querySelectorAll('input, select, textarea').forEach((el) => syncAria(el));

form.addEventListener(
  'blur',
  (e) => {
    const el = e.target;
    if (!supportsUserInvalid && el.matches?.('input, select, textarea')) {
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
  if (!supportsUserInvalid && el.matches?.('input, select, textarea')) {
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
    if (!supportsUserInvalid && el.matches?.('input, select, textarea')) {
      el.classList.toggle('user-invalid-fallback', !el.validity.valid);
      el.classList.toggle('user-valid-fallback', el.validity.valid);
    }
    syncAria(el, true);
  },
  true
);

/* ==========================================================================
   Interactions & Event Listeners
   ========================================================================== */
$$('.lang-btn').forEach((btn) => {
  btn.addEventListener('click', () => applyLanguage(btn.dataset.lang));
});

// Swatch Gallery below Studio Image
swatchGallery.addEventListener('click', (e) => {
  const btn = e.target.closest('.swatch-btn');
  if (!btn) return;
  const id = btn.dataset.color;
  state.previewColor = id;
  state.color1 = id;
  updateStage();
  updateOrderPricing();
});

// Studio Prev / Next arrows
function stepPreview(dir) {
  const idx = COLORS.findIndex((c) => c.id === state.previewColor);
  const next = (idx + dir + COLORS.length) % COLORS.length;
  const nextColor = COLORS[next].id;
  state.previewColor = nextColor;
  state.color1 = nextColor;
  updateStage();
  updateOrderPricing();
}
$('#stage-prev').addEventListener('click', () => stepPreview(-1));
$('#stage-next').addEventListener('click', () => stepPreview(1));

// Color 1 & Color 2 pills inside Form
color1Pills.addEventListener('click', (e) => {
  const btn = e.target.closest('.color-pill');
  if (!btn) return;
  state.color1 = btn.dataset.color;
  state.previewColor = btn.dataset.color;
  updateStage();
  updateOrderPricing();
});

color2Pills.addEventListener('click', (e) => {
  const btn = e.target.closest('.color-pill');
  if (!btn) return;
  state.color2 = btn.dataset.color;
  state.previewColor = btn.dataset.color;
  updateStage();
  updateOrderPricing();
});

// Quantity (1 vs 2)
$$('input[name="qty"]').forEach((radio) => {
  radio.addEventListener('change', () => {
    state.qty = Number(radio.value) === 2 ? 2 : 1;
    updateOrderPricing();
  });
});

// Delivery type (Stop Desk vs Domicile)
$$('input[name="deliveryType"]').forEach((radio) => {
  radio.addEventListener('change', () => {
    state.deliveryType = radio.value === 'domicile' ? 'domicile' : 'stop_desk';
    updateOrderPricing();
  });
});

// Wilaya change
wilayaSelect.addEventListener('change', () => {
  state.wilayaCode = wilayaSelect.value;
  updateOrderPricing();
});

/* ==========================================================================
   Order Form Submission (Secure Backend /api/order -> Telegram Bot)
   ========================================================================== */
function showAlert(msg) {
  formAlert.textContent = msg;
  formAlert.hidden = false;
}

function clearAlert() {
  formAlert.hidden = true;
  formAlert.textContent = '';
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
    <div><strong>${t('phoneLabel')}:</strong> <span class="mono" dir="ltr">${escapeText(payload.phone)}</span></div>
    <div><strong>${t('wilayaLabel')}:</strong> ${escapeText(wilayaText)} (${escapeText(deliveryText)})</div>
    <div><strong>${t('color1Label')}:</strong> ${escapeText(colorsText)}</div>
    <div><strong>${t('sumTotal')}:</strong> <span class="mono">${money(pricing.total)}</span></div>
  `;

  form.hidden = true;
  orderSuccess.hidden = false;
  orderSuccess.focus();
}

function escapeText(s) {
  const div = document.createElement('div');
  div.textContent = String(s ?? '');
  return div.innerHTML;
}

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  clearAlert();

  // Validate required fields on submit and focus first invalid
  const fieldsToCheck = [$('#fullName'), $('#phone'), wilayaSelect, addressInput];
  let firstInvalid = null;
  for (const field of fieldsToCheck) {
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
      showAlert(data.error || t('errGeneric'));
      return;
    }

    showSuccessView(data.orderId, payload);
  } catch {
    showAlert(t('errNetwork'));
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
  clearAlert();
  updateOrderPricing();
});

/* ==========================================================================
   Native Lightbox Dialog + Safari closedby Fallback
   ========================================================================== */
$('#lookbook-track').addEventListener('click', (e) => {
  const tile = e.target.closest('.look-tile');
  if (!tile) return;
  const full = tile.dataset.full;
  const caption = state.lang === 'fr' ? tile.dataset.captionFr : tile.dataset.captionAr;
  lightboxImg.src = full;
  lightboxImg.alt = caption;
  lightboxCaption.textContent = caption;
  lightbox.showModal();
});

$('#lightbox-close').addEventListener('click', () => lightbox.close());

if (!('closedBy' in HTMLDialogElement.prototype)) {
  lightbox.addEventListener('click', (event) => {
    if (event.target !== lightbox) return;
    const rect = lightbox.getBoundingClientRect();
    const isContent =
      rect.top <= event.clientY &&
      event.clientY <= rect.top + rect.height &&
      rect.left <= event.clientX &&
      event.clientX <= rect.left + rect.width;
    if (!isContent) lightbox.close();
  });
}

/* ==========================================================================
   Sticky Mobile Bottom Bar Auto-Hide when Order Section is Visible
   ========================================================================== */
const orderSection = $('#order-section');
if ('IntersectionObserver' in window && orderSection && stickyBar) {
  const stickyObserver = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        stickyBar.classList.toggle('is-hidden', entry.isIntersecting);
      }
    },
    { threshold: 0.12 }
  );
  stickyObserver.observe(orderSection);
}

/* ==========================================================================
   Scroll-Driven Reveal Fallback for Browsers without CSS view() Timeline
   ========================================================================== */
if (
  !CSS.supports('(animation-timeline: view()) and (animation-range: entry)') &&
  matchMedia('(prefers-reduced-motion: no-preference)').matches
) {
  const revealEls = $$('.reveal-item');
  revealEls.forEach((el) => el.classList.add('reveal-fallback'));
  const revObs = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          revObs.unobserve(entry.target);
        }
      }
    },
    { threshold: 0.12 }
  );
  revealEls.forEach((el) => revObs.observe(el));
}

/* ==========================================================================
   Boot
   ========================================================================== */
applyLanguage(state.lang);
