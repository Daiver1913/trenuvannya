// Шар «платформа» (src/js/00-platform.js): сайт і версія для Claude поводяться кожна по-своєму.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { startServer, launch, openApp, hist, text } from './helpers.js';
import { makeHistory } from './fixtures/history.js';

let srv, browser;
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'trenuvannya-plat-'));
before(async () => { srv = await startServer(); browser = await launch(); });
after(async () => { await browser?.close(); srv?.close(); fs.rmSync(tmp, { recursive: true, force: true }); });
const open = opts => openApp(browser, srv.url, opts);
const byId = a => [...a].sort((x, y) => x.id.localeCompare(y.id));

test('сайт: збірка «web», дані на пристрої переживають перезавантаження', async () => {
  const { page, errors, ctx } = await open({ file: '_test.html' });
  assert.equal(await page.evaluate(() => window.__T.BUILD), 'web');
  await page.evaluate(() => window.__T.PLAT.kv.set('gym2.t', { a: [1, 'два'] }));
  await page.reload();
  assert.deepEqual(await page.evaluate(() => window.__T.PLAT.kv.get('gym2.t', null)), { a: [1, 'два'] });
  assert.equal(await page.evaluate(() => window.__T.PLAT.kv.get('gym2.nema', 7)), 7);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('сайт: резервна копія зберігається у файл і відновлюється без втрат', async () => {
  const { page, errors, ctx } = await open({ hash: 'set' });
  assert.match(await text(page, '#app'), /Історія зберігається на цьому телефоні/);
  const [dl] = await Promise.all([page.waitForEvent('download'), page.locator('[data-backup]').click()]);
  assert.match(dl.suggestedFilename(), /^trenuvannya-kopiya-2026-12-10\.json$/);
  const f = path.join(tmp, dl.suggestedFilename());
  await dl.saveAs(f);
  const j = JSON.parse(fs.readFileSync(f, 'utf8'));
  assert.equal(j.app, 'trenuvannya');
  assert.deepEqual(byId(j.workouts), byId(makeHistory()));
  assert.deepEqual(errors, []);
  await ctx.close();

  // на «новому телефоні» без історії
  const fresh = await open({ hash: 'set', history: [] });
  await fresh.page.locator('#restore').setInputFiles(f);
  await fresh.page.locator('[data-restorego]').click();
  await fresh.page.waitForFunction(n => JSON.parse(localStorage.getItem('gym2.hist') || '[]').length === n, makeHistory().length);
  assert.deepEqual(byId(await hist(fresh.page)), byId(makeHistory()));
  assert.deepEqual(fresh.errors, []);
  await fresh.ctx.close();
});

test('версія для Claude: без акаунта Claude не пропонує файл і не обіцяє зберігання на телефоні', async () => {
  const { page, errors, ctx } = await open({ file: 'dist/claude.html', hash: 'set' });
  const t = await text(page, '#app');
  assert.match(t, /Історія зберігається лише в цьому браузері/);
  assert.match(t, /Збереження файлу тут недоступне/);
  assert.equal(await page.locator('[data-backup]').count(), 0);
  for (const tab of ['Тренування', 'Статистика', 'Історія', 'Вправи', 'Пристрої']) await page.locator('.tab', { hasText: tab }).click();
  assert.deepEqual(errors, []);
  await ctx.close();
});

// Імітація моста Capacitor: записує виклики плагінів, як їх побачив би телефон.
const FAKE_CAPACITOR = () => {
  window.__calls = [];
  window.Capacitor = {
    getPlatform: () => 'android',
    nativePromise: (plugin, method, options) => {
      window.__calls.push({ plugin, method, options });
      if (plugin === 'Filesystem' && method === 'writeFile') return Promise.resolve({ uri: 'file:///cache/' + options.path });
      return Promise.resolve({});
    },
  };
};
const calls = page => page.evaluate(() => window.__calls);

test('застосунок (Android): копія — у файл і системне «Поділитися», без помилок', async () => {
  const { page, errors, csp, ctx } = await open({ file: 'www/index.html', hash: 'set', init: FAKE_CAPACITOR });
  assert.match(await text(page, '#app'), /Історія зберігається на цьому телефоні/);
  await page.locator('[data-backup]').click();
  await page.waitForFunction(() => window.__calls.some(c => c.plugin === 'Share'));
  const [w, sh] = (await calls(page)).filter(c => c.plugin === 'Filesystem' || c.plugin === 'Share');
  assert.equal(w.method, 'writeFile');
  assert.equal(w.options.path, 'trenuvannya-kopiya-2026-12-10.json');
  assert.equal(w.options.directory, 'CACHE');
  assert.deepEqual(byId(JSON.parse(w.options.data).workouts), byId(makeHistory()));
  assert.deepEqual(sh.options.files, ['file:///cache/trenuvannya-kopiya-2026-12-10.json']);
  await page.waitForFunction(() => /Копію збережено/.test(document.querySelector('#toast').textContent));
  assert.deepEqual(errors, []); assert.deepEqual(csp, []);
  await ctx.close();
});

test('застосунок (Android): екран не гасне під час тренування', async () => {
  const { page, errors, ctx } = await open({ file: 'www/index.html', init: FAKE_CAPACITOR });
  await page.locator('[data-start]').first().click();
  await page.waitForFunction(() => window.__calls.some(c => c.plugin === 'KeepAwake' && c.method === 'keepAwake'));
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('застосунок (Android): сигнал відпочинку вібрує через Haptics', async () => {
  const { page, errors, ctx } = await open({ file: 'www/index.html', hash: 'set', init: FAKE_CAPACITOR });
  await page.locator('[data-sigtest]').first().click();
  await page.waitForFunction(() => window.__calls.filter(c => c.plugin === 'Haptics').length === 3, null, { timeout: 5000 });
  assert.deepEqual((await calls(page)).filter(c => c.plugin === 'Haptics').map(c => c.options.duration), [250, 250, 400]);
  assert.match(await text(page, '#toast'), /вібрація ✓/);
  assert.deepEqual(errors, []);
  await ctx.close();
});
