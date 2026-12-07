// Daily keep-alive, run by a Vercel cron job (see vercel.json).
// Free Supabase projects pause after about a week without activity, which breaks
// live rooms and the season leaderboard. One tiny database read a day prevents that.
import { hasDb, db } from './_lib.js';

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  // If CRON_SECRET is set in Vercel, only Vercel's cron (which sends it) may call this.
  const secret = process.env.CRON_SECRET;
  if (secret && req.headers?.authorization !== `Bearer ${secret}`) {
    return res.status(401).json({ error: 'Not allowed.' });
  }
  if (!hasDb()) return res.status(200).json({ ok: false, reason: 'No database configured.' });
  try {
    await db('api_usage?select=bucket&limit=1');
    res.status(200).json({ ok: true, at: new Date().toISOString() });
  } catch (err) {
    res.status(502).json({ ok: false, detail: err.message });
  }
}
