// Пункт 52: системних списків (<select>) немає — одна власна панель вибору знизу. Вигадані дані.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { startServer, launch, openApp, ROOT } from './helpers.js';

let srv, browser;
before(async () => { srv = await startServer(); browser = await launch(); });
after(async () => { await browser?.close(); srv?.close(); });
const prof = page => page.evaluate(() => JSON.parse(localStorage.getItem('gym2.prof') || '{}'));

test('п.52: у коді немає <select> (коментарі не рахуються)', () => {
  const dir = path.join(ROOT, 'src/js'), bad = [];
  for (const f of fs.readdirSync(dir)) {
    const code = fs.readFileSync(path.join(dir, f), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:])\/\/.*$/gm, '$1');
    if (/<select\b/i.test(code)) bad.push(f);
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
  await page.locator('#g_w').click();
  assert.equal(await page.locator('#selp .wt').count(), 3, 'плитки ваги — з гир у профілі');
  await page.locator('#selp [data-selv="12"]').click();
  assert.match(await page.locator('#g_w').innerText(), /12 кг/);
  await page.locator('#g_r').fill('15');
  await page.locator('[data-gadd]').click();
  const g = (await prof(page)).goals.at(-1);
  assert.deepEqual([g.e, g.w, g.r], ['row', 12, 15]);
  assert.deepEqual(errors, []);
  await ctx.close();
});
