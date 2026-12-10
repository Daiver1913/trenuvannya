// Сховище телефона: багато років історії, повна пам’ять.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { startServer, launch, openApp, hist, tick } from './helpers.js';
import { makeHistory, makeYears } from './fixtures/history.js';

let srv, browser;
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'trenuvannya-'));
before(async () => { srv = await startServer(); browser = await launch(); });
after(async () => { await browser?.close(); srv?.close(); fs.rmSync(tmp, { recursive: true, force: true }); });

// Імітація повної пам’яті: поки window.__full, запис історії кидає ту саму помилку, що й справжній браузер
const FULL = () => {
  const set = Storage.prototype.setItem;
  Storage.prototype.setItem = function (k, v) {
    if (window.__full && k === 'gym2.hist') throw new DOMException('The quota has been exceeded.', 'QuotaExceededError');
    return set.call(this, k, v);
  };
};
const toastText = page => page.locator('#toast').innerText();

test('10 років історії: займає менше половини сховища, вкладки відкриваються швидко', async () => {
  const h = makeYears(10);
  const size = JSON.stringify(h).length;
  assert.ok(size < 2.5e6, `10 років = ${(size / 1e6).toFixed(2)} млн символів (браузер дає ~5)`);
  const t0 = Date.now();
  const { page, errors, ctx } = await openApp(browser, srv.url, { history: h });
  const load = Date.now() - t0;
  const slow = [];
  for (const v of ['stats', 'hist', 'lib', 'dev', 'set', 'train']) {
    const ms = await page.evaluate(async v => {
      const t = performance.now(), done = new Promise(r => addEventListener('hashchange', r, { once: true }));
      location.hash = v; await done; return performance.now() - t;
    }, v);
    if (ms > 1500) slow.push(`${v}: ${Math.round(ms)} мс`);
  }
  assert.ok(load < 8000, `запуск ${load} мс`);
  assert.deepEqual(slow, []);
  assert.deepEqual(errors, []);
  assert.equal((await hist(page)).length, h.length);
  await ctx.close();
});

test('пам’ять заповнена: тренування не зникає мовчки, його можна зберегти пізніше', { todo: 'виправлення чекає погодження (прев’ю)' }, async () => {
  const { page, ctx } = await openApp(browser, srv.url, { init: FULL });
  const before = (await hist(page)).length;
  await page.locator('.hero [data-start]').click();
  await tick(page, 0);
  await page.evaluate(() => { window.__full = true; });
  await page.locator('#sheet [data-finish]').click();
  await page.waitForTimeout(200);
  assert.match(await toastText(page), /не збережено/i, 'людина має дізнатися, що запис не збережено');
  assert.equal((await hist(page)).length, before);
  assert.ok(await page.evaluate(() => !!localStorage.getItem('gym2.sess')), 'незавершене тренування лишається');
  await page.reload(); await page.waitForSelector('#app .topbar');
  assert.ok(await page.evaluate(() => !!localStorage.getItem('gym2.sess')), 'і після перезапуску');
  // місце звільнилося — завершуємо ще раз
  await page.evaluate(() => { window.__full = false; });
  if (!(await page.locator('#sheet [data-finish]').isVisible())) await page.locator('[data-resume], .hero [data-start]').first().click();
  await page.locator('#sheet [data-finish]').click();
  await page.waitForFunction(n => JSON.parse(localStorage.getItem('gym2.hist')).length === n + 1, before);
  await ctx.close();
});

test('пам’ять заповнена: відновлення з копії чесно каже, що не вдалося', { todo: 'виправлення чекає погодження (прев’ю)' }, async () => {
  const f = path.join(tmp, 'kopiya.json');
  const ws = makeHistory().slice(0, 3).map((w, i) => ({ ...w, id: 'r' + i }));
  fs.writeFileSync(f, JSON.stringify({ app: 'trenuvannya', v: 1, workouts: ws }));
  const { page, ctx } = await openApp(browser, srv.url, { hash: 'set', init: FULL });
  await page.evaluate(() => { window.__full = true; });
  await page.locator('#restore').setInputFiles(f);
  await page.locator('[data-restorego]').click();
  await page.waitForTimeout(200);
  const t = await toastText(page);
  assert.doesNotMatch(t, /Відновлено тренувань: 3/);
  assert.match(t, /не збережено/i);
  assert.ok(!(await hist(page)).some(w => w.id === 'r0'));
  await ctx.close();
});
