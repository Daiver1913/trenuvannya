// Зауваження незалежного перевіряльника, частина 2 (13.12.2026): заповнена пам’ять, екранування чисел з історії,
// значення не того типу в пам’яті, розмір кнопок (48 px), кінець відпочинку, коли застосунок згорнутий. Вигадані дані.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer, launch, openApp } from './helpers.js';
import { NOW } from './fixtures/history.js';

let srv, browser;
before(async () => { srv = await startServer(); browser = await launch(); });
after(async () => { await browser?.close(); srv?.close(); });

const T0 = Date.parse(NOW), DK = '2026-12-10';
const once = kv => [kv => { if (sessionStorage.getItem('__once')) return; sessionStorage.setItem('__once', '1');
  for (const [k, v] of Object.entries(kv)) localStorage.setItem(k, v); }, kv];

// 1. пам’ять заповнена: localStorage.setItem кидає QuotaExceededError
const FULL_INIT = () => { const o = Storage.prototype.setItem;
  Storage.prototype.setItem = function (k, v) { if (window.__full && this === window.localStorage) throw new DOMException('Сховище заповнене', 'QuotaExceededError'); return o.call(this, k, v); }; };
const toastOn = page => page.evaluate(() => { const t = document.getElementById('toast'); return t && !t.hidden ? t.textContent : ''; });

test('пам’ять заповнена: профіль і тренування — попередження, але не частіше ніж раз на 30 с', async () => {
  const { page, errors, ctx } = await openApp(browser, srv.url, { file: 'index.html', hash: 'set', init: FULL_INIT });
  await page.evaluate(() => { window.__full = true; });
  // профіль (saveProf): відпочинок за замовчуванням
  await page.locator('[data-restdef="120"]').click();
  assert.match(await toastOn(page), /Пам’ять застосунку заповнена — НЕ збережено/);
  assert.notEqual(await page.evaluate(() => JSON.parse(localStorage.getItem('gym2.prof')).rest), 120, 'нічого не записано');
  // тренування (saveSess) одразу після — без нового попередження (не частіше ніж раз на 30 с)
  await page.evaluate(() => { document.getElementById('toast').hidden = true; location.hash = 'train'; });
  await page.locator('.hero [data-start]').click();
  await page.locator('#sheet [data-tick="0"]').waitFor();
  assert.equal(await toastOn(page), '', 'за 30 с удруге не показує');
  assert.equal(await page.evaluate(() => localStorage.getItem('gym2.sess')), null);
  // через 31 с — знову попереджає
  await page.clock.setFixedTime(new Date(T0 + 31e3));
  await page.locator('#sheet [data-tick="0"]').click();
  assert.match(await toastOn(page), /Пам’ять застосунку заповнена/);
  // місце звільнилось — запис іде як завжди
  await page.evaluate(() => { window.__full = false; document.getElementById('toast').hidden = true; });
  await page.locator('#sheet [data-tick="1"]').click();
  assert.ok(await page.evaluate(() => JSON.parse(localStorage.getItem('gym2.sess')).ex[0].sets[1].done));
  assert.deepEqual(errors, []);
  await ctx.close();
});

// 2. значення з історії, профілю й годинника потрапляють у HTML лише екранованими
const X = '<img src=x onerror="window.__xss=1">';
const XHIST = [
  { id: 'r1', title: 'Біг', day: 'R', started: T0 - 50 * 36e5, finished: T0 - 49 * 36e5, dur: 3600, volume: 0, ex: [], run: { km: X, sec: 3600, hr: X, kg: X } },
  { id: 'r2', title: 'Біг', day: 'R', started: T0 - 30 * 36e5, finished: T0 - 29 * 36e5, dur: 1800, volume: 0, ex: [], run: { km: 5, sec: 1800, hr: 140 } },
  { id: 's1', title: 'Груди, руки', day: 'A', started: T0 - 25 * 36e5, finished: T0 - 24 * 36e5, dur: 3000, volume: 100,
    ex: [{ id: 'floor_press', sets: [{ w: 16, k: '16', r: X }] }, { id: 'decline_pushup', sets: [{ w: 0, r: X }] }] },
];
const XLS = {
  'gym2.watch': JSON.stringify({ on: true, at: T0 - 6e4, granted: ['HeartRate'], use: { hr: true, runs: true, sleep: true, rest: true, day: true } }),
  'gym2.wdata': JSON.stringify({ rest: { bpm: X, t: T0 - 36e5, base: null }, runs: [{ s: T0 - 3 * 36e5, e: T0 - 2 * 36e5, km: 5, hr: X, kcal: 300 }],
    day: { d: DK, steps: 5000, kcal: 2000 }, week: [{ d: X, n: 100 }, { d: DK, n: 5000 }] }),
};
const noImg = page => page.evaluate(() => [...document.querySelectorAll('img[src="x"], [onerror]')].map(e => e.parentElement.outerHTML.slice(0, 300)));

