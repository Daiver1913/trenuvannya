// п.107 (17.12.2026, Daiver: «знову нижньої панелі не видно»; потім «відпочинок залиш перший варіант, тільки … підіймай його»):
// поза екраном тренування — та сама повна панель відпочинку, піднята НАД вкладками; вкладки завжди видно й натискаються. Вигадані дані.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer, launch, openApp, tickOnly } from './helpers.js';

let srv, browser;
before(async () => { srv = await startServer(); browser = await launch(); });
after(async () => { await browser?.close(); srv?.close(); });

for (const [w, z] of [[390, null], [360, 130]]) test(`відпочинок не перекриває вкладки (${w} px${z ? ', великий шрифт' : ''})`, async () => {
  const { page, errors, ctx } = await openApp(browser, srv.url, { width: w, textZoom: z });
  await page.locator('.hero [data-start]').click();
  await tickOnly(page, 0);
  await page.locator('#rest:not([hidden])').waitFor();
  assert.equal(await page.locator('#rest.mini').count(), 0, 'на екрані вправи — повна панель');
  assert.ok(await page.locator('#rest [data-rest="15"]').count());
  await page.click('#sheet [data-pause]');
  await page.locator('#rest.mini').waitFor();
  const r = await page.evaluate(() => { const a = document.querySelector('#rest').getBoundingClientRect(), t = document.querySelector('.tabs').getBoundingClientRect(); return { rb: a.bottom, tt: t.top, rh: a.height }; });
  assert.ok(r.rb <= r.tt - 2, `панель над вкладками: ${JSON.stringify(r)}`);
  assert.ok(await page.locator('#rest.mini [data-rest="-15"]').count() && await page.locator('#rest.mini .rring').count(), 'той самий перший варіант: коло, −15, +15, Далі');
  for (const k of ['stats', 'lib', 'train']) {
    const b = page.locator(`#tabs [data-tab="${k}"]`);
    if (!(await b.count())) continue;
    const hit = await b.evaluate(el => { const q = el.getBoundingClientRect(); const e = document.elementFromPoint(q.x + q.width / 2, q.y + q.height / 2); return el.contains(e); });
    assert.ok(hit, `вкладку ${k} видно й можна натиснути`);
    await b.click();
    await page.locator('#rest.mini').waitFor();
  }
  await page.locator('#tabs [data-tab="train"]').click();
  await page.locator('.hero [data-start]').click();
  await page.locator('#sheet [data-pause]').waitFor();
  await page.waitForFunction(() => !document.querySelector('#rest').classList.contains('mini'));
  assert.ok(await page.locator('#rest [data-rest="-15"]').count(), 'у тренуванні — знову повна панель');
  await page.click('#sheet [data-pause]');
  await page.locator('#rest.mini [data-rest="0"]').click();
  await page.waitForFunction(() => document.querySelector('#rest').hidden);
  assert.deepEqual(errors, []);
  await ctx.close();
});
