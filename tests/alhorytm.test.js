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

// Крок 2: порада програми — за чергою, але лише готова; готовність програми — за її головними м’язами
const P = (id, day, agoH, x) => ({ id, title: day, day, started: T - agoH * H - 2700e3, finished: T - agoH * H, dur: 2700, volume: 0, ex: Object.entries(x).map(([e, n]) => ({ id: e, sets: sets(n) })) });
const dbl = x => Object.fromEntries(Object.entries(x).map(([e, n]) => [e, n * 2]));
const dayX = async () => { const { page, ctx } = await openApp(browser, srv.url, { file: '_test.html', history: [] }); const D = await page.evaluate(() => Object.fromEntries(Object.keys(window.__T.DAYS).map(k => [k, window.__T.DAYS[k].x]))); await ctx.close(); return D; };

test('крок 2: усе готове — радить за чергою (що давно не робив), без пояснень', async () => {
  const D = await dayX();
  const { page, ctx } = await openApp(browser, srv.url, { file: '_test.html', history: [P('b', 'B', 20 * 24, D.B), P('a', 'A', 6 * 24, D.A), P('c', 'C', 4 * 24, D.C)] });
  const r = await page.evaluate(() => window.__T.recDay());
  assert.deepEqual([r.k, r.why], ['B', 'order']);
  assert.equal(await page.locator('.recwhy').count(), 0);
  assert.match(await page.locator('.pick [data-pick="B"]').innerText(), /радимо/i);
  await ctx.close();
});

