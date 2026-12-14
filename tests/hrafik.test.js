// Пункти 17 і 20 (ZAVDANNYA.md): у кругах місяця — відставання / випередження графіка на сьогодні,
// числом усередині кільця («−2» червоним, «+1» зеленим, «✓» за графіком). Вигадані дані.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer, launch, openApp } from './helpers.js';

let srv, browser;
before(async () => { srv = await startServer(); browser = await launch(); });
after(async () => { await browser?.close(); srv?.close(); });
const NOW = '2026-12-10T12:00:00+02:00';             // четвер; план 3 силові й 2 пробіжки на тиждень
const S = (d, k) => { const f = Date.parse(`2026-12-${String(d).padStart(2, '0')}T19:00:00+02:00`); return { id: 's' + d + k, title: 'x', day: k, started: f - 3e6, finished: f, dur: 3000, volume: 100, ex: [{ id: 'decline_pushup', sets: [{ w: 0, k: '0', r: 10 }] }] }; };
const Rn = d => { const f = Date.parse(`2026-12-${String(d).padStart(2, '0')}T08:00:00+02:00`); return { id: 'r' + d, title: 'Біг', day: 'R', started: f - 36e5, finished: f, dur: 3600, volume: 0, ex: [], run: { km: 10, sec: 3600 } }; };
const rings = async page => (await page.locator('.mon .mrings').innerText()).replace(/\s+/g, ' ');
const mids = page => page.locator('.mon .mrings svg .rmid').evaluateAll(a => a.map(t => [t.lastChild.textContent, t.classList.contains('bh') ? 'bh' : 'ah', t.querySelector('title').textContent]));

test('п.17: графік на сьогодні — минулі тижні + частина поточного', async () => {
  const { page, ctx } = await openApp(browser, srv.url, { file: '_test.html', now: NOW, history: [] });
  const M = await page.evaluate(t => window.__T.monthPlan(t), Date.parse(NOW));
  assert.equal(M.dueS, 3 + 1, '1–6 груд.: 3; 7–13: 3 × 4/7 → 1');
  assert.equal(M.dueR, 2 + 1);
  await ctx.close();
});

test('п.17/20/51: відстаю — «−2» червоним усередині кільця; за графіком без ✓', async () => {
  const { page, errors, ctx } = await openApp(browser, srv.url, { now: NOW, history: [S(2, 'A'), S(4, 'B'), Rn(3), Rn(5), Rn(8)] });
  const t = await rings(page);
  assert.match(t, /Силові за місяць 2 \/ 1[0-9]/);
  assert.doesNotMatch(t, /від графіка|за графіком/, 'підпису під числом немає (п.20)');
  assert.deepEqual(await mids(page), [['−2', 'bh', 'Відстаєш від графіка на 2']], 'біг за графіком, але план місяця не виконано — без ✓ (п.51)');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('п.17/20: випереджаю — «+2» зеленим усередині кільця', async () => {
  const { page, ctx } = await openApp(browser, srv.url, { now: NOW, history: [S(1, 'A'), S(3, 'B'), S(5, 'C'), S(7, 'A'), S(8, 'B'), S(9, 'C'), Rn(2), Rn(4), Rn(7), Rn(9)] });
  assert.deepEqual((await mids(page)).map(m => m.slice(0, 2)), [['+2', 'ah'], ['+1', 'ah']]);
  await ctx.close();
});

test('п.51: план місяця виконано — «✓ План виконано» в кільці', async () => {
  const profile = { name: 'Тест', bkr: 'off', plan: { s: 1, r: 1, km: 10 } };
  const { page, ctx } = await openApp(browser, srv.url, { file: '_test.html', now: NOW, history: [], profile });
  const M = await page.evaluate(t => window.__T.monthPlan(t), Date.parse(NOW));
  await ctx.close();
  assert.ok(M.ts <= 9, 'план силових на місяць вміщається в 1–9 груд.');
  const a = await openApp(browser, srv.url, { now: NOW, history: [...Array(M.ts)].map((_, i) => S(1 + i, 'ABC'[i % 3])), profile });
  assert.deepEqual((await mids(a.page))[0], ['✓', 'ah', 'План виконано']);
  await a.ctx.close();
});
