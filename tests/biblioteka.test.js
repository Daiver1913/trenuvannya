// Пункт 76 (16.12.2026, Daiver): «Бібліотека» — зверху фігури з підсвіченими групами м'язів, нижче снаряди (штанга, гантелі,
// гиря, тренажер — великими, решта списком); натиск — лише вправи цієї групи (за головними м'язами) або на цьому снаряді.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer, launch, openApp } from './helpers.js';

let srv, browser;
before(async () => { srv = await startServer(); browser = await launch(); });
after(async () => { await browser?.close(); srv?.close(); });

const cards = page => page.$$eval('#app .lib [data-info]', b => b.map(x => x.dataset.info));
const ex = (page, ids) => page.evaluate(ids => ids.map(i => ({ id: i, pr: __T.EX[i].pr, eq: __T.EX[i].eq })), ids);

test('п.76: у застосунку — 7 бірюзових фігур груп м\'язів, 4 головні снаряди і список інших', async () => {
  const { page, errors, ctx } = await openApp(browser, srv.url, { file: 'www/index.html', hash: 'lib', width: 390 });
  assert.equal(await page.locator('.lgrp .lg').count(), 7, '7 груп м\'язів');
  assert.equal(await page.locator('.lgrp .lg .hfig').count(), 7, 'у кожній — бірюзова фігура');
  assert.equal(await page.locator('[data-libm="chest"] image[mask]').count(), 1, 'на «Груди» світяться лише груди');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('п.76: фігури м\'язів і снаряди фільтрують вправи; повторний натиск і «Скинути» знімають фільтр', async () => {
  const { page, errors, ctx } = await openApp(browser, srv.url, { file: '_test.html', hash: 'lib', width: 390 });
  const all = await cards(page);
  assert.deepEqual(await page.$$eval('.lrows .lmain b', b => b.map(x => x.textContent)), ['Штанга', 'Гантелі', 'Гиря', 'Тренажер']);
  assert.ok(await page.locator('.lrows .lrow').count() >= 5, 'інші снаряди — списком');

  await page.locator('[data-libm="chest"]').click();
  let got = await cards(page);
  assert.ok(got.length > 0 && got.length < all.length);
  for (const e of await ex(page, got)) assert.ok(e.pr.includes('chest'), `${e.id}: груди — головний м'яз`);
  assert.equal(await page.locator('[data-libm="chest"]').getAttribute('aria-pressed'), 'true');
  const n = await page.locator('[data-libm="chest"] .lgn').textContent();
  assert.equal(+n, got.length, 'число на фігурі = скільки вправ показано');

  await page.locator('[data-libe="kb"]').click();
  got = await cards(page);
  for (const e of await ex(page, got)) assert.ok(e.pr.includes('chest') && /^kb2?$/.test(e.eq), `${e.id}: груди і гиря`);

  await page.locator('[data-libm="chest"]').click();
  got = await cards(page);
  const kbAll = await page.evaluate(() => Object.keys(__T.EX).filter(i => /^kb2?$/.test(__T.EX[i].eq)));
  assert.deepEqual(got.slice().sort(), kbAll.sort(), '«Гиря» — усі вправи з гирею, і з двома гирями теж');
  await page.locator('[data-libclr]').click();
  assert.deepEqual(await cards(page), all, 'скинуто — усі вправи');

  await page.locator('[data-libe="bb"]').click();
  assert.equal((await cards(page)).length, 0);
  assert.match(await page.locator('#app').textContent(), /вправ поки немає/);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('п.76: у версії для Claude замість фігур Gemini — стара фігура; помилок немає', async () => {
  const { page, errors, ctx } = await openApp(browser, srv.url, { file: 'dist/claude.html', hash: 'lib', width: 390 });
  assert.equal(await page.locator('.lgrp .lg .afig').count(), 7);
  assert.equal(await page.locator('.lgrp .hfig').count(), 0);
  await page.locator('[data-libm="legs"]').click();
  assert.ok((await cards(page)).length > 0);
  assert.deepEqual(errors, []);
  await ctx.close();
});
