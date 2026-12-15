// Пункт 69 (варіант А, рішення Daiver 15.12.2026): план місяця — завжди 4 тижні = 4 × план тижня (3 силових → 12, 2 пробіжки → 8);
// повний тиждень пн–нд — повний план, залишок ділиться між неповними тижнями на межах місяця. Вигадані дані.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer, launch, openApp } from './helpers.js';

let srv, browser;
before(async () => { srv = await startServer(); browser = await launch(); });
after(async () => { await browser?.close(); srv?.close(); });

test('п.69: план місяця — 12 силових і 8 пробіжок у будь-якому місяці; тижні груд. 2026: 2·3·3·3·1', async () => {
  const { page, errors, ctx } = await openApp(browser, srv.url, { hash: 'stats', file: '_test.html' });
  const r = await page.evaluate(() => {
    const T = window.__T, out = {};
    for (const [y, m] of [[2026, 11], [2027, 0], [2027, 1], [2027, 2], [2027, 4], [2027, 7], [2028, 1]]) {
      const M = T.monthPlan(new Date(y, m, 15, 12).getTime());
      out[`${y}-${m + 1}`] = { s: M.ts, r: M.tr, ws: M.seg.map(g => g.ps).join('·'), wr: M.seg.map(g => g.pr).join('·') };
    }
    return out;
  });
  for (const [k, v] of Object.entries(r)) { assert.equal(v.s, 12, k + ' силові'); assert.equal(v.r, 8, k + ' біг'); }
  assert.equal(r['2026-12'].ws, '2·3·3·3·1', 'грудень: 1–6 → 2, повні тижні по 3, 28–31 → 1');
  assert.equal(r['2026-12'].wr, '1·2·2·2·1');
  assert.equal(r['2027-1'].ws, '0·3·3·3·3', 'січень 2027: 4 повні тижні, 1–3 січня без плану');
  assert.equal(r['2027-2'].ws, '3·3·3·3', 'лютий 2027 — рівно 4 тижні');
  assert.deepEqual(errors, []);
  await ctx.close();
});
