// Пункт 31, друга половина (13.12.2026): опитування ПІСЛЯ тренування — «Наскільки важко було?» 1–10 (сесійна RPE,
// Foster), один загальний бал. Зберігається в записі тренування (w.rpe), видно в Історії, є в резервній копії; лише
// м'яко масштабує втому цього тренування (1–4 ×0,85, 5–7 ×1, 8–10 ×1,15), без відповіді — як раніше. Вигадані дані.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer, launch, openApp, hist, tick, finishSess } from './helpers.js';
import { ETALON, PROFILE, HOURS, T, H } from './fixtures/etalon.js';

let srv, browser;
before(async () => { srv = await startServer(); browser = await launch(); });
after(async () => { await browser?.close(); srv?.close(); });
const ready = (page, day) => page.evaluate(([d, hs, T, H]) => { const M = window.__T.dayMain(d);
  return hs.map(h => { const R = window.__T.recovery(T + h * H); return Math.min(...M.map(m => R[m].p)) }) }, [day, HOURS, T, H]);
const withRpe = (hs, rpe) => hs.map(w => w.id === 'x' ? { ...w, rpe } : w);

test('п.31 після: коефіцієнти — 1–4 ×0,85, 5–7 ×1, 8–10 ×1,15; поза шкалою й не ціле — як без відповіді', async () => {
  const { page, ctx } = await openApp(browser, srv.url, { file: '_test.html', history: [] });
  const k = await page.evaluate(() => [undefined, null, 0, 1, 4, 5, 7, 8, 10, 11, 4.5, '9'].map(window.__T.RPE_K));
  assert.deepEqual(k, [1, 1, 1, 0.85, 0.85, 1, 1, 1.15, 1.15, 1, 1, 1]);
  await ctx.close();
});

test('п.31 після: «Груди, руки» — RPE 5–7 точно як без відповіді (еталон); RPE 9 — повільніше, RPE 3 — швидше, на кілька пунктів', async () => {
  const [day, , hs] = ETALON[0];
  const run = async h => { const { page, errors, ctx } = await openApp(browser, srv.url, { file: '_test.html', history: h, profile: PROFILE });
    const r = await ready(page, day); assert.deepEqual(errors, []); await ctx.close(); return r; };
  const none = await run(hs);
  assert.deepEqual(none, ETALON[0][4], 'без відповіді — еталон');
  for (const v of [5, 6, 7]) assert.deepEqual(await run(withRpe(hs, v)), none, `RPE ${v} — без змін`);
  const hard = await run(withRpe(hs, 9)), easy = await run(withRpe(hs, 3));
  assert.deepEqual(hard, [36, 50, 58, 72, 85, 99, 100], 'RPE 9');
  assert.deepEqual(easy, [47, 61, 68, 82, 96, 100, 100], 'RPE 3');
  none.forEach((p, i) => { assert.ok(hard[i] <= p && easy[i] >= p, `год ${HOURS[i]}: ${hard[i]} ≤ ${p} ≤ ${easy[i]}`);
    assert.ok(p - hard[i] <= 6 && easy[i] - p <= 7, `м’яко: не більше кількох пунктів (год ${HOURS[i]})`); });
});

test('п.31 після: біг 10 км з RPE 9 — втома більша, але не понад 100 %; самоналаштування бал не змінює', async () => {
  const row = ETALON.find(r => r[1].startsWith('Біг 10 км, 60 хв (6'));
  const a = await openApp(browser, srv.url, { file: '_test.html', history: withRpe(row[2], 9), profile: PROFILE });
  const r = await ready(a.page, 'R');
  r.forEach((p, i) => assert.ok(p <= row[4][i] && p >= 0, `${p} ≤ ${row[4][i]}`));
  assert.ok(r[3] < row[4][3], `через добу менше: ${r[3]} < ${row[4][3]}`);
  const c = await a.page.evaluate(() => window.__T.recCal());
  assert.deepEqual([c.u, c.l, c.nu, c.nl], [1, 1, 0, 0], 'recCal — лише з «Як м’язи?»');
  await a.ctx.close();
});

