const DEFAULT_WORKER_ORIGIN = 'https://z1-store.kheroweb.workers.dev';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ ok: false, error: 'Method not allowed.' });
  }

  let bodyStr = '{}';
  if (typeof req.body === 'string') {
    try {
      JSON.parse(req.body);
      bodyStr = req.body;
    } catch {
      return res.status(400).json({ ok: false, error: 'Invalid JSON body.' });
    }
  } else if (req.body && typeof req.body === 'object') {
    bodyStr = JSON.stringify(req.body);
  }

  const origin = String(process.env.CF_WORKER_ORIGIN || DEFAULT_WORKER_ORIGIN).replace(/\/+$/, '');
  const ua = req.headers?.['user-agent'] || '';

  try {
    const upstream = await fetch(`${origin}/api/order`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'User-Agent': ua,
      },
      body: bodyStr,
    });
    const text = await upstream.text();
    let json;
    try {
      json = JSON.parse(text);
    } catch {
      json = { ok: upstream.ok, error: text || 'Unexpected response from order service.' };
    }
    res.setHeader('Cache-Control', 'no-store');
    return res.status(upstream.status).json(json);
  } catch (err) {
    console.error('Failed to proxy /api/order to Worker:', err?.message || err);
    res.setHeader('Cache-Control', 'no-store');
    return res.status(502).json({
      ok: false,
      error: 'Could not reach order service. Please try again.',
    });
  }
}
