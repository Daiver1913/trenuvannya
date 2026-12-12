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

// Android-збірка з GitHub: плагін оновлення. openErr — посилання не відкрилось
const FAKE_UPDATE = ([openErr, checkErr]) => {
  window.__calls = [];
  window.Capacitor = {
    getPlatform: () => 'android', PluginHeaders: [{ name: 'AppUpdate', methods: [] }],
    nativePromise: (plugin, method, options) => {
      window.__calls.push({ plugin, method, options });
      if (plugin !== 'AppUpdate') return Promise.resolve({});
      if (method === 'info') return Promise.resolve({ current: 12 });
      if (method === 'check' && checkErr) return Promise.reject(new Error(checkErr));
      if (method === 'check') return Promise.resolve({ current: 12, latest: 14, version: '0.1.14', size: 4500000,
        url: 'https://github.com/Daiver1913/trenuvannya/releases/download/v0.1.14/trenuvannya-14.apk' });
      if (method === 'open') return openErr ? Promise.reject(new Error(openErr)) : Promise.resolve({});
      return Promise.resolve({});
    },
  };
};

test('застосунок з GitHub: кнопка оновлення знаходить нову версію і відкриває її в браузері', async () => {
  const { page, errors, csp, ctx } = await open({ file: 'www/index.html', hash: 'set', init: [FAKE_UPDATE, [null]],
    profile: { name: 'Тест', bkr: 'off', upd: 'off' } });
  await page.waitForSelector('[data-updchk]');
  assert.match(await text(page, '#app'), /Версія 0\.1\.12/);
  await page.locator('[data-updchk]').click();
  await page.waitForSelector('[data-updgo]');
  assert.match(await text(page, '#app'), /Є нова версія 0\.1\.14 \(4,3 МБ\)/);
  await page.locator('[data-updgo]').click();
  await page.waitForFunction(() => /завантажується в браузері[\s\S]*trenuvannya-14\.apk/.test(document.getElementById('app').innerText));
  const inst = (await calls(page)).find(c => c.method === 'open');
  assert.equal(inst.options.url, 'https://github.com/Daiver1913/trenuvannya/releases/download/v0.1.14/trenuvannya-14.apk');
  assert.deepEqual(errors, []); assert.deepEqual(csp, []);
  await ctx.close();
});

test('застосунок з GitHub: посилання не відкрилось — пояснює і дає спробувати ще', async () => {
  const { page, ctx } = await open({ file: 'www/index.html', hash: 'set', init: [FAKE_UPDATE, ['no browser']], profile: { name: 'Тест', bkr: 'off', upd: 'off' } });
  await page.locator('[data-updchk]').click();
  await page.locator('[data-updgo]').click();
  await page.waitForFunction(() => /Не вдалося відкрити посилання/.test(document.getElementById('app').innerText));
  assert.equal(await page.locator('[data-updgo]').count(), 1);
  await ctx.close();
});

