// Узагальнення відновлення під будь-яку людину (16.12.2026, прохання Daiver: «люди різні — для когось і 3 км багато»):
// відносна вага підходу, рівень із профілю (поки записів мало), вік, біг відносно звичного, швидше самоналаштування,
// опис у Налаштуваннях — з прикладом для тебе, а не числами «для всіх». Вигадані дані.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer, launch, openApp } from './helpers.js';
import { NOW } from './fixtures/history.js';

let srv, browser;
before(async () => { srv = await startServer(); browser = await launch(); });
after(async () => { await browser?.close(); srv?.close(); });
const T = Date.parse(NOW), H = 36e5, D = 864e5;
const DA = { decline_pushup: 4, floor_press: 6, oh_ext: 6, calf_shrug: 4, deadlift: 4 };   // «Груди, руки»
const sets = (n, w = 16, r = 10) => Array.from({ length: n }, (_, i) => ({ w, k: String(w), r, at: 120 * (i + 1) }));
const P = (id, endT, w = 16, r = 10) => ({ id, title: 'A', day: 'A', started: endT - 2700e3, finished: endT, dur: 2700, volume: 0, ex: Object.entries(DA).map(([e, n]) => ({ id: e, sets: sets(n, e === 'decline_pushup' ? 0 : w, r) })) });
const RUN = (id, endT, km, sec = km * 360) => ({ id, title: 'Біг', day: 'R', started: endT - sec * 1000, finished: endT, dur: sec, volume: 0, ex: [], run: { km, sec } });
const BW = [{ d: '2026-12-01', kg: 80 }];
// фон: n силових кожні step днів, починаючи з 8 днів тому (поза 7-денним вікном втоми)
const bg = (n, step, w = 16) => Array.from({ length: n }, (_, i) => P('bg' + i, T - (8 + step * i) * D, w));
// 50 км на місяць: дві пробіжки по 6,25 км на тиждень
const runs50 = () => Array.from({ length: 8 }, (_, i) => RUN('br' + i, T - (8 + 3.5 * i) * D, 6.25));
const PEOPLE = {
  novice: { hist: [], prof: { lvl: '0', born: '1996' } },                               // початківець, жодного запису
  mid: { hist: bg(5, 4), prof: { lvl: '1', born: '1996' } },                            // середній: 5 силових за 4 тижні
  trained: { hist: [...bg(30, 2, 24), ...runs50()], prof: { lvl: '2', born: '1996' } }, // тренований: 30 силових, 50 км бігу на місяць
  older: { hist: bg(5, 4), prof: { lvl: '1', born: '1960' } },                          // як середній, але 66 років
};
const open = (who, extra, prof = {}) => openApp(browser, srv.url, { file: '_test.html', history: [...PEOPLE[who].hist, ...extra], profile: { name: 'Тест', bkr: 'off', bw: BW, ...PEOPLE[who].prof, ...prof } });
const read = async (who, extra, hs, ms = ['chest', 'triceps'], prof) => { const { page, errors, ctx } = await open(who, extra, prof);
  const r = await page.evaluate(([hs, ms, T, H]) => hs.map(h => { const R = window.__T.recovery(T + h * H); return Math.min(...ms.map(m => R[m].p)); }), [hs, ms, T, H]);
  assert.deepEqual(errors, []); await ctx.close(); return r; };
const le = (a, b, why) => a.forEach((x, i) => assert.ok(x <= b[i], `${why}: ${a} vs ${b}`));

test('узагальнення: та сама програма «Груди, руки» — початківець і старший відновлюються довше за тренованого', async () => {
  const hs = [0, 24, 48], got = {};
  for (const who of Object.keys(PEOPLE)) got[who] = await read(who, [P('x', T, who === 'trained' ? 24 : 16)], hs);
  console.log('силова', JSON.stringify(got));
  le(got.novice, got.mid, 'початківець — не швидше за середнього');
  le(got.mid, got.trained, 'середній — не швидше за тренованого');
  le(got.older, got.mid, '66 років — не швидше за 30');
  assert.ok(got.novice[1] < got.trained[1] - 5, `через добу різниця помітна: ${got.novice[1]} < ${got.trained[1]}`);
  assert.ok(got.older[1] < got.mid[1], `вік видно через добу: ${got.older[1]} < ${got.mid[1]}`);
  assert.equal(got.older[0], got.mid[0], 'вік не змінює втому одразу — лише час відновлення');
  for (const who of Object.keys(PEOPLE)) { assert.ok(got[who][0] >= 15 && got[who][0] <= 55, `${who} одразу: ${got[who][0]}`); assert.ok(got[who][2] >= 70, `${who} через 2 доби: ${got[who][2]}`); }
});

