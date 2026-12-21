import { handleOrderSubmission } from '../lib/telegram-order.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ ok: false, error: 'Method not allowed.' });
  }

  let payload = req.body;
  if (typeof payload === 'string') {
    try {
      payload = JSON.parse(payload);
    } catch {
      return res.status(400).json({ ok: false, error: 'Invalid JSON body.' });
    }
  }

  const result = await handleOrderSubmission(payload, process.env);
  res.setHeader('Cache-Control', 'no-store');
  return res.status(result.status).json(result.body);
}
