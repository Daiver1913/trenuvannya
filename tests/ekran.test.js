// Екран тренування (ZAVDANNYA.md, пункти 2, 5, 6, 7, 10) — вигадані дані.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer, launch, openApp, hist, tick, finishSess, tickOnly } from './helpers.js';

let srv, browser;
before(async () => { srv = await startServer(); browser = await launch(); });
after(async () => { await browser?.close(); srv?.close(); });
const cur = page => page.locator('#sheet .exnav [aria-current="true"]').innerText();

test('п.2: велика кнопка — «Наступна вправа», «Завершити програму» — у кінці й перепитує', async () => {
  const { page, errors, ctx } = await openApp(browser, srv.url);
  const n0 = (await hist(page)).length;
  await page.locator('.hero [data-start]').click();
  const nx = page.locator('#sheet .neo-btn');
  assert.equal(await nx.count(), 1);
  assert.match(await nx.innerText(), /НАСТУПНА ВПРАВА/);
  const fin = page.locator('#sheet [data-finish]');
  assert.equal(await fin.count(), 1, 'одна кнопка завершення');
  assert.match(await fin.innerText(), /ЗАВЕРШИТИ ПРОГРАМУ · 0\/24/);
  const [yn, yf] = await page.evaluate(() => [document.querySelector('#sheet .neo-btn').getBoundingClientRect().top, document.querySelector('#sheet [data-finish]').getBoundingClientRect().top]);
  assert.ok(yf > yn, '«Завершити програму» — нижче, у кінці списку');
  assert.ok(await page.evaluate(() => document.querySelector('#sheet [data-finish]').getBoundingClientRect().top > document.querySelector('#sheet .xl').getBoundingClientRect().bottom - 1), 'після «Залишилось вправ»');
  assert.match(await cur(page), /Віджимання/);
  await nx.click();
  assert.match(await cur(page), /Жим гирі/, 'перейшли на наступну вправу');
  await tick(page, 0);
  await fin.click();                                     // перше натискання — лише питає
  assert.match(await fin.innerText(), /ТОЧНО ЗАВЕРШИТИ\? ЗРОБЛЕНО 1 З 24/);
  assert.equal((await hist(page)).length, n0, 'нічого не збережено після одного натискання');
  assert.equal(await page.locator('#sheet .exnav').count(), 1, 'програма ще відкрита');
  await fin.click();
  await page.waitForSelector('#sheet :text("Зроблено")');
  assert.equal((await hist(page)).length, n0 + 1);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('п.2 і п.6: вправу завершено — картка замість спливаючого повідомлення, вкладка зелена; усе зроблено — «Завершити програму»', async () => {
  const { page, errors, ctx } = await openApp(browser, srv.url);
  await page.locator('.hero [data-start]').click();
  const n = await page.locator('#sheet [data-tick], #sheet [data-tick2$="|l"]').count();
  for (let i = 0; i < n; i++) await tick(page, i);
  const c = page.locator('#sheet .exdone');
  assert.equal(await c.count(), 1);
  assert.match(await c.innerText(), /Вправу завершено[\s\S]*\d+:\d\d/);
  assert.equal(await page.locator('#toast').isVisible(), false, 'без спливаючого повідомлення');
  assert.match(await page.locator('#sheet .exnav button').first().getAttribute('class'), /\bok\b/);
  const [yc, yn] = await page.evaluate(() => [document.querySelector('#sheet .exdone').getBoundingClientRect().bottom, document.querySelector('#sheet .neo-btn').getBoundingClientRect().top]);
  assert.ok(yc <= yn, 'картка над кнопкою «Наступна вправа»');
  // решта вправ — уся програма зроблена
  for (let e = 1; e < 5; e++) {
    await page.locator('#sheet .neo-btn').click();
    const k = await page.locator('#sheet [data-tick], #sheet [data-tick2$="|l"]').count();
    for (let i = 0; i < k; i++) await tick(page, i);
  }
  assert.equal(await page.locator('#sheet .neo-btn').innerText(), 'ЗАВЕРШИТИ ПРОГРАМУ');
  assert.equal(await page.locator('#sheet [data-finish]').count(), 1);
  assert.equal(await page.locator('#sheet .fin-btn').count(), 0);
  await finishSess(page);
  await page.waitForSelector('#sheet :text("Зроблено")');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('п.10: відпочинок свій для кожної вправи, запам’ятовується (і кнопкою, і ±15 під час відпочинку)', async () => {
  const { page, errors, ctx } = await openApp(browser, srv.url);
  await page.locator('[data-pick="A"]').click();   // «Груди, руки» (порада тепер залежить від готовності м’язів)
  await page.locator('.hero [data-start]').click();
  const rl = page.locator('#sheet [data-restlen]');
  assert.equal(await rl.innerText(), 'Відпочинок 90 с');
  await rl.click();
  assert.equal(await rl.innerText(), 'Відпочинок 120 с');
  await page.locator('#sheet [data-jump="1"]').first().click();
  assert.equal(await rl.innerText(), 'Відпочинок 90 с', 'інша вправа — свій час');
  await page.locator('#sheet [data-jump="0"]').first().click();
  assert.equal(await rl.innerText(), 'Відпочинок 120 с');
  await tickOnly(page, 0);
  assert.match(await page.locator('#rest').innerText(), /2:00[\s\S]*120 с для цієї вправи/);
  await page.locator('[data-rest="15"]').click();
  assert.match(await page.locator('#rest').innerText(), /135 с для цієї вправи/);
  assert.equal(await rl.innerText(), 'Відпочинок 135 с');
  await page.locator('[data-rest="0"]').click();
  await tickOnly(page, 1);
  assert.match(await page.locator('#rest').innerText(), /2:15/, 'наступний підхід цієї вправи — з новим часом');
  await page.locator('[data-rest="0"]').click();
  const p = await page.evaluate(() => JSON.parse(localStorage.getItem('gym2.prof')).restEx);
  assert.deepEqual(p, { decline_pushup: 135 });
  await page.reload(); await page.waitForSelector('#app .topbar');
  await page.locator('[data-resume], .hero [data-start]').first().click();
  assert.equal(await page.locator('#sheet [data-restlen]').innerText(), 'Відпочинок 135 с', 'після перезапуску');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('п.5: вага гирі — панель плиток у стилі застосунку замість системного списку', async () => {
  const { page, errors, ctx } = await openApp(browser, srv.url);
  await page.locator('.hero [data-start]').click();
  await page.locator('#sheet [data-jump="1"]').first().click();
  assert.equal(await page.locator('#sheet select').count(), 0, 'системного списку немає');
  const wb = page.locator('#sheet [data-wp="0"]');
  const was = await wb.innerText();
  await wb.click();
  const pan = page.locator('#sheet .wpanel');
  assert.equal(await pan.isVisible(), true);
  const tiles = pan.locator('.wt');
  assert.ok(await tiles.count() >= 3);
  assert.equal(await pan.locator('.wt.on').count(), 1, 'поточна вага підсвічена');
  const b = await pan.boundingBox();
  assert.ok(b.y + b.height <= 900 && b.y >= 0, 'панель на екрані');
  const other = pan.locator('.wt:not(.on)').first();
  const want = (await other.locator('b').innerText()).replace(/\s+/g, ' ').trim();
  await other.click();
  assert.equal(await pan.count(), 0, 'панель закрилась одним дотиком');
  assert.notEqual(await wb.innerText(), was);
  assert.match(await wb.innerText(), new RegExp('^' + want.split(' ')[0] + ' кг'));
  const s = await page.evaluate(() => JSON.parse(localStorage.getItem('gym2.sess')).ex[1].sets[0]);
  assert.equal(String(s.w), want.split(' ')[0]);
  await page.locator('#sheet [data-wp="1"]').click();
  await page.locator('#sheet .wpbg').click({ position: { x: 10, y: 10 } });
  assert.equal(await page.locator('#sheet .wpanel').count(), 0, 'закривається дотиком повз панель');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('п.7: «Розгинання з-за голови» — сидячи на лавці', async () => {
  const { page, ctx } = await openApp(browser, srv.url);
  await page.locator('.hero [data-start]').click();
  await page.locator('#sheet [data-jump="2"]').first().click();
  const t = await page.locator('#sheet').innerText();
  assert.match(t, /Розгинання з-за голови однією рукою сидячи/);
  assert.match(t, /Початок: Сидячи на лавці/);
  assert.doesNotMatch(t, /Стоячи/);
  await ctx.close();
});
