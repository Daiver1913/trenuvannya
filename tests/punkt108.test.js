// п.108 (17.12.2026, Daiver): вибраний відсоток «Як почуваються м'язи» підсвічений і тримається до завершення програми —
// після «Почати», згортання й перезапуску застосунку; після «Завершити» — новий день оцінок. Вигадані дані.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer, launch, openApp, tick, finishSess } from './helpers.js';
import { NOW } from './fixtures/history.js';

let srv, browser;
before(async () => { srv = await startServer(); browser = await launch(); });
after(async () => { await browser?.close(); srv?.close(); });
const T = Date.parse(NOW);
const on = page => page.locator('.hero [data-feel][aria-pressed="true"]').evaluateAll(a => a.map(b => b.dataset.feel));

test('оцінка тримається після «Почати», згортання й перезапуску; після «Завершити» — знята', async () => {
  const { page, errors, ctx } = await openApp(browser, srv.url);
  const b = page.locator('.hero [data-feel$="|3"]');
  const k = (await b.getAttribute('data-feel')).split('|')[0];
  await b.click();
  assert.deepEqual(await on(page), [k + '|3']);
  await page.clock.setFixedTime(new Date(T + 120e3));           // почав через 2 хв після оцінки
  await page.locator('.hero [data-start]').click();
  await page.clock.setFixedTime(new Date(T + 300e3)); await tick(page, 0);
  await page.click('#sheet [data-pause]');
  assert.deepEqual(await on(page), [k + '|3'], 'після «Почати» й згортання — підсвічена');
  await page.reload(); await page.locator('.hero').waitFor();
  assert.deepEqual(await on(page), [k + '|3'], 'після перезапуску — підсвічена');
  await page.locator('.hero [data-cont], .hero [data-start]').first().click();
  await page.clock.setFixedTime(new Date(T + 400e3));
  await finishSess(page);
  await page.locator('#sheet [data-close]').click();
  assert.deepEqual(await on(page), [], 'після «Завершити» — оцінки немає');
  assert.deepEqual(errors, []);
  await ctx.close();
});
