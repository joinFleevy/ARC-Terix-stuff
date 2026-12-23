import { getDailyHealth, recordVisit, tryClaimDailyAlert } from './store.js';
import { sendSmartAlert } from './telegram-order.js';

const BOT_UA_RE = /bot|crawler|spider|headless|lighthouse|whatsapp|facebookexternalhit|preview|slurp/i;

export function validateVisitPayload(payload, userAgent = '') {
  if (BOT_UA_RE.test(String(userAgent || ''))) {
    return { skip: true, reason: 'bot' };
  }
  if (!payload || typeof payload !== 'object') {
    return { skip: true, reason: 'invalid' };
  }

  const formStarted = Boolean(payload.formStarted);
  const rawSec = Number(payload.timeOnPageSec);
  if (!Number.isFinite(rawSec) || !(rawSec >= 2 || (rawSec >= 1 && formStarted))) {
    return { skip: true, reason: 'ghost' };
  }

  const timeOnPageSec = Math.min(86400, Math.round(rawSec));
  const rawScroll = Number(payload.maxScrollPct);
  const maxScrollPct = Number.isFinite(rawScroll)
    ? Math.max(0, Math.min(100, Math.round(rawScroll)))
    : 0;
  const isBounce = !formStarted && timeOnPageSec < 10 && maxScrollPct < 25;

  const clip = (val, max) => String(val ?? '').trim().slice(0, max);

  return {
    skip: false,
    visit: {
      source: clip(payload.source, 40) || 'Direct',
      utmCampaign: clip(payload.utmCampaign, 60),
      timeOnPageSec,
      device: payload.device === 'Desktop' ? 'Desktop' : 'Mobile',
      lang: payload.lang === 'fr' ? 'FR' : 'AR',
      maxScrollPct,
      formStarted,
      isBounce,
    },
  };
}

export async function maybeSendSmartAlert(env = {}) {
  const health = await getDailyHealth(env);
  if (!health || health.alertSent) return { alerted: false, reason: 'already_sent' };

  if (health.visits >= 30 && health.orders === 0) {
    const claimed = await tryClaimDailyAlert(env, health.day);
    if (!claimed) return { alerted: false, reason: 'claim_lost' };
    await sendSmartAlert(
      env,
      'Z1 CONVERSION ALERT',
      [
        `📅 <b>${health.day}</b>`,
        `• Visitors: <b>${health.visits}</b> · Orders: <b>0</b>`,
        `• Form Started: <b>${health.formStarts}</b> (${health.formStartPct}%)`,
        `• Bounce: <b>${health.bouncePct}%</b> · Avg Scroll: <b>${health.avgScrollPct}%</b>`,
        `Check the offer, shipping price, or checkout form.`,
      ].join('\n')
    );
    return { alerted: true, reason: 'zero_orders' };
  }

  if (health.visits >= 25 && health.bouncePct > 80) {
    const claimed = await tryClaimDailyAlert(env, health.day);
    if (!claimed) return { alerted: false, reason: 'claim_lost' };
    await sendSmartAlert(
      env,
      'Z1 BOUNCE ALERT',
      [
        `📅 <b>${health.day}</b>`,
        `• Visitors: <b>${health.visits}</b> · Bounce: <b>${health.bouncePct}%</b>`,
        `• Avg Scroll: <b>${health.avgScrollPct}%</b> · Orders: <b>${health.orders}</b>`,
        `Traffic is leaving quickly — check the ad or mobile load speed.`,
      ].join('\n')
    );
    return { alerted: true, reason: 'high_bounce' };
  }

  return { alerted: false, reason: 'healthy' };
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
      maxScrollPct: parsed.visit.maxScrollPct,
      formStarted: parsed.visit.formStarted,
      isBounce: parsed.visit.isBounce,
    });
  } catch (err) {
    console.error('Failed to record visit:', err?.message || err);
  }

  try {
    await maybeSendSmartAlert(env);
  } catch (err) {
    console.error('Failed to evaluate smart alert:', err?.message || err);
  }

  // Always silent 204 — stats are aggregated into the nightly & on-demand bot reports
  return { status: 204, body: null };
}