test('п.31 після: екран «Зроблено» — питання 20–100 % (необов’язково), один дотик зберігає в запис, можна змінити й прибрати; бал — в Історії', async () => {
  const { page, errors, ctx } = await openApp(browser, srv.url, { file: '_test.html' });
  const ids0 = new Set((await hist(page)).map(w => w.id));
  await page.locator('.hero [data-start]').click();
  await tick(page, 0);
  await finishSess(page);
  const q = page.locator('#sheet #rpeq');
  await q.waitFor();
  assert.match(await q.innerText(), /Наскільки важко було загалом\?[\s\S]*необов’язково[\s\S]*20% — легко[\s\S]*100% — максимально важко/);
  assert.equal(await q.locator('[data-rpe]').count(), 5, 'п’ять кнопок 20–100 %');
  const mine = async () => (await hist(page)).find(w => !ids0.has(w.id));
  assert.equal((await mine()).rpe, undefined, 'без відповіді — поля немає');
  await q.locator('[data-rpe="8"]').click();
  await page.waitForSelector('#rpeq .fv');
  assert.equal((await mine()).rpe, 8);
  assert.match(await page.locator('#rpeq').innerText(), /80% — дуже важко · враховано/);
  assert.doesNotMatch(await page.locator('#rpeq').innerText(), /Втома від цього тренування|Один бал/, 'під шкалою без пояснення (Daiver)');
  assert.equal(await page.locator('#rpeq [aria-pressed="true"]').innerText(), '80%');
  await page.locator('#rpeq [data-rpe="4"]').click();
  await page.waitForFunction(() => document.querySelector('#rpeq [aria-pressed="true"]')?.textContent === '40%');
  assert.equal((await mine()).rpe, 4, 'передумав — змінилось');
  await page.locator('#rpeq [data-rpe="4"]').click();
  await page.waitForFunction(() => !document.querySelector('#rpeq [aria-pressed="true"]'));
  assert.equal((await mine()).rpe, undefined, 'той самий бал ще раз — прибрано');
  await page.locator('#rpeq [data-rpe="6"]').click();
  await page.waitForSelector('#rpeq .fv');
  assert.equal(await page.evaluate(() => (JSON.parse(localStorage.getItem('gym2.feelLog') || '[]')).length), 0, 'журнал «Як м’язи?» не чіпаємо');
  await page.locator('#sheet [data-close]').click();
  await page.evaluate(() => { location.hash = 'hist'; });
  const row = page.locator('#app .hrow').first();
  await row.waitFor();
  assert.match(await row.locator('summary').innerText(), /зусилля 60%/);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('п.31 після: після бігу — «Наскільки важко було бігти?»; продовжена програма зберігає попередній бал', async () => {
  const { page, errors, ctx } = await openApp(browser, srv.url, { file: '_test.html', history: [] });
  await page.locator('[data-pick="R"]').click();
  await page.locator('.hero [data-start]').click();
  await page.locator('#sheet [data-rman]').click();   // п.24: ручне введення
  await page.locator('#rkm').fill('5'); await page.locator('#rmin').fill('30');
  await page.locator('#sheet [data-finish]').click();
  await page.locator('#rpeq').waitFor();
  assert.match(await page.locator('#rpeq').innerText(), /Наскільки важко було бігти\?/);
  await page.locator('#rpeq [data-rpe="4"]').click();
  await page.waitForSelector('#rpeq .fv');
  assert.equal((await hist(page))[0].rpe, 4);
  await page.locator('#sheet [data-close]').click();
  // силова, потім «Продовжити» — бал лишається, доки не зміниш
  await page.locator('[data-pick="A"]').click();
  await page.locator('.hero [data-start]').click();
  await tick(page, 0); await finishSess(page);
  await page.locator('#rpeq [data-rpe="6"]').click(); await page.waitForSelector('#rpeq .fv');
  await page.locator('#sheet [data-close]').click();
  await page.locator('.hero [data-cont]').click();
  await tick(page, 1); await finishSess(page);
  await page.locator('#rpeq').waitFor();
  assert.equal(await page.locator('#rpeq [aria-pressed="true"]').innerText(), '60%');
  assert.equal((await hist(page)).find(w => !w.run).rpe, 6);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('п.31 після: резервна копія — бал 1–10 (ціле) зберігається, решта відкидається', async () => {
  const { page, ctx } = await openApp(browser, srv.url, { file: '_test.html', history: [] });
  const r = await page.evaluate(t => { const w = (id, rpe) => ({ id, title: 'x', day: 'A', started: t - 3e6, finished: t, dur: 2700, volume: 0, ex: [], rpe });
    return window.__T.SAN({ workouts: [w('a', 1), w('b', 10), w('c', 0), w('d', 11), w('e', 4.5), w('f', '7'), w('g', null), w('h', 7)] }).workouts.map(x => [x.id, x.rpe]); }, T);
  assert.deepEqual(r, [['a', 1], ['b', 10], ['c', undefined], ['d', undefined], ['e', undefined], ['f', undefined], ['g', undefined], ['h', 7]]);
  await ctx.close();
});
