// Наш алгоритм відновлення (крок 1, 12.12.2026): швидка + повільна втома, одні пороги 85/65, властивості стабільності.
// Вигадані дані.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer, launch, openApp } from './helpers.js';
import { NOW } from './fixtures/history.js';

let srv, browser;
before(async () => { srv = await startServer(); browser = await launch(); });
after(async () => { await browser?.close(); srv?.close(); });
const T = Date.parse(NOW), H = 36e5;
const sets = (n, r = 10) => Array.from({ length: n }, (_, i) => ({ w: 16, k: '16', r, at: 120 * (i + 1) }));
const W = (id, agoH, ex) => ({ id, title: 'x', day: 'F', started: T - agoH * H - 2700e3, finished: T - agoH * H, dur: 2700, volume: 0, ex });
const RUN = (id, agoH, km, sec) => ({ id, title: 'Біг', day: 'R', started: T - agoH * H - sec * 1000, finished: T - agoH * H, dur: sec, volume: 0, ex: [], run: { km, sec } });
const curve = (page, m, hs) => page.evaluate(([m, hs, T, H]) => hs.map(h => window.__T.recovery(T + h * H)[m].p), [m, hs, T, H]);

test('крок 1: швидка втома — за перші години відсоток помітно росте, а через 2 доби (верх) — майже 100 %, через 3 — 100 %', async () => {
  const { page, ctx } = await openApp(browser, srv.url, { file: '_test.html', history: [W('a', 0, [{ id: 'decline_pushup', sets: sets(4) }, { id: 'floor_press', sets: sets(6) }])] });
  const [h0, h2, h6, h24, h48, h72] = await curve(page, 'chest', [0, 2, 6, 24, 48, 72]);
  assert.ok(h2 - h0 >= 5, `за 2 год +5 і більше: ${h0} → ${h2}`);
  assert.ok(h6 > h2 && h24 > h6, 'далі росте');
  assert.ok(h24 >= 60 && h24 <= 85, `через добу: ${h24}%`);
  assert.ok(h48 >= 90, `через 2 доби (новачок, 10 підходів): ${h48}%`);
  assert.equal(h72, 100);
  await ctx.close();
});

test('крок 1: властивості — з часом не падає, 0–100, більше навантаження ніколи не дає більшого %, порядок записів не важить', async () => {
  const hs = Array.from({ length: 97 }, (_, i) => i);   // кожна година 4 доби
  const hist = [W('a', 30, [{ id: 'goblet_mob', sets: sets(8) }]), RUN('r', 20, 12, 4300), W('b', 2, [{ id: 'goblet_mob', sets: sets(4) }, { id: 'decline_pushup', sets: sets(5) }])];
  const a = await openApp(browser, srv.url, { file: '_test.html', history: hist });
  for (const m of ['quads', 'chest', 'glutes', 'calves', 'triceps']) {
    const c = await curve(a.page, m, hs);
    c.forEach((p, i) => { assert.ok(p >= 0 && p <= 100, `${m} ${p}`); if (i) assert.ok(p >= c[i - 1], `${m}: без нових тренувань не падає (${i - 1}г ${c[i - 1]} → ${i}г ${p})`); });
  }
  const base = await a.page.evaluate(t => window.__T.recovery(t), T);
  await a.ctx.close();
  const b = await openApp(browser, srv.url, { file: '_test.html', history: [...hist].reverse() });
  assert.deepEqual(await b.page.evaluate(t => window.__T.recovery(t), T), base, 'інший порядок записів — той самий результат');
  await b.ctx.close();
  const c = await openApp(browser, srv.url, { file: '_test.html', history: [...hist, W('x', 5, [{ id: 'goblet_mob', sets: sets(3) }])] });
  const more = await c.page.evaluate(t => window.__T.recovery(t), T);
  for (const m of Object.keys(base)) assert.ok(more[m].p <= base[m].p, `${m}: більше навантаження — не більший відсоток`);
  await c.ctx.close();
});

test('крок 1: одні пороги — 85+ зелений, 65–84 жовтий, нижче 65 червоний; попередження відповідає порогам', async () => {
  const { page, ctx } = await openApp(browser, srv.url, { file: '_test.html', history: [] });
  const cls = await page.evaluate(() => [100, 85, 84, 65, 64, 0].map(p => window.__T.rcls(p)));
  assert.deepEqual(cls, ['r2', 'r2', 'r1', 'r1', 'r0', 'r0']);
  await ctx.close();
});
