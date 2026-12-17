// Пункт 12 (ZAVDANNYA.md): тест сам «бачить» накладання — текст на тексті, кнопка на кнопці, текст, обрізаний
// карткою, — на кожному екрані й після нових функцій: тренування з панеллю ваги, «Вправу завершено», «Наступна
// вправа», перепитування «Точно завершити?», екран «Зроблено» з аналізом, історія, календар, профіль, калорії.
// Ширини 320/360/412, звичайний і великий шрифт, темна й світла тема. Вигадані дані.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer, launch, openApp, tick, openSecs, tickOnly } from './helpers.js';

let srv, browser;
before(async () => { srv = await startServer(); browser = await launch(); });
after(async () => { await browser?.close(); srv?.close(); });

const H = 760, SA = { top: 36, bottom: 24 };
const PHONE = ([t, b]) => addEventListener('DOMContentLoaded', () => {
  const r = document.documentElement.style;
  r.setProperty('--safe-area-inset-top', t + 'px'); r.setProperty('--safe-area-inset-bottom', b + 'px');
});

// Що налазить одне на одне в межах одного «шару» (звичайний потік, або та сама закріплена панель),
// і що обрізане по ширині чи висоті карткою з overflow:hidden. Рядки тексту — кожен окремо (getClientRects).
function overlaps() {
  const W = innerWidth, VH = innerHeight, out = [];
  const nm = e => e.tagName.toLowerCase() + (e.getAttribute('class') ? '.' + e.getAttribute('class').trim().split(/\s+/)[0] : '');
  const shown = e => {   // вміст згорнутого (і вкладеного в згорнутий — п.35: «Як рахується відновлення» всередині «Тренування»)
    for (let d = e.closest('details:not([open])'); d; d = d.parentElement && d.parentElement.closest('details:not([open])')) { const sm = e.closest('summary'); if (!sm || sm.parentElement !== d) return false; }
    for (let p = e; p && p !== document.body; p = p.parentElement) {
    const s = getComputedStyle(p); if (s.display === 'none' || s.visibility === 'hidden' || +s.opacity === 0 || p.hidden || p.getAttribute('aria-hidden') === 'true') return false; } return true; };
  const layer = e => { for (let p = e; p && p !== document.body; p = p.parentElement) { const pos = getComputedStyle(p).position; if (pos === 'fixed' || pos === 'sticky' || pos === 'absolute') return p; } return document.body; };
  // найближчий предок, що обрізає вміст (undefined — такого немає); null — горизонтальна смуга з прокруткою
  const clipOf = e => {
    for (let p = e.parentElement; p && p !== document.body && p !== document.getElementById('sheet'); p = p.parentElement) {
      const s = getComputedStyle(p);
      if (s.overflowX === 'auto' || s.overflowX === 'scroll') return null;
      if (s.overflowX !== 'visible' || s.overflowY !== 'visible') return p.getBoundingClientRect();
    }
  };
  const items = [];
  const add = (el, r, label, kind) => {
    if (r.width < 2 || r.height < 2 || r.bottom < 0 || r.top > VH) return;   // лише те, що зараз на екрані
    items.push({ el, r, label, kind, layer: layer(el), media: /^(IMG|VIDEO)$/.test(el.tagName) });
  };
  const sheet = document.getElementById('sheet'), sheetOn = sheet && !sheet.hidden;   // відкрита шторка закриває головний екран
  const menu = document.getElementById('menu'), menuOn = menu && !menu.hidden;          // відкрите меню ☰ — затемнений фон над усім
  for (const root of [sheetOn || menuOn ? null : document.getElementById('app'), document.getElementById('sheet'), document.getElementById('rest'), menuOn ? null : document.querySelector('.tabs'), menu]) {
    if (!root || !shown(root)) continue;
    const tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    for (let n; (n = tw.nextNode());) {
      const t = n.textContent.trim(); if (!t || !shown(n.parentElement) || n.parentElement.closest('svg')) continue;
      const rg = document.createRange(); rg.selectNodeContents(n);
      // рамка рядка від шрифту (Oswald) значно вища за самі літери — беремо смугу літер: середина ± 0,4 розміру шрифту
      const fz = parseFloat(getComputedStyle(n.parentElement).fontSize);
      // підпис, що скорочується «…» (text-overflow), обрізаний навмисно — беремо лише видиму частину
      const ell = getComputedStyle(n.parentElement).textOverflow === 'ellipsis' ? n.parentElement.getBoundingClientRect() : null;
      for (const r of rg.getClientRects()) { const c = (r.top + r.bottom) / 2, h = Math.min(r.height / 2, fz * 0.4);
        const L = ell ? Math.max(r.left, ell.left) : r.left, R = ell ? Math.min(r.right, ell.right) : r.right;
        add(n.parentElement, new DOMRect(L, c - h, R - L, 2 * h), `«${t.slice(0, 24)}»`, 't'); }
    }
    for (const el of root.querySelectorAll('button, input, select, img, video')) if (shown(el)) add(el, el.getBoundingClientRect(), `${nm(el)} «${(el.innerText || el.value || '').trim().slice(0, 20)}»`, 'e');
  }
  const hit = (a, b) => Math.min(a.right, b.right) - Math.max(a.left, b.left) > 2 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 2;
  for (let i = 0; i < items.length; i++) for (let j = i + 1; j < items.length; j++) {
    const a = items[i], b = items[j];
    if (a.media || b.media) continue;                                  // текст поверх відео/фото — задумано (заставка)
    if (a.layer !== b.layer || a.el === b.el || a.el.contains(b.el) || b.el.contains(a.el)) continue;
    if (hit(a.r, b.r)) out.push(`${a.label} на ${b.label}`);
  }
  for (const it of items) {
    const c = clipOf(it.el);
    if (c === null) continue;                                          // у смузі з прокруткою (вкладки вправ) — задумано
    if (it.r.right > W + 1 || it.r.left < -1) { out.push(`${it.label} за краєм екрана`); continue; }
    if (c && (it.r.right > c.right + 1 || it.r.left < c.left - 1 || it.r.bottom > c.bottom + 1 || it.r.top < c.top - 1)) out.push(`${it.label} обрізано`);
  }
  return [...new Set(out)];
}