test('числа з історії, профілю й годинника екрануються: рядок з <img> не стає елементом', async () => {
  const { page, errors, ctx } = await openApp(browser, srv.url, { file: 'index.html', history: XHIST, init: once(XLS),
    profile: { name: 'Тест', bkr: 'off', height: X, bw: [{ t: T0 - 864e5, kg: X }], plan: { s: 3, r: 2, km: X }, goals: [{ id: X, t: 'run', km: 5, min: 30 }] } });
  const seen = [];
  const look = async where => { const b = await noImg(page); if (b.length) seen.push(where + ': ' + b.join(' | ')); };
  await look('головна');
  for (const v of ['stats', 'hist', 'dev', 'set']) {
    await page.evaluate(h => { location.hash = h; }, v); await page.waitForTimeout(150);
    if (v === 'hist') await page.evaluate(() => document.querySelectorAll('details.hrow').forEach(d => { d.open = true; }));
    await look(v);
  }
  await page.evaluate(() => { location.hash = 'train'; }); await page.waitForTimeout(100);
  await page.locator('[data-prof]').first().click(); await look('профіль');
  await page.locator('#sheet [data-close]').first().click();
  await page.evaluate(() => { location.hash = 'lib'; }); await page.waitForTimeout(100);
  await page.locator('#app [data-info="floor_press"]').first().click(); await page.waitForTimeout(100); await look('вправа');
  assert.deepEqual(seen, []);
  assert.equal(await page.evaluate(() => window.__xss), undefined);
  // текст показано як текст (не зникає)
  await page.evaluate(() => { location.hash = 'stats'; }); await page.waitForTimeout(100);
  assert.match(await page.locator('#app').innerText(), /<img src=x/);
  assert.deepEqual(errors, []);
  await ctx.close();
});

// 3. значення не того типу в пам’яті (об’єкт чи число замість списку) — застосунок відкривається, екрани працюють
for (const [name, kv, profile] of [
  ['об’єкти замість списків', { 'gym2.feelLog': '{}', 'gym2.feel': '{}', 'gym2.wdata': '{"runs":{},"week":5,"apps":"x"}', 'gym2.devs': '{"bt":5}',
    'gym2.watch': '{"on":true,"use":"x","granted":{}}', 'gym2.pick': '[]', 'gym2.sess': '{}' },
    { name: 'Тест', bkr: 'off', kb: {}, db: 5, bw: {}, meas: 'x', goals: 5, plan: 3, restEx: [], clOk: {} }],
  ['числа й списки замість об’єктів', { 'gym2.feelLog': '5', 'gym2.feel': `{"d":"${DK}","m":5,"ks":3,"t":1}`, 'gym2.wdata': '[1,2]', 'gym2.devs': '7',
    'gym2.watch': '[]', 'gym2.pick': '5', 'gym2.sess': '{"day":"A","ex":[{"id":"floor_press","sets":[null,5]},{"id":"oh_ext","sets":[{"w":16,"k":"16","r":8,"done":false}]}],"hr":{}}' },
    { name: 'Тест', bkr: 'off', bw: [null, 5], goals: [null], plan: null }],
]) {
  test(`пам’ять з ${name}: застосунок відкривається без помилок, оцінка й тренування працюють`, async () => {
    const { page, errors, ctx } = await openApp(browser, srv.url, { file: 'index.html', init: once(kv), profile });
    for (const v of ['stats', 'hist', 'lib', 'dev', 'set', 'train']) { await page.evaluate(h => { location.hash = h; }, v); await page.waitForTimeout(120); }
    await page.locator('[data-prof]').first().click(); await page.waitForTimeout(100);
    await page.locator('#sheet [data-close]').first().click();
    // «Як почуваються м’язи» — запис у журнал
    await page.locator('#app [data-feel]').nth(3).click();
    assert.equal(await page.evaluate(() => JSON.parse(localStorage.getItem('gym2.feelLog')).length), 1);
    const res = page.locator('#app [data-resume]');            // незавершене тренування з пам’яті (вже виправлене)
    await (await res.count() ? res.first() : page.locator('.hero [data-start]')).click();
    await page.locator('#sheet [data-tick="0"]').click();
    assert.ok(await page.locator('#sheet .set.done').count());
    assert.deepEqual(errors, []);
    await ctx.close();
  });
}

