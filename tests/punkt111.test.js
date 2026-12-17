// п.111 (17.12.2026, Daiver): дотик на вагу — одразу ручне введення; 4 найчастіші ваги цієї вправи; поле «Інша вага» прибрано. Вигадані дані.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer, launch, openApp } from './helpers.js';
import { NOW } from './fixtures/history.js';

let srv, browser;
before(async () => { srv = await startServer(); browser = await launch(); });
after(async () => { await browser?.close(); srv?.close(); });
const T = Date.parse(NOW), H = 36e5;
const W = (id, agoH, sets) => ({ id, title: 'Вільна програма', day: 'F', started: T - agoH * H - 1800e3, finished: T - agoH * H, dur: 1800, volume: 0, ex: [{ id: 'clean_press', sets }] });
const S = (w, n) => Array.from({ length: n }, () => ({ w, k: String(w), r: 8 }));

test('ручне введення одразу, 4 найчастіші за історією, решта — згорнута; «Іншої ваги» немає', async () => {
  const history = [W('a', 30, [...S(20, 2), ...S(24, 1)]), W('b', 60, [...S(20, 3), ...S(28, 2), ...S(12, 1)]), W('c', 90, S(16, 1))];
  const { page, errors, ctx } = await openApp(browser, srv.url, { history, profile: { name: 'Т', bkr: 'off', kb: [8, 12, 16, 20, 24, 28, 32] } });
  await page.locator('.hero [data-start]').click();
  await page.locator('#sheet .hs [data-add]').first().click();
  await page.locator('[data-addex="clean_press"]').first().click();
  await page.locator('#sheet [data-wp="0"]').click();
  await page.locator('#sheet .wpanel').waitFor();
  assert.ok(await page.locator('#wox').evaluate(el => el === document.activeElement), 'поле ваги в фокусі — клавіатура одразу');
  assert.equal(await page.locator('#wox').getAttribute('inputmode'), 'decimal');
  assert.equal(await page.locator('#wox').inputValue(), '20', 'поточна вага в полі');
  assert.doesNotMatch(await page.locator('#sheet .wpanel').innerText(), /Інша вага/);
  const pop = await page.locator('#sheet .wpop .wt b').allInnerTexts();
  assert.deepEqual(pop.map(t => parseFloat(t)), [20, 28, 12, 16], 'за кількістю підходів: 20×5, 28×2, далі по 1 — легша перша');
  assert.equal(await page.locator('#sheet .wall').evaluate(d => d.open), false, 'решта обладнання згорнута');
  await page.locator('#wox').fill('22,5');
  await page.locator('#wox').press('Enter');
  await page.locator('#sheet .wpanel').waitFor({ state: 'detached' });
  const s = await page.evaluate(() => JSON.parse(localStorage.getItem('gym2.sess')).ex.at(-1).sets[0]);
  assert.equal(s.w, 22.5);
  assert.deepEqual(errors, []);
  await ctx.close();
});