test('узагальнення: рівень із профілю — лише поки записів мало; не вказано — як раніше', async () => {
  const tf = async (hist, lvl) => { const { page, ctx } = await openApp(browser, srv.url, { file: '_test.html', history: hist, profile: { name: 'Тест', bkr: 'off', lvl } }); const v = await page.evaluate(t => window.__T.trainF(t), T); await ctx.close(); return +v.toFixed(4); };
  assert.deepEqual([await tf([], ''), await tf([], '0'), await tf([], '1'), await tf([], '2')], [1.2, 1.32, 1.2, 1.104], 'без записів: початківець +10 %, досвідчений −8 %');
  assert.deepEqual([await tf(bg(12, 2), '0'), await tf(bg(12, 2), '')], [0.8925, 0.85], '12 записів — половина припущення');
  assert.deepEqual([await tf(bg(30, 2), '0'), await tf(bg(30, 2), '2'), await tf(bg(30, 2), '')], [0.85, 0.85, 0.85], '24+ записів — рівень уже не важить');
});

test('узагальнення: вік — м’яко й у межах; невідомий чи дивний рік — без впливу', async () => {
  const at = born => read('mid', [P('x', T)], [24], ['chest'], { born }).then(r => r[0]);
  const base = await at('');
  assert.equal(await at('1996'), base, '30 років — як без віку');
  assert.equal(await at('2012'), base, '14 років — як без віку');
  assert.equal(await at('абв'), base); assert.equal(await at('1800'), base); assert.equal(await at('2030'), base);
  const a50 = await at('1976'), a66 = await at('1960'), a90 = await at('1936'), a99 = await at('1927');
  assert.ok(base >= a50 && a50 >= a66 && a66 >= a90, `що старший, то довше: ${base} ≥ ${a50} ≥ ${a66} ≥ ${a90}`);
  assert.ok(a66 < base, `66 років — помітно: ${a66} < ${base}`);
  assert.equal(a99, a90, 'межа ×1,25 — далі не росте');
  assert.ok(base - a90 <= 12, `ефект обмежений: ${base} → ${a90}`);
});

test('узагальнення: відносна вага — легша за твою найкращу втомлює менше, рекорд — трохи більше; власна вага — за повторами', async () => {
  const one = (w, r = 10) => ({ id: 'x', title: 'x', day: 'F', started: T - 1200e3, finished: T, dur: 1200, volume: 0, ex: [{ id: 'floor_press', sets: sets(6, w, r) }] });
  const chest = (who, w, r) => read(who, [one(w, r)], [0], ['chest']).then(x => x[0]);
  const usual = await chest('trained', 24), light = await chest('trained', 12), rec = await chest('trained', 32), tiny = await chest('trained', 4);
  assert.ok(light > usual + 3, `12 кг замість звичних 24 — втома менша: ${light} > ${usual}`);
  assert.ok(rec < usual, `рекорд 32 кг — втома більша: ${rec} < ${usual}`);
  assert.equal(tiny, light, 'межа ×0,7 — ще легша вага не дає ще менше');
  // вага сама по собі не важить — лише відносно власної: новачок з 8 кг і тренований з 24 кг роблять «своє звичне»
  const first8 = await read('novice', [one(8)], [0], ['chest'], { lvl: '' }), first24 = await read('novice', [one(24)], [0], ['chest'], { lvl: '' });
  assert.deepEqual(first8, first24, 'вперше робиш вправу — порівнюється з найкращим підходом цього ж тренування');
  // власна вага: 5 віджимань, коли найкращі — 20, легше, ніж 20
  const pu = (r, hist) => ({ id: 'y', title: 'x', day: 'F', started: T - 1200e3, finished: T, dur: 1200, volume: 0, ex: [{ id: 'decline_pushup', sets: sets(4, 0, r) }] });
  const old20 = { ...pu(20), id: 'o', started: T - 10 * D - 1200e3, finished: T - 10 * D };
  const { page, ctx } = await openApp(browser, srv.url, { file: '_test.html', history: [old20, pu(5)], profile: { name: 'Тест', bkr: 'off' } });
  const withRef = await page.evaluate(t => window.__T.recovery(t).chest.p, T); await ctx.close();
  const b = await openApp(browser, srv.url, { file: '_test.html', history: [{ ...old20, ex: [{ id: 'decline_pushup', sets: sets(4, 0, 5) }] }, pu(5)], profile: { name: 'Тест', bkr: 'off' } });
  const own = await b.page.evaluate(t => window.__T.recovery(t).chest.p, T); await b.ctx.close();
  assert.ok(withRef > own, `5 повторів при найкращих 20 — легше, ніж 5 при найкращих 5: ${withRef} > ${own}`);
});

