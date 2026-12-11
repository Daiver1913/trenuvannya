// Пункт 3 (ZAVDANNYA.md): продовжити випадково завершену програму — один запис, не два. Вигадані дані.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer, launch, openApp, hist, tick, finishSess } from './helpers.js';
import { NOW } from './fixtures/history.js';

let srv, browser;
before(async () => { srv = await startServer(); browser = await launch(); });
after(async () => { await browser?.close(); srv?.close(); });

test('п.3: «Продовжити» — зроблені підходи на місці, після завершення один запис з усіма підходами, перерва в час не йде', async () => {
  const { page, errors, ctx } = await openApp(browser, srv.url);
  const t0 = Date.parse(NOW), ids0 = new Set((await hist(page)).map(w => w.id)), n0 = ids0.size;
  await page.locator('.hero [data-start]').click();
  await page.clock.setFixedTime(new Date(t0 + 60e3)); await tick(page, 0);
  await page.clock.setFixedTime(new Date(t0 + 120e3)); await tick(page, 1);
  await page.clock.setFixedTime(new Date(t0 + 150e3));
  await finishSess(page);                                   // «випадково» завершив після 2 підходів
  await page.locator('#sheet [data-close]').click();
  const h1 = await hist(page), w1 = h1.find(w => !ids0.has(w.id));
  assert.equal(h1.length, n0 + 1);
  assert.equal(w1.dur, 150);
  // через годину — продовжити з головної
  await page.clock.setFixedTime(new Date(t0 + 3600e3));
  await page.evaluate(() => { location.hash = 'hist'; location.hash = 'train'; });
  const c = page.locator('.hero [data-cont]');
  assert.match(await c.innerText(), /Продовжити «Груди, руки»/);
  await c.click();
  assert.match(await page.locator('#sheet').innerText(), /2 з 24 підходів/, 'зроблені підходи на місці');
  assert.equal(await page.locator('#sheet .set.done').count(), 2);
  await page.clock.setFixedTime(new Date(t0 + 3600e3 + 60e3)); await tick(page, 2);
  await page.clock.setFixedTime(new Date(t0 + 3600e3 + 90e3));
  await finishSess(page);
  await page.waitForSelector('#sheet :text("Зроблено")');
  const h2 = await hist(page);
  assert.equal(h2.length, n0 + 1, 'один запис, а не два');
  const w2 = h2.find(w => w.id === w1.id);
  assert.ok(w2, 'той самий запис оновлено');
  assert.equal(w2.ex[0].sets.length, 3, 'усі три підходи');
  assert.equal(w2.dur, 150 + 90, 'година перерви в загальний час не пішла');
  assert.deepEqual(w2.ex[0].sets.map(s => s.at), [60, 120, 210]);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('п.3: «Продовжити» є в Історії лише для сьогоднішніх записів', async () => {
  const { page, ctx } = await openApp(browser, srv.url, { hash: 'hist' });
  assert.equal(await page.locator('[data-cont]').count(), 0, 'старі записи не продовжуються');
  await ctx.close();
});

test('«+ Вправа» під час тренування справді додає вправу (не міняє програму на головній)', async () => {
  const { page, errors, ctx } = await openApp(browser, srv.url);
  await page.locator('.hero [data-start]').click();
  const n = await page.locator('#sheet .exnav button').count();
  await page.locator('#sheet .hs [data-add]').click();
  const first = page.locator('#picker [data-addex]').first();
  const id = await first.getAttribute('data-addex');
  await first.click();
  assert.equal(await page.locator('#sheet .exnav button').count(), n + 1);
  assert.equal(await page.evaluate(() => JSON.parse(localStorage.getItem('gym2.sess')).ex.at(-1).id), id);
  assert.equal(await page.evaluate(() => localStorage.getItem('gym2.pick')), null, 'вибір програми не зачеплено');
  assert.deepEqual(errors, []);
  await ctx.close();
});
