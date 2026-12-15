// Пункт 8 (ZAVDANNYA.md): м'язи не на кожній вправі, а помітно в кінці програми — вигадані дані.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer, launch, openApp, tick, finishSess } from './helpers.js';

let srv, browser;
before(async () => { srv = await startServer(); browser = await launch(); });
after(async () => { await browser?.close(); srv?.close(); });

test('п.8: на екрані вправи немає м’язів (підказки лишились), у кінці — окрема картка «Навантаження на м’язи» першою', async () => {
  const { page, errors, ctx } = await openApp(browser, srv.url);
  await page.locator('.hero [data-start]').click();
  const sh = page.locator('#sheet');
  const t1 = await sh.innerText();
  assert.doesNotMatch(t1, /Робочі м['’]язи/, 'на екрані вправи немає «Робочі м’язи»');
  assert.equal(await sh.locator('.mchips').count(), 0, 'немає плашок м’язів');
  assert.match(t1, /Початок:[\s\S]*Кінець:/, 'підказки «Початок / Кінець» лишились');
  await sh.locator('[data-jump="1"]').first().click();
  assert.equal(await sh.locator('.mchips').count(), 0, 'і на іншій вправі теж');
  await sh.locator('[data-jump="0"]').first().click();
  await tick(page, 0); await tick(page, 1);
  await finishSess(page);
  await page.waitForSelector('#sheet .mus');
  const cards = await sh.locator('.ins h3').allInnerTexts();
  assert.deepEqual(cards.map(s => s.trim()), ["Навантаження на м'язи", 'Аналіз програми'], 'м’язи — окрема картка перед аналізом');
  assert.equal(await sh.locator('.mus .afig').count(), 2, 'п.72: дві фігури з м’язами — спереду й ззаду');
  assert.ok(await sh.locator('.mus .mrow').count() >= 1, 'смужки навантаження є');
  assert.doesNotMatch(await sh.locator('.ins:not(.mus)').innerText(), /Навантаження на м/, 'в аналізі не повторюється');
  const y = await page.evaluate(() => [document.querySelector('#sheet .mus').getBoundingClientRect().top, document.querySelector('#sheet .ins:not(.mus)').getBoundingClientRect().top]);
  assert.ok(y[0] < y[1]);
  assert.deepEqual(errors, []);
  await ctx.close();
});
