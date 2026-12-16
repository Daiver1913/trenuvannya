// Наскрізні тести: справжній index.html у браузері, натискання як у людини.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { startServer, launch, openApp, hist, text, tick, ROOT, finishSess, goTo } from './helpers.js';
import { makeHistory, poisonedBackup } from './fixtures/history.js';

let srv, browser;
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'trenuvannya-'));
before(async () => { srv = await startServer(); browser = await launch(); });
after(async () => { await browser?.close(); srv?.close(); fs.rmSync(tmp, { recursive: true, force: true }); });
const open = opts => openApp(browser, srv.url, opts);
const TABS = ['Головна', 'Бібліотека', 'Тренування', 'Статистика', 'Історія', 'Пристрої', 'Налаштування'];

test('застосунок відкривається, усі вкладки й меню працюють, без помилок і без блокувань CSP', async () => {
  const { page, errors, csp, ctx } = await open();
  for (const t of TABS) { await goTo(page, t); await page.waitForTimeout(100); }
  assert.deepEqual(errors, []); assert.deepEqual(csp, []);
  await ctx.close();
});

test('5 вкладок внизу вміщаються (320, 360, 390, 412 px), підписи не обрізані; Історії й Налаштувань там немає (вони в меню ☰)', async () => {
  for (const width of [320, 360, 390, 412]) {
  const { page, ctx } = await open({ width });
  const [n, sw, cw] = await page.evaluate(() => { const e = document.querySelector('.tabs nav'); return [e.children.length, e.scrollWidth, e.clientWidth]; });
  assert.equal(n, 5);
  // п.85, п.88: Головна · Бібліотека · Тренування · Статистика · Пристрої
  assert.deepEqual(await page.locator('.tabs .tab').allInnerTexts(), ['Головна', 'Бібліотека', 'Тренування', 'Статистика', 'Пристрої']); assert.ok(sw <= cw, `вкладки ширші за екран: ${sw} > ${cw}`);
  assert.deepEqual(await page.$$eval('.tab span', s => s.filter(x => { const r = document.createRange(); r.selectNodeContents(x); return r.getBoundingClientRect().width > x.getBoundingClientRect().width + 0.1; }).map(x => x.textContent)), [], `підписи не обрізані (${width} px)`);   // точна ширина тексту: scrollWidth округлює й пропускав «Тренуван…» на 390 px
  assert.equal(new Set(await page.$$eval('.tab', t => t.map(x => Math.round(x.getBoundingClientRect().top)))).size, 1, 'в один ряд');
  await ctx.close(); }
});

test('меню вибору: радить A, вибір B зберігається до кінця дня і запускає саме B', async () => {
  const { page, ctx } = await open();
  assert.match(await text(page, '.hero'), /РАДИМО СЬОГОДНІ[\s\S]*Груди, руки/);
  await page.locator('[data-pick="B"]').click();
  assert.match(await text(page, '.hero'), /ТВІЙ ВИБІР НА СЬОГОДНІ[\s\S]*Спина, плечі, ноги/);
  await page.reload(); await page.waitForSelector('.hero');
  assert.match(await text(page, '.hero'), /Спина, плечі, ноги/, 'вибір пам’ятається після перезавантаження');
  await page.locator('.hero [data-start]').click();
  assert.equal(await page.evaluate(() => JSON.parse(localStorage.getItem('gym2.sess')).day), 'B');
  await ctx.close();
});

