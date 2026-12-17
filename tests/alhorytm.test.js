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
  assert.equal(r.why, 'skip'); assert.notEqual(r.k, 'B'); assert.ok(r.p[r.k] >= 65, `радить готову (п.57: дельти після тяги втомлені й у «Груди, руки» — тож «помірно», не «важко»): ${r.k} ${r.p[r.k]}%`);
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

test('крок 2 + п.57: після 10 км «Груди, руки» не червона через сідниці, але й не 100 % — другорядні враховано наполовину', async () => {
  const D = await dayX();
  const { page, ctx } = await openApp(browser, srv.url, { file: '_test.html', history: [P('a', 'A', 5 * 24, D.A), ...[8, 12, 16, 20].map((d, i) => RUN('u' + i, d * 24, 10, 3700)), RUN('r', 1, 10, 3700)] });   // 16.12.2026: звичний бігун (10 км на тиждень) — раніше це припускалось і без записів, тепер перша пробіжка «нізвідки» важча
  const v = await page.evaluate(() => { const R = window.__T.recovery(); return { A: window.__T.dayRead('A'), q: R.quads.p, g: R.glutes.p, c: R.calves.p }; });
  assert.ok(v.A >= 65 && v.A < 100, `«Груди, руки»: ${v.A}% — не червона (≥ 65), але втомлені литки/сідниці помітні (< 100)`);
  const half = Math.round(100 - (100 - Math.min(v.c, v.g)) * 0.5);
  assert.ok(Math.abs(v.A - half) <= 1, `другорядний м'яз — половина втоми: ${v.A} ≈ ${half}`);
  assert.ok(v.g > v.q, `сідниці від бігу втомлені менше за квадрицепс: ${v.g} > ${v.q}`);
  await ctx.close();
});

