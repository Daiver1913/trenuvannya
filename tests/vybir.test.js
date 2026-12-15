// Пункт 52: системних списків (<select>) немає — одна власна панель вибору знизу. Вигадані дані.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { startServer, launch, openApp, hist, ROOT } from './helpers.js';
import { NOW } from './fixtures/history.js';

let srv, browser;
before(async () => { srv = await startServer(); browser = await launch(); });
after(async () => { await browser?.close(); srv?.close(); });
const prof = page => page.evaluate(() => JSON.parse(localStorage.getItem('gym2.prof') || '{}'));

test('п.52: у коді немає <select> і системних полів дати й часу (коментарі не рахуються)', () => {
  const dir = path.join(ROOT, 'src/js'), bad = [];
  for (const f of fs.readdirSync(dir)) {
    const code = fs.readFileSync(path.join(dir, f), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:])\/\/.*$/gm, '$1');
    if (/<select\b/i.test(code) || /type=["'](date|time|datetime-local|month|week)["']/i.test(code)) bad.push(f);
  }
  assert.deepEqual(bad, []);
});

test('п.52: «Статистика» — вправа для графіка через панель; «Назад» закриває панель', async () => {
  const { page, errors, ctx } = await openApp(browser, srv.url, { hash: 'stats' });
  assert.equal(await page.locator('select').count(), 0);
  const btn = page.locator('#pe');
  const before = await btn.innerText();
  await btn.click();
  assert.equal(await page.locator('#selp .selr').count() > 10, true);
  assert.equal(await page.locator('#selp .selr.on').count(), 1);
  await page.locator('#selp .selr:not(.on)').first().click();
  assert.equal(await page.locator('#selp').isHidden(), true);
  assert.notEqual(await page.locator('#pe').innerText(), before);
  await page.locator('#pe').click();
  await page.evaluate(() => goBack());
  assert.equal(await page.locator('#selp').isHidden(), true, 'системна «Назад» закриває панель, а не екран');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('п.52: профіль — стать, вправа й вага цілі через панель; ціль зберігає вибране', async () => {
  const { page, errors, ctx } = await openApp(browser, srv.url, { profile: { name: 'Тест', bkr: 'off', kb: [8, 12, 16] } });
  await page.locator('[data-prof]').first().click();
  assert.equal(await page.locator('select').count(), 0);
  await page.locator('[data-sel="sex"]').click();
  await page.locator('#selp [data-selv="f"]').click();
  assert.equal((await prof(page)).sex, 'f');
  assert.match(await page.locator('[data-sel="sex"]').innerText(), /жінка/);
  await page.locator('#g_e').click();
  await page.locator('#selp [data-selv="row"]').click();
  assert.match(await page.locator('#g_e').innerText(), /Тяга/);
  // вага (варіант Б): − / + кроком 2 кг, швидкий вибір — 8, 16, 24, 32 кг в один ряд, «Готово»
  assert.match(await page.locator('#g_w').innerText(), /8 кг/, 'за замовчуванням — найменша своя гиря');
  await page.locator('#g_w').click();
  const num = () => page.locator('#selp .gwst .num').innerText().then(t => t.replace(/\s+/g, ' '));
  assert.equal(await num(), '8 кг');
  assert.deepEqual(await page.locator('#selp [data-gwq]').allInnerTexts(), ['8 кг', '16 кг', '24 кг', '32 кг']);
  const tops = await page.locator('#selp [data-gwq]').evaluateAll(a => a.map(b => Math.round(b.getBoundingClientRect().top)));
  assert.equal(new Set(tops).size, 1, 'швидкий вибір — в один ряд');
  await page.locator('#selp [data-gwq="32"]').click();
  assert.equal(await num(), '32 кг');
  await page.locator('#selp [data-gwst="1"]').click();
  assert.equal(await num(), '34 кг');
  for (let i = 0; i < 3; i++) await page.locator('#selp [data-gwst="-1"]').click();
  assert.equal(await num(), '28 кг');
  await page.locator('#selp [data-gwok]').click();
  assert.equal(await page.locator('#selp').isHidden(), true);
  assert.match(await page.locator('#g_w').innerText(), /28 кг/);
  await page.locator('#g_r').fill('15');
  await page.locator('[data-gadd]').click();
  const g = (await prof(page)).goals.at(-1);
  assert.deepEqual([g.e, g.w, g.r], ['row', 28, 15]);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('п.52: вага цілі — межі 2…60 кг; «Закрити» не змінює вибране', async () => {
  const { page, errors, ctx } = await openApp(browser, srv.url, { profile: { name: 'Тест', bkr: 'off', kb: [16] } });
  await page.locator('[data-prof]').first().click();
  await page.locator('#g_e').click(); await page.locator('#selp [data-selv="row"]').click();
  await page.locator('#g_w').click();
  for (let i = 0; i < 30; i++) { const b = page.locator('#selp [data-gwst="1"]'); if (await b.isDisabled()) break; await b.click(); }
  assert.match(await page.locator('#selp .gwst .num').innerText(), /^60/);
  assert.equal(await page.locator('#selp [data-gwst="1"]').isDisabled(), true);
  await page.locator('#selp .hs [data-selclose]').click();
  assert.match(await page.locator('#g_w').innerText(), /16 кг/, 'без «Готово» вага не міняється');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('п.52: ручне введення пробіжки — дата й початок через нашу панель (Daiver, 15.12.2026)', async () => {
  const { page, errors, ctx } = await openApp(browser, srv.url, { file: '_test.html', history: [] });
  await page.locator('[data-pick="R"]').click(); await page.locator('.hero [data-start]').click();
  await page.locator('[data-rman]').click();
  assert.equal(await page.locator('#sheet input[type="date"], #sheet input[type="time"]').count(), 0);
  assert.equal(await page.locator('#rdt span').innerText(), 'Сьогодні');
  assert.match(await page.locator('#rst span').innerText(), /не вказано/);
  await page.locator('#rkm').fill('8'); await page.locator('#rmin').fill('45');
  // дата: «Вчора»; введене не губиться
  await page.locator('#rdt').click();
  assert.equal(await page.locator('#selp .selr').count(), 60);
  assert.equal(await page.locator('#selp .selr.on span').innerText(), 'Сьогодні');
  await page.locator('#selp .selr', { hasText: 'Вчора' }).click();
  assert.equal(await page.locator('#rdt span').innerText(), 'Вчора');
  assert.equal(await page.locator('#rkm').inputValue(), '8');
  // початок: від поточного часу (12:00) → 07:30: години −5, хвилини +6 кроків по 5
  await page.locator('#rst').click();
  assert.match(await page.locator('#selp [data-rtok]').innerText(), /12:00/);
  for (let i = 0; i < 5; i++) await page.locator('#selp [data-rtst="h|-1"]').click();
  for (let i = 0; i < 6; i++) await page.locator('#selp [data-rtst="m|1"]').click();
  await page.locator('#selp [data-rtok]').click();
  assert.equal(await page.locator('#rst span').innerText(), '07:30');
  // «Назад» закриває панель і не змінює
  await page.locator('#rst').click(); await page.locator('#selp [data-rtst="h|1"]').click();
  await page.evaluate(() => window.__T && window.__T.goBack ? window.__T.goBack() : document.querySelector('#selp [data-selclose]').click());
  assert.equal(await page.locator('#rst span').innerText(), '07:30');
  await page.locator('#sheet [data-finish]').click();
  const w = (await hist(page))[0];
  // час застосунку — київський: перевіряю в браузері
  const [day, h, m] = await page.evaluate(t => { const d = new Date(t); return [d.getDate(), d.getHours(), d.getMinutes()]; }, w.started);
  assert.deepEqual([day, h, m, w.run.sec], [new Date(Date.parse(NOW)).getUTCDate() - 1, 7, 30, 2700], 'вчора о 07:30');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('п.52: початок пробіжки — «Без часу» повертає як було; хвилини й години йдуть по колу', async () => {
  const { page, errors, ctx } = await openApp(browser, srv.url, { file: '_test.html', history: [] });
  await page.locator('[data-pick="R"]').click(); await page.locator('.hero [data-start]').click();
  await page.locator('[data-rman]').click();
  await page.locator('#rst').click();
  await page.locator('#selp [data-rtst="m|-1"]').click();
  assert.match(await page.locator('#selp [data-rtok]').innerText(), /12:55/, 'хвилини по колу, година та сама');
  for (let i = 0; i < 12; i++) await page.locator('#selp [data-rtst="h|1"]').click();
  assert.match(await page.locator('#selp [data-rtok]').innerText(), /00:55/);
  await page.locator('#selp [data-rtok]').click();
  assert.equal(await page.locator('#rst span').innerText(), '00:55');
  await page.locator('#rst').click(); await page.locator('#selp [data-rtnone]').click();
  assert.match(await page.locator('#rst span').innerText(), /не вказано/);
  assert.deepEqual(errors, []);
  await ctx.close();
});
