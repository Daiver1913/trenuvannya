// Пункти 63 і 66: вправа на одну руку — підпис «на кожну руку», дві галочки (Л / П), підхід виконано лише з обома, піднята
// вага × 2; тип вправи (силова / кардіо / силово-кардіо) біля назви й у списку програми; кардіо в «Статистиці». Вигадані дані.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer, launch, openApp } from './helpers.js';

let srv, browser;
before(async () => { srv = await startServer(); browser = await launch(); });
after(async () => { await browser?.close(); srv?.close(); });
const NOW = '2026-12-10T12:00:00+02:00', T = Date.parse(NOW);

test('п.63: «Згинання зап’ястя» — на кожну руку, дві галочки; підхід виконано лише з обома; піднята вага за обидві руки', async () => {
  const { page, errors, ctx } = await openApp(browser, srv.url, { now: NOW, history: [], width: 360 });
  await page.locator('[data-pick="C"]').click(); await page.locator('.hero [data-start]').click();
  const i = await page.evaluate(() => [...document.querySelectorAll('#sheet .exnav [data-jump]')].findIndex(b => /зап’ястя/.test(b.textContent)));
  await page.locator(`#sheet .exnav [data-jump="${i}"]`).click();
  assert.equal(await page.locator('#sheet .vzrow .uat').innerText(), 'на кожну руку');
  assert.equal(await page.locator('#sheet [data-tick="0"]').count(), 0, 'одної галочки немає');
  await page.locator('#sheet [data-tick2="0|l"]').click();
  assert.equal(await page.locator('#sheet [data-tick2="0|l"]').getAttribute('aria-pressed'), 'true');
  assert.equal(await page.locator('#sheet .set').first().evaluate(e => e.classList.contains('done')), false, 'лише ліва — ще не виконано');
  assert.equal(await page.locator('#rest:not([hidden])').count(), 0, 'відпочинок ще не почався');
  await page.locator('#sheet [data-tick2="0|r"]').click();
  assert.ok(await page.locator('#sheet .set').first().evaluate(e => e.classList.contains('done')), 'обидві — виконано');
  await page.locator('#rest:not([hidden])').waitFor();
  const w = await page.locator('#sheet [data-wp="0"]').innerText(), r = await page.locator('#sheet input[data-r="0"]').inputValue();
  assert.match(await page.locator('#exvol').innerText(), new RegExp(`^${parseFloat(w) * +r * 2} кг$`), 'вага × повтори × 2 руки');
  // зняти одну руку — підхід знову не виконано
  await page.locator('#sheet [data-tick2="0|r"]').click();
  assert.equal(await page.locator('#sheet .set').first().evaluate(e => e.classList.contains('done')), false);
  assert.equal(await page.locator('#sheet [data-tick2="0|l"]').getAttribute('aria-pressed'), 'true', 'ліва лишилась відміченою');
  // рядок підходу не налазить сам на себе
  const ov = await page.locator('#sheet .set').first().evaluate(s => { const el = [...s.querySelectorAll('.wbtn, .sq, input, .tick')].map(e => e.getBoundingClientRect()), o = [];
    for (let a = 0; a < el.length; a++) for (let b = a + 1; b < el.length; b++) if (Math.min(el[a].right, el[b].right) - Math.max(el[a].left, el[b].left) > .5 && Math.min(el[a].bottom, el[b].bottom) - Math.max(el[a].top, el[b].top) > .5) o.push(a + '/' + b);
    return { o, r: Math.max(...el.map(x => x.right)), box: s.getBoundingClientRect().right }; });
  assert.deepEqual(ov.o, []); assert.ok(ov.r <= ov.box);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('п.66: тип вправи — біля назви й у списку програми; ривок — силово-кардіо', async () => {
  const { page, errors, ctx } = await openApp(browser, srv.url, { now: NOW, history: [] });
  await page.locator('[data-pick="C"]').click();
  const list = (await page.locator('.hero .hexl').innerText()).replace(/\s+/g, ' ');
  assert.match(list, /Ривок гирі однією рукою силово-кардіо/); assert.match(list, /Низький млин з гирею силова/);
  await page.locator('.hero [data-start]').click();
  const i = await page.evaluate(() => [...document.querySelectorAll('#sheet .exnav [data-jump]')].findIndex(b => /Ривок/.test(b.textContent)));
  await page.locator(`#sheet .exnav [data-jump="${i}"]`).click();
  assert.equal(await page.locator('#sheet .vzrow .tyt').innerText(), 'силово-кардіо');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('п.66: «Статистика» — кардіо за тиждень і місяць: біг + силово-кардіо вправи', async () => {
  const run = { id: 'r1', title: 'Біг', day: 'R', started: T - 864e5 - 1800e3, finished: T - 864e5, dur: 1800, volume: 0, ex: [], run: { km: 5, sec: 1800 } };
  const c = { id: 'c1', title: 'x', day: 'C', started: T - 2 * 864e5 - 1800e3, finished: T - 2 * 864e5, dur: 1800, volume: 100,
    ex: [{ id: 'snatch', sets: [{ w: 16, k: '16', r: 10, rs: 60 }, { w: 16, k: '16', r: 10, rs: 60 }] }, { id: 'windmill', sets: [{ w: 16, k: '16', r: 8 }] }] };
  const { page, errors, ctx } = await openApp(browser, srv.url, { hash: 'stats', now: NOW, history: [run, c] });
  const t = (await page.locator('.kcard').innerText()).replace(/\s+/g, ' ');
  // біг 30 хв + ривок: 2 підходи × (10 повторів × 2 руки × 3 с + 60 с відпочинку) = 4 хв; млин — силова, не враховано
  assert.match(t, /Тиждень 34 хв/); assert.match(t, /Місяць 34 хв/);
  assert.deepEqual(errors, []);
  await ctx.close();
});
