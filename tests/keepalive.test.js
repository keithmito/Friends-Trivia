import test from 'node:test';
import assert from 'node:assert/strict';
import keepalive from '../api/keepalive.js';
import { explain } from '../api/leaderboard.js';

function fakeRes() {
  return { code: 0, body: null, setHeader() {}, status(c) { this.code = c; return this; }, json(b) { this.body = b; return this; } };
}

test('leaderboard errors say what to fix', () => {
  assert.match(explain(new Error('fetch failed')), /paused/);
  assert.match(explain(Object.assign(new Error('Supabase 540: paused'), { status: 540 })), /paused/);
  assert.match(explain(Object.assign(new Error('Supabase 401: x'), { status: 401 })), /secret key/);
  assert.match(explain(Object.assign(new Error('Supabase 404: PGRST202'), { status: 404 })), /setup\.sql/);
});

test('keepalive touches the database and respects CRON_SECRET', async () => {
  process.env.SUPABASE_URL = 'https://x.supabase.co';
  process.env.SUPABASE_SERVICE_ROLE_KEY = 'sb_secret_test';
  process.env.CRON_SECRET = 'abc';
  const calls = [];
  const realFetch = globalThis.fetch;
  globalThis.fetch = async (url) => { calls.push(String(url)); return new Response('[]', { status: 200 }); };
  try {
    let res = fakeRes();
    await keepalive({ headers: {} }, res);
    assert.equal(res.code, 401);
    assert.equal(calls.length, 0);
    res = fakeRes();
    await keepalive({ headers: { authorization: 'Bearer abc' } }, res);
    assert.equal(res.code, 200);
    assert.equal(res.body.ok, true);
    assert.match(calls[0], /rest\/v1\/api_usage/);
  } finally {
    globalThis.fetch = realFetch;
    delete process.env.CRON_SECRET;
  }
});