async function look(page, where, problems) {
  await page.waitForTimeout(120);
  // прокручуємо екран (сторінку або відкриту шторку) зверху донизу, перевіряючи кожен «кадр»
  const steps = await page.evaluate(h => { const s = document.getElementById('sheet'); const el = s && !s.hidden ? s : document.scrollingElement;
    el.scrollTo(0, 0); return Math.max(1, Math.ceil((el.scrollHeight - el.clientHeight) / (h * 0.6)) + 1); }, H);
  for (let k = 0; k < Math.min(steps, 8); k++) {
    if (k) await page.evaluate(h => { const s = document.getElementById('sheet'); const el = s && !s.hidden ? s : document.scrollingElement; el.scrollBy(0, h * 0.6); }, H);
    await page.waitForTimeout(40);
    const o = await page.evaluate(overlaps);
    for (const x of o.slice(0, 8)) problems.add(`${where}: ${x}`);
  }
  await page.evaluate(() => { const s = document.getElementById('sheet'); if (s) s.scrollTo(0, 0); scrollTo(0, 0); });
}

// закрити всі шторки «Назад» (день → календар → головна)
async function shut(page) {
  for (let k = 0; k < 4 && await page.locator('#sheet:not([hidden]) [data-close]').count(); k++) {
    await page.locator('#sheet [data-close]').first().click(); await page.waitForTimeout(80);
  }
}

