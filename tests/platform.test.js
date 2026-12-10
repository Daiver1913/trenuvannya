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
