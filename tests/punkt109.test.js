// п.109 (17.12.2026, Daiver): вправа на одну руку — «Л» і «П» поруч; де вміщається — в одному рядку з вагою й повторами; під кожною — свої калорії. Вигадані дані.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer, launch, openApp } from './helpers.js';

let srv, browser;
before(async () => { srv = await startServer(); browser = await launch(); });
after(async () => { await browser?.close(); srv?.close(); });

for (const [w, z] of [[390, null], [320, 130]]) test(`Л і П поруч, калорії під кожною (${w} px${z ? ', великий шрифт' : ''})`, async () => {
  const { page, errors, ctx } = await openApp(browser, srv.url, { width: w, textZoom: z, profile: { name: 'Т', bkr: 'off', bw: [{ d: '2026-12-01', kg: 80 }] } });
  await page.locator('.hero [data-start]').click();
  await page.locator('#sheet .exnav [data-jump="1"]').click();            // жим гирі однією рукою лежачи
  const L = page.locator('#sheet [data-tick2="0|l"]'), P = page.locator('#sheet [data-tick2="0|r"]');
  const [a, b] = [await L.boundingBox(), await P.boundingBox()];
  assert.ok(Math.abs(a.y - b.y) < 2 && b.x > a.x + a.width - 1, `поруч: ${JSON.stringify([a, b])}`);
  // Daiver: «зроби це на одній строці» — де вміщається (390 px), «Л» «П» в одному рядку з вагою й повторами; на 320 px з великим шрифтом — другим рядком
  const rp = await page.locator('#sheet #r0').boundingBox(), one = Math.abs((a.y + a.height / 2) - (rp.y + rp.height / 2)) < 2;
  assert.equal(one, w >= 390, `в одному рядку з повторами: ${JSON.stringify([a, rp])}`);
  assert.ok(a.width >= 47.5 && a.height >= 47.5 && b.width >= 47.5, 'кнопки ≥ 48 px');
  await L.click();
  await page.evaluate(() => document.querySelector('#rest [data-rest="0"]')?.click());
  const kl = await page.locator('#sheet #skc0l').innerText();
  assert.match(kl, /^\+\d+ ккал$/);
  assert.equal(await page.locator('#sheet #skc0r').count(), 0, 'права ще не відмічена — без калорій');
  await P.click();
  await page.evaluate(() => document.querySelector('#rest [data-rest="0"]')?.click());
  const [l, r] = [parseInt((await page.locator('#sheet #skc0l').innerText()).slice(1)), parseInt((await page.locator('#sheet #skc0r').innerText()).slice(1))];
  assert.ok(l > 0 && r > 0 && Math.abs(l - r) <= 1, `${l} / ${r}`);
  const ex = parseInt((await page.locator('#sheet #exkc').innerText()).replace(/\D/g, ''));
  assert.equal(l + r, ex, 'дві руки разом = калорії підходу (поки виконано лише один підхід)');
  const lk = await page.locator('#sheet #skc0l').boundingBox(); const a2 = await L.boundingBox();
  assert.ok(lk.y > a2.y + a2.height - 1 && lk.x >= a2.x - 2 && lk.x + lk.width <= a2.x + a2.width + 2, 'калорії Л — під кнопкою Л');
  assert.deepEqual(errors, []);
  await ctx.close();
});
