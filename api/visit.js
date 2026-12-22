const DEFAULT_WORKER_ORIGIN = 'https://z1-store.kheroweb.workers.dev';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).end();
  }

  let bodyStr = '{}';
  if (typeof req.body === 'string') {
    bodyStr = req.body || '{}';
  } else if (req.body && typeof req.body === 'object') {
    bodyStr = JSON.stringify(req.body);
  }

  const origin = String(process.env.CF_WORKER_ORIGIN || DEFAULT_WORKER_ORIGIN).replace(/\/+$/, '');
  const ua = req.headers?.['user-agent'] || '';

  try {
    await fetch(`${origin}/api/visit`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'User-Agent': ua,
      },
      body: bodyStr,
    });
  } catch (err) {
    console.error('Failed to proxy /api/visit to Worker:', err?.message || err);
  }

  res.setHeader('Cache-Control', 'no-store');
  return res.status(204).end();
}
