import { recordVisit } from './store.js';

const BOT_UA_RE = /bot|crawler|spider|headless|lighthouse|whatsapp|facebookexternalhit|preview|slurp/i;

export function validateVisitPayload(payload, userAgent = '') {
  if (BOT_UA_RE.test(String(userAgent || ''))) {
    return { skip: true, reason: 'bot' };
  }
  if (!payload || typeof payload !== 'object') {
    return { skip: true, reason: 'invalid' };
  }

  const rawSec = Number(payload.timeOnPageSec);
  if (!Number.isFinite(rawSec) || rawSec < 3) {
    return { skip: true, reason: 'bounce' };
  }

  const clip = (val, max) => String(val ?? '').trim().slice(0, max);

  return {
    skip: false,
    visit: {
      source: clip(payload.source, 40) || 'Direct',
      utmCampaign: clip(payload.utmCampaign, 60),
      timeOnPageSec: Math.min(86400, Math.round(rawSec)),
      device: payload.device === 'Desktop' ? 'Desktop' : 'Mobile',
      lang: payload.lang === 'fr' ? 'FR' : 'AR',
    },
  };
}

export async function handleVisitBeacon(payload, env = {}, userAgent = '') {
  const parsed = validateVisitPayload(payload, userAgent);
  if (parsed.skip) {
    return { status: 204, body: null };
  }

  try {
    await recordVisit(env, {
      timeOnPageSec: parsed.visit.timeOnPageSec,
      source: parsed.visit.utmCampaign
        ? `${parsed.visit.source} (${parsed.visit.utmCampaign})`
        : parsed.visit.source,
      device: parsed.visit.device,
    });
  } catch (err) {
    console.error('Failed to record visit:', err?.message || err);
  }

  // Always silent 204 — stats are aggregated into the nightly & on-demand bot reports
  return { status: 204, body: null };
}
