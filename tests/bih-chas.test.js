// Пункт 23 (ZAVDANNYA.md, 12.12.2026): після бігу на екрані «Зроблено» зверху — загальний час і порівняння з минулим бігом,
// те саме в Історії. Вигадані дані.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer, launch, openApp } from './helpers.js';
import { NOW } from './fixtures/history.js';

let srv, browser;
before(async () => { srv = await startServer(); browser = await launch(); });
after(async () => { await browser?.close(); srv?.close(); });
const T = Date.parse(NOW), H = 36e5;
const RUN = (id, agoH, km, sec) => ({ id, title: 'Біг', day: 'R', started: T - agoH * H - sec * 1000, finished: T - agoH * H, dur: sec, volume: 0, ex: [], run: { km, sec } });

async function runNow(page, km, min) {
  await page.locator('[data-pick="R"]').click();
  await page.locator('.hero [data-start]').click();
  await page.locator('#sheet [data-rman]').click();   // п.24: без таймера — ручне введення
  await page.locator('#rkm').fill(String(km));
  await page.locator('#rmin').fill(String(min));
  await page.locator('#sheet [data-finish]').click();
  await page.waitForSelector('#runtime');
}

test('п.23: після бігу зверху — загальний час і різниця з минулим бігом; темп — теж з різницею', async () => {
  const { page, errors, ctx } = await openApp(browser, srv.url, { file: '_test.html', history: [RUN('p', 72, 10, 3700)] });
  await runNow(page, 10, 60);
  const t = await page.locator('#runtime').innerText();
  assert.match(t, /Загальний час/);
  assert.match(t, /1:00:00/, `загальний час: ${t}`);
  assert.match(t, /минулого разу 1:01:40 \(10 км\) · −1:40/, t);
  const green = await page.evaluate(() => { const e = document.createElement('b'); e.style.color = 'var(--neo2)'; document.body.append(e); const c = getComputedStyle(e).color; e.remove(); return c; });
  assert.equal(await page.locator('#runtime b').evaluate(e => getComputedStyle(e).color), green, 'швидше — зеленим');
  const kpi = await page.locator('#sheet .kpi').innerText();
  assert.match(kpi, /Дистанція[\s\S]*10[\s\S]*Темп[\s\S]*6:00[\s\S]*минулого разу 6:10 · −0:10/, kpi);
  const top = await page.locator('#runtime').boundingBox(), dist = await page.locator('#sheet .kpi > div').nth(1).boundingBox();
  assert.ok(top.y < dist.y, 'загальний час — зверху, над дистанцією');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('п.23: перший біг — час є, порівняння немає; повільніше — сірим «+»', async () => {
  const { page, ctx } = await openApp(browser, srv.url, { file: '_test.html', history: [] });
  await runNow(page, 5, 31);
  const t = await page.locator('#runtime').innerText();
  assert.match(t, /31:00/);
  assert.doesNotMatch(t, /минулого разу/);
  await ctx.close();
  const b = await openApp(browser, srv.url, { file: '_test.html', history: [RUN('p', 72, 10, 3600)] });
  await runNow(b.page, 10, 62);
  assert.match(await b.page.locator('#runtime').innerText(), /\+2:00/);
  await b.ctx.close();
});

test('п.23: в Історії біг показує порівняння з попереднім бігом', async () => {
  const { page, errors, ctx } = await openApp(browser, srv.url, { file: '_test.html', hash: 'hist', history: [RUN('a', 96, 10, 3700), RUN('b', 2, 10, 3600)] });
  await page.locator('.hrow summary').first().click();
  const t = await page.locator('.hrow[open] .runcmp').innerText();
  assert.match(t, /Час: минулого разу 1:01:40 \(10 км\) · −1:40/, t);
  assert.match(t, /Темп: минулого разу 6:10 · −0:10/, t);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('п.24 (рішення 13.12.2026): інша дистанція — час не порівнюємо як «рекорд», лише показуємо минулий; темп — порівнюємо', async () => {
  const { page, errors, ctx } = await openApp(browser, srv.url, { file: '_test.html', history: [RUN('p', 72, 10, 3700)] });
  await runNow(page, 5.2, 31);
  const t = await page.locator('#runtime').innerText();
  assert.match(t, /минулого разу 1:01:40 \(10 км\)/, t);
  assert.doesNotMatch(t, /−30/, 'без «−30:40» зеленим');
  assert.match(await page.locator('#sheet .kpi').innerText(), /Темп[\s\S]*минулого разу 6:10 · /);
  assert.deepEqual(errors, []);
  await ctx.close();
});
