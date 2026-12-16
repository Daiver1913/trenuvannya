// Меню ☰ (16.12.2026, Daiver): нові сторінки — «Загальні», «Нагадування» (кілька, свій час і дні), «Резервна копія й оновлення»,
// «Часті питання», «Про застосунок»; Руханка перед тренуванням замість відліку; вибір часу «як годинник». Вигадані дані.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer, launch, openApp } from './helpers.js';

let srv, browser;
before(async () => { srv = await startServer(); browser = await launch(); });
after(async () => { await browser?.close(); srv?.close(); });
const prof = page => page.evaluate(() => JSON.parse(localStorage.getItem('gym2.prof') || '{}'));

test('нагадування: додати, вибрати час годинником (години, потім хвилини), дні, вимкнути, видалити з підтвердженням', async () => {
  const { page, errors, ctx } = await openApp(browser, srv.url, { hash: 'rmd' });
  await page.click('[data-rmadd]');
  let p = await prof(page);
  assert.equal(p.rmds.length, 1);
  const id = p.rmds[0].id;
  await page.click(`[data-rmt="${id}"]`);
  await page.click('#selp [data-tmh="6"]');
  assert.equal(await page.locator('#selp [data-tmmode="m"]').getAttribute('aria-pressed'), 'true', 'після години — хвилини');
  await page.click('#selp [data-tmm="45"]');
  await page.click('#selp [data-tmok]');
  assert.equal((await prof(page)).rmds[0].t, '06:45');
  assert.match(await page.locator(`[data-rmt="${id}"]`).innerText(), /06:45/);
  const d0 = (await prof(page)).rmds[0].d.length;
  await page.locator(`[data-rmday^="${id}|"]`).first().click();
  assert.equal((await prof(page)).rmds[0].d.length, d0 - 1, 'день знято');
  await page.click(`[data-rmon="${id}"]`);
  assert.equal((await prof(page)).rmds[0].on, false);
  await page.click(`[data-rmdel="${id}"]`);
  assert.equal((await prof(page)).rmds.length, 1, 'перше натискання лише питає');
  await page.click(`[data-rmdel="${id}"]`);
  assert.equal((await prof(page)).rmds.length, 0);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('Руханка: перед тренуванням свій таймер і список; «Пропустити» починає тренування; 0 хв — одразу', async () => {
  for (const wu of [3, 0]) {
    const { page, errors, ctx } = await openApp(browser, srv.url, { hash: 'train', profile: { name: 'Тест', bkr: 'off', wu } });
    await page.locator('.hero [data-start]').click();
    if (wu) {
      await page.locator('#wuov').waitFor();
      assert.match(await page.locator('#wuov .wut').innerText(), /^(3:00|2:5\d)$/);
      assert.ok(await page.locator('#wuov .wul li').count() >= 5);
      await page.click('#wuov [data-wuskip]');
    }
    assert.equal(await page.locator('#wuov').count(), 0);
    await page.waitForFunction(() => (JSON.parse(localStorage.getItem('gym2.sess') || 'null')?.started || 0) > 0);
    assert.deepEqual(errors, []);
    await ctx.close();
  }
});

test('Часті питання: три групи, багато питань, перше відкрите; «Про застосунок» — політика й застереження', async () => {
  const { page, errors, ctx } = await openApp(browser, srv.url, { hash: 'faq' });
  assert.equal(await page.locator('#app h3.faqg').count(), 3);
  assert.ok(await page.locator('#app details.faq').count() >= 15);
  assert.deepEqual(await page.locator('#app details.faq').evaluateAll(a => a.slice(0, 2).map(d => d.open)), [true, false]);
  await page.evaluate(() => { location.hash = 'about'; }); await page.waitForTimeout(120);
  assert.equal(await page.locator('#app a.plink').count(), 1);
  assert.match(await page.locator('#medinfo').innerText(), /не є медичним виробом/);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('«Оцінити нас»: посилання на сторінку застосунку в Google Play (не вікно відгуку — так радить Google); у версії для Claude пункту немає', async () => {
  for (const [file, n] of [['index.html', 1], ['www/index.html', 1], ['dist/claude.html', 0]]) {
    const { page, errors, ctx } = await openApp(browser, srv.url, { file });
    await page.locator('#app [data-menu]').click();
    const a = page.locator('#menu a.mitem[data-mrate]');
    assert.equal(await a.count(), n, file);
    if (n) {
      assert.equal(await a.getAttribute('href'), 'https://play.google.com/store/apps/details?id=com.trenuvannya.app');
      assert.match(await a.innerText(), /Оцінити нас/);
      const box = await a.boundingBox(); assert.ok(box.height >= 47.5, `висота ${box.height}`);
    }
    assert.deepEqual(errors, [], file);
    await ctx.close();
  }
});
