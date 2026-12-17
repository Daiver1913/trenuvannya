// Пункт 62 (Daiver, 17.12.2026): картка вправи з картинкою — два стовпці: ліворуч м'язи (основні яскраво, допоміжні приглушено),
// праворуч картинка; блок м'язів під назвою тоді не дублюється. Без картинки — як було. Вигадані дані.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer, launch, openApp } from './helpers.js';

let srv, browser;
before(async () => { srv = await startServer(); browser = await launch(); });
after(async () => { await browser?.close(); srv?.close(); });

const open = (page, e) => page.evaluate(e => { const b = document.createElement('button'); b.dataset.info = e; document.body.appendChild(b); b.click(); b.remove(); }, e);

test('п.62: м\'язи ліворуч від картинки, картинка праворуч, без дубля під назвою', async () => {
  const { page, errors, ctx } = await openApp(browser, srv.url, { file: '_test.html', hash: 'lib', width: 390 });
  const id = 'snatch';
  assert.ok(await page.evaluate(() => !!__T.IMG.snatch), 'у ривка є картинка');
  await open(page, id);
  await page.waitForSelector('#sheet .mrow');
  const r = await page.evaluate(() => { const m = document.querySelector('#sheet .mmus').getBoundingClientRect(), i = document.querySelector('#sheet .mrow .media').getBoundingClientRect(); return { mr: m.right, il: i.left }; });
  assert.ok(r.mr <= r.il, 'м\'язи ліворуч від картинки');
  assert.ok(await page.locator('#sheet .mmus .mc.p').count() >= 1, 'основні яскраві');
  assert.match(await page.locator('#sheet .mmus').innerText(), /Основні м'язи/);
  assert.equal(await page.getByText('Яскраві — основні м\'язи').count(), 0, 'під назвою не дублюється');
  assert.deepEqual(errors, []); await ctx.close();
});
