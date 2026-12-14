// Пункт 53 (ZAVDANNYA.md, 14.12.2026): перенести всю історію з годинника через Health Connect — лише біг і силові,
// без ходьби; тренування, що перетинається за часом із записаним, — один запис. Дані вигадані (tests/fixtures/health.js).
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer, launch, openApp, text } from './helpers.js';
import { makeHealth, FAKE_DEVICES } from './fixtures/health.js';

let srv, browser;
before(async () => { srv = await startServer(); browser = await launch(); });
after(async () => { await browser?.close(); srv?.close(); });

const ALL = ['HeartRate', 'RestingHeartRate', 'SleepSession', 'Steps', 'TotalCaloriesBurned', 'ActiveCaloriesBurned', 'ExerciseSession', 'Distance'];
const PROF = { name: 'Тест', bkr: 'off', upd: 'off', sex: 'm', born: '1990', bw: [{ t: Date.parse('2026-12-01T09:00:00+02:00'), kg: 80 }] };
const T = s => Date.parse(s + '+02:00'), MIN = 60e3;
const A = T('2026-10-21T07:00:00'), B = T('2025-11-05T18:00:00'), D = T('2026-09-01T08:00:00'), E = T('2024-06-01T18:00:00');

// стара історія годинника: біг 50 днів тому (і той самий біг з іншої програми), силове 400 днів тому, ходьба, йога,
// біг, що вже записаний вручну, і силове 900 днів тому — після понад року без жодних записів (туди читання не доходить)
function data() {
  const d = makeHealth(), app = 'OHealth', hr = (s, e, v) => { for (let t = s; t <= e; t += 5000) d.HeartRate.push({ t, bpm: v + ((t / 5000) % 6) }); };
  d.ExerciseSession.push({ s: A, e: A + 40 * MIN, t: 56, title: 'Біг', app }); d.Distance.push({ s: A, e: A + 40 * MIN, m: 6000, app }); hr(A, A + 40 * MIN, 148);
  d.ExerciseSession.push({ s: A + MIN, e: A + 39 * MIN, t: 56, title: 'Morning Run', app: 'Strava' }); d.Distance.push({ s: A + MIN, e: A + 39 * MIN, m: 5900, app: 'Strava' });
  d.ActiveCaloriesBurned.push({ s: A, e: A + 40 * MIN, kcal: 420, app });
  d.ExerciseSession.push({ s: B, e: B + 60 * MIN, t: 81, title: 'Важка атлетика', app }); hr(B, B + 60 * MIN, 118); d.ActiveCaloriesBurned.push({ s: B, e: B + 60 * MIN, kcal: 300, app });
  d.ExerciseSession.push({ s: T('2026-10-10T17:00:00'), e: T('2026-10-10T18:00:00'), t: 79, title: 'Ходьба', app });
  d.ExerciseSession.push({ s: T('2026-10-01T09:00:00'), e: T('2026-10-01T10:00:00'), t: 83, title: 'Йога', app });
  d.ExerciseSession.push({ s: D, e: D + 30 * MIN, t: 56, title: 'Біг', app }); d.Distance.push({ s: D, e: D + 30 * MIN, m: 5000, app });
  d.ExerciseSession.push({ s: E, e: E + 50 * MIN, t: 70, title: 'Силове', app });
  return d;
}
const MINE = [{ id: 'm1', title: 'Біг', day: 'R', started: D - 5 * MIN, finished: D + 28 * MIN, dur: 33 * 60, volume: 0, ex: [], run: { km: 5, sec: 33 * 60 } }];

async function app(cfg = {}) {
  const o = await openApp(browser, srv.url, { file: 'www/index.html', hash: 'dev', history: MINE, profile: PROF,
    init: [FAKE_DEVICES, { data: data(), granted: ALL, ...cfg }] });
  await o.ctx.addInitScript(() => { if (sessionStorage.getItem('__w')) return; sessionStorage.setItem('__w', 1);
    localStorage.setItem('gym2.watch', JSON.stringify({ on: true, at: 1, granted: ['HeartRate', 'RestingHeartRate', 'SleepSession', 'Steps', 'TotalCaloriesBurned', 'ActiveCaloriesBurned', 'ExerciseSession', 'Distance'] })); });
  await o.page.reload(); await o.page.waitForSelector('#app [data-whist]');
  return o;
}
const run = async page => { await page.locator('[data-whist]').click(); await page.waitForSelector('#app [data-whx]', { timeout: 15000 }); return text(page, '#app .dvhist'); };
const H = page => page.evaluate(() => JSON.parse(localStorage.getItem('gym2.hist') || '[]'));