test('застосунок з GitHub: перевірка не вдалась — показує причину й дає спробувати ще', async () => {
  const { page, errors, ctx } = await open({ file: 'www/index.html', hash: 'set', init: [FAKE_UPDATE, [null, 'GitHub: API відповів 403; сторінка релізів відповіла 503']],
    profile: { name: 'Тест', bkr: 'off', upd: 'off' } });
  await page.locator('[data-updchk]').click();
  await page.waitForFunction(() => /Не вдалося перевірити оновлення/.test(document.getElementById('app').innerText));
  assert.match(await text(page, '#app'), /Причина: GitHub: API відповів 403; сторінка релізів відповіла 503/);
  assert.equal(await page.locator('[data-updchk]').count(), 1, 'кнопка «Перевірити» лишається');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('п.27: застосунок з GitHub при запуску сам перевіряє і показує зверху смужку «Є нова версія»; дотик — завантаження', async () => {
  const { page, errors, ctx } = await open({ file: 'www/index.html', init: [FAKE_UPDATE, [null]] });
  await page.waitForSelector('#app .updban');
  assert.match(await text(page, '#app .updban'), /Є нова версія 0\.1\.14[\s\S]*Оновити/);
  const ban = await page.locator('#app .updban').boundingBox(), pick = await page.locator('#app .pick').boundingBox();
  assert.ok(ban.y < pick.y, 'смужка — зверху, над вибором програми');
  assert.equal((await calls(page)).filter(c => c.method === 'check').length, 1);
  await page.locator('#app .updban').click();
  await page.waitForFunction(() => /Завантажується в браузері[\s\S]*trenuvannya-14\.apk/.test(document.querySelector('#app .updban').innerText));
  assert.equal((await calls(page)).find(c => c.method === 'open').options.url, 'https://github.com/Daiver1913/trenuvannya/releases/download/v0.1.14/trenuvannya-14.apk');
  await page.reload(); await page.waitForSelector('#app .updban');
  assert.equal((await calls(page)).filter(c => c.method === 'check').length, 0, 'за годину вдруге не перевіряє — але смужка лишається');
  assert.match(await text(page, '#app .updban'), /Є нова версія 0\.1\.14/);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('п.27: оновлення немає — смужки немає; після встановлення нової версії смужка зникає; перевірку можна вимкнути', async () => {
  const SAME = () => { window.__calls = []; window.Capacitor = { getPlatform: () => 'android', PluginHeaders: [{ name: 'AppUpdate', methods: [] }],
    nativePromise: (plugin, method, options) => { window.__calls.push({ plugin, method, options });
      if (method === 'info') return Promise.resolve({ current: 14 });
      if (method === 'check') return Promise.resolve({ current: 14, latest: 14, version: '0.1.14', url: 'https://x/14.apk' });
      return Promise.resolve({}); } }; };
  const a = await open({ file: 'www/index.html', init: [SAME] });
  await a.page.waitForFunction(() => window.__calls.some(c => c.method === 'check')); await a.page.waitForTimeout(300);
  assert.equal(await a.page.locator('.updban').count(), 0, 'немає оновлення — нічого не показує');
  await a.ctx.close();
  // знайдена раніше 0.1.14 (пам’ять смужки), а встановлена вже 14 — смужки немає, навіть без нової перевірки
  const b = await open({ file: 'www/index.html', init: () => {
    localStorage.setItem('gym2.updNew', JSON.stringify({ latest: 14, v: '0.1.14', url: 'https://x/14.apk' })); localStorage.setItem('gym2.updAt', String(Date.now()));
    window.__calls = []; window.Capacitor = { getPlatform: () => 'android', PluginHeaders: [{ name: 'AppUpdate', methods: [] }],
      nativePromise: (plugin, method, options) => { window.__calls.push({ plugin, method, options }); return Promise.resolve(method === 'info' ? { current: 14 } : {}); } }; } });
  await b.page.waitForFunction(() => window.__calls.some(c => c.method === 'info')); await b.page.waitForTimeout(300);
  assert.equal(await b.page.locator('.updban').count(), 0, 'нову версію встановлено — смужка зникла');
  assert.equal(await b.page.evaluate(() => localStorage.getItem('gym2.updNew')), 'null', 'пам’ять смужки очищено');
  await b.ctx.close();
  const c = await open({ file: 'www/index.html', init: [FAKE_UPDATE, [null]], profile: { name: 'Тест', bkr: 'off', upd: 'off' } });
  await c.page.waitForTimeout(500);
  assert.equal((await calls(c.page)).filter(x => x.method === 'check').length, 0, 'вимкнено — не перевіряє');
  assert.equal(await c.page.locator('.updban').count(), 0);
  await c.ctx.close();
});

test('оновлення з GitHub немає на сайті, в Claude і в збірці без плагіна', async () => {
  for (const [file, init] of [['index.html', null], ['dist/claude.html', null], ['www/index.html', FAKE_CAPACITOR]]) {
    const { page, errors, ctx } = await open({ file, hash: 'set', init });
    assert.doesNotMatch(await text(page, '#app'), /Оновлення застосунку/, file);
    assert.deepEqual(errors, [], file);
    await ctx.close();
  }
});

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

test('сайт вимкнули: встановлений застосунок відкривається зі збереженої версії, дані на місці', async () => {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 900 }, timezoneId: 'Europe/Kyiv', locale: 'uk-UA' });
  await ctx.addInitScript(h => { if (!localStorage.getItem('gym2.hist')) localStorage.setItem('gym2.hist', h); }, JSON.stringify(makeHistory()));
  const page = await ctx.newPage();
  const errors = []; page.on('pageerror', e => errors.push(e.message));
  try {
    await page.goto(`${srv.url}/index.html#hist`);
    await page.waitForFunction(() => navigator.serviceWorker.controller, null, { timeout: 15000 }).catch(async () => { await page.reload(); await page.waitForFunction(() => navigator.serviceWorker.controller); });
    await page.reload();  // тепер сторінка точно в кеші service worker
    await page.waitForSelector('#app .topbar, #app .top');
    srv.state.gone = true;
    await page.reload();
    await page.waitForSelector('#app .topbar, #app .top');
    assert.match(await text(page, '#app'), /історія/i);
    assert.equal((await hist(page)).length, makeHistory().length);
    assert.deepEqual(errors, []);
  } finally { srv.state.gone = false; await ctx.close(); }
});

test('сайт і застосунок: жодного запиту до інших серверів, шрифти вбудовані й працюють', async () => {
  for (const file of ['index.html', 'www/index.html']) {
    const { page, errors, csp, ctx } = await open({ file, hash: 'train' });
    const ext = [];
    page.on('request', r => { if (!r.url().startsWith(srv.url) && !r.url().startsWith('data:') && !r.url().startsWith('blob:')) ext.push(r.url()); });
    for (const v of ['stats', 'hist', 'lib', 'dev', 'set', 'train']) { await page.evaluate(h => { location.hash = h; }, v); await page.waitForTimeout(80); }
    await page.reload(); await page.waitForSelector('#app .topbar');
    await page.evaluate(() => document.fonts.ready);
    assert.ok(await page.evaluate(() => document.fonts.check('600 20px Oswald', 'Тренування') && document.fonts.check('400 16px Inter', 'Привіт')), `${file}: шрифти`);
    assert.ok(await page.evaluate(() => [...document.fonts].some(f => f.family.replace(/"/g, '') === 'Oswald' && f.status === 'loaded')), `${file}: Oswald завантажено`);
    assert.deepEqual(ext, [], file); assert.deepEqual(errors, [], file); assert.deepEqual(csp, [], file);
    await ctx.close();
  }
});
