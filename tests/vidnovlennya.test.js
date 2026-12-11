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

test('п.16: присідання + біг 10 км — ноги не «5%», а помірна втома', async () => {
  const { page, ctx } = await openApp(browser, srv.url, { file: '_test.html', history: [
    W('s', 3, [{ id: 'goblet_mob', sets: sets(4) }]),
    { id: 'r', title: 'Біг', day: 'R', started: T - 2 * H, finished: T - 1 * H, dur: 3600, volume: 0, ex: [], run: { km: 10, sec: 3600 } }] });
  const r = await R(page);
  assert.ok(r.quads.p >= 40 && r.quads.p <= 80, `квадрицепс після присідань і бігу: ${r.quads.p}%`);
  assert.ok(r.chest.p === 100);
  await ctx.close();
});

test('п.16: під час програми відсоток падає після кожної вправи (зроблені підходи враховуються одразу)', async () => {
  const { page, errors, ctx } = await openApp(browser, srv.url, { file: '_test.html', history: [] });
  const chest = () => page.evaluate(() => window.__T.recovery().chest.p);
  assert.equal(await chest(), 100);
  await page.locator('.hero [data-start]').click();
  await tick(page, 0);
  const p1 = await chest();
  assert.ok(p1 < 100 && p1 > 85, `після 1 підходу: ${p1}%`);
  const n = await page.locator('#sheet [data-tick]').count();
  for (let i = 1; i < n; i++) await tick(page, i);
  const p4 = await chest();
  assert.ok(p4 < p1 && p4 > 50, `після всієї вправи: ${p4}%`);
  assert.equal(await page.locator('#sheet .exdone .exrec').count(), 0, 'під час програми м’язи не показуються (пункт 8)');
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
