// Пункт 16 (ZAVDANNYA.md) і уточнення 11.12.2026: відновлення м'язів — поступово по підходах, різне для верху й ніг,
// з поточною програмою; повна програма — ≈2 доби (верх) / ≈3 доби (ноги); готовність програми — за найвтомленішим м'язом. Вигадані дані.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer, launch, openApp, tick } from './helpers.js';
import { NOW } from './fixtures/history.js';

let srv, browser;
before(async () => { srv = await startServer(); browser = await launch(); });
after(async () => { await browser?.close(); srv?.close(); });
const T = Date.parse(NOW), H = 36e5;
const W = (id, finAgoH, ex, extra = {}) => ({ id, title: 'x', day: 'X', started: T - finAgoH * H - 1200e3, finished: T - finAgoH * H, dur: 1200, volume: 0, ex, ...extra });
const sets = (n, r = 10) => Array.from({ length: n }, (_, i) => ({ w: 0, k: '0', r, at: 60 * (i + 1) }));
const R = (page, at) => page.evaluate(t => window.__T.recovery(t), at ?? T);

test('п.16: одна вправа (4 підходи віджимань) — не 0%, а приблизно мінус третина; за ~1 добу — 100%', async () => {
  const { page, ctx } = await openApp(browser, srv.url, { file: '_test.html', history: [W('p', 0, [{ id: 'decline_pushup', sets: sets(4) }])] });
  const r = await R(page);
  assert.ok(r.chest.p >= 55 && r.chest.p <= 80, `груди одразу після 4 підходів: ${r.chest.p}%`);
  assert.ok(r.triceps.p > r.chest.p, 'допоміжні м’язи втомлюються менше');
  assert.equal(r.quads.p, 100, 'ноги не чіпали');
  assert.ok(r.chest.left >= 12 && r.chest.left <= 30, `до відновлення ${r.chest.left} год`);
  assert.equal((await R(page, T + 30 * H)).chest.p, 100, 'за ~добу груди відновились');
  await ctx.close();
});

test('п.16: більше підходів — більше втоми; ноги відновлюються довше за верх', async () => {
  const { page, ctx } = await openApp(browser, srv.url, { file: '_test.html', history: [W('a', 0, [{ id: 'decline_pushup', sets: sets(12) }, { id: 'goblet_mob', sets: sets(12) }])] });
  const r = await R(page), r12 = await R(page, T + 12 * H), r24 = await R(page, T + 24 * H), r60 = await R(page, T + 60 * H);
  assert.ok(r.chest.p >= 20 && r.chest.p <= 40, `12 підходів — сильна втома: ${r.chest.p}%`);
  assert.ok(Math.abs(r.chest.p - r.quads.p) <= 1, 'однакова втома одразу');
  assert.ok(r12.chest.p > r12.quads.p, 'через 12 год груди відновились більше, ніж квадрицепс');
  assert.ok(r24.chest.p >= 55 && r24.chest.p <= 75, `через добу груди ще відновлюються: ${r24.chest.p}%`);
  assert.equal(r60.chest.p, 100, 'груди — через ~2,5 доби (новачок, 12 підходів)');
  assert.ok(r60.quads.p < 100, 'ноги — ще ні');
  assert.equal((await R(page, T + 90 * H)).quads.p, 100, 'ноги — через ~3,5 доби');
  await ctx.close();
});

// Біг (пункт 25, 12.12.2026): 10 км — це не «74 %». Звичний бігун: 2 пробіжки по 10–11 км на тиждень, ≈6:10/км.
const RUN = (id, agoH, km, sec, extra = {}) => ({ id, title: 'Біг', day: 'R', started: T - agoH * H - sec * 1000, finished: T - agoH * H, dur: sec, volume: 0, ex: [], run: { km, sec, ...extra } });
const usual = () => [3, 7, 10, 14, 17, 21, 24].map((d, i) => RUN('u' + i, d * 24, i % 2 ? 11 : 10, i % 2 ? 4070 : 3700));
const quads = (page, h = 0) => page.evaluate(t => window.__T.recovery(t).quads.p, T + h * H);

test('п.25: біг звичного бігуна — 3/5/10/21 км: втома росте швидше за дистанцію', async () => {
  const got = {};
  for (const [km, sec] of [[3, 1110], [5, 1850], [10, 3700], [21.1, 7800]]) {
    const { page, ctx } = await openApp(browser, srv.url, { file: '_test.html', history: [...usual(), RUN('r', 0, km, sec)] });
    got[km] = [await quads(page), await quads(page, 24), await quads(page, 48), await quads(page, 72)];
    await ctx.close();
  }
  assert.ok(got[3][0] >= 78 && got[3][0] <= 90, `3 км — невелика втома: ${got[3][0]}%`);
  assert.equal(got[3][1], 100, '3 км — за добу відновився');
  assert.ok(got[5][0] >= 60 && got[5][0] <= 75, `5 км: ${got[5][0]}%`);
  assert.ok(got[10][0] >= 30 && got[10][0] <= 40, `10 км одразу — 30–40 %, не 74 %: ${got[10][0]}%`);
  assert.ok(got[10][1] >= 50 && got[10][1] <= 65, `10 км через добу: ${got[10][1]}%`);
  assert.ok(got[10][2] < 100 && got[10][3] === 100, `10 км — повністю через ≈3 доби: ${got[10]}`);
  assert.ok(got[21.1][0] <= 10, `напівмарафон — майже до нуля: ${got[21.1][0]}%`);
});

