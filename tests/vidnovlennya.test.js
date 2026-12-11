// Пункт 16 (ZAVDANNYA.md): відновлення м'язів — поступово по підходах, різне для верху й ніг, з поточною програмою. Вигадані дані.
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

test('п.16: одна вправа (4 підходи віджимань) — не 0%, а приблизно мінус чверть; через добу — 100%', async () => {
  const { page, ctx } = await openApp(browser, srv.url, { file: '_test.html', history: [W('p', 0, [{ id: 'decline_pushup', sets: sets(4) }])] });
  const r = await R(page);
  assert.ok(r.chest.p >= 65 && r.chest.p <= 85, `груди одразу після 4 підходів: ${r.chest.p}%`);
  assert.ok(r.triceps.p > r.chest.p, 'допоміжні м’язи втомлюються менше');
  assert.equal(r.quads.p, 100, 'ноги не чіпали');
  assert.ok(r.chest.left >= 1 && r.chest.left <= 24);
  assert.equal((await R(page, T + 24 * H)).chest.p, 100, 'через добу груди відновились');
  await ctx.close();
});

test('п.16: більше підходів — більше втоми; ноги відновлюються довше за верх', async () => {
  const { page, ctx } = await openApp(browser, srv.url, { file: '_test.html', history: [W('a', 0, [{ id: 'decline_pushup', sets: sets(12) }, { id: 'goblet_mob', sets: sets(12) }])] });
  const r = await R(page), r12 = await R(page, T + 12 * H), r30 = await R(page, T + 30 * H);
  assert.ok(r.chest.p < 70, `12 підходів — помітна втома: ${r.chest.p}%`);
  assert.ok(Math.abs(r.chest.p - r.quads.p) <= 1, 'однакова втома одразу');
  assert.ok(r12.chest.p > r12.quads.p, 'через 12 год груди відновились більше, ніж квадрицепс');
  assert.equal(r30.chest.p, 100);
  assert.ok(r30.quads.p < 100, 'ноги — ще ні');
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
