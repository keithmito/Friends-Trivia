// Last month's champion, for the banner on the home screen.
// Ranked the same way as the season leaderboard: most wins, then most points.
import { hasDb, db } from './_lib.js';

export function lastMonth(now = new Date()) {
  const start = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 1, 1));
  const end = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));
  const name = start.toLocaleString('en', { month: 'long', timeZone: 'UTC' });
  return { start, end, name };
}

// rows: [{ name_key, player_name, score, won, played_at }]
export function pickChampion(rows) {
  const people = new Map();
  for (const r of rows || []) {
    const p = people.get(r.name_key) || { name: r.player_name, wins: 0, games: 0, points: 0, last: '' };
    p.games += 1;
    p.points += Number(r.score) || 0;
    if (r.won) p.wins += 1;
    // Show the name as it was most recently typed.
    if (String(r.played_at) >= p.last) { p.last = String(r.played_at); p.name = r.player_name; }
    people.set(r.name_key, p);
  }
  const best = [...people.values()]
    .filter((p) => p.wins > 0)
    .sort((a, b) => b.wins - a.wins || b.points - a.points)[0];
  return best ? { name: best.name, wins: best.wins, games: best.games, points: best.points } : null;
}

export default async function handler(req, res) {
  const { start, end, name } = lastMonth();
  // The answer only changes once a month: let Vercel's edge cache it for an hour.
  res.setHeader('Cache-Control', 'public, max-age=300, s-maxage=3600, stale-while-revalidate=86400');
  if (!hasDb()) return res.status(200).json({ month: name, champion: null });
  try {
    const rows = await db(
      `game_results?played_at=gte.${start.toISOString()}&played_at=lt.${end.toISOString()}`
      + '&select=name_key,player_name,score,won,played_at&limit=20000',
    );
    res.status(200).json({ month: name, champion: pickChampion(rows) });
  } catch (err) {
    res.setHeader('Cache-Control', 'no-store');
    res.status(200).json({ month: name, champion: null, detail: err.message });
  }
}