test('крок 2: перша за чергою не готова — радить наступну готову й пояснює чому', async () => {
  const D = await dayX();
  // «Спина, плечі, ноги» найдавніше, але 2 год тому — 10 підходів тяги (найширші втомлені)
  const hist = [P('b', 'B', 20 * 24, D.B), P('a', 'A', 6 * 24, D.A), P('c', 'C', 4 * 24, D.C), P('f', 'F', 2, { row: 10 })];
  hist[3].title = 'Вільна програма';
  const { page, errors, ctx } = await openApp(browser, srv.url, { file: '_test.html', history: hist });
  const r = await page.evaluate(() => window.__T.recDay());
  assert.equal(r.why, 'skip'); assert.notEqual(r.k, 'B'); assert.ok(r.p[r.k] >= 85, `радить готову: ${r.k} ${r.p[r.k]}%`);
  const note = await page.locator('#app .recwhy').innerText();
  assert.match(note, /За чергою — «Спина, плечі, ноги», але м’язи ще не готові: найширші — \d+ %\. Тому радимо «[^»]+» — \d+ %/, note);
  assert.match(await page.locator(`.pick [data-pick="${r.k}"]`).innerText(), /радимо/i);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('крок 2: усі програми нижче 65 % — найготовіша й порада відпочити або зробити легше', async () => {
  const D = await dayX();
  const { page, ctx } = await openApp(browser, srv.url, { file: '_test.html', history: [P('a', 'A', 13, dbl(D.A)), P('b', 'B', 14, dbl(D.B)), P('c', 'C', 15, dbl(D.C))] });  // учора ввечері — подвійний обсяг усіх програм
  const r = await page.evaluate(() => window.__T.recDay());
  assert.equal(r.why, 'rest');
  assert.match(await page.locator('#app .recwhy').innerText(), /Усі програми ще відновлюються[\s\S]*Найготовіша — «[^»]+», \d+ %/);
  await ctx.close();
});

test('крок 2: після 10 км «Груди, руки» не стає червоною через сідниці; біг — основні квадрицепс і литки', async () => {
  const D = await dayX();
  const { page, ctx } = await openApp(browser, srv.url, { file: '_test.html', history: [P('a', 'A', 5 * 24, D.A), RUN('r', 1, 10, 3700)] });
  const v = await page.evaluate(() => { const R = window.__T.recovery(); return { A: window.__T.dayRead('A'), q: R.quads.p, g: R.glutes.p, c: R.calves.p }; });
  assert.equal(v.A, 100, `«Груди, руки» (груди, трицепс): ${v.A}%`);
  assert.ok(v.g > v.q, `сідниці від бігу втомлені менше за квадрицепс: ${v.g} > ${v.q}`);
  await ctx.close();
});

// Крок 3: «Як м’язи?» — оцінка 0–10 перед програмою; діє сьогодні, доки не почнеш тренування
test('крок 3: оцінка 3/10 — головні м’язи програми = половина застосунку + половина твоєї; порада переходить на іншу', async () => {
  const D = await dayX();
  const hist = [P('b', 'B', 3 * 24, D.B), P('a', 'A', 40, D.A), P('c', 'C', 6 * 24, D.C)];
  const { page, errors, ctx } = await openApp(browser, srv.url, { file: '_test.html', history: hist });
  assert.equal(await page.evaluate(() => window.__T.recDay().k), 'C');
  const model = await page.evaluate(() => window.__T.recovery());
  assert.match(await page.locator('.hero .feel').innerText(), /Як почуваються м’язи — прес, сідниці\?[\s\S]*необов’язково/);
  await page.locator('.hero .feel [data-feel="C|3"]').click();
  await page.waitForSelector('.hero .feel .fv');
  assert.match(await page.locator('.hero .feel').innerText(), /Твоя оцінка 3\/10 — враховано/);
  assert.equal(await page.locator('.hero .feel [aria-pressed="true"]').innerText(), '3');
  const p = await page.evaluate(() => window.__T.dayRead('C'));
  assert.equal(p, Math.round((Math.min(model.glutes.p, model.abs.p) + 30) / 2), `сідниці/прес: (застосунок + 30) / 2 = ${p}`);
  const r = await page.evaluate(() => window.__T.recDay());
  assert.notEqual(r.k, 'C', 'порада перейшла на іншу програму');
  assert.match(await page.locator('.hero .eyebrow').first().innerText(), /ТВІЙ ВИБІР/, 'екран лишився на оціненій програмі');
  assert.match(await page.locator('#app .recwhy').innerText(), /«Прес, передпліччя, ноги», але м’язи ще не готові/);
  const log = await page.evaluate(() => JSON.parse(localStorage.getItem('gym2.feelLog')));
  assert.equal(log.length, 1); assert.equal(log[0].v, 3); assert.equal(log[0].m.glutes, model.glutes.p, 'у журналі — оцінка застосунку на той момент (для кроку 4)');
  await page.reload(); await page.waitForSelector('.hero .feel .fv');
  assert.equal(await page.evaluate(() => window.__T.dayRead('C')), p, 'після перезапуску оцінка діє');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('крок 3: оцінка вчорашня або після початку тренування — не діє', async () => {
  const D = await dayX();
  const hist = [P('a', 'A', 40, D.A)];
  const old = await openApp(browser, srv.url, { file: '_test.html', history: hist, init: [t => localStorage.setItem('gym2.feel', JSON.stringify({ d: '2026-12-09', t: t - 864e5, m: { chest: 0, triceps: 0 }, ks: { A: 0 } })), T] });
  const m0 = await old.page.evaluate(() => window.__T.recovery().chest.p);
  assert.equal(await old.page.evaluate(() => window.__T.dayRead('A')), Math.min(m0, await old.page.evaluate(() => window.__T.recovery().triceps.p)), 'учорашня оцінка не діє');
  await old.ctx.close();
  const { page, ctx } = await openApp(browser, srv.url, { file: '_test.html', history: hist });
  await page.locator('[data-pick="A"]').click();
  await page.locator('.hero .feel [data-feel="A|0"]').click();
  const low = await page.evaluate(() => window.__T.dayRead('A'));
  await page.clock.setFixedTime(new Date(T + 60e3));
  await page.locator('.hero [data-start]').click();
  await page.locator('#sheet [data-pause]').click();
  const after = await page.evaluate(() => { window.__T.recovery(); return window.__T.dayRead('A'); });
  assert.ok(after > low, `почав тренування — оцінка більше не діє: ${low}% → ${after}%`);
  await ctx.close();
});
