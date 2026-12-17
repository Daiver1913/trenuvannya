// п.106 (17.12.2026, Daiver): додаткова вага у вправах з власною вагою — «+ кг» кнопками −/+, від 0 (без ваги).
// Вигадані дані.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer, launch, openApp } from './helpers.js';
import { NOW } from './fixtures/history.js';

let srv, browser;
before(async () => { srv = await startServer(); browser = await launch(); });
after(async () => { await browser?.close(); srv?.close(); });
const sess = page => page.evaluate(() => JSON.parse(localStorage.getItem('gym2.sess') || 'null'));
const T = Date.parse(NOW), H = 36e5;
const W = (id, agoH, ex) => ({ id, title: 'Вільна програма', day: 'F', started: T - agoH * H - 1800e3, finished: T - agoH * H, dur: 1800, volume: 0, ex });

async function addEx(page, id) {
  await page.locator('.hero [data-start]').click();
  await page.locator('#sheet .hs [data-add]').first().click();
  await page.locator(`[data-addex="${id}"]`).first().click();
  await page.locator('#sheet .dwr, #sheet .set').first().waitFor();
}

test('віджимання: «без ваги» → +5 кг; виконані підходи лишають свою вагу', async () => {
  const { page, errors, ctx } = await openApp(browser, srv.url, { history: [] });
  await addEx(page, 'pushup');
  const v = page.locator('#sheet #dwv');
  assert.equal(await v.innerText(), 'без ваги');
  assert.ok(await page.locator('#sheet [data-dw="-1"]').isDisabled(), 'менше нуля не можна');
  await page.click('#sheet [data-dw="1"]'); await page.click('#sheet [data-dw="1"]');
  assert.equal(await v.innerText(), '+5 кг');
  let x = (await sess(page)).ex.at(-1);
  assert.ok(x.sets.every(t => t.w === 5 && t.k === '+5 кг'));
  await page.click('#sheet [data-tick="0"]');
  await page.click('#sheet [data-rest="0"]').catch(() => {});
  await page.click('#sheet [data-dw="1"]');
  assert.equal(await v.innerText(), '+7,5 кг');
  x = (await sess(page)).ex.at(-1);
  assert.equal(x.sets[0].w, 5, 'виконаний підхід — зі своєю вагою');
  assert.ok(x.sets.slice(1).every(t => t.w === 7.5));
  assert.ok(await page.locator('#sheet #exvol').count(), 'з додатковою вагою — показуємо підняте');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('наступного разу — вага з минулого разу; у вправі з гирею рядка немає', async () => {
  const { page, errors, ctx } = await openApp(browser, srv.url, { history: [W('a', 30, [{ id: 'pushup', sets: [{ w: 10, k: '+10 кг', r: 12 }, { w: 10, k: '+10 кг', r: 10 }] }])] });
  await addEx(page, 'pushup');
  assert.equal(await page.locator('#sheet #dwv').innerText(), '+10 кг');
  await page.click('#sheet [data-dw="-1"]'); await page.click('#sheet [data-dw="-1"]'); await page.click('#sheet [data-dw="-1"]'); await page.click('#sheet [data-dw="-1"]');
  assert.equal(await page.locator('#sheet #dwv').innerText(), 'без ваги');
  assert.match(await page.locator('#sheet .dwr .dwt small').innerText(), /минулого разу \+10 кг/);
  const x = (await sess(page)).ex.at(-1);
  assert.ok(x.sets.every(t => t.w === 0 && t.k === 'власна вага'));
  const kb = (await sess(page)).ex.findIndex(z => !['pushup', 'decline_pushup', 'pike_pushup', 'squat', 'plank', 'pullup', 'dips', 'lunge', 'burpee'].includes(z.id));
  await page.locator(`#sheet .exnav [data-jump="${kb}"]`).click();
  assert.ok(await page.locator('#sheet .wbtn').count(), 'вправа зі снарядом');
  assert.equal(await page.locator('#sheet .dwr').count(), 0, 'у вправі зі снарядом рядка немає');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('калорії й важкість: додаткова вага робить підхід важчим', async () => {
  const { page, errors, ctx } = await openApp(browser, srv.url, { file: '_test.html' });
  const r = await page.evaluate(() => {
    const T = window.__T;
    return { k0: T.kcalSet('pushup', { r: 12, w: 0 }, 90, 80), k1: T.kcalSet('pushup', { r: 12, w: 20 }, 90, 80),
      l0: T.lvlW('pushup', 0, 15), l1: T.lvlW('pushup', 30, 15) };
  });
  assert.ok(r.k1 > r.k0, JSON.stringify(r));
  assert.ok(r.l1 > r.l0, JSON.stringify(r));
  assert.deepEqual(errors, []);
  await ctx.close();
});
