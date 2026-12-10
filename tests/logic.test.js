// Перевірки логіки: функції викликаються напряму через _test.html (window.__T).
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer, launch, openApp } from './helpers.js';
import { makeHistory, poisonedBackup } from './fixtures/history.js';

let srv, browser, page;
before(async () => {
  srv = await startServer(); browser = await launch();
  ({ page } = await openApp(browser, srv.url, { file: '_test.html' }));
  assert.ok(await page.evaluate(() => !!window.__T), '_test.html має відкривати window.__T');
});
after(async () => { await browser?.close(); srv?.close(); });

const call = (fn, ...args) => page.evaluate(([f, a]) => window.__T[f](...a), [fn, args]);

test('файл копії: справжні записи проходять без жодної зміни', async () => {
  const h = makeHistory();
  const r = await call('SAN', { app: 'trenuvannya', workouts: h });
  assert.equal(r.dropped, 0);
  assert.deepEqual(r.workouts, h);
});

test('файл копії: підозрілі записи відкидаються, текст очищається', async () => {
  const r = await call('SAN', poisonedBackup());
  assert.deepEqual(r.workouts.map(w => w.id), ['e1', 'e2']);
  assert.equal(r.dropped, 6);
  const json = JSON.stringify(r);
  assert.ok(!/[<>]/.test(json), 'у результаті не має лишитися < або >');
  const e1 = r.workouts[0];
  assert.deepEqual(e1.ex.map(x => x.id), ['goblet'], 'лишаються тільки відомі вправи');
  assert.equal(e1.ex[0].sets.length, 1, 'підходи з неправильними числами відкидаються');
  assert.deepEqual(r.workouts[1].run, { sec: 2000, hr: 150 }, 'неправильна дистанція відкидається');
  assert.deepEqual(r.profile.kb, [16, 24]);
  assert.equal(r.profile.evil, undefined, 'невідомі поля профілю не беруться');
  assert.equal(r.profile.admin, undefined);
  assert.ok(!('theme' in r.profile), 'неправильне значення теми не береться');
  assert.deepEqual(r.profile.goals.map(g => g.id), ['g1']);
});

test('файл копії: не JSON-об’єкт → порожньо', async () => {
  for (const x of [null, 42, 'рядок', { workouts: 'ні' }]) {
    const r = await call('SAN', x);
    assert.equal(r.workouts.length, 0);
  }
});

test('місячний план: грудень, 10-те число', async () => {
  const M = await call('monthPlan', Date.parse('2026-12-10T12:00:00+02:00'));
  assert.equal(M.seg.length, 5, 'тижні: 1–6, 7–13, 14–20, 21–27, 28–31');
  assert.deepEqual(M.seg.map(g => g.st), ['past', 'cur', 'fut', 'fut', 'fut']);
  assert.deepEqual([M.ts, M.tr], [14, 9], 'план на грудень');
  assert.deepEqual([M.s, M.r], [2, 2], 'зроблено');
  assert.deepEqual([M.owS, M.owR], [1, 0], 'не встиг: 1 силове');
  assert.equal(M.left, 22, 'днів до кінця місяця, разом із сьогодні');
});

test('місячний план: перший день місяця — боргу ще немає', async () => {
  const M = await call('monthPlan', Date.parse('2026-12-01T09:00:00+02:00'));
  assert.deepEqual([M.owS, M.owR], [0, 0]);
  assert.equal(M.seg[0].st, 'cur');
});

test('рекомендоване тренування: те, що найдавніше не робилося', async () => {
  assert.equal(await call('nextDay'), 'A');
});

test('дати й слова', async () => {
  assert.equal(await call('dk', Date.parse('2026-12-10T00:30:00+02:00')), '2026-12-10');
  assert.equal(await call('ago', Date.parse('2026-12-09T23:00:00+02:00')), 'вчора');
  assert.deepEqual(await Promise.all([1, 2, 5, 11, 21, 22].map(n => call('pl', n, 'день', 'дні', 'днів'))),
    ['день', 'дні', 'днів', 'днів', 'день', 'дні']);
  assert.equal(await call('hcIsRun', { t: 33, title: 'Біг на вулиці' }), true);
  assert.equal(await call('hcIsRun', { t: 58, title: 'Тренування' }), false);
});
