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
  assert.match(t, /минулого разу 1:01:40 \(10 км\) · на 1 хв і 40 с швидше/, t);
  const green = await page.evaluate(() => { const e = document.createElement('b'); e.style.color = 'var(--neo2)'; document.body.append(e); const c = getComputedStyle(e).color; e.remove(); return c; });
  assert.equal(await page.locator('#runtime b').evaluate(e => getComputedStyle(e).color), green, 'швидше — зеленим');
  const kpi = await page.locator('#sheet .kpi').innerText();
  assert.match(kpi, /Дистанція[\s\S]*10[\s\S]*Темп[\s\S]*6:00[\s\S]*минулого разу 6:10 · на 10 с\/км швидше/, kpi);
  const top = await page.locator('#runtime').boundingBox(), dist = await page.locator('#sheet .kpi > div').nth(1).boundingBox();
  assert.ok(top.y < dist.y, 'загальний час — зверху, над дистанцією');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('п.23: перший біг — час є, порівняння немає; повільніше — словами (п.103)', async () => {
  const { page, ctx } = await openApp(browser, srv.url, { file: '_test.html', history: [] });
  await runNow(page, 5, 31);
  const t = await page.locator('#runtime').innerText();
  assert.match(t, /31:00/);
  assert.doesNotMatch(t, /минулого разу/);
  await ctx.close();
  const b = await openApp(browser, srv.url, { file: '_test.html', history: [RUN('p', 72, 10, 3600)] });
  await runNow(b.page, 10, 62);
  assert.match(await b.page.locator('#runtime').innerText(), /на 2 хв повільніше/);
  await b.ctx.close();
});

test('п.23: в Історії біг показує порівняння з попереднім бігом', async () => {
  const { page, errors, ctx } = await openApp(browser, srv.url, { file: '_test.html', hash: 'hist', history: [RUN('a', 96, 10, 3700), RUN('b', 2, 10, 3600)] });
  await page.locator('.hrow summary').first().click();
  const t = await page.locator('.hrow[open] .runcmp').innerText();
  assert.match(t, /Час: минулого разу 1:01:40 \(10 км\) · на 1 хв і 40 с швидше/, t);
  assert.match(t, /Темп: минулого разу 6:10 · на 10 с\/км швидше/, t);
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

// п.103 (Daiver, 17.12.2026): краще — зеленим, гірше — червоним, різниця менше 1 % — сірим; зрозумілими словами замість «+0:59»;
// інша дистанція — порівнюємо темп і дистанцію (більша — краще); пульс — зеленим
const col = (page, v) => page.evaluate(v => { const e = document.createElement('b'); e.style.color = v; document.body.append(e); const c = getComputedStyle(e).color; e.remove(); return c; }, v);
test('п.103: Історія бігу — повільніший темп червоним словами, коротша дистанція червоним, пульс зеленим', async () => {
  const runs = [RUN('a', 2, 10, 3615), RUN('b', 96, 12, 3635)];
  runs[0].run.hr = 152;
  const { page, errors, ctx } = await openApp(browser, srv.url, { file: '_test.html', hash: 'hist', history: runs });
  await page.locator('.hrow summary').first().click();
  const row = page.locator('.hrow[open]');
  const t = await row.locator('.runcmp').innerText();
  assert.match(t, /Час: минулого разу 1:00:35 \(12 км\)$/m, 'інша дистанція — час не порівнюємо');
  assert.match(t, /Темп: минулого разу 5:03 · на 59 с\/км повільніше/, t);
  assert.match(t, /Дистанція: минулого разу 12 км · на 2 км менше/, t);
  assert.doesNotMatch(t, /\+0:59/);
  const [green, red] = [await col(page, 'var(--neo2)'), await col(page, 'var(--hot)')];
  const bs = await row.locator('.runcmp b').evaluateAll(b => b.map(e => [e.textContent, getComputedStyle(e).color]));
  assert.deepEqual(bs.map(x => x[1]), [red, red], JSON.stringify(bs));
  assert.equal(await row.locator('b', { hasText: /^152$/ }).evaluate(e => getComputedStyle(e).color), green, 'пульс — зеленим');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('п.103: швидший темп і довша дистанція — зеленим; різниця менше 1 % — сірим', async () => {
  const { page, errors, ctx } = await openApp(browser, srv.url, { file: '_test.html', hash: 'hist', history: [RUN('a', 2, 12, 4200), RUN('b', 96, 10, 3600), RUN('c', 200, 10, 3620)] });
  const [green, grey] = [await col(page, 'var(--neo2)'), await col(page, 'var(--mute)')];
  await page.locator('.hrow summary').first().click();
  let bs = await page.locator('.hrow[open] .runcmp b').evaluateAll(b => b.map(e => [e.textContent, getComputedStyle(e).color]));
  assert.match(bs[0][0], /на 10 с\/км швидше/); assert.match(bs[1][0], /на 2 км більше/);
  assert.deepEqual(bs.map(x => x[1]), [green, green], JSON.stringify(bs));
  await page.locator('.hrow summary').first().click();
  await page.locator('.hrow summary').nth(1).click();   // 10 км за 60:00 проти 60:20 — менше 1 %
  bs = await page.locator('.hrow[open] .runcmp b').evaluateAll(b => b.map(e => [e.textContent, getComputedStyle(e).color]));
  assert.match(bs[0][0], /на 20 с швидше/);
  assert.deepEqual(bs.map(x => x[1]), [grey, grey], JSON.stringify(bs));
  assert.deepEqual(errors, []);
  await ctx.close();
});
