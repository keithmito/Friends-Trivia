// Season leaderboard: wins and points across game nights.
import { hasDb, db } from './_lib.js';

// Turn a Supabase failure into a message that says what to fix.
export function explain(err) {
  const s = err?.status;
  const msg = String(err?.message || '');
  if (!s || s >= 500 || /paused|fetch failed|ENOTFOUND|ECONNREFUSED/i.test(msg)) {
    return 'The database is asleep or paused. Open your project on supabase.com, press Restore, wait a few minutes and try again.';
  }
  if (s === 401 || s === 403) {
    return 'The database key in Vercel was rejected. Put your current Supabase secret key in SUPABASE_SERVICE_ROLE_KEY and redeploy.';
  }
  if (s === 404 || /PGRST202|does not exist|Could not find/i.test(msg)) {
    return 'The leaderboard tables are missing. Run supabase/setup.sql in the Supabase SQL Editor.';
  }
  return 'Could not load the leaderboard. Try again in a moment.';
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (!hasDb()) return res.status(503).json({ error: 'The season leaderboard is not set up yet.' });

  const period = req.query?.period === 'all' ? 'all' : 'month';
  const now = new Date();
  const since = period === 'all'
    ? '2000-01-01T00:00:00Z'
    : new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1)).toISOString();
  try {
    const rows = await db('rpc/season_leaderboard', { method: 'POST', body: { p_since: since } });
    res.status(200).json({ period, since, players: Array.isArray(rows) ? rows : [] });
  } catch (err) {
    res.status(502).json({ error: explain(err), detail: err.message });
  }
}
