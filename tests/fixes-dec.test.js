// Помилки зі списку (ZAVDANNYA.md, пункти 13, 14, 15, 18) — вигадані дані.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer, launch, openApp, text, hist, tick } from './helpers.js';
import { NOW, makeHistory } from './fixtures/history.js';

let srv, browser;
before(async () => { srv = await startServer(); browser = await launch(); });
after(async () => { await browser?.close(); srv?.close(); });
const weekCount = async page => +(await page.locator('.rings .ring').first().locator('.num').innerText()).split('/')[0].trim();

test('п.13: після завершення програми на головній — наступна за чергою і «сьогодні виконано», вибір скинуто', async () => {
  const { page, errors, ctx } = await openApp(browser, srv.url);
  assert.match(await text(page, '.hero'), /РАДИМО СЬОГОДНІ[\s\S]*Груди, руки/);
  await page.locator('[data-pick="A"]').click();                      // сам обрав ту саму — вибір на сьогодні
  assert.match(await text(page, '.hero'), /Груди, руки/);
  await page.locator('.hero [data-start]').click();
  await tick(page, 0);
  await page.locator('#sheet [data-finish]').click();
  await page.locator('#sheet [data-close]').click();
  const h = await text(page, '.hero');
  assert.match(h, /НАСТУПНА ПРОГРАМА[\s\S]*Спина, плечі, ноги/, 'не та сама програма знову');
  assert.match(h, /Сьогодні вже виконано «Груди, руки»/);
  assert.doesNotMatch(h, /РАДИМО СЬОГОДНІ|ТВІЙ ВИБІР/);
  assert.equal(await page.evaluate(() => localStorage.getItem('gym2.pick')), 'null', 'вибір на сьогодні скинуто');
  await page.reload(); await page.waitForSelector('.hero');
  assert.match(await text(page, '.hero'), /НАСТУПНА ПРОГРАМА[\s\S]*Спина, плечі, ноги/, 'після перезапуску так само');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('п.15: та сама програма двічі за день (випадково завершена й повторена) — одне тренування за тиждень', async () => {
  const t = Date.parse(NOW);
  const mk = (id, min) => ({ id, title: 'Груди, руки', day: 'A', started: t - min * 60e3 - 600e3, finished: t - min * 60e3, dur: 600, volume: 100, ex: [{ id: 'decline_pushup', sets: [{ w: 0, k: '0', r: 10 }] }] });
  const base = makeHistory();
  const { page: p0, ctx: c0 } = await openApp(browser, srv.url, { history: base });
  const n0 = await weekCount(p0); await c0.close();
  const { page, errors, ctx } = await openApp(browser, srv.url, { history: [mk('x1', 90), mk('x2', 30), ...base] });
  assert.equal(await weekCount(page), n0 + 1, 'два записи «Груди, руки» за сьогодні = одне тренування');
  assert.equal(await page.evaluate(() => JSON.parse(localStorage.getItem('gym2.hist')).length), base.length + 2, 'записи в історії не зникли');
  const two = { ...mk('x3', 200), title: 'Спина, плечі, ноги', day: 'B' };
  const { page: p2, ctx: c2 } = await openApp(browser, srv.url, { history: [mk('x1', 90), two, ...base] });
  assert.equal(await weekCount(p2), n0 + 2, 'дві різні програми за день — два тренування');
  await c2.close();
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('п.18: тиждень — з понеділка по неділю (лічильник тижня й початок тижня)', async () => {
  const sun = '2026-12-13T19:00:00+02:00', mon = '2026-12-14T09:00:00+02:00';
  const w = { id: 'sun', title: 'Груди, руки', day: 'A', started: Date.parse(sun) - 3e6, finished: Date.parse(sun), dur: 3000, volume: 100, ex: [{ id: 'decline_pushup', sets: [{ w: 0, k: '0', r: 10 }] }] };
  const h = [w, ...makeHistory()];
  const { page: a, ctx: ca } = await openApp(browser, srv.url, { history: h, now: '2026-12-13T21:00:00+02:00' });
  const nSun = await weekCount(a);
  await ca.close();
  const { page: b, ctx: cb } = await openApp(browser, srv.url, { history: h, now: mon, file: '_test.html' });
  assert.equal(await weekCount(b), 0, 'у понеділок — новий тиждень, недільне тренування не рахується');
  assert.ok(nSun >= 1, 'у неділю недільне тренування — у цьому тижні');
  const ws = await b.evaluate(() => [window.__T.weekStart(Date.parse('2026-12-13T21:00:00+02:00')), window.__T.weekStart(Date.parse('2026-12-14T00:30:00+02:00')), window.__T.weekStart(Date.parse('2026-12-20T23:59:00+02:00'))]);
  assert.equal(new Date(ws[0]).toLocaleString('uk-UA', { timeZone: 'Europe/Kyiv', weekday: 'long', day: 'numeric' }), 'понеділок, 7');
  assert.equal(ws[1], ws[2], 'пн 14 і нд 20 — один тиждень');
  assert.equal(new Date(ws[1]).toLocaleString('uk-UA', { timeZone: 'Europe/Kyiv', weekday: 'long', day: 'numeric' }), 'понеділок, 14');
  assert.equal(new Date(ws[1]).toLocaleString('en-GB', { timeZone: 'Europe/Kyiv', hour: '2-digit', minute: '2-digit', hour12: false }), '00:00', 'тиждень починається опівночі');
  await cb.close();
});

test('п.14: календар — кнопку «‹ Назад» видно й можна натиснути, навіть коли прогорнуто (телефон з вирізом)', async () => {
  const PHONE = t => addEventListener('DOMContentLoaded', () => document.documentElement.style.setProperty('--safe-area-inset-top', t + 'px'));
  for (const width of [360, 412]) {
    const { page, errors, ctx } = await openApp(browser, srv.url, { file: 'www/index.html', width, init: [PHONE, 36] });
    await page.locator('[data-calopen]').click();
    await page.waitForSelector('#sheet .calbar');
    for (const pos of ['top', 'middle', 'bottom']) {
      await page.evaluate(p => { const s = document.querySelector('#sheet'); s.scrollTop = p === 'top' ? 0 : p === 'middle' ? s.scrollHeight / 2 : s.scrollHeight; }, pos);
      await page.waitForTimeout(100);
      const r = await page.evaluate(() => {
        const b = document.querySelector('#sheet .calbar [data-close]'), q = b.getBoundingClientRect();
        const top = parseFloat(getComputedStyle(document.querySelector('.sbar')).height);
        const hit = document.elementFromPoint(q.left + q.width / 2, q.top + q.height / 2);
        return { top: q.top, sbar: top, ok: !!hit && (hit === b || b.contains(hit)) };
      });
      assert.ok(r.top >= r.sbar, `${width}px, ${pos}: кнопка нижче рядка стану (${r.top} ≥ ${r.sbar})`);
      assert.ok(r.ok, `${width}px, ${pos}: кнопку не перекрито`);
    }
    await page.locator('#sheet .calbar [data-close]').click();
    assert.equal(await page.locator('#sheet').isHidden(), true, 'календар закрився');
    assert.deepEqual(errors, []);
    await ctx.close();
  }
});
