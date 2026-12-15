// Присідання, варіант В (15.12.2026, Daiver): «Гоблет-присідання» і «Гоблет-присідання (мобільність)» — одна вправа goblet.
// Старий id goblet_mob у збереженій історії, файлі копії, незакінченій сесії та цілях профілю стає goblet. Вигадані дані.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer, launch, openApp } from './helpers.js';
import { NOW } from './fixtures/history.js';

let srv, browser;
before(async () => { srv = await startServer(); browser = await launch(); });
after(async () => { await browser?.close(); srv?.close(); });
const T = Date.parse(NOW), H = 36e5;
const sets = n => Array.from({ length: n }, (_, i) => ({ w: 16, k: '16', r: 10, at: 120 * (i + 1) }));
const W = (id, agoH, ex) => ({ id, title: 'Спина, плечі, ноги', day: 'B', started: T - agoH * H - 2700e3, finished: T - agoH * H, dur: 2700, volume: 0, ex });

test('варіант В: одна вправа «Гоблет-присідання» — у вправах, програмі B і програмах з гирею; старого id немає', async () => {
  const { page, ctx, errors } = await openApp(browser, srv.url, { file: '_test.html' });
  const r = await page.evaluate(() => ({ ex: window.__T.EX.goblet, mob: 'goblet_mob' in window.__T.EX, B: Object.keys(window.__T.DAYS.B.x),
    tech: !!window.__T.TECH.goblet, techMob: 'goblet_mob' in window.__T.TECH }));
  assert.equal(r.ex.n, 'Гоблет-присідання');
  assert.ok(!r.ex.old, 'не в «З історії» — вона в програмі');
  assert.ok(!r.mob && !r.techMob, 'goblet_mob більше немає');
  assert.ok(r.B.includes('goblet'), 'програма B');
  assert.ok(r.tech, 'техніка є');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('варіант В: старі записи goblet_mob — в історії, копії, сесії й цілях стають goblet', async () => {
  const sess = { day: 'B', started: T - 600e3, idx: 0, ex: [{ id: 'goblet_mob', sets: [{ w: 16, r: 10, done: false }] }] };
  const { page, ctx, errors } = await openApp(browser, srv.url, { file: '_test.html',
    history: [W('a', 30, [{ id: 'goblet_mob', sets: sets(4) }]), W('b', 80, [{ id: 'goblet', sets: sets(3) }])],
    profile: { name: 'Тест', bkr: 'off', goals: [{ id: 'g1', t: 'ex', e: 'goblet_mob', w: 16, r: 20 }], restEx: { goblet_mob: 75 } },
    init: [s => localStorage.setItem('gym2.sess', s), JSON.stringify(sess)] });
  const r = await page.evaluate(() => {
    const T = window.__T;
    const san = T.SAN({ app: 'trenuvannya', workouts: [{ id: 'k1', title: 'x', day: 'B', started: 1.7e12, finished: 1.7e12 + 6e5, dur: 600, volume: 0,
      ex: [{ id: 'goblet_mob', sets: [{ w: 16, r: 8 }] }] }] });
    const p = T.profFix({ goals: [{ id: 'g', t: 'ex', e: 'goblet_mob', w: 16, r: 5 }], restEx: { goblet_mob: 75 } });
    const s = T.sessFix({ day: 'B', started: 1, idx: 0, ex: [{ id: 'goblet_mob', sets: [{ w: 16, r: 10 }] }] });
    return { san: san.workouts[0].ex.map(z => z.id), goal: p.goals[0].e, rest: p.restEx, sess: s.ex.map(z => z.id) };
  });
  assert.deepEqual(r.san, ['goblet'], 'файл копії: запис не відкинуто, а перейменовано');
  assert.equal(r.goal, 'goblet');
  assert.deepEqual(r.rest, { goblet: 75 });
  assert.deepEqual(r.sess, ['goblet']);
  // історія: обидва записи — одна вправа; на екрані немає «(мобільність)»
  await page.goto(page.url().replace(/#.*/, '#hist'));
  await page.waitForSelector('#app .topbar, #app .top');
  const body = await page.locator('#app').innerText();
  assert.ok(!/мобільність/.test(body), 'старої назви ніде немає');
  assert.deepEqual(errors, []);
  await ctx.close();
});