test('п.25: швидше за звичний темп, з додатковою вагою чи після перерви — втома більша', async () => {
  const at = async (hist, prof) => { const { page, ctx } = await openApp(browser, srv.url, { file: '_test.html', history: hist, profile: prof }); const q = await quads(page); await ctx.close(); return q; };
  const base = await at([...usual(), RUN('r', 0, 10, 3700)]);
  const fast = await at([...usual(), RUN('r', 0, 10, 3200)]);
  const heavy = await at([...usual(), RUN('r', 0, 10, 3700, { kg: 8 })], { bw: [{ t: T - 864e5, kg: 80 }] });
  const rare = await at([RUN('r', 0, 10, 3700)]);
  assert.ok(fast < base, `темп 5:20 замість 6:10: ${fast}% < ${base}%`);
  assert.ok(heavy < base, `з рюкзаком 8 кг: ${heavy}% < ${base}%`);
  assert.ok(rare < base, `перша пробіжка за місяць: ${rare}% < ${base}%`);
  const noKm = await at([...usual(), RUN('r', 0, 0, 3700)]);
  assert.ok(Math.abs(noKm - base) <= 5, `без дистанції — оцінка за часом: ${noKm}% ≈ ${base}%`);
});

test('п.25: після 10 км програми з ногами й картка бігу показують ту саму втому ніг; стара програма не тягне вниз', async () => {
  const hist = [...usual(), RUN('r', 1, 10, 3700),
    W('old', 11 * 24, [{ id: 'goblet_mob', sets: sets(10) }], { day: 'B', title: 'Спина, плечі, ноги' })];
  const { page, ctx } = await openApp(browser, srv.url, { file: '_test.html', history: hist });
  const r = await R(page);
  const run = Math.min(r.quads.p, r.calves.p, r.hamstrings.p, r.glutes.p);
  assert.ok(run >= 30 && run <= 45, `ноги після 10 км: ${run}%`);
  const days = await page.evaluate(() => Object.keys(window.__T.DAYS || {}));
  const legDays = await page.evaluate(() => { const D = window.__T.DAYS, E = window.__T.EX, R = window.__T.recovery(); const L = ['quads', 'calves', 'hamstrings', 'glutes'];
    return Object.keys(D).filter(d => Object.keys(D[d].x).some(e => E[e].pr.some(m => L.includes(m)))).map(d => { const M = [...new Set(Object.keys(D[d].x).flatMap(e => E[e].pr))];
      return [d, Math.min(...M.map(m => R[m].p)), Math.min(...M.filter(m => L.includes(m)).map(m => R[m].p))]; }); });
  assert.ok(legDays.length >= 1, `є програми з ногами: ${days}`);
  // кожна програма — не вище за ті м'язи ніг, які в ній головні (з 15.12.2026 у «валізі» головні сідниці й біцепс стегна,
  // а не квадрицепс, — після бігу вони свіжіші за найвтомленіший м'яз ніг); хоч одна — так само, як найвтомленіший
  for (const [d, p, leg] of legDays) assert.ok(p <= leg + 1, `програма ${d}: ${p}% — не вище за свої м’язи ніг після бігу (${leg}%)`);
  assert.ok(legDays.some(([, p]) => p <= run + 1), `хоч одна програма з ногами — як ноги після бігу (${run}%): ${JSON.stringify(legDays)}`);
  assert.equal(r.chest.p, 100, 'груди бігом не втомлюються');
  await ctx.close();
});

