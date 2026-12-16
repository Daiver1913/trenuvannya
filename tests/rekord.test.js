// Пункт 48 (ZAVDANNYA.md): «Новий рекорд» — не червоним (червоний схожий на помилку), а кольором рекорду --rec
// (один токен: фіолетовий; зелений — --neo2). Скрізь, де позначено рекорд: «Зроблено», «Рекорди» у Статистиці,
// у картці вправи блоку «Моя статистика» більше немає (п.90). Червоний --hot в інших місцях (таймер відпочинку) лишається. Вигадані дані.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer, launch, openApp, tick, tickOnly } from './helpers.js';

let srv, browser;
before(async () => { srv = await startServer(); browser = await launch(); });
after(async () => { await browser?.close(); srv?.close(); });

const colorOf = (page, v) => page.evaluate(v => { const d = document.createElement('i'); d.style.color = `var(${v})`; document.body.append(d); const c = getComputedStyle(d).color; d.remove(); return c; }, v);

test('п.48: рекорд позначено кольором --rec (не --hot) на «Зроблено» й у Статистиці', async () => {
  for (const theme of ['dark', 'light']) {
    const { page, errors, ctx } = await openApp(browser, srv.url, { profile: { name: 'Тест', bkr: 'off', theme } });
    const rec = await colorOf(page, '--rec'), hot = await colorOf(page, '--hot');
    assert.notEqual(rec, hot);
    // Статистика → «Рекорди»
    await page.locator('.tab', { hasText: 'Статистика' }).click();
    assert.ok(await page.locator('#app h3', { hasText: 'Рекорди' }).count());
    const rc = await page.locator('#app .glass', { has: page.locator('h3', { hasText: 'Рекорди' }) }).locator('tbody b').first().evaluate(e => getComputedStyle(e).color);
    assert.equal(rc, rec, `${theme}: таблиця «Рекорди»`);
    // картка вправи: блоку «Моя статистика» більше немає (п.90, Daiver 16.12.2026)
    await page.evaluate(() => { location.hash = 'train'; });
    await page.locator('.hero [data-start]').click();
    await page.locator('#sheet .exnav [data-jump="1"]').click();
    await page.locator('#sheet [data-info]').first().click();
    assert.equal(await page.locator('#sheet', { hasText: 'Моя статистика' }).count(), 0, `${theme}: картка вправи без «Моя статистика»`);
    assert.equal(await page.locator('#sheet', { hasText: 'Найкращий підхід за пів року' }).count(), 0);
    await page.locator('#sheet [data-close]').first().click();
    // «Зроблено»: найважча гиря на першому підході — новий рекорд
    await page.locator('#sheet [data-wp="0"]').click();
    const opts = await page.locator('#sheet .wt').evaluateAll(b => b.map(x => x.dataset.wsel));
    await page.locator(`#sheet [data-wsel="${opts.sort((a, b) => +b.split('|')[1] - +a.split('|')[1])[0]}"]`).click();
    await tick(page, 0);
    await page.locator('#sheet .fin-btn').click(); await page.locator('#sheet .fin-btn.armed').click();
    const nr = page.locator('#sheet b', { hasText: 'Новий рекорд' });
    await nr.waitFor();
    assert.equal(await nr.evaluate(e => getComputedStyle(e).color), rec, `${theme}: «Новий рекорд»`);
    assert.deepEqual(errors, []);
    await ctx.close();
  }
});

test('п.48: червоний --hot лишився там, де він не про рекорд (таймер відпочинку, «Завершити»)', async () => {
  const { page, errors, ctx } = await openApp(browser, srv.url);
  await page.locator('.hero [data-start]').click();
  const hot = await colorOf(page, '--hot');
  assert.equal(await page.locator('#sheet .fin-btn').evaluate(e => getComputedStyle(e).color), hot);
  await tickOnly(page, 0);
  assert.equal(await page.locator('#rest circle').nth(1).getAttribute('stroke'), 'var(--hot)');
  assert.deepEqual(errors, []);
  await ctx.close();
});
