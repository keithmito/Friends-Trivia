import test from 'node:test';
import assert from 'node:assert/strict';
import { flagQuestions, mixInPictures, COUNTRIES } from '../js/flags.js';
import { computeBadges, placeOf } from '../js/game.js';
import { pickChampion, lastMonth } from '../api/champion.js';
import generate from '../api/generate.js';
import { signTicket } from '../api/_lib.js';

test('flag questions are well formed, varied and never repeat countries', () => {
  const qs = flagQuestions(20, { difficulty: 'mixed' });
  assert.equal(qs.length, 20);
  assert.equal(new Set(qs.map((q) => q.code)).size, 20);
  for (const q of qs) {
    assert.equal(q.options.length, 4);
    assert.equal(new Set(q.options).size, 4);
    const country = COUNTRIES.find((c) => c.code === q.code);
    assert.equal(q.options[q.answer], country.name);
    assert.ok(q.flag || q.optionFlags, 'has a picture');
    if (q.optionFlags) assert.equal(q.optionFlags[q.answer], q.code);
    // Chad and Romania look the same: never together.
    const codes = q.optionFlags || q.options.map((n) => COUNTRIES.find((c) => c.name === n).code);
    assert.ok(!(codes.includes('td') && codes.includes('ro')));
  }
  assert.ok(qs.some((q) => q.optionFlags) && qs.some((q) => q.flag));
});

test('easy flags use well-known countries; rematch avoids last game', () => {
  const easy = flagQuestions(10, { difficulty: 'easy' });
  for (const q of easy) assert.equal(COUNTRIES.find((c) => c.code === q.code).tier, 1);
  const first = flagQuestions(10, { difficulty: 'hard' }).map((q) => q.code);
  const second = flagQuestions(10, { difficulty: 'hard', avoid: first }).map((q) => q.code);
  assert.equal(second.filter((c) => first.includes(c)).length, 0);
});

test('picture questions are mixed in without changing the game length', () => {
  const text = Array.from({ length: 10 }, (_, i) => ({ text: `q${i}` }));
  const mixed = mixInPictures(text, flagQuestions(10));
  assert.equal(mixed.length, 10);
  const pics = mixed.filter((q) => q.code).length;
  assert.ok(pics >= 2 && pics <= 3);
  assert.ok(!mixed[0].code, 'first question stays a normal one');
});

test('badges: speed demon, comeback king, perfect game', () => {
  const players = {
    a: { name: 'Amina', score: 5000, played: true, correct: 5, fastestMs: 2100, worstPlace: 3 },
    b: { name: 'Brian', score: 4000, played: true, correct: 4, fastestMs: 900, worstPlace: 1 },
    c: { name: 'Cheru', score: 1000, played: true, correct: 1, fastestMs: null, worstPlace: 2 },
    d: { name: 'Away', score: 0, played: false },
  };
  const badges = computeBadges(players, 5);
  const by = (t) => badges.filter((x) => x.title === t);
  assert.equal(by('Speed demon')[0].id, 'b');
  assert.match(by('Speed demon')[0].why, /0\.9s/);
  assert.equal(by('Comeback king')[0].id, 'a');
  assert.match(by('Comeback king')[0].why, /3rd to 1st/);
  assert.deepEqual(by('Perfect game').map((x) => x.id), ['a']);
  assert.ok(!badges.some((x) => x.id === 'd'));
  assert.equal(placeOf(10, [10, 10, 5]), 1);
  assert.equal(placeOf(5, [10, 10, 5]), 3);
});

test('no comeback badge when nobody really climbed', () => {
  const badges = computeBadges({
    a: { name: 'A', score: 10, played: true, worstPlace: 1 },
    b: { name: 'B', score: 5, played: true, worstPlace: 2 },
  }, 3);
  assert.ok(!badges.some((x) => x.title === 'Comeback king'));
});

test('champion: most wins, then points; latest spelling of the name', () => {
  const rows = [
    { name_key: 'keith', player_name: 'keith', score: 3000, won: true, played_at: '2026-11-02' },
    { name_key: 'keith', player_name: 'Keith', score: 2000, won: true, played_at: '2026-11-20' },
    { name_key: 'amina', player_name: 'Amina', score: 9000, won: true, played_at: '2026-11-05' },
    { name_key: 'amina', player_name: 'Amina', score: 9000, won: false, played_at: '2026-11-06' },
  ];
  assert.deepEqual(pickChampion(rows), { name: 'Keith', wins: 2, games: 2, points: 5000 });
  assert.equal(pickChampion([]), null);
  const m = lastMonth(new Date('2026-12-07T08:00:00Z'));
  assert.equal(m.name, 'November');
  assert.equal(m.start.toISOString(), '2026-11-01T00:00:00.000Z');
  assert.equal(lastMonth(new Date('2026-01-15T00:00:00Z')).name, 'December');
});

test('rematch: cached questions the players just had are skipped', async () => {
  process.env.GEMINI_API_KEY = 'k';
  process.env.SUPABASE_URL = 'https://x.supabase.co';
  process.env.SUPABASE_SERVICE_ROLE_KEY = 'sb_secret_x';
  const item = (i) => ({ topic: 0, question: `Question number ${i}?`, correct: `R${i}`, wrong: [`a${i}`, `b${i}`, `c${i}`], fact: '' });
  const cache = Array.from({ length: 8 }, (_, i) => item(i));
  let geminiCalls = 0;
  let prompt = '';
  const realFetch = globalThis.fetch;
  globalThis.fetch = async (url, opts = {}) => {
    const u = String(url);
    if (u.includes('topic_cache?cache_key')) return new Response(JSON.stringify([{ items: cache }]), { status: 200 });
    if (u.includes('rpc/bump_usage')) return new Response('true', { status: 200 });
    if (u.includes('topic_cache?on_conflict')) return new Response('', { status: 201 });
    if (u.includes('generativelanguage')) {
      geminiCalls += 1;
      prompt = JSON.parse(opts.body).contents[0].parts[0].text;
      const fresh = Array.from({ length: 10 }, (_, i) => item(100 + i));
      return new Response(JSON.stringify({ candidates: [{ content: { parts: [{ text: JSON.stringify({ questions: fresh }) }] } }] }), { status: 200 });
    }
    throw new Error(`unexpected ${u}`);
  };
  const call = async (avoid) => {
    const res = { code: 0, body: null, setHeader() {}, status(c) { this.code = c; return this; }, json(b) { this.body = b; return this; } };
    await generate({
      method: 'POST',
      headers: { origin: 'https://game.test', host: 'game.test' },
      body: { topics: ['Kenya'], amount: 5, ticket: signTicket('ABCD'), avoid },
    }, res);
    return res;
  };
  try {
    let res = await call([]);
    assert.equal(res.body.source, 'cache');
    // After playing 5 of the 8 cached ones, only 3 are unused: Gemini writes new ones.
    res = await call(cache.slice(0, 5).map((q) => q.question.toUpperCase()));
    assert.equal(res.body.source, 'gemini');
    assert.equal(geminiCalls, 1);
    assert.match(prompt, /just answered these questions/);
    assert.ok(res.body.questions.every((q) => !/^Question number [0-4]\?$/.test(q.text)));
  } finally {
    globalThis.fetch = realFetch;
  }
});