test('узагальнення: біг — 3 км для початківця важчі, ніж для того, хто бігає 50 км на місяць; 10 км — тим паче', async () => {
  const hs = [0, 24, 48], q = ['quads', 'calves'], got = {};
  for (const who of Object.keys(PEOPLE)) got[who] = { 3: await read(who, [RUN('x', T, 3)], hs, q), 10: await read(who, [RUN('x', T, 10)], hs, q) };
  console.log('біг', JSON.stringify(got));
  assert.ok(got.novice[3][0] <= got.trained[3][0] - 15, `3 км одразу: початківець ${got.novice[3][0]} % проти ${got.trained[3][0]} %`);
  assert.ok(got.novice[3][0] >= 50 && got.novice[3][0] <= 70, `3 км для початківця — відчутно, але не «в нуль»: ${got.novice[3][0]}`);
  assert.ok(got.trained[3][0] >= 80, `3 км для бігуна — дрібниця: ${got.trained[3][0]}`);
  le(got.novice[3], got.mid[3], 'початківець — не легше, ніж середній без пробіжок');
  le(got.novice[10], got.trained[10], '10 км: початківець — не легше за бігуна');
  assert.ok(got.novice[10][0] <= 10, `10 км для того, хто не бігає, — майже до нуля: ${got.novice[10][0]}`);
  le(got.older[10], got.mid[10], '66 років — ноги після 10 км не швидше');
  assert.ok(got.older[10][2] < got.mid[10][2], `вік видно через 2 доби: ${got.older[10][2]} < ${got.mid[10][2]}`);
});

test('узагальнення: біг — звичне важить більше за рівень; перерва не обнуляє форму; незвично довга дистанція — важча', async () => {
  const q0 = (hist, prof = {}) => openApp(browser, srv.url, { file: '_test.html', history: hist, profile: { name: 'Тест', bkr: 'off', ...prof } }).then(async ({ page, ctx }) => { const v = await page.evaluate(t => window.__T.recovery(t).quads.p, T); await ctx.close(); return v; });
  const short = n => Array.from({ length: n }, (_, i) => RUN('s' + i, T - (2 + 2.3 * i) * D, 3));     // по 3 км тричі на тиждень
  const a = await q0([...short(12), RUN('x', T, 3)], { lvl: '0' }), b = await q0([...short(12), RUN('x', T, 3)], { lvl: '2' });
  assert.equal(a, b, 'є пробіжки — рівень із профілю не важить');
  const nov = await q0([RUN('x', T, 3)], { lvl: '0' });
  assert.ok(a > nov, `хто вже бігає по 3 км, тому 3 км легше, ніж початківцю вперше: ${a} > ${nov}`);
  const ten = await q0([...short(12), RUN('x', T, 10)]), tenU = await q0([...Array.from({ length: 4 }, (_, i) => RUN('t' + i, T - (5 + 7 * i) * D, 9)), RUN('x', T, 10)]);
  assert.ok(ten < tenU - 5, `10 км після пробіжок по 3 км важчі, ніж після пробіжок по 9 км (той самий кілометраж): ${ten} < ${tenU}`);
  // перерва 5 тижнів після 20 км на тиждень: важче, ніж без перерви, але легше, ніж тому, хто не бігав
  const was = off => Array.from({ length: 13 }, (_, i) => RUN('w' + i, T - (off + 3.5 * i) * D, 10));
  const cont = await q0([...was(3), RUN('x', T, 10)]), brk = await q0([...was(36), RUN('x', T, 10)]), never = await q0([RUN('x', T, 10)]);
  assert.ok(cont > brk && brk > never, `без перерви ${cont} > після перерви ${brk} > ніколи не бігав ${never}`);
});

