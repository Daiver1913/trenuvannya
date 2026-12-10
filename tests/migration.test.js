// Старі формати історії: записи з Lyfta, Health Connect і ранніх версій мають працювати без змін.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { startServer, launch, openApp, hist } from './helpers.js';
import { oldFormats, oldProfile } from './fixtures/old-formats.js';

let srv, browser;
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'trenuvannya-'));
before(async () => { srv = await startServer(); browser = await launch(); });
after(async () => { await browser?.close(); srv?.close(); fs.rmSync(tmp, { recursive: true, force: true }); });

test('файл копії: записи всіх старих форматів проходять без жодної зміни', async () => {
  const { page, ctx } = await openApp(browser, srv.url, { file: '_test.html' });
  const r = await page.evaluate(j => window.__T.SAN(j), { app: 'trenuvannya', v: 1, profile: oldProfile(), workouts: oldFormats() });
  assert.equal(r.dropped, 0);
  assert.deepEqual(r.workouts, oldFormats());
  for (const [k, v] of Object.entries(oldProfile())) assert.deepEqual(r.profile[k], v, k);
  await ctx.close();
});

test('застосунок зі старою історією: усі вкладки, розгорнуті записи й аналіз — без помилок', async () => {
  const { page, errors, ctx } = await openApp(browser, srv.url, { history: oldFormats(), profile: oldProfile() });
  for (const v of ['train', 'stats', 'lib', 'dev', 'set', 'hist']) { await page.evaluate(h => { location.hash = h; }, v); await page.waitForTimeout(80); }
  const rows = page.locator('#app details');
  const n = await rows.count();
  assert.ok(n >= oldFormats().length, `у історії ${n} записів`);
  for (let i = 0; i < n; i++) await rows.nth(i).evaluate(d => { d.open = true; });
  await page.waitForTimeout(200);
  const t = await page.locator('#app').innerText();
  assert.match(t, /Вечерняя тренировка/);
  assert.match(t, /Махи гирею/, 'старі вправи показуються назвою');
  assert.ok(await page.locator('.insslot .ins').count() >= 3, 'аналіз з’являється для силових записів');
  await page.evaluate(() => { location.hash = 'train'; });
  await page.locator('.hero [data-start]').click();          // рекомендація й старт працюють
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('відновлення копії старого формату через «Налаштування»', async () => {
  const f = path.join(tmp, 'stara-kopiya.json');
  fs.writeFileSync(f, JSON.stringify({ app: 'trenuvannya', v: 1, profile: oldProfile(), workouts: oldFormats() }));
  const { page, errors, ctx } = await openApp(browser, srv.url, { hash: 'set', history: [] });
  await page.locator('#restore').setInputFiles(f);
  await page.locator('[data-restorego]').click();
  await page.waitForFunction(n => JSON.parse(localStorage.getItem('gym2.hist') || '[]').length === n, oldFormats().length);
  assert.deepEqual((await hist(page)).sort((a, b) => b.finished - a.finished), oldFormats());
  assert.deepEqual(errors, []);
  await ctx.close();
});
