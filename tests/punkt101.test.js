// Пункт 101 (ZAVDANNYA.md; Daiver, 17.12.2026): розмір тексту — «Малий / Звичайний / Великий» в одному рядку;
// початок тижня — «Понеділок / Неділя / На вибір», на вибір — будь-який день (кнопки днів у стилі застосунку).
// У картці «Знайомство» немає рядка «Обмеження». Вигадані дані.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer, launch, openApp } from './helpers.js';

let srv, browser;
before(async () => { srv = await startServer(); browser = await launch(); });
after(async () => { await browser?.close(); srv?.close(); });

const rows = (page, sel) => page.locator(sel).evaluateAll(a => new Set(a.map(b => Math.round(b.getBoundingClientRect().top))).size);

test('п.101: три розміри тексту в одному рядку; «Малий» зменшує, «Великий» збільшує', async () => {
  const { page, errors, ctx } = await openApp(browser, srv.url, { file: '_test.html', hash: 'nal', width: 360 });
  await page.locator('[data-nrow="fs"] summary').click();
  const b = page.locator('[data-nrow="fs"] [data-pset^="fs|"]');
  assert.deepEqual(await b.allInnerTexts(), ['Малий', 'Звичайний', 'Великий']);
  assert.equal(await rows(page, '[data-nrow="fs"] [data-pset^="fs|"]'), 1, 'в одному рядку');
  const z = () => page.evaluate(() => getComputedStyle(document.querySelector('#app')).zoom);
  assert.equal(await z(), '1');
  await page.locator('[data-pset="fs|s"]').click();
  assert.equal(await page.evaluate(() => document.documentElement.classList.contains('small')), true);
  assert.ok(+await z() < 1, 'малий');
  assert.match(await page.locator('[data-nrow="fs"] .nv').innerText(), /малий/);
  await page.locator('[data-pset="fs|l"]').click();
  assert.ok(+await z() > 1, 'великий');
  assert.equal(await page.evaluate(() => document.documentElement.classList.contains('small')), false);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('п.101: початок тижня «На вибір» — будь-який день; тиждень і календар рахуються з нього', async () => {
  const { page, errors, ctx } = await openApp(browser, srv.url, { file: '_test.html', hash: 'nal', width: 360 });
  await page.locator('[data-nrow="wk"] summary').click();
  assert.deepEqual(await page.locator('[data-nrow="wk"] [data-pset^="wk|"]').allInnerTexts(), ['Понеділок', 'Неділя', 'На вибір']);
  assert.equal(await rows(page, '[data-nrow="wk"] [data-pset^="wk|"]'), 1);
  assert.equal(await page.locator('[data-pset^="wkd|"]').count(), 0, 'дні — лише для «На вибір»');
  await page.locator('[data-pset="wk|any"]').click();
  const d = page.locator('[data-pset^="wkd|"]');
  assert.deepEqual(await d.allInnerTexts(), ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Нд']);
  assert.equal(await rows(page, '[data-pset^="wkd|"]'), 1, 'сім днів в одному рядку');
  await page.locator('[data-pset="wkd|3"]').click();
  assert.match(await page.locator('[data-nrow="wk"] .nv').innerText(), /середа/);
  assert.equal(await page.locator('[data-pset="wkd|3"]').getAttribute('aria-pressed'), 'true');
  // тиждень починається в середу: план місяця і календар
  const r = await page.evaluate(() => window.__T.monthPlan(Date.now()).seg.map(w => new Date(w.a).getDay()));
  assert.ok(r.length >= 4 && r.slice(1).every(x => x === 3), `тижні з середи: ${r}`);
  await page.evaluate(() => { location.hash = 'hist'; }); await page.waitForTimeout(100);
  await page.evaluate(() => { location.hash = 'train'; }); await page.waitForTimeout(150);
  const wd = await page.locator('.cg .wd').allInnerTexts();
  assert.ok(wd.length >= 7, 'календар є');
  assert.deepEqual(wd.slice(0, 7), ['Ср', 'Чт', 'Пт', 'Сб', 'Нд', 'Пн', 'Вт']);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('п.101: резервна копія зберігає початок тижня; у «Знайомстві» немає «Обмеження»', async () => {
  const { page, errors, ctx } = await openApp(browser, srv.url, { file: '_test.html', hash: 'nal' });
  const p = await page.evaluate(() => window.__T.SAN({ v: 2, workouts: [], profile: { wk: 'any', wkd: 5, fs: 's' } }).profile);
  assert.equal(p.wk, 'any'); assert.equal(p.wkd, 5); assert.equal(p.fs, 's');
  assert.doesNotMatch(await page.locator('#app').innerText(), /Обмеження/);
  assert.deepEqual(errors, []);
  await ctx.close();
});
