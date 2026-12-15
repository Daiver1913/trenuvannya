// Пункт 53 (Daiver, 15.12.2026): «Зайве з імпорту» — дубль лише за перетином у часі, а не «того самого дня». Вигадані дані.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer, launch, openApp, text, hist } from './helpers.js';
import { NOW } from './fixtures/history.js';

let srv, browser;
before(async () => { srv = await startServer(); browser = await launch(); });
after(async () => { await browser?.close(); srv?.close(); });
const T = Date.parse(NOW), H = 36e5, M = 6e4;
const W = (id, agoH, min, o = {}) => ({ id, title: 'Біг', day: 'R', started: T - agoH * H, finished: T - agoH * H + min * M, dur: min * 60, volume: 0, ex: [], ...o });
const RUN = (id, agoH, min, km, o = {}) => W(id, agoH, min, { run: { km, sec: min * 60 }, ...o });
const HC = { src: 'hc', app: 'OHealth' };

test('п.53: «Зайве з імпорту» — дубль лише за перетином у часі; два тренування одного дня лишаються', async () => {
  const history = [
    RUN('m1', 26, 40, 6),                                                   // мій біг учора вранці
    RUN('h1', 26.1, 45, 6.1, HC),                                           // годинник: той самий біг → дубль
    RUN('h2', 18, 30, 5, HC),                                               // годинник: учора ввечері → окрема пробіжка, лишається
    RUN('h3', 50, 35, 7, HC), RUN('h4', 50, 34, 6.8, { ...HC, app: 'Strava' }),   // той самий біг з двох програм → лишається 7 км
    W('h5', 72, 50, { ...HC, title: 'Силове', day: 'H', hct: 70 }),          // силове з годинника
    W('m2', 71.5, 40, { title: 'Програма А', day: 'A', ex: [] }),           // моя програма в той самий час → силове з годинника — дубль
    W('h6', 74, 40, { ...HC, title: 'Ходьба', day: 'H', hct: 79 }),         // ходьба
  ].sort((a, b) => b.finished - a.finished);
  const { page, errors, ctx } = await openApp(browser, srv.url, { hash: 'hist', history });
  const card = page.locator('#app .glass', { hasText: 'Зайве з імпорту' });
  const t = await card.innerText();
  assert.match(t, /ходьба — 1, дублі — 3/, t);
  assert.match(t, /за часом перетинається з іншим[\s\S]*Два різні тренування одного дня — не дублі/);
  await card.locator('summary').click();
  const rows = await card.locator('[data-clk]').evaluateAll(b => b.map(x => x.dataset.clk + ': ' + x.innerText));
  const why = id => (rows.find(r => r.startsWith(id + ':')) || '');
  assert.match(why('h1'), /перетинається з твоїм записом/);
  assert.match(why('h4'), /дубль з іншої програми/);
  assert.match(why('h5'), /перетинається з твоїм записом/);
  assert.match(why('h6'), /ходьба/);
  assert.equal(why('h2'), '', 'вечірня пробіжка того ж дня — не дубль');
  assert.equal(why('h3'), '', 'з двох програм лишається з більшою дистанцією');
  await card.locator('[data-clgo]').click();
  const c = page.locator('[data-clgo]'); if (await c.count() && await c.isVisible()) await c.click();
  await page.waitForFunction(() => !/Зайве з імпорту/.test(document.querySelector('#app').innerText));
  assert.deepEqual((await hist(page)).map(w => w.id).sort(), ['h2', 'h3', 'm1', 'm2']);
  assert.deepEqual(errors, []);
  await ctx.close();
});