test('пошкоджена історія (об’єкт замість списку) — застосунок відкривається з попередженням, без помилок', async () => {
  const { page, errors, ctx } = await openApp(browser, srv.url, { file: 'index.html', history: {} });
  assert.match(await page.locator('#app').innerText(), /не вдалося прочитати/);
  for (const v of ['stats', 'hist', 'dev', 'set']) { await page.evaluate(h => { location.hash = h; }, v); await page.waitForTimeout(100); }
  assert.deepEqual(errors, []);
  await ctx.close();
});

// 4. область натискання ≥ 48 CSS px (48 dp) — шкала 0–10, −/+ повторів, ✓, шкала зусилля 1–10, Health Connect, політика
const H = 760;
async function sizes(page, sel) {
  return page.evaluate(sel => [...document.querySelectorAll(sel)].filter(e => e.offsetParent || e.getClientRects().length)
    .map(e => { const r = e.getBoundingClientRect(); return { w: r.width, h: r.height, t: (e.innerText || '').trim().slice(0, 20) }; }), sel);
}
for (const { width, textZoom, fs } of [{ width: 320 }, { width: 360 }, { width: 390 }, { width: 360, textZoom: 130 }, { width: 320, fs: 'l' }, { width: 390, fs: 'l' }]) {
  test(`кнопки не менші за 48 px: ${width} px${textZoom ? `, системний шрифт ${textZoom} %` : ''}${fs === 'l' ? ', великий шрифт' : ''}`, async () => {
    const { page, errors, ctx } = await openApp(browser, srv.url, { file: 'www/index.html', width, textZoom, init: once({ 'gym2.watch': '{"on":true}' }),
      profile: { name: 'Тест', bkr: 'off', fs: fs || 'n', sex: 'm', born: '1990' } });
    await page.setViewportSize({ width, height: H });
    const small = [], need = (where, a, n) => { assert.ok(a.length >= (n || 1), `${where}: знайдено ${a.length}`);
      for (const b of a) if (b.w < 47.5 || b.h < 47.5) small.push(`${where} «${b.t}» ${b.w.toFixed(1)}×${b.h.toFixed(1)}`); };
    const needH = (where, a, n) => { assert.ok(a.length >= n, `${where}: знайдено ${a.length}`);
      for (const b of a) if (b.w < 20 || b.h < 47.5) small.push(`${where} «${b.t}» ${b.w.toFixed(1)}×${b.h.toFixed(1)}`); };
    // шкала 1–5 на головній (рішення Daiver): усі 5 в ОДИН ряд, кожна ≥ 48×48; на всю ширину (рішення Daiver) — перевіряємо висоту 48 і ширину ≥ 20 (на 320 px — 22)
    need('шкала 1–5', await sizes(page, '#app .fsc button'), 5);
    const rows = await page.evaluate(() => [...new Set([...document.querySelectorAll('#app .fsc button')].map(b => Math.round(b.getBoundingClientRect().top)))].length);
    assert.equal(rows, 1, `рядів: ${rows}`);
    // політика конфіденційності й Health Connect
    await page.evaluate(() => { location.hash = 'set'; }); await page.waitForTimeout(120);
    need('політика', await sizes(page, '#app a.plink'));
    await page.evaluate(() => { location.hash = 'dev'; }); await page.waitForTimeout(120);
    need('Health Connect (файл)', await sizes(page, '#app .hcpick'));
    need('Health Connect (кнопки)', await sizes(page, '#app .dvbtns .ghost'), 3);
    // тренування: −/+ повторів і ✓
    await page.evaluate(() => { location.hash = 'train'; }); await page.waitForTimeout(120);
    await page.locator('.hero [data-start]').click();
    const nav = page.locator('#sheet .exnav [data-jump]'), nn = await nav.count();
    for (let k = 0; k < nn && !await page.locator('#sheet [data-wp]').count(); k++) await nav.nth(k).click();
    need('−/+ повторів', await sizes(page, '#sheet .sq'), 4);
    need('✓ підхід', await sizes(page, '#sheet .tick'));
    // −, поле, + і ✓ в одному рядку, не налазять одне на одне
    const ov = await page.evaluate(() => { const s = document.querySelector('#sheet .set'), el = [...s.querySelectorAll('.wbtn, .sq, input, .tick')].map(e => e.getBoundingClientRect());
      const out = []; for (let i = 0; i < el.length; i++) for (let j = i + 1; j < el.length; j++) { const a = el[i], b = el[j];
        if (Math.min(a.right, b.right) - Math.max(a.left, b.left) > 0.5 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 0.5) out.push(i + '/' + j); }
      return { out, right: Math.max(...el.map(r => r.right)), box: s.getBoundingClientRect().right }; });
    assert.deepEqual(ov.out, [], 'кнопки рядка підходу не налазять');
    assert.ok(ov.right <= ov.box, 'усе в межах рядка');
    // шкала зусилля 1–10 на екрані «Зроблено»
    await page.locator('#sheet [data-tick="0"]').click(); await page.locator('[data-rest="0"]').first().click().catch(() => {});
    const f = page.locator('#sheet .fin-btn'); await f.click(); await f.click();
    await page.locator('#sheet .rpeq').waitFor();
    need('шкала зусилля 20–100 %', await sizes(page, '#sheet .rpeq .fsc button'), 5);
    assert.deepEqual(small, []);
    assert.deepEqual(errors, []);
    await ctx.close();
  });
}

