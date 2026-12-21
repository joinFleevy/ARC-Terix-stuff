import {
  computeOrderTotal,
  generateNextOrderCode,
  getColorById,
  getWilayaByCode,
  isValidPromoCode,
  normalizePromoCode,
} from '../data/catalog.js';
import { recordOrder } from './store.js';

export function escapeHtml(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

export function normalizeAlgerianPhone(raw) {
  let digits = String(raw ?? '').replace(/[\s\-().]/g, '');
  if (digits.startsWith('+213')) {
    digits = '0' + digits.slice(4);
  } else if (digits.startsWith('00213')) {
    digits = '0' + digits.slice(5);
  } else if (digits.startsWith('213') && digits.length === 12) {
    digits = '0' + digits.slice(3);
  }
  return digits;
}

export function formatPhoneDisplay(digits) {
  if (!/^0[567]\d{8}$/.test(digits)) return digits;
  return `${digits.slice(0, 4)} ${digits.slice(4, 6)} ${digits.slice(6, 8)} ${digits.slice(8, 10)}`;
}

export function formatDA(amount) {
  return String(Math.round(Number(amount) || 0)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
}

export function generateOrderId() {
  const num = Math.floor(1000 + Math.random() * 9000);
  return `Z1-${num}`;
}

export function getAlgiersTimestamp() {
  try {
    return new Intl.DateTimeFormat('fr-DZ', {
      timeZone: 'Africa/Algiers',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).format(new Date());
  } catch {
    return new Date().toISOString().replace('T', ' ').slice(0, 16);
  }
}

function buildWhatsAppConfirmUrl(order) {
  const itemsText =
    order.qty === 2
      ? `${order.color1.shortFr} + ${order.color2.shortFr}`
      : order.color1.shortFr;
  const deliveryText =
    order.deliveryType === 'domicile'
      ? order.lang === 'FR' ? 'À domicile' : 'للمنزل'
      : order.lang === 'FR' ? 'Stop Desk' : 'مكتب التوصيل';
  const wilayaName = order.lang === 'FR' ? order.wilaya.fr : order.wilaya.ar;

  const text =
    order.lang === 'FR'
      ? `Bonjour ${order.fullName}, ici Z1 Store.\nNous avons bien reçu votre commande #${order.orderId} (${itemsText}) — Total COD : ${formatDA(order.total)} DA (${wilayaName} - ${deliveryText}).\nOn confirme l'expédition ?\n\nVotre cadeau -10% sur votre prochaine commande Z1 : ${order.nextOrderCode}`
      : `سلام ${order.fullName}، معاك Z1 Store.\nوصلتنا طلبيتك #${order.orderId} (${itemsText}) — المجموع عند الاستلام: ${formatDA(order.total)} دج (${wilayaName} - ${deliveryText}).\nنأكدو معاك باش نبعثولك الكولي؟\n\nوهديتك معنا: كود تخفيض 10% على طلبيتك الجاية من Z1: ${order.nextOrderCode}`;

  return `https://wa.me/213${order.phone.slice(1)}?text=${encodeURIComponent(text)}`;
}

export async function notifyAdminsProblem(env = {}, title = 'Erreur', detail = '') {
  const token = String(env.TELEGRAM_BOT_TOKEN ?? '').trim();
  const rawIds = String(env.TELEGRAM_CHAT_ID || env.TELEGRAM_CHAT_IDS || '').trim();
  const chatIds = [...new Set(rawIds.split(/[\s,;]+/).map((s) => s.trim()).filter(Boolean))];
  if (!token || chatIds.length === 0) return;

  const text = `⚠️ <b>ALERTE Z1 — ${escapeHtml(title)}</b>\n<code>${escapeHtml(String(detail).slice(0, 400))}</code>`;
  await Promise.allSettled(
    chatIds.map((chatId) => sendTelegramMessage(token, chatId, text))
  );
}

export async function sendSmartAlert(env = {}, title = 'Alerte', bodyHtml = '') {
  const token = String(env.TELEGRAM_BOT_TOKEN ?? '').trim();
  const rawIds = String(env.TELEGRAM_CHAT_ID || env.TELEGRAM_CHAT_IDS || '').trim();
  const chatIds = [...new Set(rawIds.split(/[\s,;]+/).map((s) => s.trim()).filter(Boolean))];
  if (!token || chatIds.length === 0) return { ok: false, sent: 0 };

  const text = `🚨 <b>${escapeHtml(title)}</b>\n${bodyHtml}`;
  const results = await Promise.allSettled(
    chatIds.map((chatId) => sendTelegramMessage(token, chatId, text))
  );
  const sent = results.filter((r) => r.status === 'fulfilled' && r.value?.ok).length;
  return { ok: sent > 0, sent };
}

function formatDuration(sec) {
  const s = Math.max(0, Math.min(86400, Math.round(Number(sec) || 0)));
  if (s < 60) return `${s}s`;
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return rem ? `${m}m ${rem}s` : `${m}m`;
}

function parseExtraPromoCodes(env = {}) {
  return String(env.PROMO_CODES || '')
    .split(/[\s,;]+/)
    .map((s) => s.trim())
    .filter(Boolean);
}

function sanitizeTracking(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const clip = (val, max = 80) => String(val ?? '').trim().slice(0, max);
  const source = clip(raw.source, 40);
  const referrer = clip(raw.referrer, 100);
  const utmCampaign = clip(raw.utmCampaign, 60);
  const device = clip(raw.device, 20);
  const rawSec = Number(raw.timeOnPageSec);
  const timeOnPageSec = Number.isFinite(rawSec)
    ? Math.max(0, Math.min(86400, Math.round(rawSec)))
    : null;
  if (!source && !referrer && !utmCampaign && !device && timeOnPageSec === null) {
    return null;
  }
  return { source, referrer, utmCampaign, device, timeOnPageSec };
}

export function validateAndBuildOrder(payload, env = {}) {
  if (!payload || typeof payload !== 'object') {
    return { ok: false, status: 400, error: 'Invalid request body.' };
  }

  // Honeypot anti-spam trap: silently pretend success without calling Telegram
  if (String(payload.website ?? '').trim() !== '') {
    return {
      ok: true,
      spam: true,
      orderId: generateOrderId(),
      nextOrderCode: generateNextOrderCode(),
    };
  }

  const fullName = String(payload.fullName ?? '').trim().replace(/\s+/g, ' ');
  if (fullName.length < 2 || fullName.length > 100) {
    return { ok: false, status: 400, field: 'fullName', error: 'Please enter a valid full name (2-100 characters).' };
  }

  const phone = normalizeAlgerianPhone(payload.phone);
  if (!/^0[567]\d{8}$/.test(phone)) {
    return { ok: false, status: 400, field: 'phone', error: 'Please enter a valid Algerian phone number (05, 06, or 07 + 8 digits).' };
  }

  const wilaya = getWilayaByCode(payload.wilayaCode);
  if (!wilaya) {
    return { ok: false, status: 400, field: 'wilayaCode', error: 'Please select a valid wilaya (1-58).' };
  }

  const deliveryType =
    payload.deliveryType === 'domicile'
      ? 'domicile'
      : payload.deliveryType === 'stop_desk'
        ? 'stop_desk'
        : null;
  if (!deliveryType) {
    return { ok: false, status: 400, field: 'deliveryType', error: 'Please choose Stop Desk or Domicile delivery.' };
  }

  const address = String(payload.address ?? '').trim().replace(/\s+/g, ' ');
  if (deliveryType === 'domicile' && address.length < 3) {
    return { ok: false, status: 400, field: 'address', error: 'Please enter your commune / delivery address for home delivery.' };
  }
  if (address.length > 250) {
    return { ok: false, status: 400, field: 'address', error: 'Address is too long (max 250 characters).' };
  }

  const qty = Number(payload.qty) === 2 ? 2 : Number(payload.qty) === 1 ? 1 : null;
  if (!qty) {
    return { ok: false, status: 400, field: 'qty', error: 'Quantity must be 1 or 2.' };
  }

  const color1 = getColorById(payload.color1);
  if (!color1) {
    return { ok: false, status: 400, field: 'color1', error: 'Please choose a valid colorway.' };
  }

  const color2 = qty === 2 ? getColorById(payload.color2) : null;
  if (qty === 2 && !color2) {
    return { ok: false, status: 400, field: 'color2', error: 'Please choose the second colorway for the 2-piece pack.' };
  }

  const extraCodes = parseExtraPromoCodes(env);
  const rawPromo = normalizePromoCode(payload.promoCode);
  if (rawPromo && !isValidPromoCode(rawPromo, extraCodes)) {
    return { ok: false, status: 400, field: 'promoCode', error: 'Invalid promo code.' };
  }

  const lang = payload.lang === 'fr' ? 'FR' : 'AR';
  const pricing = computeOrderTotal(qty, wilaya, deliveryType, rawPromo, extraCodes);
  const orderId = generateOrderId();
  const nextOrderCode = generateNextOrderCode();
  const timestamp = getAlgiersTimestamp();
  const tracking = sanitizeTracking(payload.tracking);

  return {
    ok: true,
    spam: false,
    order: {
      orderId,
      nextOrderCode,
      timestamp,
      lang,
      fullName,
      phone,
      phoneDisplay: formatPhoneDisplay(phone),
      whatsappUrl: `https://wa.me/213${phone.slice(1)}`,
      wilaya,
      deliveryType,
      address,
      qty,
      color1,
      color2,
      tracking,
      ...pricing,
    },
  };
}

export function formatTelegramOrderMessage(order) {
  const codePad = String(order.wilaya.code).padStart(2, '0');
  const deliveryLabel =
    order.deliveryType === 'domicile'
      ? 'À domicile (للمنزل)'
      : 'Stop Desk (مكتب World Express)';

  const itemsLines =
    order.qty === 2
      ? [
          `<b>Pack Duo (2 pcs)</b> — ${formatDA(order.subtotal)} DA`,
          `  1. <code>#${escapeHtml(order.color1.code)}</code> ${escapeHtml(order.color1.fr)} / ${escapeHtml(order.color1.ar)}`,
          `  2. <code>#${escapeHtml(order.color2.code)}</code> ${escapeHtml(order.color2.fr)} / ${escapeHtml(order.color2.ar)}`,
        ]
      : [
          `<b>1 pièce</b> — ${formatDA(order.subtotal)} DA`,
          `  • <code>#${escapeHtml(order.color1.code)}</code> ${escapeHtml(order.color1.fr)} / ${escapeHtml(order.color1.ar)}`,
        ];

  const addressLine = order.address
    ? `📍 <b>Commune / Adresse:</b> ${escapeHtml(order.address)}`
    : `📍 <b>Commune / Adresse:</b> <i>Non précisé (Stop Desk)</i>`;

  const waConfirmUrl = buildWhatsAppConfirmUrl(order);
  const lines = [
    `🧥 <b>NOUVELLE COMMANDE — #${escapeHtml(order.orderId)}</b>`,
    `🕒 ${escapeHtml(order.timestamp)} (DZ)  •  Langue: <b>${escapeHtml(order.lang)}</b>`,
    `━━━━━━━━━━━━━━━━━━━━`,
    `👤 <b>Client:</b> ${escapeHtml(order.fullName)}`,
    `📞 <b>Tél:</b> <code>${escapeHtml(order.phoneDisplay)}</code>`,
    `💬 <a href="${escapeHtml(waConfirmUrl)}">Confirmer sur WhatsApp (+ code -10%)</a>`,
    `━━━━━━━━━━━━━━━━━━━━`,
    `🗺 <b>Wilaya:</b> ${escapeHtml(codePad)} — ${escapeHtml(order.wilaya.fr)} (${escapeHtml(order.wilaya.ar)})`,
    addressLine,
    `🚚 <b>Livraison:</b> ${escapeHtml(deliveryLabel)}`,
    `⏱ <b>Délai estimé:</b> ${escapeHtml(order.delay)}`,
    `━━━━━━━━━━━━━━━━━━━━`,
    `🧢 <b>Article(s) — Arc'teryx Bird Head Toque:</b>`,
    ...itemsLines,
    `━━━━━━━━━━━━━━━━━━━━`,
    `• Sous-total: <b>${formatDA(order.subtotal)} DA</b>`,
  ];

  if (order.promoCode && order.discount > 0) {
    lines.push(`🏷 <b>Code promo:</b> <code>${escapeHtml(order.promoCode)}</code> (-${formatDA(order.discount)} DA)`);
  }

  lines.push(
    `• Livraison (World Express): <b>${formatDA(order.shipping)} DA</b>`,
    `💰 <b>TOTAL À PAYER (COD): ${formatDA(order.total)} DA</b>`,
    `🎁 <b>Code -10% prochaine commande:</b> <code>${escapeHtml(order.nextOrderCode)}</code>`
  );

  if (order.tracking) {
    const parts = [];
    if (order.tracking.source) {
      const camp = order.tracking.utmCampaign ? ` (${order.tracking.utmCampaign})` : '';
      parts.push(`<b>Source:</b> ${escapeHtml(order.tracking.source + camp)}`);
    }
    if (order.tracking.timeOnPageSec !== null) {
      parts.push(`<b>Temps:</b> ${escapeHtml(formatDuration(order.tracking.timeOnPageSec))}`);
    }
    if (order.tracking.device) {
      parts.push(`<b>Appareil:</b> ${escapeHtml(order.tracking.device)}`);
    }
    if (parts.length > 0) {
      lines.push(`━━━━━━━━━━━━━━━━━━━━`, `📊 ${parts.join(' • ')}`);
    }
  }

  return lines.join('\n');
}

async function resolveChatIds(token, env = {}) {
  const raw = String(env.TELEGRAM_CHAT_ID || env.TELEGRAM_CHAT_IDS || '').trim();
  if (raw) {
    const ids = [...new Set(raw.split(/[\s,;]+/).map((s) => s.trim()).filter(Boolean))];
    if (ids.length > 0) return ids;
  }

  const res = await fetch(`https://api.telegram.org/bot${token}/getUpdates?limit=20`);
  if (!res.ok) return [];
  const data = await res.json();
  if (!data?.ok || !Array.isArray(data.result)) return [];

  for (let i = data.result.length - 1; i >= 0; i--) {
    const update = data.result[i];
    const chat =
      update?.message?.chat ||
      update?.channel_post?.chat ||
      update?.my_chat_member?.chat;
    if (chat?.id !== undefined && chat?.id !== null) {
      return [String(chat.id)];
    }
  }
  return [];
}

async function sendTelegramMessage(token, chatId, text) {
  try {
    const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: chatId,
        text,
        parse_mode: 'HTML',
        disable_web_page_preview: true,
      }),
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok || !json?.ok) {
      return {
        chatId,
        ok: false,
        error: json?.description || `HTTP ${res.status}`,
      };
    }
    return { chatId, ok: true, error: null };
  } catch {
    return {
      chatId,
      ok: false,
      error: 'Network error sending order to Telegram.',
    };
  }
}

