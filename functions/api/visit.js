import { handleVisitBeacon } from '../../lib/telegram-visit.js';

export async function onRequestPost(context) {
  let payload = null;
  try {
    const raw = await context.request.text();
    payload = raw ? JSON.parse(raw) : null;
  } catch {
    return new Response(null, { status: 204 });
  }

  const ua = context.request.headers.get('user-agent') || '';
  const result = await handleVisitBeacon(payload, context.env || {}, ua);

  if (result.status === 204) {
    return new Response(null, { status: 204, headers: { 'Cache-Control': 'no-store' } });
  }

  return new Response(JSON.stringify(result.body), {
    status: result.status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
    },
  });
}
