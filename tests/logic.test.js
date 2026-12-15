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
  assert.deepEqual([M.ts, M.tr], [12, 8], 'план на грудень (п.69: завжди 4 тижні)');
  assert.deepEqual(M.seg.map(g => g.ps), [2, 3, 3, 3, 1], 'неповні тижні ділять залишок');
  assert.deepEqual([M.s, M.r], [2, 2], 'зроблено');
  assert.deepEqual([M.owS, M.owR], [0, 0], '1–6 груд.: план 2 і 1 — виконано');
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

// --- аналіз тренування (src/js/22-insights.js) ---
const P = { sex: 'm', age: 36, kg: 82, hrmax: 183, rest: 90 };
function synthWorkout({ withHr = true } = {}) {
  const ex = [], hr = []; let t = 240;
  for (const [id, w, r] of [['floor_press', 16, 10], ['oh_ext', 10, 12]]) {
    // обидві вправи — однією рукою (п.63): r повторів на кожну руку → робота 2 × r × 3 с
    const sets = []; for (let i = 0; i < 3; i++) { t += 2 * r * 3; sets.push({ w, r, at: t }); t += 95; } ex.push({ id, sets });
  }
  const dur = t + 60;
  if (withHr) for (let s = 0; s <= dur; s += 5) hr.push(s, 130);
  const T0 = Date.parse('2026-12-09T08:00:00+02:00');
  return { id: 'aX', day: 'A', title: 'Груди, руки', started: T0, finished: T0 + dur * 1000, dur, volume: 3 * (160 + 120), ex, rest: 90, ...(withHr ? { hr } : {}) };
}

test('калорії за пульсом: формула Keytel для чоловіка', async () => {
  // (-55.0969 + 0.6309·130 + 0.1988·82 + 0.2017·36) / 4.184 ≈ 12.07 ккал/хв
  assert.ok(Math.abs(await call('keytel', 130, P) - 12.066) < 0.01);
});

test('аналіз з пульсом: ккал з пульсу, зони, вправи в сумі не більше загальних', async () => {
  const w = synthWorkout(), a = await call('insights', w, P, null);
  assert.equal(a.src, 'hr');
  assert.equal(a.avgHr, 130);
  assert.ok(Math.abs(a.kcal - 12.066 * w.dur / 60) < 3, `kcal ${a.kcal}`);
  assert.ok(a.zones[2] >= w.dur - 5);                           // 130/183 = 71% → зона «аеробна»
  const sum = a.perEx.reduce((x, e) => x + e.kcal, 0);
  assert.ok(sum <= a.kcal, `${sum} > ${a.kcal}`);
  assert.deepEqual(a.perEx.map(e => e.id), ['floor_press', 'oh_ext']);
  assert.equal(a.carbs, Math.round(a.kcal * 0.7 / 4));          // 71% пульсу → 70% вуглеводів
  // трицепс: основний у розгинанні (360) + допоміжний у жимі (240) > груди (480)
  assert.deepEqual(a.muscles.slice(0, 2).map(m => m.m), ['triceps', 'chest']);
  assert.equal(a.restAvg, 95);
});

test('аналіз без пульсу: оцінка за часом; без ваги — калорій немає й підказка', async () => {
  const a = await call('insights', synthWorkout({ withHr: false }), P, null);
  assert.equal(a.src, 'met'); assert.ok(a.kcal > 50 && a.kcal < 400, `kcal ${a.kcal}`); assert.equal(a.avgHr, null);
  const b = await call('insights', synthWorkout(), { ...P, kg: null, sex: null }, null);
  assert.equal(b.kcal, null); assert.equal(b.carbs, null);
  assert.deepEqual(b.missing, ['вагу', 'стать']);
});

test('файл копії зберігає час підходів, пульс, відпочинок і стать', async () => {
  const w = synthWorkout();
  const r = await call('SAN', { app: 'trenuvannya', workouts: [w], profile: { sex: 'm' } });
  assert.deepEqual(r.workouts[0].hr, w.hr);
  assert.deepEqual(r.workouts[0].ex[0].sets.map(s => s.at), w.ex[0].sets.map(s => s.at));
  assert.equal(r.workouts[0].rest, 90);
  assert.equal(r.profile.sex, 'm');
});
