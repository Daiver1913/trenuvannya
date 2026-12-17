// Пункт 32 (ZAVDANNYA.md), частини 1–3: рівень важкості кожної вправи, «Як виконувати» і «Як робити правильно».
// Дані — у src/js/01b-tekhnika.js; показ — у бібліотеці (мітка біля назви), на екрані вправи й під час тренування.
// Вигадані дані.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer, launch, openApp } from './helpers.js';

let srv, browser;
before(async () => { srv = await startServer(); browser = await launch(); });
after(async () => { await browser?.close(); srv?.close(); });

test('п.32: у кожної вправи (крім бігу) є базовий рівень 1–3, 3–5 кроків і 2–4 поради', async () => {
  const { page, errors, ctx } = await openApp(browser, srv.url, { file: '_test.html' });
  const r = await page.evaluate(() => { const { EX, TECH } = window.__T; return { ex: Object.keys(EX), tech: TECH }; });
  const need = r.ex.filter(e => e !== 'run');
  assert.ok(need.length >= 30);
  assert.deepEqual(need.filter(e => !r.tech[e]), [], 'немає вправ без даних');
  assert.deepEqual(Object.keys(r.tech).filter(e => !need.includes(e)), [], 'немає зайвих (і бігу)');
  for (const e of need) {
    const t = r.tech[e];
    assert.ok([1, 2, 3].includes(t.l), `${e}: рівень ${t.l}`);
    assert.ok(t.k.length >= 3 && t.k.length <= 5, `${e}: кроків ${t.k.length}`);
    assert.ok(t.p.length >= 2 && t.p.length <= 4, `${e}: порад ${t.p.length}`);
    for (const s of [...t.k, ...t.p]) assert.ok(typeof s === 'string' && s.trim().length > 8 && !/[<>]/.test(s), `${e}: «${s}»`);
    assert.ok(t.k.some(s => /вдих|видих|дихай/i.test(s)), `${e}: у кроках є дихання`);
  }
  for (const l of [1, 2, 3]) assert.ok(need.some(e => r.tech[e].l === l), `є вправи рівня ${l}`);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('п.32: у бібліотеці мітка важкості біля назви кожної вправи (у бігу — немає)', async () => {
  const { page, errors, ctx } = await openApp(browser, srv.url, { file: '_test.html', hash: 'lib' });
  const cards = await page.locator('#app .card').evaluateAll(a => a.map(c => ({ id: c.dataset.info, lv: c.querySelector('.vzl')?.dataset.lv || '',
    on: c.querySelectorAll('.vzl .vzb i.on').length, all: c.querySelectorAll('.vzl .vzb i').length, txt: (c.querySelector('.vzl')?.textContent || '').trim(), after: c.querySelector('b')?.nextElementSibling?.firstElementChild?.classList.contains('vzl') })));
  const tech = await page.evaluate(() => window.__T.TECH);
  const lv = await page.evaluate(() => Object.fromEntries(Object.keys(window.__T.TECH).map(e => [e, window.__T.lvlOf(e)])));
  assert.ok(cards.length > 30);
  for (const c of cards) {
    if (c.id === 'run') { assert.equal(c.lv, '', 'у бігу мітки немає'); continue; }
    // п.87: рівень = від вправи і ваги з минулого разу (без ваги — базовий); 4 риски, заповнено стільки, який рівень; без слів
    assert.equal(c.lv, String(lv[c.id]), c.id);
    assert.ok(Math.abs(lv[c.id] - tech[c.id].l) <= 2, `${c.id}: вага змінює рівень не більш як на 2`);
    assert.equal(c.all, 4, `${c.id}: чотири риски`);
    assert.equal(c.on, lv[c.id], `${c.id}: заповнені риски`);
    assert.equal(c.txt, '', `${c.id}: без слів`);
    assert.ok(c.after, `${c.id}: мітка одразу після назви`);
  }
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('п.32: на екрані вправи — мітка і два згорнуті блоки, що розгортаються; відкритий блок лишається відкритим', async () => {
  const { page, errors, ctx } = await openApp(browser, srv.url, { hash: 'lib', width: 390 });
  const cardLv = await page.locator('#app .card[data-info="snatch"] .vzl').getAttribute('data-lv');
  await page.locator('#app .card[data-info="snatch"]').click();
  const sh = page.locator('#sheet');
  // п.87: рівень залежить і від ваги з минулого разу (у демо-даних ривок буває важчим за норму) — той самий, що на картці
  assert.ok(['3', '4'].includes(cardLv), cardLv);
  assert.equal(await sh.locator('.vzrow .vzl').getAttribute('data-lv'), cardLv);
  assert.deepEqual(await sh.locator('details.how summary').allInnerTexts(), ['Як виконувати', 'Як робити правильно']);
  assert.equal(await sh.locator('details.how[open]').count(), 0, 'спершу згорнуті');
  assert.equal(await sh.locator('details.how li').first().isVisible(), false);
  assert.match(await sh.innerText(), /Початок:[\s\S]*Кінець:/, 'підказки «Початок / Кінець» лишились');
  await sh.locator('details.how[data-how="k"] summary').click();
  assert.equal(await sh.locator('details.how[data-how="k"] ol li').count(), 5);
  assert.ok(await sh.locator('details.how[data-how="k"] li').first().isVisible(), 'кроки видно');
  await sh.locator('details.how[data-how="p"] summary').click();
  assert.ok(await sh.locator('details.how[data-how="p"] li').first().isVisible(), 'поради видно');
  assert.match(await sh.locator('details.how[data-how="p"]').innerText(), /не медичні[\s\S]*При болю зупинись/);
  // інша вправа (з історії, без «Початок / Кінець») — блоки є й уже відкриті
  await sh.locator('[data-close]').click();
  await page.locator('#app .card[data-info="side_bend"]').click();
  assert.equal(await sh.locator('.vzrow .vzl').getAttribute('data-lv'), '1');
  assert.equal(await sh.locator('details.how[open]').count(), 2, 'відкриті блоки лишаються відкритими');
  await sh.locator('details.how[data-how="k"] summary').click();
  assert.equal(await sh.locator('details.how[open]').count(), 1, 'згортається');
  await sh.locator('[data-close]').click();
  assert.equal(await page.locator('#sheet').isHidden(), true);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('п.32: під час тренування — мітка біля назви, кнопка «Як виконувати й поради» відкриває екран вправи, «Назад» повертає', async () => {
  const { page, errors, ctx } = await openApp(browser, srv.url, { width: 390 });
  await page.locator('.hero [data-start]').click();
  const sh = page.locator('#sheet');
  assert.match(await sh.innerText(), /Початок:[\s\S]*Кінець:/);
  const lv = await sh.locator('.vzrow .vzl').getAttribute('data-lv');
  assert.ok(['1', '2', '3', '4'].includes(lv), lv);
  const name = (await sh.locator('h2').first().innerText()).trim();
  await sh.locator('.vzbtn').click();
  assert.equal((await sh.locator('h1').innerText()).trim(), name, 'відкрилась та сама вправа');
  assert.equal(await sh.locator('details.how').count(), 2);
  await sh.locator('[data-close]').click();
  assert.ok(await sh.locator('[data-tick="0"], [data-tick2="0|l"]').count(), 'повернулись до тренування');
  assert.deepEqual(errors, []);
  await ctx.close();
});