// 6. застосунок згорнутий: таймери WebView «сплять» — при поверненні відпочинок перераховується від міток часу
const VIB = () => { window.__vib = []; Object.defineProperty(Navigator.prototype, 'vibrate', { configurable: true, value: p => { window.__vib.push(p); return true; } }); };
const setVis = (page, v) => page.evaluate(v => { Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => v });
  Object.defineProperty(document, 'hidden', { configurable: true, get: () => v === 'hidden' }); document.dispatchEvent(new Event('visibilitychange')); }, v);

test('відпочинок скінчився, поки застосунок згорнутий: при поверненні одразу «скінчився» і вібрація', async () => {
  const { page, errors, ctx } = await openApp(browser, srv.url, { file: 'index.html', init: VIB, profile: { name: 'Тест', bkr: 'off', sig: 'vib', rest: 90 } });
  await page.locator('.hero [data-start]').click();
  await page.locator('#sheet [data-tick="0"]').click();
  await page.locator('#rest:not([hidden])').waitFor();
  // таймери завмирають (як у згорнутому WebView), а час іде: минуло 2 хв
  await page.clock.pauseAt(new Date(T0 + 500));
  await setVis(page, 'hidden');
  await page.clock.setFixedTime(new Date(T0 + 120e3));
  await page.waitForTimeout(500);
  assert.ok(await page.locator('#rest:not([hidden])').count(), 'поки таймери сплять, панель не оновилась');
  assert.deepEqual(await page.evaluate(() => window.__vib), []);
  // повернулись — не чекаючи setInterval
  await setVis(page, 'visible');
  assert.equal(await page.locator('#rest:not([hidden])').count(), 0, 'панель відпочинку зникла');
  assert.match(await toastOn(page), /Відпочинок скінчився/);
  assert.equal(await page.evaluate(() => window.__vib.length), 1, 'вібрація');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('відпочинок скінчився у фоні (таймер устиг спрацювати) — при поверненні підказка, вібрація лише одна', async () => {
  const { page, errors, ctx } = await openApp(browser, srv.url, { file: 'index.html', init: VIB, profile: { name: 'Тест', bkr: 'off', sig: 'vib', rest: 90 } });
  await page.locator('.hero [data-start]').click();
  await page.locator('#sheet [data-tick="0"]').click();
  await page.locator('#rest:not([hidden])').waitFor();
  await page.clock.pauseAt(new Date(T0 + 500));
  await setVis(page, 'hidden');
  await page.clock.setFixedTime(new Date(T0 + 95e3));
  await page.clock.runFor(300);                      // запізнілий setInterval таки спрацював у фоні
  assert.equal(await page.evaluate(() => window.__vib.length), 1);
  await setVis(page, 'visible');
  assert.match(await toastOn(page), /Відпочинок скінчився/);
  assert.equal(await page.evaluate(() => window.__vib.length), 1, 'сигнал не повторюється');
  // відпочинок ще йде — при поверненні просто правильний залишок, без підказки
  await page.evaluate(() => { document.getElementById('toast').hidden = true; });
  await page.locator('#sheet [data-tick="1"]').click();
  await setVis(page, 'hidden');
  await page.clock.setFixedTime(new Date(T0 + 95e3 + 30e3));
  await setVis(page, 'visible');
  assert.match(await page.locator('#rest .num').innerText(), /^1:00$/, 'залишок від міток часу');
  assert.equal(await toastOn(page), '');
  assert.deepEqual(errors, []);
  await ctx.close();
});
