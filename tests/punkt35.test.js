// Пункт 35 (ZAVDANNYA.md): розділи Налаштувань згортаються; за замовчуванням закриті. Вигадані дані.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer, launch, openApp, goTo } from './helpers.js';

let srv, browser;
before(async () => { srv = await startServer(); browser = await launch(); });
after(async () => { await browser?.close(); srv?.close(); });

test('п.35: розділи закриті, у заголовку — поточні значення; відкритий лишається відкритим після натискань', async () => {
  const { page, errors, ctx } = await openApp(browser, srv.url, { hash: 'set', secs: false, profile: { name: 'Тест', bkr: 'off', rest: 90, theme: 'dark' } });
  const secs = page.locator('#app details.sdet');
  assert.deepEqual(await secs.evaluateAll(a => a.map(d => d.open)), [false, false, false, false, false]);   // + «Знайомство» (п.92)
  const sum = await page.locator('#app details.sdet > summary').allInnerTexts();
  assert.match(sum[0], /Тренування\s+Відпочинок 90 с · відновлення звичайно/);
  assert.match(sum[1], /Вигляд\s+Тема темна · текст звичайний/);
  assert.match(sum[2], /Резервна копія\s+Остання копія: ще не було/);
  assert.match(sum[3], /Знайомство\s+Рівень, мета, обмеження, нагадування/);
  assert.match(sum[4], /Про застосунок/);
  assert.equal(await page.locator('[data-restdef="120"]').isVisible(), false, 'усередині сховано');
  for (const h of await page.locator('#app details.sdet > summary').evaluateAll(a => a.map(s => s.getBoundingClientRect().height))) assert.ok(h >= 48, `заголовок ${h} ≥ 48`);
  await page.locator('#app details.sdet > summary', { hasText: 'Тренування' }).click();
  // довгий текст про відновлення — ще й сам згорнутий
  assert.equal(await page.locator('details.smore').evaluate(d => d.open), false);
  await page.locator('[data-restdef="120"]').click();                // екран перемальовується
  assert.equal(await page.locator('#app details[data-sec="tr"]').evaluate(d => d.open), true, 'розділ не закрився');
  assert.match(await page.locator('#app details[data-sec="tr"] > summary').innerText(), /Відпочинок 120 с/);
  // вийшов і повернувся — знову закрито
  await goTo(page, 'Статистика');
  await goTo(page, 'Налаштування');
  assert.equal(await page.locator('#app details[data-sec="tr"]').evaluate(d => d.open), false);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('п.35: вузький екран і великий системний шрифт — заголовки розділів не вилазять за край', async () => {
  for (const width of [320, 360]) {
    const { page, errors, ctx } = await openApp(browser, srv.url, { hash: 'set', secs: false, width, textZoom: 130 });
    const bad = await page.locator('#app details.sdet > summary').evaluateAll((a, w) => a.filter(s => { const r = s.getBoundingClientRect(), t = s.firstElementChild.getBoundingClientRect(); return t.right > r.right - 20 || r.right > w; }).map(s => s.innerText), width);
    assert.deepEqual(bad, [], `${width} px`);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'без горизонтальної прокрутки');
    assert.deepEqual(errors, []);
    await ctx.close();
  }
});
