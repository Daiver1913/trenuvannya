// Розкладка на телефонах: ширини 360/390/412, темна й світла тема, звичайний і великий шрифт,
// виріз під годинник зверху й системна смуга знизу (як в Android-застосунку).
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer, launch, openApp, tickOnly } from './helpers.js';

let srv, browser;
before(async () => { srv = await startServer(); browser = await launch(); });
after(async () => { await browser?.close(); srv?.close(); });

const SA = { top: 36, bottom: 24 };
const VIEWS = ['train', 'stats', 'hist', 'lib', 'dev', 'set', 'gen', 'rmd', 'bkp', 'faq', 'about'];
// Імітація телефона: Capacitor передає відступи змінними --safe-area-inset-*
const PHONE = ([t, b]) => addEventListener('DOMContentLoaded', () => {
  const r = document.documentElement.style;
  r.setProperty('--safe-area-inset-top', t + 'px'); r.setProperty('--safe-area-inset-bottom', b + 'px');
});

// Що вилазить за край екрана або обрізане карткою: рядки тексту (їх справжня ширина, а не ширина блоку) і елементи
function overflow() {
  const W = innerWidth, bad = [];
  const name = e => e.tagName.toLowerCase() + (e.getAttribute('class') ? '.' + e.getAttribute('class').trim().split(/\s+/).join('.') : '');
  const clipOf = el => {                    // найближчий предок, що обрізає вміст; прокрутка (таблиці) — так задумано
    for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) {
      const o = getComputedStyle(p).overflowX;
      if (o === 'auto' || o === 'scroll') return null;
      if (o !== 'visible') return p.getBoundingClientRect();
    }
    return { left: 0, right: W };
  };
  const check = (el, r, what) => {
    if (!r.width || !r.height || el.closest('[aria-hidden="true"]') || getComputedStyle(el).visibility === 'hidden') return;
    const c = clipOf(el);
    if (c && (r.right > Math.min(c.right, W) + 1 || r.left < Math.max(c.left, 0) - 1)) bad.push(`${name(el)} ${Math.round(r.left)}…${Math.round(r.right)} ${what}`);
  };
  for (const root of [document.getElementById('app'), document.getElementById('sheet'), document.getElementById('menu')]) {
    const tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    for (let n; (n = tw.nextNode());) {
      if (!n.textContent.trim()) continue;
      const rg = document.createRange(); rg.selectNodeContents(n);
      check(n.parentElement, rg.getBoundingClientRect(), `текст «${n.textContent.trim().slice(0, 30)}»`);
    }
    for (const el of root.querySelectorAll('button, input, select, img, video, svg, .glass, .tag')) check(el, el.getBoundingClientRect(), 'елемент');
  }
  return { page: document.documentElement.scrollWidth - W, bad: [...new Set(bad)].slice(0, 5) };
}

// Вертикаль: шапка нижче годинника, нижня панель вище системної смуги, кінець сторінки прокручується з-під панелі
async function vertical(page) {
  return page.evaluate(async ([top, bottom]) => {
    const H = innerHeight, tabs = document.querySelector('.tabs').getBoundingClientRect();
    const head = document.querySelector('#app > *:not([hidden])').getBoundingClientRect();
    scrollTo(0, 1e7); await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
    const kids = [...document.querySelectorAll('#app > *')].filter(e => e.getBoundingClientRect().height > 0);
    const last = kids[kids.length - 1].getBoundingClientRect();
    scrollTo(0, 0);
    return { headTop: head.top, tabsBottom: H - tabs.bottom, tabsTop: tabs.top, lastBottom: last.bottom, top, bottom };
  }, [SA.top, SA.bottom]);
}

