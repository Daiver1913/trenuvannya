// Пункт 87 (ZAVDANNYA.md; Daiver, 17.12.2026: «правильно було брати дані з історії», «враховуй повтори теж»):
// важкість рахується від зусилля підходу (вага × (1 + повтори/30)) відносно твоєї історії — медіани найкращого підходу
// в останніх 8 виконаннях (щонайменше 3); поки історії менше — звична вага вправи й 10 повторів (власна вага — 15). Вигадані дані.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer, launch, openApp } from './helpers.js';
import { NOW } from './fixtures/history.js';

let srv, browser;
before(async () => { srv = await startServer(); browser = await launch(); });
after(async () => { await browser?.close(); srv?.close(); });

const T = Date.parse(NOW), D = 864e5;
const FP = (i, w, r) => ({ id: 'w' + i, title: 'Сила', day: 'A', started: T - (i + 1) * D - 3e6, finished: T - (i + 1) * D, dur: 3000, volume: w * r * 3,
  ex: [{ id: 'floor_press', sets: [1, 2, 3].map(() => ({ w, k: String(w), r, done: true })) }] });

test('п.87: без історії повтори теж змінюють рівень (звична вага й 10 повторів)', async () => {
  const { page, errors, ctx } = await openApp(browser, srv.url, { file: '_test.html', history: [] });
  const r = await page.evaluate(() => { const { lvlW, lvlOf } = window.__T;
    return { fp: [[16, 10], [16, 20], [16, 30], [24, 30], [8, 10], [32, 10]].map(([w, n]) => lvlW('floor_press', w, n)),
      pu: [15, 30, 50, 5].map(n => lvlW('pushup', 0, n)), lib: lvlOf('floor_press'), cur: lvlOf('floor_press', 32, 10) }; });
  assert.deepEqual(r.fp, [1, 2, 2, 3, 1, 3], 'жим гирі лежачи: 16×10 → 1, 16×20 → 2, 24×30 → 3, 32×10 → 3');
  assert.deepEqual(r.pu, [1, 2, 3, 1], 'віджимання: 15 → 1, 30 → 2, 50 → 3');
  assert.equal(r.lib, 1, 'у списку без історії — база');
  assert.equal(r.cur, 3, 'як у погодженій таблиці');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('п.87: з історією еталон — твої звичні підходи; мало історії — звичний еталон', async () => {
  let { page, errors, ctx } = await openApp(browser, srv.url, { file: '_test.html', hash: 'lib', history: [0, 1, 2, 3].map(i => FP(i, 32, 10)) });
  let r = await page.evaluate(() => { const { lvlOf, lvlHist } = window.__T;
    return { h: lvlHist('floor_press').n, own: lvlOf('floor_press', 32, 10), lo: lvlOf('floor_press', 16, 10), up: lvlOf('floor_press', 40, 10),
      reps: lvlOf('floor_press', 32, 25), big: lvlOf('floor_press', 48, 15), lib: lvlOf('floor_press') }; });
  assert.equal(r.h, 4);
  assert.equal(r.own, 1, '32 кг × 10 — твій звичний підхід: база');
  assert.equal(r.lo, 1, 'легше за звичне — не нижче 1');
  assert.equal(r.up, 2, '40 кг — на 25 % більше за звичне: +1');
  assert.equal(r.reps, 2, 'ті самі 32 кг, але 25 повторів: +1');
  assert.equal(r.big, 3, '48 кг × 15 — більш ніж у півтора раза: +2');
  assert.equal(r.lib, 1, 'у списку — за минулим разом відносно історії');
  assert.equal(await page.locator('#app .card[data-info="floor_press"] .vzl').getAttribute('data-lv'), '1');
  assert.deepEqual(errors, []);
  await ctx.close();
  ({ page, errors, ctx } = await openApp(browser, srv.url, { file: '_test.html', hash: 'lib', history: [0, 1].map(i => FP(i, 32, 10)) }));
  r = await page.evaluate(() => ({ n: window.__T.lvlHist('floor_press').n, lib: window.__T.lvlOf('floor_press'), own: window.__T.lvlOf('floor_press', 32, 10) }));
  assert.equal(r.n, 2);
  assert.equal(r.own, 3, 'два виконання — ще звичний еталон (16 кг × 10)');
  assert.equal(r.lib, 3);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('п.87: під час тренування більше повторів — важче, мітка оновлюється одразу', async () => {
  const { page, errors, ctx } = await openApp(browser, srv.url, { file: '_test.html', width: 390 });
  await page.locator('.hero [data-start]').click();
  const sh = page.locator('#sheet');
  for (let i = 0; i < 8 && !(await sh.locator('[data-wp="0"]').count()); i++) await sh.locator('[data-next]').click();
  const now = () => page.evaluate(() => { const s = window.__T.S.sess, x = s.ex[s.idx], i = x.sets.findIndex(q => !q.done), t = x.sets[i];
    return { i, calc: window.__T.lvlOf(x.id, +t.w || 0, +t.r || 0), shown: +document.querySelector('#sheet .vzrow .vzl').dataset.lv }; });
  const a = await now();
  assert.equal(a.shown, a.calc);
  await sh.locator('#r' + a.i).fill('60');
  const b = await now();
  assert.equal(b.shown, b.calc, 'після зміни повторів мітка перерахована');
  assert.ok(b.shown > a.shown || a.shown === 4, `60 повторів — важче (${a.shown} → ${b.shown})`);
  await sh.locator('#r' + a.i).fill('2');
  const c = await now();
  assert.equal(c.shown, c.calc);
  assert.ok(c.shown <= a.shown, 'мало повторів — не важче');
  assert.deepEqual(errors, []);
  await ctx.close();
});
