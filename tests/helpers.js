// Спільне для тестів: локальний сервер, браузер, сторінка з вигаданими даними.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { NOW, makeHistory } from './fixtures/history.js';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json',
  '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.webp': 'image/webp', '.svg': 'image/svg+xml',
  '.mp4': 'video/mp4', '.wasm': 'application/wasm' };

export function startServer() {
  const state = { gone: false };  // gone: сервер відповідає 404 на все, як вимкнений сайт
  const srv = http.createServer((req, res) => {
    if (state.gone) { res.writeHead(404, { 'content-type': 'text/html' }); return res.end('<h1>404</h1>'); }
    const p = path.normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname)).replace(/^([/\\])+/, '');
    const f = path.join(ROOT, p || 'index.html');
    if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' });
    fs.createReadStream(f).pipe(res);
  });
  return new Promise(ok => srv.listen(0, '127.0.0.1', () => ok({ url: `http://127.0.0.1:${srv.address().port}`, close: () => srv.close(), state })));
}

export const launch = () => chromium.launch(process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM } : {});

/**
 * Нова сторінка застосунку: вигадана історія, фіксована дата NOW, київський час.
 * Повертає { page, errors, csp } — помилки сторінки й порушення CSP збираються.
 * init — додатковий скрипт до запуску сторінки (наприклад, імітація Capacitor): функція або [функція, аргумент].
 */
// textZoom — збільшений системний шрифт Android (Налаштування → Розмір шрифту): WebView збільшує лише текст, не розміри блоків;
// у Chromium те саме дає мобільний режим + text-size-adjust (напр. 130 — шрифт 130 %)
export async function openApp(browser, base, { file = 'index.html', hash = 'train', history = makeHistory(), profile = { name: 'Тест', bkr: 'off' }, width = 390, now = NOW, init = null, textZoom = null, secs = true, onb = false, wu0 = true } = {}) {
  if (wu0 && profile) profile = { wu: 0, wuv: 1, ...profile };      // п.105: руханка тепер увімкнена за замовчуванням — у старих тестах вимикаємо
  const ctx = await browser.newContext({ deviceScaleFactor: +process.env.SHOT_DPR || 1, viewport: { width, height: 900 }, timezoneId: 'Europe/Kyiv', locale: 'uk-UA', serviceWorkers: 'block', colorScheme: 'dark',
    ...(textZoom ? { isMobile: true, hasTouch: true } : {}) });
  if (textZoom) await ctx.addInitScript(z => {                     // з самого початку, як на телефоні — до першого малювання
    const add = () => { if (!document.head) return false; const st = document.createElement('style');
      st.textContent = `html{-webkit-text-size-adjust:${z}%!important;text-size-adjust:${z}%!important}`; document.head.append(st); return true; };
    if (!add()) { const mo = new MutationObserver(() => { if (add()) mo.disconnect(); }); mo.observe(document, { childList: true, subtree: true }); }
  }, textZoom);
  await ctx.addInitScript(([h, p, o]) => {
    if (sessionStorage.getItem('__seeded')) return;
    sessionStorage.setItem('__seeded', '1');
    localStorage.clear();
    localStorage.setItem('gym2.hist', h);
    localStorage.setItem('gym2.prof', p);
    if (!o) localStorage.setItem('gym2.onb', '1');                 // п.92: знайомство вже пройдено (onb: true — показати)
  }, [JSON.stringify(history), JSON.stringify(profile), onb]);
  if (init) await ctx.addInitScript(...(Array.isArray(init) ? init : [init]));
  const page = await ctx.newPage();
  await page.clock.setFixedTime(new Date(now));
  const errors = [], csp = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => { if (/Content Security Policy/i.test(m.text())) csp.push(m.text()); });
  await page.goto(`${base}/${file}#${hash}`);
  await page.waitForSelector('#app .topbar, #app .top');
  if (hash === 'set' && secs) await openSecs(page);
  return { page, errors, csp, ctx };
}

// Пункт 35: розділи Налаштувань за замовчуванням згорнуті. Тести, що відкривають застосунок одразу на Налаштуваннях
// (hash 'set'), бачать їх розгорнутими (secs: false — як у людини, усе згорнуто). Розгорнуте лишається, доки на екрані.
export const openSecs = page => page.evaluate(() => document.querySelectorAll('#app details[data-sec]').forEach(d => { d.open = true; }));
export const hist = page => page.evaluate(() => JSON.parse(localStorage.getItem('gym2.hist') || '[]'));
export const text = (page, sel) => page.locator(sel).first().innerText();

/** Відмітити підхід i поточної вправи (вправа на одну руку, п.63 — обидві галочки: ліва й права). */
export async function tickOnly(page, i) {
  const one = page.locator(`#sheet [data-tick="${i}"]`);
  if (await one.count()) { await one.click(); return; }
  await page.locator(`#sheet [data-tick2="${i}|l"]`).click();
  await page.locator(`#sheet [data-tick2="${i}|r"]`).click();
}

/** Відмітити підхід i поточної вправи й закрити таймер відпочинку, якщо він з’явився. */
export async function tick(page, i) {
  await tickOnly(page, i);
  const rest = page.locator('[data-rest="0"]');
  if (await rest.count() && await rest.first().isVisible()) await rest.first().click();
}

/** Завершити програму: якщо зроблено не все, кнопка перепитує — натискаємо вдруге. */
export async function finishSess(page) {
  const f = page.locator('#sheet [data-finish]');
  await f.click();
  if (await f.count() && await f.getAttribute('data-armed')) await f.click();
}

// Пункт 30: «Історія» й «Налаштування» — у меню ☰ зверху зліва; Тренування, Статистика, Вправи, Пристрої — нижні вкладки
export const MENU_ITEMS = ['Мій профіль', 'Налаштування', 'Історія', 'Резервна копія', 'Поділитися з друзями', 'Часті питання', 'Про застосунок'];   // п.96: «Налаштування» — одна сторінка з групами
export async function goTo(page, name) {
  if (MENU_ITEMS.includes(name)) {
    await page.locator('#app [data-menu]').click();
    await page.locator('#menu .mitem', { hasText: name }).click();
  } else await page.locator('.tab', { hasText: name }).click();
}
