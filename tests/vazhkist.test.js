// Пункт 32 (ZAVDANNYA.md), частини 1–3: рівень важкості кожної вправи, «Як виконувати» і «Як робити правильно».
// Дані — у src/js/01b-tekhnika.js; показ — у бібліотеці (мітка біля назви), на екрані вправи й під час тренування.
// Вигадані дані.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer, launch, openApp } from './helpers.js';

let srv, browser;
before(async () => { srv = await startServer(); browser = await launch(); });
after(async () => { await browser?.close(); srv?.close(); });

test('п.32: у кожної вправи (крім бігу) є рівень з набору легка/середня/важка, 3–5 кроків і 2–4 поради', async () => {
  const { page, errors, ctx } = await openApp(browser, srv.url, { file: '_test.html' });
  const r = await page.evaluate(() => { const { EX, TECH, LVL } = window.__T; return { ex: Object.keys(EX), tech: TECH, lvl: LVL }; });
  assert.deepEqual(r.lvl, { 1: 'Легка', 2: 'Середня', 3: 'Важка' });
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
  const { page, errors, ctx } = await openApp(browser, srv.url, { hash: 'lib' });
  const cards = await page.locator('#app .card').evaluateAll(a => a.map(c => ({ id: c.dataset.info, lv: c.querySelector('.vzl')?.textContent || '',
    cls: c.querySelector('.vzl')?.className || '', after: c.querySelector('b')?.nextElementSibling?.classList.contains('vzl') })));
  const tech = await openApp(browser, srv.url, { file: '_test.html' }).then(async o => { const t = await o.page.evaluate(() => window.__T.TECH); await o.ctx.close(); return t; });
  assert.ok(cards.length > 30);
  for (const c of cards) {
    if (c.id === 'run') { assert.equal(c.lv, '', 'у бігу мітки немає'); continue; }
    assert.equal(c.lv, { 1: 'Легка', 2: 'Середня', 3: 'Важка' }[tech[c.id].l], c.id);
    assert.match(c.cls, new RegExp(`\\bvz${tech[c.id].l}\\b`), `${c.id}: колір мітки`);
    assert.ok(c.after, `${c.id}: мітка одразу після назви`);
  }
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('п.32: на екрані вправи — мітка і два згорнуті блоки, що розгортаються; відкритий блок лишається відкритим', async () => {
  const { page, errors, ctx } = await openApp(browser, srv.url, { hash: 'lib', width: 390 });
  await page.locator('#app .card[data-info="snatch"]').click();
  const sh = page.locator('#sheet');
  assert.equal((await sh.locator('.vzrow .vzl').innerText()).trim(), 'Важка');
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
  assert.equal((await sh.locator('.vzrow .vzl').innerText()).trim(), 'Легка');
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
  const lv = (await sh.locator('.vzrow .vzl').innerText()).trim();
  assert.ok(['Легка', 'Середня', 'Важка'].includes(lv), lv);
  const name = (await sh.locator('h2').first().innerText()).trim();
  await sh.locator('.vzbtn').click();
  assert.equal((await sh.locator('h1').innerText()).trim(), name, 'відкрилась та сама вправа');
  assert.equal(await sh.locator('details.how').count(), 2);
  await sh.locator('[data-close]').click();
  assert.ok(await sh.locator('[data-tick="0"], [data-tick2="0|l"]').count(), 'повернулись до тренування');
  assert.deepEqual(errors, []);
  await ctx.close();
});
