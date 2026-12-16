// Пункт 35 (ZAVDANNYA.md): розділи Налаштувань згортаються; за замовчуванням закриті. Вигадані дані.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer, launch, openApp, goTo } from './helpers.js';

let srv, browser;
before(async () => { srv = await startServer(); browser = await launch(); });
after(async () => { await browser?.close(); srv?.close(); });

test('п.35 → меню ☰: «Налаштування тренування» — окрема сторінка без розділів; довгий текст про відновлення згорнутий; вибір не закриває', async () => {
  const { page, errors, ctx } = await openApp(browser, srv.url, { hash: 'set', secs: false, profile: { name: 'Тест', bkr: 'off', rest: 90, theme: 'dark' } });
  assert.match(await page.locator('#app .eyebrow').first().innerText(), /НАЛАШТУВАННЯ/);
  assert.match(await page.locator('#app h1').first().innerText(), /Тренування/);
  assert.equal(await page.locator('#app details.sdet').count(), 0, 'розділів-гармошок більше немає: кожен — своя сторінка в меню');
  assert.equal(await page.locator('details.smore').evaluate(d => d.open), false);
  await page.locator('details.smore > summary').click();
  await page.locator('[data-restdef="120"]').click();                // екран перемальовується
  assert.equal(await page.locator('[data-restdef="120"]').getAttribute('aria-pressed'), 'true');
  assert.equal(await page.locator('details.smore').evaluate(d => d.open), true, 'відкритий текст не закрився');
  // вийшов і повернувся — текст знову згорнутий
  await goTo(page, 'Статистика');
  await goTo(page, 'Налаштування');
  assert.equal(await page.locator('details.smore').evaluate(d => d.open), false);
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
