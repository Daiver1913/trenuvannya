// Небезпечні дати: перехід на літній і зимовий час (Київ), Новий рік, 29 лютого.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer, launch, openApp, hist, tick } from './helpers.js';

let srv, browser, page;
before(async () => {
  srv = await startServer(); browser = await launch();
  ({ page } = await openApp(browser, srv.url, { file: '_test.html' }));
});
after(async () => { await browser?.close(); srv?.close(); });
const call = (fn, ...args) => page.evaluate(([f, a]) => window.__T[f](...a), [fn, args]);
const P = s => Date.parse(s);

// 2027: літній час 28 березня (03:00 → 04:00), зимовий 31 жовтня (04:00 → 03:00)
test('початок тижня — понеділок 00:00 за київським часом, навіть через перехід годинника', async () => {
  for (const [at, mon] of [
    ['2027-03-28T12:00:00+03:00', '2027-03-22T00:00:00+02:00'],   // неділя переходу на літній
    ['2027-03-29T10:00:00+03:00', '2027-03-29T00:00:00+03:00'],
    ['2027-10-31T12:00:00+02:00', '2027-10-25T00:00:00+03:00'],   // неділя переходу на зимовий
    ['2027-11-03T10:00:00+02:00', '2027-11-01T00:00:00+02:00'],
    ['2027-01-02T10:00:00+02:00', '2026-12-28T00:00:00+02:00'],   // тиждень через Новий рік
    ['2028-03-01T10:00:00+02:00', '2028-02-28T00:00:00+02:00'],   // через 29 лютого
  ]) assert.equal(await call('weekStart', P(at)), P(mon), at);
});

test('день тренування — за київським годинником', async () => {
  for (const [at, d] of [
    ['2027-03-28T00:30:00+02:00', '2027-03-28'], ['2027-03-28T04:30:00+03:00', '2027-03-28'],
    ['2027-10-31T03:30:00+02:00', '2027-10-31'], ['2027-10-31T23:59:00+02:00', '2027-10-31'],
    ['2026-12-31T23:59:00+02:00', '2026-12-31'], ['2027-01-01T00:00:00+02:00', '2027-01-01'],
    ['2028-02-29T00:00:00+02:00', '2028-02-29'], ['2028-02-29T23:59:00+02:00', '2028-02-29'],
  ]) assert.equal(await call('dk', P(at)), d, at);
});

test('місячний план у місяці з переходом годинника, у лютому високосного року і в січні', async () => {
  for (const [now, segs, left] of [
    ['2027-03-28T12:00:00+03:00', [7, 7, 7, 7, 3], 4],
    ['2027-10-31T12:00:00+02:00', [3, 7, 7, 7, 7], 1],
    ['2028-02-28T12:00:00+02:00', [6, 7, 7, 7, 2], 2],
    ['2027-01-01T09:00:00+02:00', [3, 7, 7, 7, 7], 31],
  ]) {
    const M = await call('monthPlan', P(now));
    assert.deepEqual(M.seg.map(g => Math.round((g.b - g.a) / 864e5)), segs, now);
    assert.equal(M.left, left, now);
    for (const g of M.seg) assert.equal(new Date(g.a).toLocaleTimeString('uk-UA', { timeZone: 'Europe/Kyiv', hour: '2-digit', minute: '2-digit' }), '00:00', 'межі тижнів — опівночі');
  }
});

// Застосунок цілком: усі вкладки й одне тренування в такі дні
for (const [now, day] of [
  ['2027-03-28T04:30:00+03:00', '2027-03-28'],
  ['2027-10-31T03:30:00+02:00', '2027-10-31'],
  ['2026-12-31T23:58:00+02:00', '2026-12-31'],
  ['2028-02-29T12:00:00+02:00', '2028-02-29'],
]) {
  test(`застосунок ${day}: вкладки без помилок, тренування записується в цей день`, async () => {
    const { page, errors, ctx } = await openApp(browser, srv.url, { now });
    for (const v of ['stats', 'hist', 'lib', 'dev', 'set', 'train']) { await page.evaluate(h => { location.hash = h; }, v); await page.waitForTimeout(60); }
    await page.locator('.hero [data-start]').click();
    await tick(page, 0);
    await page.locator('#sheet [data-finish]').click();
    await page.waitForFunction(() => !JSON.parse(localStorage.getItem('gym2.sess') || 'null'));
    const last = (await hist(page)).sort((a, b) => b.finished - a.finished)[0];
    assert.equal(new Date(last.finished).toLocaleDateString('sv-SE', { timeZone: 'Europe/Kyiv' }), day);
    assert.deepEqual(errors, []);
    await ctx.close();
  });
}

test('статистика по тижнях після переходу на літній час: підписи — понеділки', { todo: 'виправлення чекає погодження (прев’ю)' }, async () => {
  const { page, ctx } = await openApp(browser, srv.url, { now: '2027-04-07T12:00:00+03:00', hash: 'stats' });
  const t = await page.locator('#app').innerText();
  for (const d of ['22 бер', '15 бер', '1 бер', '8 лют']) assert.match(t, new RegExp('(^|\\D)' + d), `тиждень з ${d}`);
  for (const d of ['21 бер', '14 бер', '28 лют']) assert.doesNotMatch(t, new RegExp('(^|\\D)' + d), `${d} — неділя, не початок тижня`);
  await ctx.close();
});