// тема на розкладку не впливає (лише кольори), тож на кожній ширині: звичайний шрифт — темна, великий — світла
// плюс збільшений системний шрифт Android (130 %) — на 360 і 412 px
const CASES = [];
for (const width of [320, 360, 412]) for (const [fs, theme] of [['n', 'dark'], ['l', 'light']]) CASES.push({ width, fs, theme });
for (const width of [360, 412]) CASES.push({ width, fs: 'n', theme: 'dark', textZoom: 130 });
for (const { width, fs, theme, textZoom } of CASES) {
  test(`накладки ${width} px, шрифт ${fs === 'l' ? 'великий' : 'звичайний'}${textZoom ? `, системний шрифт Android ${textZoom} %` : ''}, тема ${theme}: усі екрани й нові кнопки`, async () => {
    const { page, errors, ctx } = await openApp(browser, srv.url, { file: 'www/index.html', width, textZoom, init: [PHONE, [SA.top, SA.bottom]],
      profile: { name: 'Тест', bkr: 'off', theme, fs, sex: 'm', born: '1990', rest: 90, bw: [{ t: Date.parse('2026-12-01T09:00:00+02:00'), kg: 82 }],
        // п.102: два нагадування (тренування й пробіжка), щоб екран «Нагадування» перевірявся з картками
        rmds: [{ id: 'r1', t: '14:00', d: [0, 1, 2, 3, 4, 5, 6], on: true, k: 'tr' }, { id: 'r2', t: '07:00', d: [1, 3, 5], on: false, k: 'run' }] } });
    await page.setViewportSize({ width, height: H });
    const problems = new Set();
    for (const v of ['train', 'stats', 'hist', 'lib', 'dev', 'set', 'gen', 'nal', 'rmd', 'bkp', 'faq', 'about']) {
      await page.evaluate(h => { location.hash = h; }, v);
      if (v === 'hist') { await page.waitForTimeout(120); await page.locator('details.hrow').first().evaluate(d => { d.open = true; }); }
      await look(page, v, problems);
      if (v === 'set') { await openSecs(page); await look(page, 'set (розділи розгорнуто)', problems); }   // п.35
      if (v === 'nal') { await page.locator('#app details.nrow').evaluateAll(a => a.forEach(d => { d.open = true; })); await look(page, 'nal (усі рядки розгорнуто)', problems); }   // п.96
      // п.30: кнопка меню ☰ зверху зліва на кожному головному екрані; відкрите меню (на Тренуванні й Налаштуваннях — з позначеним пунктом)
      if (v === 'train' || v === 'set') {
        await page.locator('#app [data-menu]').click(); await page.locator('#menu .mpanel').waitFor();
        await look(page, `меню ☰ (${v})`, problems);
        await page.keyboard.press('Escape');
      }
    }
    await page.evaluate(() => { location.hash = 'train'; }); await page.waitForTimeout(120);
    await page.locator('[data-calopen]').first().click(); await look(page, 'календар', problems);
    const day = page.locator('#sheet [data-cday]').last();
    if (await day.count()) { await day.click(); await look(page, 'день у календарі', problems); }
    await shut(page);
    await page.locator('[data-prof]').first().click(); await look(page, 'профіль', problems);
    await shut(page);

    // тренування: калорії під повтореннями, панель ваги, «Вправу завершено» + «Наступна», «Точно завершити?», «Зроблено»
    await page.locator('.hero [data-start]').click();
    await look(page, 'тренування', problems);
    // панель ваги — на першій вправі з вагою (у вправ із власною вагою її немає)
    const nav = page.locator('#sheet .exnav [data-jump]'), nn = await nav.count();
    for (let k = 0; k < nn && !await page.locator('#sheet [data-wp]').count(); k++) await nav.nth(k).click();
    assert.ok(await page.locator('#sheet [data-wp]').count(), 'є вправа з вагою');
    await page.locator('#sheet [data-wp]').first().click(); await look(page, 'панель ваги', problems);
    await page.locator('#sheet .wpanel [data-wpclose]').click();
    await tickOnly(page, 0);
    if (await page.locator('#rest:not([hidden])').count()) await look(page, 'відпочинок', problems);
    await page.locator('[data-rest="0"]').first().click().catch(() => {});
    for (let i = 1; await page.locator(`#sheet [data-tick="${i}"], #sheet [data-tick2="${i}|l"]`).count(); i++) await tick(page, i);
    await page.locator('#sheet .exdone').waitFor();
    await look(page, 'вправу завершено', problems);
    await page.locator('#sheet .fin-btn').click();
    await page.locator('#sheet .fin-btn.armed').waitFor();
    await look(page, 'точно завершити', problems);
    await page.locator('#sheet .fin-btn.armed').click();
    await page.waitForTimeout(200);
    await look(page, 'зроблено', problems);

    assert.deepEqual([...problems], []);
    assert.deepEqual(errors, []);
    await ctx.close();
  });
}