export async function handleOrderSubmission(payload, env = {}) {
  const parsed = validateAndBuildOrder(payload, env);
  if (!parsed.ok) {
    return {
      status: parsed.status || 400,
      body: { ok: false, field: parsed.field || null, error: parsed.error },
    };
  }

  if (parsed.spam) {
    return {
      status: 200,
      body: { ok: true, orderId: parsed.orderId, nextOrderCode: parsed.nextOrderCode },
    };
  }

  const token = String(env.TELEGRAM_BOT_TOKEN ?? '').trim();
  if (!token) {
    return {
      status: 503,
      body: {
        ok: false,
        code: 'MISSING_BOT_TOKEN',
        error: 'Order service is not configured yet (missing TELEGRAM_BOT_TOKEN).',
      },
    };
  }

  let chatIds = [];
  try {
    chatIds = await resolveChatIds(token, env);
  } catch {
    return {
      status: 502,
      body: { ok: false, error: 'Could not reach Telegram API. Please try again.' },
    };
  }

  if (chatIds.length === 0) {
    return {
      status: 503,
      body: {
        ok: false,
        code: 'MISSING_CHAT_ID',
        error: 'Telegram chat is not linked yet. Send /start to @Z1storebot or set TELEGRAM_CHAT_ID.',
      },
    };
  }

  let dbWarning = '';
  try {
    await recordOrder(env, parsed.order);
  } catch (err) {
    dbWarning = `\n\n⚠️ <i>Sauvegarde DB échouée: ${escapeHtml(err?.message || 'unknown')}</i>`;
  }

  const text = formatTelegramOrderMessage(parsed.order) + dbWarning;
  const results = await Promise.all(
    chatIds.map((chatId) => sendTelegramMessage(token, chatId, text))
  );
  const succeeded = results.filter((r) => r.ok);

  if (succeeded.length === 0) {
    const uniqueErrors = [...new Set(results.map((r) => r.error).filter(Boolean))];
    return {
      status: 502,
      body: {
        ok: false,
        error: uniqueErrors.join(' | ') || 'Telegram rejected the order message.',
      },
    };
  }

  const o = parsed.order;
  return {
    status: 200,
    body: {
      ok: true,
      orderId: o.orderId,
      nextOrderCode: o.nextOrderCode,
      discount: o.discount,
      deliveredTo: succeeded.length,
      summary: {
        qty: o.qty,
        color1: o.color1.id,
        color2: o.color2 ? o.color2.id : null,
        wilayaCode: o.wilaya.code,
        deliveryType: o.deliveryType,
        subtotal: o.subtotal,
        promoCode: o.promoCode,
        discount: o.discount,
        shipping: o.shipping,
        total: o.total,
        delay: o.delay,
      },
    },
  };
}
