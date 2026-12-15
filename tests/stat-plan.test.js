// Пункт 19 (ZAVDANNYA.md): у «Статистиці» — зроблено з запланованого за тиждень і місяць, по типах,
// з відставанням / випередженням графіка. Вигадані дані.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer, launch, openApp } from './helpers.js';

let srv, browser;
before(async () => { srv = await startServer(); browser = await launch(); });
after(async () => { await browser?.close(); srv?.close(); });
const NOW = '2026-12-10T12:00:00+02:00';             // четвер; план 3 силові й 2 пробіжки на тиждень
const S = (d, k) => { const f = Date.parse(`2026-12-${String(d).padStart(2, '0')}T19:00:00+02:00`); return { id: 's' + d + k, title: 'x', day: k, started: f - 3e6, finished: f, dur: 3000, volume: 100, ex: [{ id: 'decline_pushup', sets: [{ w: 0, k: '0', r: 10 }] }] }; };
const Rn = d => { const f = Date.parse(`2026-12-${String(d).padStart(2, '0')}T08:00:00+02:00`); return { id: 'r' + d, title: 'Біг', day: 'R', started: f - 36e5, finished: f, dur: 3600, volume: 0, ex: [], run: { km: 10, sec: 3600 } }; };
const card = (page, i) => page.locator('.kplans .kplan').nth(i).innerText().then(t => t.replace(/\s+/g, ' '));

test('п.19: тиждень і місяць — «зроблено з запланованого» по типах і разом, з графіком', async () => {
  const { page, errors, ctx } = await openApp(browser, srv.url, { hash: 'stats', now: NOW, history: [S(4, 'B'), S(8, 'C'), Rn(5), Rn(8)] });
  // тиждень 7–13 груд., прожито 4 дні з 7: графік — 3×4/7 → 1 силове, 2×4/7 → 1 пробіжка
  assert.equal(await card(page, 0), 'Цього тижня · зроблено з запланованого Силові 1 з 3 Біг 1 з 2 Разом 2 з 5', 'за графіком, але план не виконано — без ✓ (п.51)');
  // місяць (п.69: 12 і 8): графік 3 силові (2 + 1) і 2 пробіжки (1 + 1)
  const m = await card(page, 1);
  assert.match(m, /^Цього місяця · зроблено з запланованого Силові 2 з 12 −1 Біг 2 з 8 Разом 4 з 20$/);
  const [, ts, tr, tt] = m.match(/з (\d+) −1 Біг 2 з (\d+) Разом 4 з (\d+)/);
  assert.equal(+ts + +tr, +tt);
  assert.equal(await page.locator('.kplan em.bh').count(), 1);
  assert.match(await page.locator('.kplan em.bh').getAttribute('title'), /Відстаєш від графіка на 1/);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('п.19/51: випереджаю графік — «+N» зеленим; план тижня виконано — «✓»', async () => {
  const { page, ctx } = await openApp(browser, srv.url, { hash: 'stats', now: NOW, history: [S(7, 'A'), S(8, 'B'), S(9, 'C'), Rn(7), Rn(9)] });
  assert.equal(await card(page, 0), 'Цього тижня · зроблено з запланованого Силові 3 з 3 ✓ Біг 2 з 2 ✓ Разом 5 з 5');
  const m = await card(page, 1);
  assert.match(m, /Силові 3 з 12 Біг 2 з 8 Разом 5 з 20/, 'місяць: за графіком, план не виконано — без ✓ (п.69: графік 2 + 1 і 1 + 1)');
  assert.equal(await page.locator('.kplan').nth(1).locator('em').count(), 0);
  assert.equal(await page.locator('.kplan').first().locator('em.ah').count(), 2);
  await ctx.close();
});

test('п.51: понеділок, «0 з 3» — жодної позначки (ні ✓, ні «—»)', async () => {
  const { page, errors, ctx } = await openApp(browser, srv.url, { hash: 'stats', now: '2026-12-14T09:00:00+02:00', history: [S(7, 'A'), S(9, 'B'), S(11, 'C'), Rn(8), Rn(10)] });
  const w = await card(page, 0);
  assert.equal(w, 'Цього тижня · зроблено з запланованого Силові 0 з 3 Біг 0 з 2 Разом 0 з 5');
  assert.equal(await page.locator('.kplan').first().locator('em').count(), 0);
  assert.deepEqual(errors, []);
  await ctx.close();
});
