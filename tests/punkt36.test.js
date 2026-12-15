// Пункт 36 (ZAVDANNYA.md, варіант А): усі підходи видно одразу; біля назви — ціль «Підходи: N з M»; «+ Підхід» — понад план. Вигадані дані.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer, launch, openApp, tick } from './helpers.js';

let srv, browser;
before(async () => { srv = await startServer(); browser = await launch(); });
after(async () => { await browser?.close(); srv?.close(); });

test('п.36: ціль «Підходи: N з M» росте з підходами; понад план — «+1 понад план»', async () => {
  const { page, errors, ctx } = await openApp(browser, srv.url);
  await page.locator('.hero [data-start]').click();
  const goal = () => page.locator('#sheet .exgoal').innerText();
  const m = await page.locator('#sheet [data-tick], #sheet [data-tick2$="|l"]').count();
  assert.ok(m > 1, 'усі заплановані підходи видно одразу');
  assert.equal(await goal(), `Підходи: 0 з ${m}`);
  await tick(page, 0);
  assert.equal(await goal(), `Підходи: 1 з ${m}`);
  for (let i = 1; i < m; i++) await tick(page, i);
  assert.match(await goal(), new RegExp(`Підходи: ${m} з ${m} · ✓ ціль`));
  await page.locator('#sheet [data-addset]').click();
  await tick(page, m);
  assert.match(await goal(), new RegExp(`Підходи: ${m} з ${m} · \\+1 понад план`));
  assert.deepEqual(errors, []);
  await ctx.close();
});
