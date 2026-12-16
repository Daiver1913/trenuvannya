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
  // п.86 варіант 2: усі 7 фігур в одному ряду, без гортання й без виходу за край
  const lg = await page.$$eval('.lgrp .lg', b => b.map(x => { const r = x.getBoundingClientRect(); return { t: Math.round(r.top), r: r.right, h: r.height }; }));
  assert.equal(lg.length, 7); assert.equal(new Set(lg.map(x => x.t)).size, 1, 'один ряд');
  assert.ok(Math.max(...lg.map(x => x.r)) <= 390 && Math.max(...lg.map(x => x.h)) < 110, 'вміщаються й низькі');
  const ids = secs.flatMap(s => s.ids), cur = await page.evaluate(() => Object.keys(__T.EX).filter(e => !__T.EX[e].old));
  assert.equal(new Set(ids).size, ids.length, 'жодна вправа не повторюється');
  assert.deepEqual(ids.slice().sort(), cur.slice().sort(), 'усі поточні вправи — у розділах');
  for (const s of secs) assert.equal(s.n, s.ids.length, `${s.k}: число в заголовку`);
  // порядок: фігури → пошук → снаряди → вправи
  const y = async s => (await page.locator(s).first().boundingBox()).y;
  assert.ok(await y('.lgrp') < await y('#libq') && await y('#libq') < await y('.lrows') && await y('.lrows') < await y('#libout'));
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

test('п.80, п.87: фільтр за важкістю (4 рівні, кілька разом) діє разом із м\'язом і снарядом; числа на кнопках = скільки вправ покаже', async () => {
  const { page, errors, ctx } = await openApp(browser, srv.url, { file: '_test.html', hash: 'lib', width: 390 });
  assert.equal(await page.locator('.lvzs .lvz').count(), 4);
  assert.equal(new Set(await page.$$eval('.lvzs .lvz', b => b.map(x => Math.round(x.getBoundingClientRect().top)))).size, 1, 'важкість — в один рядок');
  await page.locator('[data-libm="shoulders"]').click();
  await page.locator('[data-libe="kb"]').click();
  // рівень, де вправ найбільше (п.87: рівень залежить і від ваги з минулого разу, тож беремо з того, що показано)
  const cnt = async l => +(await page.locator(`[data-libv="${l}"] .lgn`).textContent()).replace('—', '0');
  const ns = []; for (const l of [1, 2, 3, 4]) ns.push(await cnt(l));
  const L = ns.indexOf(Math.max(...ns)) + 1, want = ns[L - 1];
  assert.ok(want > 0);
  await page.locator(`[data-libv="${L}"]`).click();
  let got = await page.$$eval('#libout [data-info]', b => b.map(x => x.dataset.info));
  assert.equal(got.length, want);
  const info = await page.evaluate(ids => ids.map(i => ({ i, l: __T.lvlOf(i), eq: __T.EX[i].eq, pr: __T.EX[i].pr })), got);
  for (const e of info) assert.ok(e.l === L && /^kb2?$/.test(e.eq) && e.pr.includes('shoulders'), e.i);
  assert.match(await page.locator('.lflt span').textContent(), new RegExp(`Плечі · Гиря · важкість ${L}`));
  const L2 = L === 4 ? 3 : L + 1;
  await page.locator(`[data-libv="${L2}"]`).click();
  got = await page.$$eval('#libout [data-info]', b => b.length);
  assert.equal(got, want + ns[L2 - 1], 'другий рівень додає свої вправи');
  assert.equal(await page.locator(`[data-libv="${L2}"]`).getAttribute('aria-pressed'), 'true');
  await page.locator('[data-libclr]').click();
  assert.equal(await page.locator('.lvz.on').count(), 0);
  assert.deepEqual(errors, []);
  await ctx.close();
});
