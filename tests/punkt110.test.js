// п.110 (17.12.2026, Daiver): «було» у підходах. (1) Інша вага, ніж минулого разу, — під повторами «було —» (Daiver: «якщо нова вага —
// прочерк»); повернув стару вагу — знову повтори. (2) «Продовжити» програму: «було» — з попереднього тренування, а не з самого себе. Вигадані дані.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer, launch, openApp, tick, finishSess } from './helpers.js';
import { NOW } from './fixtures/history.js';

let srv, browser;
before(async () => { srv = await startServer(); browser = await launch(); });
after(async () => { await browser?.close(); srv?.close(); });
const T = Date.parse(NOW), H = 36e5;
const W = (id, agoH, ex) => ({ id, title: 'Вільна програма', day: 'F', started: T - agoH * H - 1800e3, finished: T - agoH * H, dur: 1800, volume: 0, ex });
const was = (page, i) => page.locator('#sheet .set').nth(i).locator('.rv small').innerText();
const wasW = page => page.locator('#sheet .set').first().locator('.cw small');

test('інша вага — «було —» під повторами; повернув вагу — знову повтори', async () => {
  const { page, errors, ctx } = await openApp(browser, srv.url, { history: [W('a', 30, [{ id: 'clean_press', sets: [{ w: 32, k: '32', r: 26 }, { w: 24, k: '24', r: 20 }] }])] });
  await page.locator('.hero [data-start]').click();
  await page.locator('#sheet .hs [data-add]').first().click();
  await page.locator('[data-addex="clean_press"]').first().click();
  await page.locator('#sheet .set').first().waitFor();
  assert.equal(await was(page, 0), 'було 26');
  assert.equal(await was(page, 1), 'було 20');
  assert.equal(await wasW(page).count(), 0, 'вага та сама — «було» під вагою немає');
  await page.click('#sheet [data-wp="0"]');
  await page.evaluate(() => document.querySelectorAll('.wpanel details').forEach(d => { d.open = true; }));
  await page.click('[data-wsel="0|24|24"]');
  assert.equal(await was(page, 0), 'було —', 'нова вага — прочерк');
  assert.equal(await wasW(page).innerText(), 'було 32');
  assert.equal(await was(page, 1), 'було 20', 'інші підходи не змінились');
  await page.click('#sheet [data-wp="0"]');
  await page.evaluate(() => document.querySelectorAll('.wpanel details').forEach(d => { d.open = true; }));
  await page.click('[data-wsel="0|32|32"]');
  assert.equal(await was(page, 0), 'було 26', 'повернув вагу — знову повтори');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('«Продовжити» після «Завершити»: «було» — з минулого тренування, а не з цього ж', async () => {
  const { page, errors, ctx } = await openApp(browser, srv.url);
  await page.locator('.hero [data-start]').click();
  const before0 = await was(page, 0);
  await page.fill('#r0', '41'); await page.locator('#r0').dispatchEvent('input');
  await page.clock.setFixedTime(new Date(T + 60e3)); await tick(page, 0);
  await page.clock.setFixedTime(new Date(T + 90e3));
  await finishSess(page);
  await page.locator('#sheet [data-close]').click();
  await page.clock.setFixedTime(new Date(T + 600e3));
  await page.evaluate(() => { location.hash = 'hist'; location.hash = 'train'; });
  await page.locator('.hero [data-cont]').click();
  await page.locator('#sheet .set').first().waitFor();
  assert.equal(await page.locator('#sheet #r0').inputValue(), '41');
  assert.equal(await was(page, 0), before0, '«було» — як до цього тренування, не 41');
  assert.deepEqual(errors, []);
  await ctx.close();
});
