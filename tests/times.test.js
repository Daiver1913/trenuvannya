// Час тренування й кожної вправи, порівняння з минулим разом (вигадані дані).
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer, launch, openApp, text, hist, finishSess, tickOnly } from './helpers.js';
import { NOW, makeHistory } from './fixtures/history.js';

let srv, browser;
before(async () => { srv = await startServer(); browser = await launch(); });
after(async () => { await browser?.close(); srv?.close(); });

// Минуле «Груди, руки» (29 лис) з часом підходів: віджимання 4 підходи за 6:00, жим лежачи 6 підходів за 9:00.
function withTimes() {
  const h = makeHistory();
  const a = h.find(w => w.day === 'A' && new Date(w.finished).getDate() === 29);
  a.ex[0].sets.forEach((s, i) => { s.at = 90 * (i + 1); });            // 90…360
  a.ex[1].sets.forEach((s, i) => { s.at = 360 + 90 * (i + 1); });      // 450…900
  a.dur = 1000;
  return h;
}

test('час по вправах: відрізки між підходами, суперсети, підходи без часу', async () => {
  const { page, ctx } = await openApp(browser, srv.url, { file: '_test.html' });
  const r = await page.evaluate(() => {
    const T = window.__T.exTimes;
    return [
      T({ ex: [{ id: 'a', sets: [{ at: 60 }, { at: 120 }] }, { id: 'b', sets: [{ at: 200 }, { at: 260 }] }] }),
      T({ ex: [{ id: 'a', sets: [{ at: 60 }, { at: 150 }] }, { id: 'b', sets: [{ at: 100 }] }] }),
      T({ ex: [{ id: 'a', sets: [{ r: 10 }, { at: 30 }] }, { id: 'b', sets: [{}] }] }),
      T({ ex: [] }),
    ];
  });
  assert.deepEqual(r[0], { per: { a: 120, b: 140 }, n: { a: 2, b: 2 } }, 'послідовно: сума = час до останнього підходу');
  assert.deepEqual(r[1], { per: { a: 110, b: 40 }, n: { a: 2, b: 1 } }, 'суперсет: відрізки чергуються');
  assert.deepEqual(r[2], { per: { a: 30 }, n: { a: 1 } }, 'підходи без часу (старі записи) не рахуються');
  assert.deepEqual(r[3], { per: {}, n: {} });
  await ctx.close();
});

test('під час тренування: таймер вправи й «минулого разу», після завершення — порівняння', async () => {
  const { page, errors, ctx } = await openApp(browser, srv.url, { history: withTimes() });
  const t0 = Date.parse(NOW);
  await page.locator('.hero [data-start]').click();
  const ex = () => text(page, '#sheet .extime');
  assert.match(await ex(), /Час вправи\s*0:00\s*минулого разу 6:00 · 4 підходи/);
  // 4 підходи віджимань по 100 с
  for (let i = 0; i < 4; i++) {
    await page.clock.setFixedTime(new Date(t0 + 100_000 * (i + 1)));
    await tickOnly(page, i);
    const rest = page.locator('[data-rest="0"]'); if (await rest.count() && await rest.first().isVisible()) await rest.first().click();
  }
  await page.clock.setFixedTime(new Date(t0 + 460_000));
  await page.waitForTimeout(1100);
  assert.match(await ex(), /Час вправи\s*6:40/, 'вправу завершено — таймер застиг на останньому підході');
  // друга вправа: таймер іде від останнього підходу першої
  await page.locator('#sheet .exnav [data-jump="1"]').click();
  await page.waitForTimeout(1100);
  assert.match(await ex(), /Час вправи\s*1:00( · [\d\s]+кг)?\s*минулого разу 9:00 · 6 підходів/);
  await page.clock.setFixedTime(new Date(t0 + 500_000));
  await tickOnly(page, 0);
  await page.clock.setFixedTime(new Date(t0 + 600_000));
  await finishSess(page);
  const done = await text(page, '#sheet');
  assert.match(done, /Загальний час\s*10:00\s*минулого разу 16:40 · на 6 хв і 40 с швидше/);
  assert.match(done, /Час по вправах[\s\S]*Віджимання з ногами на лавці\s*4 підходи · було 6:00 на 40 с довше\s*6:40/);
  assert.match(done, /Жим гирі однією рукою лежачи\s*1 підхід · було 9:00 \(6 підходів\) на 7 хв і 20 с швидше\s*1:40/);
  assert.match(done, /Час на 6 хв і 40 с швидше/, 'порівняння часу в секундах, не лише хвилинах (п.68 — словами)');
  const w = (await hist(page)).sort((a, b) => b.finished - a.finished)[0];
  assert.deepEqual(w.ex[0].sets.map(s => s.at), [100, 200, 300, 400]);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('історія: старі записи без часу підходів — без «було» і без помилок', async () => {
  const { page, errors, ctx } = await openApp(browser, srv.url, { hash: 'hist' });
  await page.locator('details.hrow summary').first().click();
  await page.waitForTimeout(200);
  const t = await text(page, 'details.hrow[open]');
  assert.doesNotMatch(t, /було|Час по вправах/);
  assert.deepEqual(errors, []);
  await ctx.close();
});
