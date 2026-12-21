const BOT_UA_RE = /bot|crawler|spider|headless|lighthouse|whatsapp|facebookexternalhit|preview|slurp/i;

const STEP_LABELS = {
  hero: 'Hero',
  gallery: 'Galerie',
  form: 'Formulaire commencé',
};

function escapeHtml(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function formatDuration(sec) {
  const s = Math.max(0, Math.min(86400, Math.round(Number(sec) || 0)));
  if (s < 60) return `${s}s`;
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return rem ? `${m}m ${rem}s` : `${m}m`;
}

export function validateVisitPayload(payload, userAgent = '') {
  if (BOT_UA_RE.test(String(userAgent || ''))) {
    return { skip: true, reason: 'bot' };
  }
  if (!payload || typeof payload !== 'object') {
    return { skip: true, reason: 'invalid' };
  }
  if (payload.ordered === true) {
    return { skip: true, reason: 'ordered' };
  }

  const rawSec = Number(payload.timeOnPageSec);
  if (!Number.isFinite(rawSec) || rawSec < 3) {
    return { skip: true, reason: 'bounce' };
  }

  const clip = (val, max) => String(val ?? '').trim().slice(0, max);
  const rawScroll = Number(payload.maxScrollPct);
  const maxScrollPct = Number.isFinite(rawScroll)
    ? Math.max(0, Math.min(100, Math.round(rawScroll)))
    : 0;

  const rawStep = clip(payload.furthestStep, 20);
  const furthestStep = STEP_LABELS[rawStep] ? rawStep : 'hero';

  return {
    skip: false,
    visit: {
      source: clip(payload.source, 40) || 'Direct',
      utmCampaign: clip(payload.utmCampaign, 60),
      timeOnPageSec: Math.min(86400, Math.round(rawSec)),
      maxScrollPct,
      furthestStep,
      colorViewed: clip(payload.colorViewed, 40),
      device: payload.device === 'Desktop' ? 'Desktop' : 'Mobile',
      lang: payload.lang === 'fr' ? 'FR' : 'AR',
    },
  };
}

export function formatTelegramVisitMessage(visit) {
  const sourceLine = visit.utmCampaign
    ? `${visit.source} (${visit.utmCampaign})`
    : visit.source;
  const stepLabel = STEP_LABELS[visit.furthestStep] || 'Hero';
  const colorPart = visit.colorViewed ? ` · ${visit.colorViewed}` : '';

  return [
    `👁 <b>VISITEUR Z1</b> • ${escapeHtml(visit.device)} (${escapeHtml(visit.lang)})`,
    `📍 <b>Source:</b> ${escapeHtml(sourceLine)}`,
    `⏱ <b>Temps:</b> ${escapeHtml(formatDuration(visit.timeOnPageSec))}  •  📜 <b>Scroll:</b> ${escapeHtml(visit.maxScrollPct)}%`,
    `🧭 <b>Étape:</b> ${escapeHtml(stepLabel + colorPart)}`,
  ].join('\n');
}

function resolveAnalyticsChatIds(env = {}) {
  const raw = String(
    env.TELEGRAM_ANALYTICS_CHAT_ID ||
      env.TELEGRAM_CHAT_ID ||
      env.TELEGRAM_CHAT_IDS ||
      ''
  ).trim();
  if (!raw) return [];
  return [...new Set(raw.split(/[\s,;]+/).map((s) => s.trim()).filter(Boolean))];
}

export async function handleVisitBeacon(payload, env = {}, userAgent = '') {
  const enabledFlag = String(env.TELEGRAM_VISIT_ALERTS ?? '').trim().toLowerCase();
  if (enabledFlag === 'false' || enabledFlag === '0') {
    return { status: 204, body: null };
  }

  const parsed = validateVisitPayload(payload, userAgent);
  if (parsed.skip) {
    return { status: 204, body: null };
  }

  const token = String(env.TELEGRAM_BOT_TOKEN ?? '').trim();
  const chatIds = resolveAnalyticsChatIds(env);
  if (!token || chatIds.length === 0) {
    return { status: 204, body: null };
  }

  const text = formatTelegramVisitMessage(parsed.visit);
  await Promise.allSettled(
    chatIds.map((chatId) =>
      fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chat_id: chatId,
          text,
          parse_mode: 'HTML',
          disable_web_page_preview: true,
          disable_notification: true,
        }),
      })
    )
  );

  return { status: 200, body: { ok: true } };
}
