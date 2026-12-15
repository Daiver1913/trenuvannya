// Пункти 59, 60, 65: екран вправи — загальний час закріплений угорі; «+ Підхід», «− Підхід», «Відпочинок» в одному рядку;
// у «Залишилось вправ» — вага з минулого разу. Вигадані дані.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer, launch, openApp } from './helpers.js';

let srv, browser;
before(async () => { srv = await startServer(); browser = await launch(); });
after(async () => { await browser?.close(); srv?.close(); });
const NOW = '2026-12-10T12:00:00+02:00';
const t = Date.parse(NOW) - 3 * 864e5;
const past = { id: 'p1', title: 'Прес, передпліччя, ноги', day: 'C', started: t - 3000e3, finished: t, dur: 3000, volume: 1,
  ex: [{ id: 'windmill', sets: [{ w: 24, k: '24', r: 8 }, { w: 32, k: '32', r: 6 }, { w: 32, k: '32', r: 6 }] },
       { id: 'wrist', sets: [{ w: 10, k: '10 гантеля', r: 15 }, { w: 10, k: '10 гантеля', r: 15 }] },
       { id: 'twist', sets: [{ w: 0, k: 'власна вага', r: 20 }] }] };

test('п.65: «Залишилось вправ» — вага минулого разу (діапазон, тип), без ваги — нічого, нової — «нова»', async () => {
  const { page, errors, ctx } = await openApp(browser, srv.url, { now: NOW, history: [past], width: 390 });
  await page.locator('[data-pick="C"]').click();
  await page.locator('.hero [data-start]').click();
  await page.locator('#sheet .exnav [data-jump="1"]').click();   // поточна — зап’ястя; млин і ривок — у списку
  await page.locator('#sheet .xcard').first().waitFor();
  const card = async n => (await page.locator('#sheet .xcard', { hasText: n }).locator('small').innerText()).replace(/\s+/g, ' ');
  assert.match(await card('млин'), /6 підходів · гиря 24–32 кг$/, 'різні ваги — діапазон');
  assert.match(await card('Ривок'), /· нова$/, 'вправи ще не було');
  const tw = await page.locator('#sheet .xcard').evaluateAll(l => l.map(e => e.innerText.replace(/\s+/g, ' ')));
  const bw = tw.filter(x => !/гиря|гантеля|нова/.test(x));
  assert.ok(bw.length >= 1 && bw.every(x => !/кг/.test(x)), 'вправа з власною вагою — без ваги: ' + bw.join(' / '));
  assert.deepEqual(errors, []);
  await ctx.close();
});

for (const width of [320, 390]) test(`п.59, 60: ${width} px — кнопки підходів в одному рядку; час програми видно після прокрутки`, async () => {
  const { page, errors, ctx } = await openApp(browser, srv.url, { now: NOW, history: [past], width });
  await page.locator('[data-pick="C"]').click();
  await page.locator('.hero [data-start]').click();
  const b = await page.locator('#sheet .setbtns button').evaluateAll(l => l.map(e => { const r = e.getBoundingClientRect(); return { t: Math.round(r.top), l: r.left, r: r.right, sw: e.scrollWidth, cw: e.clientWidth }; }));
  assert.equal(b.length, 3);
  assert.equal(new Set(b.map(x => x.t)).size, 1, 'усі три в одному рядку');
  assert.ok(b.every(x => x.sw <= x.cw + 1), 'текст кнопок не обрізано');
  assert.ok(b[2].r <= width, 'у межах екрана');
  await page.locator('#sheet').evaluate(s => { s.scrollTop = s.scrollHeight; });
  await page.waitForTimeout(100);
  const c = await page.locator('#clock').boundingBox();
  assert.ok(c && c.y >= 0 && c.y < 120, `загальний час угорі екрана після прокрутки: ${c && c.y}`);
  assert.deepEqual(errors, []);
  await ctx.close();
});
