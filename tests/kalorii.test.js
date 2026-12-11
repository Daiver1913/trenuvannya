// Пункти 11 і 21 (ZAVDANNYA.md): калорії вправи (оцінка) — у рядку «Час вправи … · ≈ N ккал», зеленим;
// під полем повторів лише «було». Вигадані дані.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer, launch, openApp } from './helpers.js';
import { NOW } from './fixtures/history.js';

let srv, browser;
before(async () => { srv = await startServer(); browser = await launch(); });
after(async () => { await browser?.close(); srv?.close(); });
const PROF = { name: 'Тест', bkr: 'off', sex: 'm', born: '1990', bw: [{ t: Date.parse(NOW) - 864e5, kg: 80 }] };

test('п.11/21: «Час вправи … · ≈ N ккал» — сума за всі підходи, оновлюється з повторами; без ваги тіла — підказка', async () => {
  const { page, errors, ctx } = await openApp(browser, srv.url, { profile: PROF });
  await page.locator('.hero [data-start]').click();
  const kc = page.locator('#sheet .extime #exkc');
  const reps = async () => Promise.all((await page.locator('#sheet [data-r]').all()).map(async x => +(await x.inputValue())));
  // на підхід: 8 MET × повтори × 3 с + 2 MET × 90 с відпочинку, × 80 кг / 3600; на вправу — сума
  const one = r => Math.max(1, Math.round((8 * r * 3 + 2 * 90) * 80 / 3600));
  const want = rs => rs.reduce((a, r) => a + one(r), 0);
  assert.equal(await kc.innerText(), `≈ ${want(await reps())} ккал`);
  assert.equal(await page.locator('#sheet .set .kc, #sheet .rv .kc').count(), 0, 'під полем повторів калорій немає');
  assert.equal(await kc.evaluate(e => getComputedStyle(e).color), await page.evaluate(() => { const d = document.createElement('i'); d.style.color = 'var(--neo2)'; document.body.append(d); const c = getComputedStyle(d).color; d.remove(); return c; }), 'зелений');
  assert.match(await page.locator('#sheet .extime').innerText(), /^Час вправи \d+:\d\d · ≈ \d+ ккал/);
  for (let i = 0; i < 5; i++) await page.locator('#sheet [data-rp="0|1"]').click();
  assert.equal(await kc.innerText(), `≈ ${want(await reps())} ккал`, 'більше повторів — більше калорій');
  await page.locator('#sheet #r0').fill('20');
  assert.equal(await kc.innerText(), `≈ ${want(await reps())} ккал`, 'набрав число вручну');
  assert.doesNotMatch(await page.locator('#sheet').innerText(), /вкажи вагу тіла/);
  assert.deepEqual(errors, []);
  await ctx.close();
  const b = await openApp(browser, srv.url);
  await b.page.locator('.hero [data-start]').click();
  assert.equal(await b.page.locator('#sheet .kc').count(), 0);
  assert.match(await b.page.locator('#sheet').innerText(), /Щоб бачити калорії вправи — вкажи вагу тіла в профілі/);
  await b.ctx.close();
});