test('історія з годинника: біг і силові за весь час, без ходьби й дублів, з пульсом і калоріями', async () => {
  const { page, errors, ctx } = await app();
  assert.match(await text(page, '#app .dvhist'), /Біг і силові за весь час/);
  const t = await run(page);
  assert.match(t, /Додано тренувань: 4 \(біг — 2, силові — 2; найдавніше — 5 лист\. 2025 р\.\)\. Пропущено/);
  assert.match(t, /Пропущено дублів: 2/);
  assert.doesNotMatch(t, /лише останні 30 днів/);
  const calls = await page.evaluate(() => window.__calls.filter(c => c.plugin === 'Health'));
  assert.ok(calls.some(c => c.method === 'request' && c.options.read.includes('History')), 'дозвіл на історію запитано');
  const reads = calls.filter(c => c.method === 'read' && c.options.type === 'ExerciseSession' && c.options.to - c.options.from === 30 * 864e5);
  assert.ok(reads.length <= 26, 'після 12 порожніх місяців читання зупиняється: ' + reads.length);
  const h = await H(page), by = id => h.find(w => w.id === id);
  assert.equal(h.length, 5, 'власний запис + 4 з годинника');
  const a = by('h' + A);
  assert.ok(a && a.run && a.src === 'hc', 'біг 50 днів тому');
  assert.equal(a.run.km, 6, 'з двох програм лишився запис з більшою дистанцією');
  assert.ok(a.run.hr >= 148 && a.run.hrmax > a.run.hr); assert.equal(a.wkcal, 420);
  const b = by('h' + B);
  assert.ok(b && !b.run && b.day === 'H' && b.title === 'Важка атлетика');
  assert.equal(b.wkcal, 300);
  assert.ok(Array.isArray(b.hr) && b.hr.length >= 100 && b.hr.length <= 124, 'пульс силового — раз на хвилину: ' + b.hr.length);
  assert.ok(!h.some(w => /Ходьба|Йога|Morning Run/.test(w.title)), 'ходьба, йога й дубль не додані');
  assert.ok(!by('h' + D), 'біг, що перетинається з власним записом, — дубль');
  assert.ok(!by('h' + E), 'після року без записів далі не читає');
  // в Історії калорії пробіжки — з годинника (♥), а не розрахункові (≈); у власного запису — розрахункові
  await page.evaluate(() => { location.hash = 'hist'; }); await page.waitForSelector('#app .hrow');
  const rows = await page.$$eval('#app .hrow', r => r.map(x => x.textContent));
  assert.ok(rows.some(r => /6 км|6,0|6\.0/.test(r) && /♥ 420 ккал/.test(r)), 'біг з годинника: ♥ 420 ккал');
  assert.ok(rows.some(r => /≈ \d+ ккал/.test(r)), 'власний біг: ≈ ккал');
  await page.evaluate(() => { location.hash = 'dev'; }); await page.waitForSelector('#app [data-whx]');
  // повторне перенесення — нічого нового
  await page.locator('[data-whx]').click(); await page.waitForSelector('#app [data-whist]');
  const t2 = await run(page);
  assert.match(t2, /Нових тренувань не знайдено/); assert.match(t2, /Пропущено дублів: 6/);
  assert.equal((await H(page)).length, 5);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('історія з годинника: дозвіл на історію не надано — лише 30 днів і пояснення, як дозволити', async () => {
  const { page, errors, ctx } = await app({ deny: true });
  const t = await run(page);
  assert.match(t, /Додано тренувань: 2 \(біг — 1, силові — 1; найдавніше/);
  assert.match(t, /Health Connect дав лише останні 30 днів/);
  const reads = await page.evaluate(() => window.__calls.filter(c => c.plugin === 'Health' && c.method === 'read' && c.options.type === 'ExerciseSession' && c.options.to - c.options.from === 30 * 864e5));
  assert.equal(reads.length, 1, 'без дозволу — одне вікно 30 днів');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('історія з годинника: без дозволу на тренування — зрозуміла помилка, нічого не додано', async () => {
  const { page, errors, ctx } = await app({ deny: true, granted: ['HeartRate'] });
  const t = await run(page);
  assert.match(t, /Немає дозволу читати тренування/);
  assert.equal((await H(page)).length, 1);
  assert.deepEqual(errors, []);
  await ctx.close();
});
