// Пункт 80 (16.12.2026, Daiver): «Вправи» — без вибору м'яза всі вправи розділами за м'язами (кожна один раз, за головним м'язом),
// розділи згортаються, у заголовку — кількість; пошук за назвою — між фігурами й снарядами.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer, launch, openApp } from './helpers.js';

let srv, browser;
before(async () => { srv = await startServer(); browser = await launch(); });
after(async () => { await browser?.close(); srv?.close(); });

test('п.80: розділи за м\'язами — кожна вправа рівно в одному розділі, число в заголовку = кількість карток', async () => {
  const { page, errors, ctx } = await openApp(browser, srv.url, { file: '_test.html', hash: 'lib', width: 390 });
  const secs = await page.$$eval('#libout .lsec', d => d.map(s => ({ k: s.dataset.libsec, n: +s.querySelector('summary .lgn').textContent, ids: [...s.querySelectorAll('[data-info]')].map(b => b.dataset.info) })));
  assert.ok(secs.length >= 5, 'кілька розділів');
  const ids = secs.flatMap(s => s.ids), cur = await page.evaluate(() => Object.keys(__T.EX).filter(e => !__T.EX[e].old));
  assert.equal(new Set(ids).size, ids.length, 'жодна вправа не повторюється');
  assert.deepEqual(ids.slice().sort(), cur.slice().sort(), 'усі поточні вправи — у розділах');
  for (const s of secs) assert.equal(s.n, s.ids.length, `${s.k}: число в заголовку`);
  // порядок: фігури → пошук → снаряди → вправи
  const y = async s => (await page.locator(s).first().boundingBox()).y;
  assert.ok(await y('.lgrp') < await y('#libq') && await y('#libq') < await y('.leqs') && await y('.leqs') < await y('#libout'));
  // згорнути розділ — картки ховаються, після перемальовування лишається згорнутим
  const k = secs[0].k;
  await page.locator(`.lsec[data-libsec="${k}"] > summary`).click();
  assert.equal(await page.locator(`.lsec[data-libsec="${k}"]`).evaluate(d => d.open), false);
  await page.locator('[data-tab="train"]').click(); await page.locator('[data-tab="lib"]').click();
  assert.equal(await page.locator(`.lsec[data-libsec="${k}"]`).evaluate(d => d.open), false, 'згорнутий розділ пам\'ятається');
  // з вибраним м'язом — без розділів
  await page.locator('[data-libm="chest"]').click();
  assert.equal(await page.locator('#libout .lsec').count(), 0);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('п.80: пошук за назвою фільтрує вправи, курсор лишається в полі, «Скинути» очищає', async () => {
  const { page, errors, ctx } = await openApp(browser, srv.url, { file: '_test.html', hash: 'lib', width: 390 });
  await page.locator('#libq').fill('жим');
  const got = await page.$$eval('#libout [data-info]', b => b.map(x => x.textContent));
  assert.ok(got.length > 0);
  for (const t of got) assert.match(t.toLowerCase(), /жим/);
  assert.equal(await page.evaluate(() => document.activeElement.id), 'libq', 'фокус не губиться');
  assert.match(await page.locator('.lflt span').textContent(), /«жим»/);
  await page.locator('#libq').fill('ззззз');
  assert.match(await page.locator('#libout').textContent(), /поки немає/);
  await page.locator('[data-libclr]').click();
  assert.equal(await page.locator('#libq').inputValue(), '');
  assert.ok(await page.locator('#libout .lsec').count() >= 5);
  assert.deepEqual(errors, []);
  await ctx.close();
});