// Сама перевірка «бачить» накладки: навмисно ламаємо розкладку — має знайти
test('перевірка накладок ловить зламану розкладку', async () => {
  const { page, ctx } = await openApp(browser, srv.url, { file: 'www/index.html', width: 360, profile: { name: 'Тест', bkr: 'off' } });
  await page.setViewportSize({ width: 360, height: H });
  await page.addStyleTag({ content: '.tab{letter-spacing:8px}.tab span{overflow:visible!important;text-overflow:clip!important}' });
  assert.ok((await page.evaluate(overlaps)).some(x => /на button\.tab/.test(x)), 'підписи вкладок одне на одному');
  // п.30: підпис у меню ☰, що вилазить за панель, — теж знаходить
  await page.locator('#app [data-menu]').click();
  await page.addStyleTag({ content: '.mitem b{white-space:nowrap;letter-spacing:3px}' });
  assert.ok((await page.evaluate(overlaps)).some(x => /Резервна копія/.test(x)), 'підпис пункту меню обрізаний панеллю');
  await page.keyboard.press('Escape');
  await page.locator('.hero [data-start]').click();
  const nav = page.locator('#sheet .exnav [data-jump]'), nn = await nav.count();
  for (let k = 0; k < nn && !await page.locator('#sheet [data-wp]').count(); k++) await nav.nth(k).click();
  await page.addStyleTag({ content: '#sheet .reps .rv{max-width:none!important;flex:none!important}#sheet .reps input{width:160px!important}' });
  // рядок підходу — на екрані (над назвою вправи тепер ще рядок «силова · на кожну руку», п.63/66)
  await page.locator('#sheet .set').first().evaluate(e => e.scrollIntoView({ block: 'center' }));
  // −/+ мають сталі 48 px (не стискаються), тож завелике поле або налазить на них, або виштовхує їх на вагу й ✓
  assert.ok((await page.evaluate(overlaps)).some(x => /input|button\.sq/.test(x)), 'поле повторень розпирає рядок: налазить на кнопки');
  await ctx.close();
});

// Пункт 24: біг — перед бігом (вага, «інша»), таймер іде, введення після таймера, ручне введення, «Зроблено»
for (const [width, textZoom, fs] of [[320, null, 'l'], [360, 130, 'n'], [390, null, 'n']]) {
  test(`накладки бігу ${width} px${textZoom ? `, системний шрифт ${textZoom} %` : ''}${fs === 'l' ? ', великий шрифт' : ''}: таймер, введення, вага`, async () => {
    const T = Date.parse('2026-12-10T12:00:00+02:00');
    const { page, errors, ctx } = await openApp(browser, srv.url, { file: 'www/index.html', width, textZoom, init: [PHONE, [SA.top, SA.bottom]],
      profile: { name: 'Тест', bkr: 'off', fs, bw: [{ t: T - 864e5, kg: 82 }] },
      history: [{ id: 'p', title: 'Біг', day: 'R', started: T - 72 * 36e5 - 3700e3, finished: T - 72 * 36e5, dur: 3700, volume: 0, ex: [], run: { km: 10.5, sec: 3700, hr: 150, kg: 12.5 } }] });
    await page.setViewportSize({ width, height: H });
    const problems = new Set();
    await page.locator('[data-pick="R"]').click();
    await page.locator('.hero [data-start]').click();
    await page.locator('#sheet [data-rkgo]').click();
    await look(page, 'перед бігом', problems);
    await page.locator('#sheet [data-rstart]').click();
    await page.clock.setFixedTime(new Date(T + 3723e3));
    await page.waitForFunction(() => document.querySelector('#rclock')?.textContent === '1:02:03');
    await look(page, 'таймер іде', problems);
    await page.locator('#sheet [data-rpause]').click();
    await look(page, 'пауза', problems);
    await page.locator('#sheet [data-rgo]').click();
    await page.locator('#sheet [data-rstop]').click();
    await page.locator('#rkm').fill('10,25'); await page.locator('#rhr').fill('151');
    await look(page, 'після таймера', problems);
    await page.locator('#sheet [data-finish]').click();
    await page.waitForSelector('#runtime');
    await look(page, 'зроблено (біг)', problems);
    await page.locator('#sheet [data-close]').click();
    await page.locator('[data-pick="R"]').click();
    await page.locator('.hero [data-start]').click();
    await page.locator('#sheet [data-rman]').click();
    await page.locator('#rkm').fill('8'); await page.locator('#rmin').fill('47');
    await look(page, 'вручну', problems);
    assert.deepEqual([...problems], []);
    assert.deepEqual(errors, []);
    await ctx.close();
  });
}

