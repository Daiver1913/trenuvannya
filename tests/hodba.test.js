// Пункт 99 (ZAVDANNYA.md; Daiver, 17.12.2026): ходьба з годинника — окремий показник, за замовчуванням вимкнено; вмикається
// в «Пристроях», «Налаштуваннях» і на знайомстві. Увімкнено — прогулянки окремо від тренувань (Статистика, Історія), не в історії
// тренувань і не в плані. Дані вигадані (tests/fixtures/health.js).
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer, launch, openApp, text } from './helpers.js';
import { makeHealth, FAKE_DEVICES } from './fixtures/health.js';

let srv, browser;
before(async () => { srv = await startServer(); browser = await launch(); });
after(async () => { await browser?.close(); srv?.close(); });

const ALL = ['HeartRate', 'RestingHeartRate', 'SleepSession', 'Steps', 'TotalCaloriesBurned', 'ActiveCaloriesBurned', 'ExerciseSession', 'Distance'];
const PROF = { name: 'Тест', bkr: 'off', upd: 'off', sex: 'm', born: '1990' };
const T = s => Date.parse(s + '+02:00'), MIN = 60e3, A = T('2026-10-21T07:00:00'), W1 = T('2026-10-10T17:00:00');
function data() {
  const d = makeHealth(), app = 'OHealth';
  d.ExerciseSession.push({ s: A, e: A + 40 * MIN, t: 56, title: 'Біг', app }); d.Distance.push({ s: A, e: A + 40 * MIN, m: 6000, app });
  d.ExerciseSession.push({ s: W1, e: W1 + 60 * MIN, t: 79, title: 'Ходьба', app }); d.Distance.push({ s: W1, e: W1 + 60 * MIN, m: 4500, app });
  d.ActiveCaloriesBurned.push({ s: W1, e: W1 + 60 * MIN, kcal: 210, app });
  return d;
}
async function app(walk) {
  const o = await openApp(browser, srv.url, { file: 'www/index.html', hash: 'dev', history: [], profile: PROF, init: [FAKE_DEVICES, { data: data(), granted: ALL }] });
  await o.ctx.addInitScript(w => { if (sessionStorage.getItem('__w')) return; sessionStorage.setItem('__w', 1);
    localStorage.setItem('gym2.watch', JSON.stringify({ on: true, at: 1, granted: ['HeartRate', 'ExerciseSession', 'Distance', 'ActiveCaloriesBurned', 'Steps', 'TotalCaloriesBurned'], ...(w ? { use: { walk: true } } : {}) })); }, walk);
  await o.page.reload(); await o.page.waitForSelector('#app [data-whist]');
  return o;
}
const run = async page => { await page.locator('[data-whist]').click(); await page.waitForSelector('#app [data-whx]', { timeout: 15000 }); return text(page, '#app .dvhist'); };
const LSj = (page, k) => page.evaluate(k => JSON.parse(localStorage.getItem(k) || 'null'), k);

test('п.99: за замовчуванням ходьба вимкнена — не переноситься й не показується', async () => {
  const { page, errors, ctx } = await app(false);
  assert.equal(await page.locator('[data-wuse="walk"]').getAttribute('aria-pressed'), 'false');
  assert.match(await text(page, '#app .dvhist'), /Ходьба не переноситься/);
  const t = await run(page);
  assert.doesNotMatch(t, /Прогулянок/);
  assert.equal(await LSj(page, 'gym2.walks'), null);
  await page.evaluate(() => { location.hash = 'train'; }); await page.waitForTimeout(150);
  assert.equal(await page.locator('#app .wlk').count(), 0);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('п.99: увімкнено — прогулянки окремо від тренувань: на Тренуванні й в Історії, не в історії тренувань', async () => {
  const { page, errors, ctx } = await app(true);
  assert.equal(await page.locator('[data-wuse="walk"]').getAttribute('aria-pressed'), 'true');
  assert.match(await text(page, '#app .dvhist'), /Ходьба — окремо від тренувань/);
  const t = await run(page);
  assert.match(t, /Додано тренувань: \d+ \(біг — \d+/);
  assert.match(t, /Прогулянок додано: \d/);
  const w = await LSj(page, 'gym2.walks'), w1 = w.find(x => x.s === W1);
  assert.equal(w.length, 2, 'стара прогулянка й прогулянка 9 грудня (з fixtures)');
  assert.ok(w1); assert.equal(w1.km, 4.5); assert.equal(w1.kcal, 210);
  const h = await LSj(page, 'gym2.hist');
  assert.ok(h.length >= 1 && !h.some(x => /Ходьба/.test(x.title) || x.started === W1), 'ходьби немає серед тренувань');
  await page.locator('[data-whx]').click(); await page.waitForSelector('#app [data-whist]');
  assert.doesNotMatch(await run(page), /Прогулянок додано/, 'повторно — без дублів');
  assert.equal((await LSj(page, 'gym2.walks')).length, 2);
  await page.evaluate(() => { location.hash = 'train'; }); await page.waitForSelector('#app .wlk');
  assert.match(await text(page, '#app .wlk'), /Ходьба[\s\S]*Цей тиждень[\s\S]*Цей місяць[\s\S]*1 прогулянка/);
  await page.evaluate(() => { location.hash = 'hist'; }); await page.waitForSelector('#app .wlkl');
  assert.match(await text(page, '#app .wlkl'), /4,5 км[\s\S]*60 хв · 210 ккал/);
  // вимкнули — не показується (дані лишаються на телефоні)
  await page.evaluate(() => { location.hash = 'dev'; }); await page.locator('[data-wuse="walk"]').click();
  await page.evaluate(() => { location.hash = 'hist'; }); await page.waitForTimeout(150);
  assert.equal(await page.locator('#app .wlkl').count(), 0);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('п.99: перемикач у «Налаштуваннях» і на знайомстві', async () => {
  let { page, errors, ctx } = await openApp(browser, srv.url, { file: '_test.html', hash: 'nal' });
  await page.locator('[data-nrow="walk"] summary').click();
  assert.match(await text(page, '[data-nrow="walk"] .nv'), /не рахувати/);
  await page.locator('[data-nrow="walk"] [data-wuse="walk"]').click();
  assert.match(await text(page, '[data-nrow="walk"] .nv'), /^рахувати/);
  assert.equal((await LSj(page, 'gym2.watch')).use.walk, true);
  assert.deepEqual(errors, []);
  await ctx.close();
  ({ page, errors, ctx } = await openApp(browser, srv.url, { file: '_test.html', hash: 'home', history: [], profile: {}, onb: true }));
  for (let i = 0; i < 5; i++) await page.click('#sheet [data-onbnext]');
  assert.equal((await page.locator('#sheet h1').innerText()).trim(), 'Нагадування');
  assert.deepEqual(await page.locator('#sheet [data-onbwalk]').allInnerTexts(), ['Рахувати', 'Не рахувати']);
  assert.equal(await page.locator('#sheet [data-onbwalk="off"]').getAttribute('aria-pressed'), 'true', 'за замовчуванням — не рахувати');
  await page.click('#sheet [data-onbwalk="on"]');
  await page.click('#sheet [data-onbnext]');
  assert.equal((await LSj(page, 'gym2.watch')).use.walk, true);
  assert.deepEqual(errors, []);
  await ctx.close();
});