test('узагальнення: самоналаштування — швидко на початку, далі дрібними кроками; старий журнал читається', async () => {
  const cal = async (n, v, p, extra = '') => { const { page, ctx } = await openApp(browser, srv.url, { file: '_test.html', history: [], init: [new Function('t', `localStorage.setItem('gym2.feelLog', JSON.stringify(Array.from({ length: ${n} }, (_, i) => ({ t: t - (${n} - i) * 864e5, k: 'C', v: ${v}, m: { glutes: ${p} }${extra} }))))`), T] }); const c = await page.evaluate(() => window.__T.recCal()); await ctx.close(); return c; };
  // людина відновлюється значно повільніше за еталон: щоразу почувається на 25 %, а застосунок показує 95 %
  const l = []; for (const n of [2, 3, 4, 5, 6, 8, 12]) l.push((await cal(n, 2.5, 95)).l);
  assert.equal(l[0], 1, 'дві відповіді — ще збираємо');
  assert.equal(l[1], 1.15, 'третя — одразу +15 %');
  assert.ok(Math.abs(l[2] - 1.15 * 1.12) < 1e-9 && Math.abs(l[3] - 1.15 * 1.12 * 1.096) < 1e-9, `кроки меншають: ${l}`);
  assert.ok(l[4] > 1.45, `за 6 відповідей — уже майже в півтора раза повільніше (за старими правилами було б 1,22): ${l[4]}`);
  const step = (a, b) => b / a - 1;
  assert.ok(Math.abs(step((await cal(11, 2.5, 95)).l, l[6]) - 0.05) < 1e-9 || l[6] === 1.7, 'з 8-ї відповіді — по 5 %, як раніше');
  l.forEach((x, i) => { if (i) assert.ok(x >= l[i - 1] && x <= 1.7); });
  // навпаки — відновлюється швидше
  const f = (await cal(6, 10, 40)).u, fl = (await cal(6, 10, 40)).l;
  assert.equal(f, 1, 'сідниці — низ тіла, верх не чіпаємо'); assert.ok(fl < 0.67 && fl >= 0.6, `швидше, але в межах: ${fl}`);
  // одна дивна відповідь після сотні спокійних не ламає налаштування: крок уже 5 %
  const { page, ctx } = await openApp(browser, srv.url, { file: '_test.html', history: [], init: [new Function('t', `localStorage.setItem('gym2.feelLog', JSON.stringify([...Array.from({ length: 100 }, (_, i) => ({ t: t - (200 - i) * 864e5, k: 'C', v: 7.5, m: { glutes: 75 } })), { t: t - 864e5, k: 'C', v: 0, m: { glutes: 100 } }]))`), T] });
  assert.equal(await page.evaluate(() => window.__T.recCal().l), 1.05, 'пізня відповідь — не більше 5 %');
  // запис зі старого журналу (знімок стану в старих межах 0,7–1,4) приймається як є
  const san = await page.evaluate(() => window.__T.feelSan([{ t: 5, k: 'C', v: 2, m: { glutes: 95 }, c: [0.7, 1.4, 12, 40] }, { t: 6, k: 'C', v: 2, m: { glutes: 95 }, c: [1, 1.71, 3, 3] }, { t: 7, k: 'C', v: 2, m: { glutes: 95 }, c: [0.59, 1, 3, 3] }]));
  assert.deepEqual(san.map(x => x.c), [[0.7, 1.4, 12, 40], undefined, undefined], 'знімок поза новими межами 0,6–1,7 — відкидається, сама відповідь лишається');
  await ctx.close();
});