// Пункт 22: у рядку підходу вага, «−», число повторів і «+» — однакової висоти й на одній лінії
for (const [width, textZoom] of [[320, null], [360, null], [412, null], [412, 130]]) {
  test(`рядок підходу ${width} px${textZoom ? `, системний шрифт ${textZoom} %` : ''}: поле повторів не вище й не ширше за свій проміжок`, async () => {
    const { page, ctx } = await openApp(browser, srv.url, { file: 'www/index.html', width, textZoom, profile: { name: 'Тест', bkr: 'off' } });
    await page.setViewportSize({ width, height: H });
    await page.locator('.hero [data-start]').click();
    const nav = page.locator('#sheet .exnav [data-jump]'), nn = await nav.count();
    for (let k = 0; k < nn && !await page.locator('#sheet [data-wp]').count(); k++) await nav.nth(k).click();
    const rows = await page.locator('#sheet .set:not(.bw)').evaluateAll(a => a.map(r => {
      const b = s => r.querySelector(s).getBoundingClientRect(), w = b('.wbtn'), m = b('[data-rp$="|-1"]'), i = b('input'), p = b('[data-rp$="|1"]');
      return { h: [w.height, m.height, i.height, p.height].map(Math.round), mid: [w, m, i, p].map(x => Math.round(x.top + x.height / 2)), gapL: Math.round(i.left - m.right), gapR: Math.round(p.left - i.right) };
    }));
    assert.ok(rows.length);
    for (const r of rows) {
      assert.ok(Math.max(...r.h) - Math.min(...r.h) <= 1, `однакова висота: ${r.h}`);
      assert.ok(Math.max(...r.mid) - Math.min(...r.mid) <= 1, `на одній лінії: ${r.mid}`);
      assert.ok(r.gapL >= 0 && r.gapR >= 0, `поле не налазить на «−» / «+»: ${r.gapL}, ${r.gapR}`);
    }
    await ctx.close();
  });
}

// Пункт 32: екран вправи з міткою важкості й розгорнутими блоками «Як виконувати» / «Як робити правильно» —
// без накладань на 320–390 px. На 320 px з великим шрифтом — усі вправи, на 360 і 390 — вибрані (найдовші тексти).
for (const { width, fs, theme, textZoom, all } of [{ width: 320, fs: 'l', theme: 'light', all: true }, { width: 360, fs: 'n', theme: 'dark', textZoom: 130 }, { width: 390, fs: 'n', theme: 'dark' }]) {
  test(`п.32: екран вправи з розгорнутими блоками, ${width} px${fs === 'l' ? ', великий шрифт' : ''}${textZoom ? `, системний шрифт ${textZoom} %` : ''} — без накладань`, async () => {
    const { page, errors, ctx } = await openApp(browser, srv.url, { file: 'www/index.html', hash: 'lib', width, textZoom, init: [PHONE, [SA.top, SA.bottom]], profile: { name: 'Тест', bkr: 'off', theme, fs } });
    await page.setViewportSize({ width, height: H });
    const problems = new Set();
    await look(page, 'бібліотека з мітками', problems);
    const ids = all ? await page.locator('#app .card').evaluateAll(a => a.map(c => c.dataset.info).filter(e => e !== 'run')) : ['windmill', 'bottoms_up', 'snatch', 'side_press'];
    let first = true;
    for (const id of ids) {
      await page.evaluate(() => scrollTo(0, 0));
      await page.locator(`#app .card[data-info="${id}"]`).click();
      if (first) { for (const k of ['k', 'p']) await page.locator(`#sheet details.how[data-how="${k}"] summary`).click(); first = false; }
      assert.equal(await page.locator('#sheet details.how[open]').count(), 2, `${id}: блоки розгорнуті`);
      await look(page, `вправа ${id}`, problems);
      await page.locator('#sheet [data-close]').click();
    }
    // під час тренування: мітка біля «Гиря» і кнопка під підказками
    await page.evaluate(() => { location.hash = 'train'; }); await page.waitForTimeout(120);
    await page.locator('.hero [data-start]').click();
    await look(page, 'тренування з міткою', problems);
    assert.deepEqual([...problems], []);
    assert.deepEqual(errors, []);
    await ctx.close();
  });
}
