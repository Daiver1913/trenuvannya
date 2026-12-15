// Пункт 49 (ZAVDANNYA.md): «Завершив випадково? Продовжити» — лише якщо зроблено не все. Вигадані дані.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer, launch, openApp, hist, tick, finishSess } from './helpers.js';
import { NOW, makeHistory } from './fixtures/history.js';

let srv, browser;
before(async () => { srv = await startServer(); browser = await launch(); });
after(async () => { await browser?.close(); srv?.close(); });

test('п.49: зробив усі підходи — кнопки «Продовжити» немає ні на головній, ні в Історії', async () => {
  const { page, errors, ctx } = await openApp(browser, srv.url);
  const t0 = Date.parse(NOW), ids0 = new Set((await hist(page)).map(w => w.id));
  await page.locator('.hero [data-start]').click();
  const n = await page.locator('#sheet .exnav [data-jump]').count();
  let k = 0;
  for (let j = 0; j < n; j++) {
    await page.locator(`#sheet .exnav [data-jump="${j}"]`).click();
    const m = await page.locator('#sheet [data-tick], #sheet [data-tick2$="|l"]').count();
    for (let i = 0; i < m; i++) { await page.clock.setFixedTime(new Date(t0 + (++k) * 30e3)); await tick(page, i); }
  }
  await finishSess(page);
  await page.locator('#sheet [data-close]').click();
  const w = (await hist(page)).find(x => !ids0.has(x.id));
  assert.equal(w.left, 0, 'у записі: не лишилось жодного підходу');
  await page.evaluate(() => { location.hash = 'hist'; location.hash = 'train'; });
  assert.match(await page.locator('.hero').innerText(), /Сьогодні вже виконано/);
  assert.equal(await page.locator('.hero [data-cont]').count(), 0, 'на головній кнопки немає');
  await page.evaluate(() => { location.hash = 'hist'; });
  await page.waitForSelector('.hrow');
  assert.equal(await page.locator('[data-cont]').count(), 0, 'в Історії кнопки немає');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('п.49: зробив не все — кнопка є, у записі видно, скільки підходів лишилось', async () => {
  const { page, errors, ctx } = await openApp(browser, srv.url);
  const ids0 = new Set((await hist(page)).map(w => w.id));
  await page.locator('.hero [data-start]').click();
  await tick(page, 0);
  await finishSess(page);
  await page.locator('#sheet [data-close]').click();
  const w = (await hist(page)).find(x => !ids0.has(x.id));
  assert.ok(w.left > 0);
  await page.evaluate(() => { location.hash = 'hist'; location.hash = 'train'; });
  assert.equal(await page.locator('.hero [data-cont]').count(), 1);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('п.49: старі записи без «left» — порівняння з планом програми; вільна програма — кнопка лишається', async () => {
  const fin = Date.parse(NOW) - 3600e3, rec = (id, day, ex, extra = {}) => ({ id, title: 't', day, started: fin - 1800e3, finished: fin, dur: 1800, volume: 100, ex, ...extra });
  const full = { decline_pushup: 4, floor_press: 6, oh_ext: 6, calf_shrug: 4, deadlift: 4 };
  const sets = n => Array.from({ length: n }, () => ({ w: 16, k: '16', r: 10 }));
  const history = [...makeHistory(),
    rec('aFull', 'A', Object.entries(full).map(([id, n]) => ({ id, sets: sets(n) }))),
    rec('aPart', 'A', [{ id: 'decline_pushup', sets: sets(4) }, { id: 'floor_press', sets: sets(2) }]),
    rec('aFree', 'F', [{ id: 'floor_press', sets: sets(3) }]),
    rec('aLeft0', 'A', [{ id: 'floor_press', sets: sets(1) }], { left: 0 }),   // новий запис: решту підходів прибрав сам — усе зроблено
  ];
  const { page, errors, ctx } = await openApp(browser, srv.url, { hash: 'hist', history });
  await page.waitForSelector('.hrow');
  const ids = await page.locator('[data-cont]').evaluateAll(a => a.map(b => b.dataset.cont).sort());
  assert.deepEqual(ids, ['aFree', 'aPart']);
  assert.deepEqual(errors, []);
  await ctx.close();
});
