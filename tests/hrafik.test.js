// Пункт 17 (ZAVDANNYA.md): у кругах місяця — відставання / випередження графіка на сьогодні. Вигадані дані.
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

test('п.17: графік на сьогодні — минулі тижні + частина поточного', async () => {
  const { page, ctx } = await openApp(browser, srv.url, { file: '_test.html', now: NOW, history: [] });
  const M = await page.evaluate(t => window.__T.monthPlan(t), Date.parse(NOW));
  assert.equal(M.dueS, 3 + 1, '1–6 груд.: 3; 7–13: 3 × 4/7 → 1');
  assert.equal(M.dueR, 2 + 1);
  await ctx.close();
});

test('п.17: відстаю — «−2 від графіка» червоним', async () => {
  const { page, errors, ctx } = await openApp(browser, srv.url, { now: NOW, history: [S(2, 'A'), S(4, 'B'), Rn(3), Rn(5), Rn(8)] });
  const t = await rings(page);
  assert.match(t, /Силові за місяць 2 \/ 1[0-9] −2 від графіка/);
  assert.match(t, /Пробіжки[^/]*3 \/ \d+ за графіком/);
  assert.equal(await page.locator('.mon .sched.bh').count(), 1);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('п.17: випереджаю — «+2 попереду» зеленим', async () => {
  const { page, ctx } = await openApp(browser, srv.url, { now: NOW, history: [S(1, 'A'), S(3, 'B'), S(5, 'C'), S(7, 'A'), S(8, 'B'), S(9, 'C'), Rn(2), Rn(4), Rn(7), Rn(9)] });
  const t = await rings(page);
  assert.match(t, /6 \/ \d+ \+2 попереду/);
  assert.match(t, /4 \/ \d+ \+1 попереду/);
  assert.equal(await page.locator('.mon .sched.ah').count(), 2);
  await ctx.close();
});