test('п.41: під час програми відсоток не змінюється (поточна програма враховується лише після «Завершити»), потім — одразу', async () => {
  const { page, errors, ctx } = await openApp(browser, srv.url, { file: '_test.html', history: [] });
  const chest = () => page.evaluate(() => window.__T.recovery().chest.p);
  assert.equal(await chest(), 100);
  await page.locator('.hero [data-start]').click();
  const n = await page.locator('#sheet [data-tick], #sheet [data-tick2$="|l"]').count();
  for (let i = 0; i < n; i++) await tick(page, i);
  assert.equal(await chest(), 100, 'у середині програми — без втоми від неї');
  assert.equal(await page.locator('#sheet .warn.wsm').count(), 0, 'і без попередження');
  assert.equal(await page.locator('#sheet .exdone .exrec').count(), 0, 'під час програми м’язи не показуються (пункт 8)');
  await page.locator('#sheet [data-finish]').click();
  if (await page.locator('#sheet [data-finish]').getAttribute('data-armed')) await page.locator('#sheet [data-finish]').click();
  await page.waitForSelector('#sheet :text("Зроблено")');
  const p = await chest();
  assert.ok(p < 100 && p > 50, `після «Завершити» — враховано: ${p}%`);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('п.67: під час програми попередження про втому немає — навіть коли м’язи втомлені від минулих тренувань', async () => {
  // учора — повна «Груди, руки»: груди втомлені; сьогодні знову «Груди, руки»
  const t = Date.parse(NOW) - 20 * 36e5, sets = n => Array.from({ length: n }, () => ({ w: 24, k: '24', r: 12 }));
  const w = { id: 'y1', title: 'Груди, руки', day: 'A', started: t - 3000e3, finished: t, dur: 3000, volume: 1, rpe: 10,
    ex: [['decline_pushup', 6], ['floor_press', 8], ['oh_ext', 8], ['calf_shrug', 4], ['deadlift', 4]].map(([id, n]) => ({ id, sets: sets(n) })) };
  const { page, errors, ctx } = await openApp(browser, srv.url, { file: '_test.html', history: [w] });
  assert.ok(await page.evaluate(() => window.__T.recovery().chest.p) < 85, 'груди справді ще втомлені');
  await page.locator('[data-pick="A"]').click().catch(() => {});
  await page.locator('.hero [data-start]').click();
  await page.locator('#sheet .exnav [data-jump="1"]').click();   // жим лежачи — груди
  assert.equal(await page.locator('#sheet .warn').count(), 0, 'жодного попередження на екрані вправи');
  assert.doesNotMatch(await page.locator('#sheet').innerText(), /ще втомлені|без рекордів/);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('п.16: видалений запис одразу не впливає на відновлення', async () => {
  const { page, ctx } = await openApp(browser, srv.url, { file: '_test.html', hash: 'hist', history: [W('p', 0, [{ id: 'decline_pushup', sets: sets(4) }], { day: 'A', title: 'Груди, руки' })] });
  const chest = () => page.evaluate(() => { const r = window.__T.recovery(); return r.chest.p; });
  assert.ok(await chest() < 100);
  await page.locator('.hrow summary').first().click();
  await page.locator('[data-del]').first().click();
  const c = page.locator('[data-del]'); if (await c.count()) await c.first().click();
  await page.waitForFunction(() => JSON.parse(localStorage.getItem('gym2.hist')).length === 0);
  assert.equal(await chest(), 100, 'груди знову 100%');
  await ctx.close();
});

test('11.12: повна програма «Груди, руки» — одразу ≈35 %, через добу ≈65 %, через 2 доби ≈100 %; картка — за найвтомленішим м’язом', async () => {
  // 6 силових за останні 28 днів (звичайна натренованість), повна програма A одразу перед NOW
  const prev = Array.from({ length: 6 }, (_, i) => W('p' + i, (8 + i * 3) * 24, [{ id: 'decline_pushup', sets: sets(1) }]));
  const A = { decline_pushup: 4, floor_press: 6, oh_ext: 6, calf_shrug: 4, deadlift: 4 };
  const full = W('a', 0, Object.entries(A).map(([id, n]) => ({ id, sets: sets(n).map(t => ({ ...t, w: 16, k: '16' })) })), { day: 'A', title: 'Груди, руки' });
  const { page, errors, ctx } = await openApp(browser, srv.url, { file: '_test.html', history: [...prev, full] });
  const r0 = await R(page), r24 = await R(page, T + 24 * H), r48 = await R(page, T + 48 * H);
  assert.ok(r0.chest.p >= 25 && r0.chest.p <= 45, `груди одразу: ${r0.chest.p}%`);
  assert.ok(r24.chest.p >= 55 && r24.chest.p <= 75, `груди через добу: ${r24.chest.p}%`);
  assert.ok(r48.chest.p >= 95, `груди через 2 доби: ${r48.chest.p}%`);
  // кнопка програми «Груди, руки» показує найменший відсоток серед основних м'язів програми, а не середнє
  const prim = ['chest', 'shoulders', 'triceps', 'calves', 'traps', 'glutes', 'hamstrings'];
  const want = Math.min(...prim.map(m => r0[m].p));
  const pct = parseInt(await page.locator('[data-pick="A"] .pkt').innerText());
  assert.equal(pct, want, 'відсоток програми — найвтомленіший м’яз');
  // вгорі, у вибраній програмі, — назва цього м'яза
  await page.locator('[data-pick="A"]').click();
  assert.match(await page.locator('.hero .rd').innerText(), new RegExp(`готовність м'язів · трицепс\\s*${want}%`));
  assert.ok(pct <= 45, `картка одразу після програми: ${pct}%`);
  assert.deepEqual(errors, []);
  await ctx.close();
});
