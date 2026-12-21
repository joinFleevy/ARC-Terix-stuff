import { handleVisitBeacon } from '../lib/telegram-visit.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).end();
  }

  let payload = req.body;
  if (typeof payload === 'string') {
    try {
      payload = JSON.parse(payload);
    } catch {
      return res.status(204).end();
    }
  }

  const ua = req.headers?.['user-agent'] || '';
  const result = await handleVisitBeacon(payload, process.env, ua);
  res.setHeader('Cache-Control', 'no-store');
  if (result.status === 204) return res.status(204).end();
  return res.status(result.status).json(result.body);
}