for (const width of [360, 390, 412]) for (const theme of ['dark', 'light']) for (const fs of ['n', 'l']) {
  test(`екран ${width} px, тема ${theme}, шрифт ${fs === 'l' ? 'великий' : 'звичайний'}: нічого не вилазить і не ховається`, async () => {
    const { page, errors, ctx } = await openApp(browser, srv.url, { file: 'www/index.html', width, init: [PHONE, [SA.top, SA.bottom]],
      profile: { name: 'Тест', bkr: 'off', theme, fs, sex: 'm', born: '1990', bw: [{ t: Date.parse('2026-12-01T09:00:00+02:00'), kg: 82 }] } });
    await page.setViewportSize({ width, height: 760 });
    const problems = [];
    for (const v of VIEWS) {
      await page.evaluate(h => { location.hash = h; }, v); await page.waitForTimeout(120);
      const o = await page.evaluate(overflow);
      if (o.page > 0) problems.push(`${v}: сторінка ширша за екран на ${o.page} px`);
      if (o.bad.length) problems.push(`${v}: вилазить ${o.bad.join('; ')}`);
      const y = await vertical(page);
      if (y.headTop < y.top) problems.push(`${v}: шапка під годинником (${y.headTop} < ${y.top})`);
      if (y.tabsBottom < y.bottom) problems.push(`${v}: нижня панель заходить на системну смугу`);
      if (y.lastBottom > y.tabsTop + 1) problems.push(`${v}: кінець сторінки не виходить з-під нижньої панелі (${Math.round(y.lastBottom)} > ${Math.round(y.tabsTop)})`);
    }
    // п.30: меню ☰ — панель у межах екрана, шапка нижче годинника, пункти вище системної смуги, нічого не вилазить
    await page.evaluate(() => { location.hash = 'train'; }); await page.waitForTimeout(120);
    await page.locator('#app [data-menu]').click(); await page.locator('#menu .mpanel').waitFor(); await page.waitForTimeout(300);
    { const o = await page.evaluate(overflow);
      if (o.page > 0 || o.bad.length) problems.push(`меню: вилазить ${o.bad.join('; ')}`);
      const m = await page.evaluate(() => { const r = s => document.querySelector(s).getBoundingClientRect(), p = r('#menu .mpanel'), it = [...document.querySelectorAll('#menu .mitem')].map(e => e.getBoundingClientRect());
        return { left: p.left, right: p.right, head: r('#menu .mhead').top, last: it[it.length - 1].bottom, W: innerWidth, H: innerHeight }; });
      if (m.left < 0 || m.right > m.W - 40) problems.push(`меню: панель ${Math.round(m.left)}…${Math.round(m.right)} — має лишатись смуга затемненого фону`);
      if (m.head < SA.top) problems.push(`меню: шапка під годинником (${m.head} < ${SA.top})`);
      if (m.last > m.H - SA.bottom) problems.push('меню: пункти заходять на системну смугу'); }
    await page.keyboard.press('Escape');
    // відкрите тренування: кнопка «Завершити» досяжна, нічого не вилазить
    await page.locator('.hero [data-start]').click();
    const o = await page.evaluate(overflow);
    if (o.page > 0 || o.bad.length) problems.push(`тренування: вилазить ${o.bad.join('; ')}`);
    const fin = page.locator('#sheet [data-finish]');
    await fin.scrollIntoViewIfNeeded();
    const b = await fin.boundingBox();
    if (!b || b.y + b.height > 760 - SA.bottom) problems.push('тренування: кнопку «Завершити» не видно над системною смугою');
    assert.deepEqual(problems, []);
    assert.deepEqual(errors, []);
    await ctx.close();
  });
}

