import { handleOrderSubmission, notifyAdminsProblem } from './lib/telegram-order.js';
import { handleVisitBeacon } from './lib/telegram-visit.js';
import { handleTelegramWebhook, sendNightlyReport } from './lib/telegram-bot.js';

async function verifyWebhookSecret(request, expectedSecret) {
  if (!expectedSecret) return true;
  const provided = request.headers.get('x-telegram-bot-api-secret-token') || '';
  const enc = new TextEncoder();
  const a = enc.encode(provided);
  const b = enc.encode(expectedSecret);
  if (a.byteLength !== b.byteLength) return false;
  return crypto.subtle.timingSafeEqual(a, b);
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);

    if (url.pathname === '/api/order') {
      if (request.method !== 'POST') {
        return new Response(JSON.stringify({ ok: false, error: 'Method not allowed.' }), {
          status: 405,
          headers: { 'Content-Type': 'application/json; charset=utf-8', Allow: 'POST' },
        });
      }
      try {
        const payload = await request.json();
        const result = await handleOrderSubmission(payload, env);
        return new Response(JSON.stringify(result.body), {
          status: result.status,
          headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' },
        });
      } catch (err) {
        ctx.waitUntil(notifyAdminsProblem(env, 'Erreur /api/order', err?.message || String(err)));
        return new Response(JSON.stringify({ ok: false, error: 'Invalid request body.' }), {
          status: 400,
          headers: { 'Content-Type': 'application/json; charset=utf-8' },
        });
      }
    }

    if (url.pathname === '/api/visit') {
      if (request.method !== 'POST') {
        return new Response(null, { status: 405, headers: { Allow: 'POST' } });
      }
      try {
        const raw = await request.text();
        const payload = raw ? JSON.parse(raw) : null;
        const ua = request.headers.get('user-agent') || '';
        await handleVisitBeacon(payload, env, ua);
      } catch {
        // Ignore malformed beacons silently
      }
      return new Response(null, { status: 204, headers: { 'Cache-Control': 'no-store' } });
    }

    if (url.pathname === '/api/telegram-webhook') {
      if (request.method !== 'POST') {
        return new Response(null, { status: 405, headers: { Allow: 'POST' } });
      }
      const authorized = await verifyWebhookSecret(request, env.TELEGRAM_WEBHOOK_SECRET || '');
      if (!authorized) {
        return new Response(null, { status: 401 });
      }
      try {
        const update = await request.json();
        const result = await handleTelegramWebhook(update, env);
        return new Response(JSON.stringify(result.body), {
          status: result.status,
          headers: { 'Content-Type': 'application/json; charset=utf-8' },
        });
      } catch (err) {
        ctx.waitUntil(notifyAdminsProblem(env, 'Erreur Webhook Bot', err?.message || String(err)));
        return new Response(JSON.stringify({ ok: false }), { status: 200 });
      }
    }

    return env.ASSETS.fetch(request);
  },

  async scheduled(_event, env, ctx) {
    ctx.waitUntil(
      sendNightlyReport(env).catch((err) =>
        notifyAdminsProblem(env, 'Erreur Résumé Nocturne', err?.message || String(err))
      )
    );
  },
};