test('узагальнення: сумарний множник часу відновлення обмежений — «Повільно» + вік + самоналаштування не дають нескінченності', async () => {
  const slow = new Function('t', `localStorage.setItem('gym2.feelLog', JSON.stringify(Array.from({ length: 60 }, (_, i) => ({ t: t - (70 - i) * 864e5, k: 'A', v: 0, m: { chest: 100 } }))))`);
  const { page, ctx } = await openApp(browser, srv.url, { file: '_test.html', history: [P('x', T)], profile: { name: 'Тест', bkr: 'off', born: '1940', recov: 1.25 }, init: [slow, T] });
  const r = await page.evaluate(t => ({ c: window.__T.recCal().u, left: window.__T.recovery(t).chest.left, p: [24, 96, 200].map(h => window.__T.recovery(t + h * 36e5).chest.p) }), T);
  assert.equal(r.c, 1.7);
  assert.ok(r.left <= 88 * 2.2, `груди — не довше за 88 год × 2,2: ${r.left}`);   // 1,25 × 1,25 × 1,7 = 2,66 → 2,2
  assert.ok(r.p[0] < r.p[1] && r.p[2] === 100, `відновлюється: ${r.p}`);
  await ctx.close();
});

test('узагальнення: «Як рахується відновлення» — приклад для тебе, без чисел «для всіх»; початківцю й бігуну — різні', async () => {
  const text = async who => { const { page, errors, ctx } = await openApp(browser, srv.url, { file: '_test.html', hash: 'set', history: PEOPLE[who].hist, profile: { name: 'Тест', bkr: 'off', bw: BW, ...PEOPLE[who].prof } });
    const t = await page.locator('details.how .tag').evaluate(e => e.textContent), ex = await page.evaluate(() => window.__T.recExample());
    assert.deepEqual(errors, []); await ctx.close(); return { t, ex }; };
  const n = await text('novice'), tr = await text('trained'), o = await text('older');
  for (const x of [n, tr, o]) {
    assert.match(x.t, /орієнтовний \(це не медична оцінка\) і рахується під тебе/);
    assert.match(x.t, /Для тебе зараз/);
    assert.doesNotMatch(x.t, /undefined|NaN|null/);
    assert.ok(x.t.includes(`одразу ≈${x.ex.s[0].p0} %, через добу ≈${x.ex.s[0].p24} %`), 'числа в тексті — з розрахунку для цієї людини');
    assert.ok(x.t.includes(`3 км — ≈${x.ex.r[0][1]} %, 5 км — ≈${x.ex.r[1][1]} %, 10 км — ≈${x.ex.r[2][1]} %`));
    assert.ok(x.t.length < 2300, `опис короткий: ${x.t.length}`);
  }
  assert.match(n.t, /рівень «початківець»/); assert.match(o.t, /вік 66/); assert.match(tr.t, /30 силових тренувань в історії, твої пробіжки/);
  assert.doesNotMatch(tr.t, /рівень «/, 'записів досить — рівень уже не згадуємо');
  assert.ok(n.ex.s[0].p0 < tr.ex.s[0].p0 && n.ex.s[0].h > tr.ex.s[0].h, `початківець: ${JSON.stringify(n.ex.s[0])}, тренований: ${JSON.stringify(tr.ex.s[0])}`);
  assert.ok(n.ex.r[0][1] < tr.ex.r[0][1], `3 км: ${n.ex.r[0][1]} < ${tr.ex.r[0][1]}`);
  assert.ok(o.ex.s[1].h > (await text('mid')).ex.s[1].h, 'старшому — довше до повного відновлення ніг');
  console.log('приклад (початківець):', n.t.slice(n.t.indexOf('Для тебе зараз'), n.t.indexOf('Ці числа')));
  console.log('приклад (тренований):', tr.t.slice(tr.t.indexOf('Для тебе зараз'), tr.t.indexOf('Ці числа')));
});
