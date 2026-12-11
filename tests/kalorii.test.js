// Пункт 11 (ZAVDANNYA.md): калорії біля кількості повторень, на кожен підхід (оцінка). Вигадані дані.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer, launch, openApp } from './helpers.js';
import { NOW } from './fixtures/history.js';

let srv, browser;
before(async () => { srv = await startServer(); browser = await launch(); });
after(async () => { await browser?.close(); srv?.close(); });
const PROF = { name: 'Тест', bkr: 'off', sex: 'm', born: '1990', bw: [{ t: Date.parse(NOW) - 864e5, kg: 80 }] };

test('п.11: біля повторень — «≈ N ккал», оновлюється з повторами і відпочинком; без ваги тіла — підказка', async () => {
  const { page, errors, ctx } = await openApp(browser, srv.url, { profile: PROF });
  await page.locator('.hero [data-start]').click();
  const k0 = page.locator('#sheet #k0');
  const r0 = +(await page.locator('#sheet #r0').inputValue());
  // 8 MET × повтори × 3 с + 2 MET × 90 с відпочинку, × 80 кг / 3600
  const want = r => Math.max(1, Math.round((8 * r * 3 + 2 * 90) * 80 / 3600));
  assert.equal(await k0.innerText(), `≈ ${want(r0)} ккал`);
  assert.equal(await page.locator('#sheet .kc').count(), await page.locator('#sheet .set').count(), 'на кожному підході');
  for (let i = 0; i < 5; i++) await page.locator('#sheet [data-rp="0|1"]').click();
  assert.equal(await k0.innerText(), `≈ ${want(r0 + 5)} ккал`, 'більше повторів — більше калорій');
  await page.locator('#sheet #r0').fill('20');
  assert.equal(await k0.innerText(), `≈ ${want(20)} ккал`, 'набрав число вручну');
  assert.doesNotMatch(await page.locator('#sheet').innerText(), /вкажи вагу тіла/);
  assert.deepEqual(errors, []);
  await ctx.close();
  const b = await openApp(browser, srv.url);
  await b.page.locator('.hero [data-start]').click();
  assert.equal(await b.page.locator('#sheet .kc').count(), 0);
  assert.match(await b.page.locator('#sheet').innerText(), /Щоб бачити калорії кожного підходу — вкажи вагу тіла в профілі/);
  await b.ctx.close();
});
