// п.105 (17.12.2026, Daiver): руханка перед програмою увімкнена за замовчуванням (5 хв); 50 простих вправ на вибір,
// 9 базових — як було. Одноразова міграція: збережене «0» стає 5 хв. Вигадані дані.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer, launch, openApp } from './helpers.js';

let srv, browser;
before(async () => { srv = await startServer(); browser = await launch(); });
after(async () => { await browser?.close(); srv?.close(); });
const prof = page => page.evaluate(() => JSON.parse(localStorage.getItem('gym2.prof') || '{}'));

test('за замовчуванням руханка 5 хв і 9 базових вправ перед програмою', async () => {
  const { page, errors, ctx } = await openApp(browser, srv.url, { hash: 'train', wu0: false });
  await page.locator('.hero [data-start]').click();
  await page.locator('#wuov').waitFor();
  assert.match(await page.locator('#wuov .wut').innerText(), /^(5:00|4:5\d)$/);
  assert.equal(await page.locator('#wuov .wul li').count(), 9);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('міграція: старе «без руханки» один раз стає 5 хв, а новий вибір 0 лишається', async () => {
  const { page, errors, ctx } = await openApp(browser, srv.url, { hash: 'nal', wu0: false, profile: { name: 'Тест', bkr: 'off', wu: 0 } });
  assert.match(await page.locator('[data-nrow="wu"] .nv').innerText(), /^5 хв$/);
  await page.locator('[data-nrow="wu"] summary').click();
  await page.locator('[data-nrow="wu"] [data-pset="wu|0"]').click();
  const p = await prof(page);
  assert.equal(+p.wu, 0); assert.equal(p.wuv, 1);
  await page.reload(); await page.waitForSelector('#app .topbar, #app .top');
  assert.match(await page.locator('[data-nrow="wu"] .nv').innerText(), /без руханки/, 'після міграції вибір «0» зберігається');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('вибір вправ: 50 варіантів у групах, перемикання, руханка показує лише вибрані, «Як було» повертає 9', async () => {
  const { page, errors, ctx } = await openApp(browser, srv.url, { file: '_test.html', hash: 'nal', profile: { name: 'Тест', bkr: 'off', wu: 3 } });
  await page.locator('[data-nrow="wu"] summary').click();
  assert.equal(await page.locator('#app [data-wux]').count(), 50);
  assert.equal(await page.locator('#app .wuxg').count(), 6);
  assert.equal(await page.locator('#app [data-wux][aria-pressed=true]').count(), 9);
  await page.locator('#app [data-wux="jog"]').click();
  assert.equal((await prof(page)).wux.length, 8);
  const off = await page.locator('#app [data-wux][aria-pressed=false]').first().getAttribute('data-wux');
  await page.locator(`#app [data-wux="${off}"]`).click();
  const p = await prof(page);
  assert.equal(p.wux.length, 9); assert.ok(p.wux.includes(off)); assert.ok(!p.wux.includes('jog'));
  await page.locator('#app [data-wuxdef]').click();
  assert.equal((await prof(page)).wux.length, 9); assert.ok((await prof(page)).wux.includes('jog'));
  assert.equal(await page.locator('#app [data-wux][aria-pressed=true]').count(), 9);
  await page.locator('#app [data-wux="jog"]').click();
  await page.evaluate(() => { location.hash = 'train'; }); await page.waitForTimeout(150);
  await page.locator('.hero [data-start]').click();
  await page.locator('#wuov').waitFor();
  assert.equal(await page.locator('#wuov .wul li').count(), 8);
  assert.ok(!(await page.locator('#wuov .wul').innerText()).includes('Легкий біг на місці'), 'знята вправа не показується');
  assert.deepEqual(errors, []);
  await ctx.close();
});
