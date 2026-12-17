// Пункт 38 (ZAVDANNYA.md): загальна піднята вага — під час програми, по вправі, на «Зроблено», завжди в кілограмах. Вигадані дані.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer, launch, openApp, hist, tick, finishSess } from './helpers.js';

let srv, browser;
before(async () => { srv = await startServer(); browser = await launch(); });
after(async () => { await browser?.close(); srv?.close(); });
const kg = s => +s.replace(/\s/g, '').replace('кг', '');

test('п.38: піднята вага росте після кожного підходу, перераховується при зміні повторів, на «Зроблено» — з порівнянням', async () => {
  const { page, errors, ctx } = await openApp(browser, srv.url);
  const ids0 = new Set((await hist(page)).map(w => w.id));
  await page.locator('.hero [data-start]').click();
  // перша вправа «Груди, руки» — з власною вагою: свого рядка кг немає, програма — 0 кг
  assert.equal(await page.locator('#exvol').count(), 0);
  assert.equal(kg(await page.locator('#prvol').innerText()), 0);
  await page.locator('#sheet .exnav [data-jump="1"]').click();         // жим гирі лежачи
  assert.equal(kg(await page.locator('#exvol').innerText()), 0, 'на старті 0 кг');
  const set0 = await page.evaluate(() => { const s = JSON.parse(localStorage.getItem('gym2.sess')); return s.ex[1].sets[0]; });
  await tick(page, 0);
  const v1 = kg(await page.locator('#exvol').innerText());
  assert.equal(v1, set0.w * set0.r * 2, 'вага × повтори × 2 руки (жим однією рукою, п.63)');
  assert.equal(kg(await page.locator('#prvol').innerText()), v1);
  await tick(page, 1);
  const v2 = kg(await page.locator('#exvol').innerText());
  assert.ok(v2 > v1, 'росте');
  await page.locator('#sheet [data-rp="0|-1"]').click();               // мінус один повтор у виконаному підході
  assert.equal(kg(await page.locator('#exvol').innerText()), v2 - 2 * set0.w, 'перераховано одразу');
  assert.equal(kg(await page.locator('#prvol').innerText()), v2 - 2 * set0.w);
  assert.doesNotMatch(await page.locator('#sheet').innerText(), /\d\s?т\b/, 'без тонн');
  await finishSess(page);
  await page.waitForSelector('#sheet :text("Зроблено")');
  const w = (await hist(page)).find(x => !ids0.has(x.id));
  assert.equal(w.volume, v2 - 2 * set0.w, 'у записі те саме число');
  const card = await page.locator('#sheet .glass', { hasText: 'Піднято загалом' }).first().innerText();
  assert.match(card, /минулого разу [\d\s]+кг · на [\d\s]+кг менше/);   // п.103: словами
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('п.38: Статистика й Історія — у кілограмах, без тонн', async () => {
  const { page, errors, ctx } = await openApp(browser, srv.url, { hash: 'stats' });
  const t = await page.locator('#app').innerText();
  assert.match(t, /Піднято загалом/);
  assert.doesNotMatch(t, /\d\s?т\b/);
  await page.evaluate(() => { location.hash = 'hist'; });
  await page.waitForSelector('.hrow');
  assert.match(await page.locator('.hrow .vol:not(.run)').first().innerText(), /^[\d\s]+кг$/);
  assert.deepEqual(errors, []);
  await ctx.close();
});