test('тренування: виконані вправи зникають зі списку, завершення додає запис в історію', async () => {
  const { page, errors, ctx } = await open();
  const before = (await hist(page)).length;
  await page.locator('.hero [data-start]').click();
  const names = () => page.locator('#sheet .xl [data-jump] b').allInnerTexts();
  assert.equal((await names()).length, 4, 'інші 4 вправи в списку');
  const n = await page.locator('#sheet [data-tick], #sheet [data-tick2$="|l"]').count();
  for (let i = 0; i < n; i++) await tick(page, i);
  await page.locator('#sheet .exnav [data-jump="1"]').click();
  assert.ok(!(await names()).includes('Віджимання з ногами на лавці'), 'виконана вправа зникла зі списку');
  for (const j of [1, 2, 3, 4]) {
    await page.locator(`#sheet .exnav [data-jump="${j}"]`).click();
    const m = await page.locator('#sheet [data-tick], #sheet [data-tick2$="|l"]').count();
    for (let i = 0; i < m; i++) {
      const done = await page.locator(`#sheet [data-tick="${i}"], #sheet [data-tick2="${i}|l"]`).evaluate(e => e.closest('.set').classList.contains('done'));
      if (!done) await tick(page, i);
    }
  }
  assert.match(await text(page, '#sheet .xl'), /усі виконано/);
  await finishSess(page);
  await page.waitForFunction(n => JSON.parse(localStorage.getItem('gym2.hist')).length === n + 1, before);
  const last = (await hist(page)).sort((a, b) => b.finished - a.finished)[0];
  assert.equal(last.day, 'A'); assert.equal(last.ex.length, 5);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('картка місяця показує борг з минулих тижнів', async () => {
  // п.69: план 1–6 груд. — 2 силових і 1 пробіжка (місяць = 4 тижні: 12 і 8); прибираємо силове 4 груд. → «не встиг: 1 силове»
  const T = s => Date.parse(s + '+02:00');
  const { page, ctx } = await open({ history: makeHistory().filter(w => w.finished !== T('2026-12-04T18:00:00')) });
  const t = await text(page, '.mon');
  assert.match(t, /Грудень/i);
  assert.match(t, /Не встиг з минулих тижнів:\s*1 силове/);
  assert.match(t, /1\s*\/\s*12/); assert.match(t, /2\s*\/\s*8/);
  await ctx.close();
});

test('перевиконання: золота мітка «понад план»', async () => {
  const h = makeHistory();
  const T = s => Date.parse(s + '+02:00');
  for (const [i, d] of ['2026-12-07', '2026-12-08', '2026-12-09', '2026-12-10'].entries())
    h.push({ id: 'x' + i, title: 'X', day: 'A', started: T(d + 'T08:00:00'), finished: T(d + 'T09:00:00'), dur: 3600, volume: 0, ex: [] });
  const { page, ctx } = await open({ history: h });
  assert.match(await text(page, '.rings'), /\+1 понад план/);
  assert.equal(await text(page, '.mw.cur .ov'), '4/3', 'перевищене число тижня підсвічене');
  await ctx.close();
});

test('відновлення з «отруєного» файлу: підозріле відкинуто, чужий код не виконується', async () => {
  const f = path.join(tmp, 'poisoned.json');
  fs.writeFileSync(f, JSON.stringify(poisonedBackup()));
  const { page, errors, ctx } = await open({ hash: 'bkp' });
  await page.locator('#restore').setInputFiles(f);
  assert.match(await text(page, '.warn.r1'), /У файлі 2 тренувань[\s\S]*Пропущено 6/);
  await page.locator('[data-restorego]').click();
  await page.waitForFunction(() => JSON.parse(localStorage.getItem('gym2.hist')).some(w => w.id === 'e1'));
  for (const t of ['Історія', 'Статистика', 'Тренування', 'Головна']) await goTo(page, t);
  assert.equal(await page.evaluate(() => window.__pwn), undefined);
  assert.equal(await page.locator('img[src="x"]').count(), 0);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('CSP блокує чужий код, навіть якщо він потрапив на сторінку', async () => {
  const { page, csp, ctx } = await open();
  await page.evaluate(() => {
    const d = document.createElement('div'); d.innerHTML = '<img src="data:," onerror="window.__x=1">'; document.body.append(d);
    const s = document.createElement('script'); s.textContent = 'window.__y=1'; document.body.append(s);
  });
  await page.waitForTimeout(200);
  assert.equal(await page.evaluate(() => window.__x || window.__y), undefined);
  assert.ok(csp.length >= 2, 'браузер повідомив про заблокований код');
  await ctx.close();
});

test('імпорт з Health Connect: знаходить тренування, пропускає ходьбу й дублі', async () => {
  const zip = path.join(tmp, 'Health Connect.zip');
  execFileSync('python3', ['-I', path.join(ROOT, 'tests/fixtures/make_hc.py'), zip]);
  const { page, errors, csp, ctx } = await open({ hash: 'dev' });
  const before = (await hist(page)).length;
  await page.locator('#hcfile').setInputFiles(zip);
  await page.waitForSelector('[data-hcgo]', { timeout: 20000 });
  assert.match(await text(page, '#app'), /Знайдено 3 тренувань/);
  assert.match(await text(page, '[data-hcgo]'), /Додати 2/);
  await page.locator('[data-hcgo]').click();
  await page.waitForFunction(n => JSON.parse(localStorage.getItem('gym2.hist')).length === n + 2, before);
  const run = (await hist(page)).find(w => w.id === 'h' + Date.parse('2026-12-07T07:00:00+02:00'));
  assert.equal(run.run.km, 8.2); assert.equal(run.run.hr, 142); assert.equal(run.app, 'OHealth');
  assert.deepEqual(errors, []); assert.deepEqual(csp, []);
  await ctx.close();
});

test('імпорт з Health Connect: підозрілі назви чистяться так само, як у резервній копії (аудит безпеки)', async () => {
  const zip = path.join(tmp, 'Health Connect evil.zip');
  execFileSync('python3', ['-I', path.join(ROOT, 'tests/fixtures/make_hc.py'), zip, 'evil']);
  const { page, errors, csp, ctx } = await open({ hash: 'dev' });
  await page.locator('#hcfile').setInputFiles(zip);
  await page.waitForSelector('[data-hcgo]', { timeout: 20000 });
  await page.locator('[data-hcgo]').click();
  await page.waitForFunction(() => JSON.parse(localStorage.getItem('gym2.hist')).some(w => w.src === 'hc'));
  const hc = (await hist(page)).filter(w => w.src === 'hc');
  assert.ok(hc.length >= 2);
  for (const w of hc) { assert.doesNotMatch(w.title + w.app, /[<>`]/, JSON.stringify(w)); assert.ok(w.app.length <= 60); }
  for (const t of ['Історія', 'Статистика', 'Тренування']) await goTo(page, t);
  assert.equal(await page.locator('img[src="x"], svg[onload]').count(), 0);
  assert.deepEqual(errors, []); assert.deepEqual(csp, []);
  await ctx.close();
});

test('вкладка «Пристрої» показує OnePlus Watch і його тренування', async () => {
  const { page, ctx } = await open({ hash: 'dev' });
  const t = await text(page, '#app');
  assert.match(t, /OnePlus Watch/); assert.match(t, /Дані є/);
  await ctx.close();
});

test('Health Connect: інші версії архіву — неповна база, окремий .db, архів без бази, не той файл', async () => {
  const mk = (name, variant) => { const f = path.join(tmp, name); execFileSync('python3', ['-I', path.join(ROOT, 'tests/fixtures/make_hc.py'), f, variant]); return f; };
  const junk = path.join(tmp, 'photo.zip'); fs.writeFileSync(junk, 'це не архів');
  const { page, errors, ctx } = await open({ hash: 'dev' });
  const load = async f => {
    await page.reload(); await page.waitForSelector('#hcfile', { state: 'attached' });
    await page.locator('#hcfile').setInputFiles(f);
    await page.waitForFunction(() => { const t = document.getElementById('app').innerText; return /Знайдено|не схоже|немає бази|Не вдалося|database|error/i.test(t) && !/Читаю|Розпаковую|Рахую/.test(t); }, null, { timeout: 20000 });
    return page.locator('#app').innerText();
  };
  // стара/скорочена схема: без назв, програм, дистанції й пульсу — тренування все одно знаходяться
  assert.match(await load(mk('bare.zip', 'bare')), /Знайдено 3 тренувань/);
  assert.match(await load(mk('export.db', 'full')), /Знайдено 3 тренувань/, 'база без архіву');
  assert.match(await load(mk('notrain.zip', 'notrain')), /немає таблиці тренувань/);
  assert.match(await load(mk('nodb.zip', 'nodb')), /немає бази Health Connect/);
  const j = await load(junk);
  assert.match(j, /Не вдалося прочитати файл/);
  assert.doesNotMatch(j, /database|error/i, 'технічна помилка англійською');
  assert.deepEqual(errors, []);
  await ctx.close();
});