// Крок 3: «Як м’язи?» — оцінка 0–10 перед програмою; діє сьогодні, доки не почнеш тренування
test('крок 3: оцінка 25 % — головні м’язи програми = половина застосунку + половина твоєї; порада переходить на іншу', async () => {
  const D = await dayX();
  const hist = [P('b', 'B', 3 * 24, D.B), P('a', 'A', 40, D.A), P('c', 'C', 6 * 24, D.C)];
  const { page, errors, ctx } = await openApp(browser, srv.url, { file: '_test.html', history: hist });
  assert.equal(await page.evaluate(() => window.__T.recDay().k), 'C');
  const model = await page.evaluate(() => window.__T.recovery());
  assert.match(await page.locator('.hero .feel').innerText(), /Як почуваються м’язи — прес, сідниці, біцепс стегна\?[\s\S]*необов’язково/);
  await page.locator('.hero .feel [data-feel="C|2"]').click();
  await page.waitForSelector('.hero .feel .fv');
  assert.match(await page.locator('.hero .feel').innerText(), /Твоя оцінка 25% — враховано/);
  assert.equal(await page.locator('.hero .feel [aria-pressed="true"]').innerText(), '25%');
  assert.equal(await page.locator('.hero .feel [data-feel]').count(), 5, 'п’ять кнопок 0–100 %');
  const p = await page.evaluate(() => window.__T.dayRead('C'));
  assert.equal(p, Math.round((Math.min(model.glutes.p, model.abs.p, model.hamstrings.p) + 25) / 2), `сідниці/прес/біцепс стегна (у «валізі» з 15.12.2026): (застосунок + 25) / 2 = ${p}`);
  const r = await page.evaluate(() => window.__T.recDay());
  assert.notEqual(r.k, 'C', 'порада перейшла на іншу програму');
  assert.match(await page.locator('.hero .eyebrow').first().innerText(), /ТВІЙ ВИБІР/, 'екран лишився на оціненій програмі');
  assert.match(await page.locator('#app .recwhy').innerText(), /«Прес, передпліччя, ноги», але м’язи ще не готові/);
  const log = await page.evaluate(() => JSON.parse(localStorage.getItem('gym2.feelLog')));
  assert.equal(log.length, 1); assert.equal(log[0].v, 2.5); assert.equal(log[0].m.glutes, model.glutes.p, 'у журналі — оцінка застосунку на той момент (для кроку 4)');
  await page.reload(); await page.waitForSelector('.hero .feel .fv');
  assert.equal(await page.evaluate(() => window.__T.dayRead('C')), p, 'після перезапуску оцінка діє');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('крок 3: учорашня оцінка не діє; після початку тренування — діє до завершення (п.108)', async () => {
  const D = await dayX();
  const hist = [P('a', 'A', 40, D.A)];
  const old = await openApp(browser, srv.url, { file: '_test.html', history: hist, init: [t => localStorage.setItem('gym2.feel', JSON.stringify({ d: '2026-12-09', t: t - 864e5, m: { chest: 0, triceps: 0 }, ks: { A: 0 } })), T] });
  const m0 = await old.page.evaluate(() => window.__T.recovery().chest.p);
  assert.equal(await old.page.evaluate(() => window.__T.dayRead('A')), Math.min(m0, await old.page.evaluate(() => window.__T.recovery().triceps.p)), 'учорашня оцінка не діє');
  await old.ctx.close();
  const { page, ctx } = await openApp(browser, srv.url, { file: '_test.html', history: hist });
  await page.locator('[data-pick="A"]').click();
  await page.locator('.hero .feel [data-feel="A|1"]').click();
  const low = await page.evaluate(() => window.__T.dayRead('A'));
  await page.clock.setFixedTime(new Date(T + 60e3));
  await page.locator('.hero [data-start]').click();
  await page.locator('#sheet [data-pause]').click();
  const after = await page.evaluate(() => { window.__T.recovery(); return window.__T.dayRead('A'); });
  assert.equal(after, low, `п.108: почав тренування — оцінка діє до завершення: ${low}% → ${after}%`);
  await ctx.close();
});

// Крок 4: самоналаштування — з журналу відповідей «Як м’язи?»
const LOG = arr => t => localStorage.setItem('gym2.feelLog', JSON.stringify(arr(t)));
const entry = (t, v, m) => ({ t, k: 'B', v, m });
test('крок 4: перші 2 відповіді лише збираються; третя — до ±15 %, далі кроки меншають до ±5 %; шум до 10 пунктів не рахується; межі 0,6–1,7', async () => {
  const cal = async (fn) => { const { page, ctx } = await openApp(browser, srv.url, { file: '_test.html', history: [], init: [new Function('t', `localStorage.setItem('gym2.feelLog', JSON.stringify((${fn})(t)))`), T] }); const c = await page.evaluate(() => window.__T.recCal()); await ctx.close(); return c; };
  let c = await cal(`t => [1,2].map(i => ({ t: t - i * 864e5, k: 'C', v: 3, m: { glutes: 90 } }))`);
  assert.deepEqual([c.u, c.l, c.nl], [1, 1, 2], 'дві відповіді — ще без змін');
  c = await cal(`t => [1,2,3].map(i => ({ t: t - i * 864e5, k: 'C', v: 3, m: { glutes: 90, abs: 30 } }))`);
  assert.equal(c.l, 1.15, 'ноги: почувався гірше (30 проти 90) — третя відповідь, на 15 % повільніше (16.12.2026: було 5 %)');
  c = await cal(`t => [1,2,3].map(i => ({ t: t - i * 864e5, k: 'C', v: 7.5, m: { glutes: 90 } }))`);
  assert.equal(c.l, 1.075, 'різниця 15 пунктів — пів різниці (7,5 %), а не весь крок');
  assert.equal(c.u, 1, 'прес: 30 проти 30 — без змін');
  c = await cal(`t => [1,2,3,4].map(i => ({ t: t - i * 864e5, k: 'A', v: 8, m: { chest: 85 } }))`);
  assert.equal(c.u, 1, 'різниця 5 пунктів — шум');
  c = await cal(`t => Array.from({ length: 40 }, (_, i) => ({ t: t - i * 36e5, k: 'C', v: 0, m: { glutes: 100 } }))`);
  assert.equal(c.l, 1.7, 'верхня межа (16.12.2026: було 1,4)');
  c = await cal(`t => Array.from({ length: 40 }, (_, i) => ({ t: t - i * 36e5, k: 'A', v: 10, m: { chest: 20 } }))`);
  assert.equal(c.u, 0.6, 'нижня межа (16.12.2026: було 0,7)');
});

test('крок 4: налаштування впливає на відновлення; профіль показує, що дізнався; можна скинути', async () => {
  const hist = [RUN('r', 24, 10, 3700)];
  const plain = await openApp(browser, srv.url, { file: '_test.html', history: hist });
  const q0 = await plain.page.evaluate(() => window.__T.recovery().quads.p);
  await plain.ctx.close();
  const slow = new Function('t', `localStorage.setItem('gym2.feelLog', JSON.stringify(Array.from({ length: 6 }, (_, i) => ({ t: t - (i + 2) * 864e5, k: 'C', v: 2, m: { glutes: 95 } }))))`);
  const { page, errors, ctx } = await openApp(browser, srv.url, { file: '_test.html', history: hist, hash: 'set', init: [slow, T] });
  const c = await page.evaluate(() => window.__T.recCal());
  assert.ok(c.l > 1.1 && c.u === 1, `ноги повільніше: ${c.l}`);
  const q1 = await page.evaluate(() => window.__T.recovery().quads.p);
  assert.ok(q1 < q0, `через добу після 10 км ноги — менше, ніж без налаштування: ${q1} < ${q0}`);
  await page.evaluate(() => { location.hash = 'prof'; });
  await page.locator('[data-prof]').first().click().catch(() => {});
  const cal = page.locator('.calib');
  await cal.waitFor();
  assert.match(await cal.innerText(), /Верх тіла\s+—[\s\S]*Низ тіла\s+на \d+ % повільніше за типове/);
  assert.doesNotMatch(await cal.innerText(), /мало відповідей|Ноги й поперек/);   // Daiver, 16.12.2026
  const rb = page.locator('[data-calreset]');
  await rb.click(); await rb.click();
  await page.waitForFunction(() => JSON.parse(localStorage.getItem('gym2.feelLog')).length === 0);
  assert.equal(await page.evaluate(() => window.__T.recCal().l), 1);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('крок 4: передумав і натиснув іншу оцінку — у журналі одна відповідь (остання), а не дві', async () => {
  const D = await dayX();
  const { page, ctx } = await openApp(browser, srv.url, { file: '_test.html', history: [P('a', 'A', 40, D.A)] });
  await page.locator('[data-pick="A"]').click();
  await page.locator('.hero .feel [data-feel="A|2"]').click();
  await page.locator('.hero .feel [data-feel="A|3"]').click();
  const log = await page.evaluate(() => JSON.parse(localStorage.getItem('gym2.feelLog')));
  assert.equal(log.length, 1); assert.equal(log[0].v, 5);
  await ctx.close();
});

// Після рецензії (13.12.2026)
test('крок 4: A→3, B→5, A→6 до тренування — у журналі одна відповідь A (6) і одна B', async () => {
  const D = await dayX();
  const { page, ctx } = await openApp(browser, srv.url, { file: '_test.html', history: [P('a', 'A', 40, D.A)] });
  const log = await page.evaluate(() => { window.__T.feelSet('A', 3); window.__T.feelSet('B', 5); window.__T.feelSet('A', 6); return JSON.parse(localStorage.getItem('gym2.feelLog')); });
  assert.deepEqual(log.map(x => [x.k, x.v]), [['A', 6], ['B', 5]]);
  await ctx.close();
});

test('крок 4: нова відповідь одразу змінює налаштування (без перезапуску); кожен запис пам’ятає стан перед ним', async () => {
  const two = new Function('t', `localStorage.setItem('gym2.feelLog', JSON.stringify([2,3].map(i => ({ t: t - i * 864e5, k: 'C', v: 2, m: { glutes: 95, abs: 95 } }))))`);
  const { page, ctx } = await openApp(browser, srv.url, { file: '_test.html', history: [], init: [two, T] });
  const r = await page.evaluate(() => { const a = window.__T.recCal().l; window.__T.feelSet('C', 2); const L = JSON.parse(localStorage.getItem('gym2.feelLog')); return { a, b: window.__T.recCal().l, c: L[L.length - 1].c }; });
  assert.equal(r.a, 1); assert.equal(r.b, 1.15, 'третя відповідь — одразу +15 % (16.12.2026: було +5 %)');
  assert.deepEqual(r.c, [1, 1, 2, 2], 'знімок стану перед записом (прес — верх, сідниці — ноги)');
  await ctx.close();
});

test('крок 4: коли старі відповіді відрізаються (ліміт 300), налаштування не сповзає до типового', async () => {
  const mk = 'Array.from({ length: 8 }, (_, i) => ({ t: t - (20 - i) * 864e5, k: "C", v: 2, m: { glutes: 95 } }))';
  const full = new Function('t', `localStorage.setItem('gym2.feelLog', JSON.stringify(${mk}))`);
  const { page, ctx } = await openApp(browser, srv.url, { file: '_test.html', history: [], init: [full, T] });
  const r = await page.evaluate(() => { const T = window.__T, L = JSON.parse(localStorage.getItem('gym2.feelLog'));
    const whole = T.recCal().l;
    // стан перед 6-м записом — як у живому журналі
    localStorage.setItem('gym2.feelLog', JSON.stringify(L.slice(0, 5))); T.calReset(); const s = T.recCal();
    const tail = L.slice(5); tail[0].c = [s.u, s.l, s.nu, s.nl];
    localStorage.setItem('gym2.feelLog', JSON.stringify(tail)); T.calReset(); const cut = T.recCal().l;
    delete tail[0].c; localStorage.setItem('gym2.feelLog', JSON.stringify(tail)); T.calReset(); const old = T.recCal().l;
    return { whole, cut, old }; });
  assert.equal(r.cut, r.whole, `з знімком — той самий результат: ${r.cut} = ${r.whole}`);
  assert.ok(r.old < r.whole, 'без знімка (як було) — сповзало б');
  await ctx.close();
});

test('крок 4: журнал відповідей — у резервній копії; з файлу береться лише перевірене', async () => {
  const { page, ctx } = await openApp(browser, srv.url, { file: '_test.html', history: [] });
  const r = await page.evaluate(() => window.__T.feelSan([
    { t: 1, k: 'A', v: 4, m: { chest: 70, evil: 5 }, c: [1, 1.1, 3, 4] },
    { t: 2, k: 'X', v: 4, m: { chest: 70 } }, { t: 3, k: 'A', v: 11, m: { chest: 70 } }, { t: 4, k: 'A', v: 4.5, m: { chest: 70 } },
    { t: 5, k: 'B', v: 5, m: { lats: 500 } }, { t: 6, k: 'B', v: 5, m: { lats: 60 }, c: [9, 1, 0, 0] }, { t: 7, k: 'C', v: 7.5, m: { abs: 50 } }, null, 'x']));
  assert.deepEqual(r, [{ t: 1, k: 'A', v: 4, m: { chest: 70 }, c: [1, 1.1, 3, 4] }, { t: 6, k: 'B', v: 5, m: { lats: 60 } }, { t: 7, k: 'C', v: 7.5, m: { abs: 50 } }]);
  await ctx.close();
  const src = (await import('node:fs')).readFileSync(new URL('../src/js/21-events.js', import.meta.url), 'utf8');
  assert.match(src, /workouts:hist,feel:LSlist\('gym2\.feelLog'\)/, 'копія містить журнал');
  assert.equal((src.match(/if\(R\.feel\)feelMerge\(R\.feel\)/g) || []).length, 2, 'і «Додати», і «Замінити» повертають журнал');
});