// Контраст тексту з фоном (WCAG): основний ≥ 7, другорядний ≥ 4.5, кольорові акценти ≥ 3 (великі цифри й значки)
test('контраст кольорів у темній і світлій темі', async () => {
  const { page, ctx } = await openApp(browser, srv.url, { file: 'www/index.html' });
  const problems = [];
  for (const theme of ['dark', 'light']) {
    const r = await page.evaluate(theme => {
      document.documentElement.setAttribute('data-theme', theme);
      const rgb = v => { const d = document.createElement('i'); d.style.color = `var(${v})`; document.body.append(d); const c = getComputedStyle(d).color.match(/[\d.]+/g).map(Number); d.remove(); return c; };
      const lum = ([r, g, b]) => [r, g, b].map(x => { x /= 255; return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }).reduce((a, x, i) => a + x * [0.2126, 0.7152, 0.0722][i], 0);
      const cr = (a, b) => { const [x, y] = [lum(rgb(a)), lum(rgb(b))].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
      return Object.fromEntries(['--ink', '--mute', '--neo', '--neo2', '--hot', '--amb', '--rec'].map(v => [v, +cr(v, '--bg').toFixed(2)]));
    }, theme);
    for (const [v, c] of Object.entries(r)) {
      const need = v === '--ink' ? 7 : v === '--mute' || v === '--rec' ? 4.5 : 3;   // --rec: «Новий рекорд» — звичайний текст
      if (c < need) problems.push(`${theme} ${v}: ${c} < ${need}`);
    }
  }
  assert.deepEqual(problems, []);
  await ctx.close();
});

// Панель відпочинку: час і кнопки не налазять одне на одне; внизу під системними кнопками не просвічує вміст
for (const width of [360, 412]) for (const fs of ['n', 'l']) {
  test(`панель відпочинку ${width} px, шрифт ${fs === 'l' ? 'великий' : 'звичайний'}: без накладок, низ екрана закритий`, async () => {
    const { page, errors, ctx } = await openApp(browser, srv.url, { file: 'www/index.html', width, init: [PHONE, [SA.top, 48]],
      profile: { name: 'Тест', bkr: 'off', fs, rest: 90 } });
    await page.setViewportSize({ width, height: 760 });
    await page.locator('.hero [data-start]').click();
    await tickOnly(page, 0);
    await page.waitForSelector('#rest:not([hidden])');
    // підкладки не ловлять дотики (pointer-events:none); для перевірки «що видно» робимо їх видимими для elementFromPoint
    await page.addStyleTag({ content: '.tabs::before,.nbar,.sbar{pointer-events:auto!important}' });
    const problems = [];
    const check = async where => {
      const r = await page.evaluate(() => {
        const box = e => e.getBoundingClientRect(), hit = (a, b) => a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1;
        const rg = n => { const x = document.createRange(); x.selectNodeContents(n); return x.getBoundingClientRect(); };
        const rest = document.getElementById('rest'), parts = [];
        const tw = document.createTreeWalker(rest, NodeFilter.SHOW_TEXT);
        for (let n; (n = tw.nextNode());) if (n.textContent.trim() && !n.parentElement.closest('button')) parts.push([n.textContent.trim(), rg(n)]);
        rest.querySelectorAll('button').forEach(b => parts.push([b.innerText.trim(), box(b)]));
        const over = [];
        for (let i = 0; i < parts.length; i++) for (let j = i + 1; j < parts.length; j++) if (hit(parts[i][1], parts[j][1])) over.push(`«${parts[i][0]}» на «${parts[j][0]}»`);
        const R = box(rest); if (R.right > innerWidth || R.left < 0) over.push('панель ширша за екран');
        // що видно під системними кнопками й між панеллю та низом екрана
        const seen = [];
        for (const y of [innerHeight - 2, innerHeight - 24, innerHeight - 46, R.bottom + 4]) for (const x of [30, innerWidth / 2, innerWidth - 30]) {
          const e = document.elementFromPoint(x, y);
          if (e && (e.closest('#app') || e.closest('#sheet'))) seen.push(`${Math.round(y)}: ${e.tagName.toLowerCase()} «${(e.innerText || '').trim().slice(0, 20)}»`);
        }
        return { over, seen };
      });
      if (r.over.length) problems.push(`${where}: накладка ${r.over.join(', ')}`);
      if (r.seen.length) problems.push(`${where}: внизу просвічує ${r.seen.slice(0, 3).join('; ')}`);
    };
    await check('тренування');
    await page.locator('#sheet [data-pause]').first().click();
    await page.waitForTimeout(150);
    await page.evaluate(() => scrollTo(0, 600));
    await check('головна');
    assert.deepEqual(problems, []);
    assert.deepEqual(errors, []);
    await ctx.close();
  });
}
