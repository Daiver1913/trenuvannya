// Пункт 104 (Daiver, 17.12.2026; експеримент): цитата дня на «Головній» — та сама весь день, нова наступного, без повторів підряд;
// відомі — з підписом автора й твору; перемикач у «Налаштуваннях». Вигадані дані.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer, launch, openApp } from './helpers.js';

let srv, browser;
before(async () => { srv = await startServer(); browser = await launch(); });
after(async () => { await browser?.close(); srv?.close(); });

test('п.104: цитата дня — за датою, без повторів підряд; 30 власних без підпису, відомі з автором і твором', async () => {
  const { page, errors, ctx } = await openApp(browser, srv.url, { file: '_test.html', hash: 'home' });
  const r = await page.evaluate(() => { const Q = __T.QUOTES, d0 = new Date(2026, 11, 17, 8).getTime(), day = 864e5;
    const seq = Array.from({ length: 400 }, (_, i) => __T.quoteOfDay(d0 + i * day).t);
    return { n: Q.length, own: Q.filter(q => !q.a).length, signed: Q.filter(q => q.a).every(q => q.w), same: __T.quoteOfDay(new Date(2026, 11, 17, 0, 5).getTime()).t === __T.quoteOfDay(new Date(2026, 11, 17, 23, 55).getTime()).t,
      rep: seq.some((t, i) => i && t === seq[i - 1]), uniq: new Set(seq.slice(0, Q.length)).size, body: Q.some(q => /вага|фігур|схудн|кілограм/i.test(q.t)) }; });
  assert.equal(r.own, 30); assert.ok(r.signed); assert.equal(r.n, 30, 'поки лише власні — виключно про спорт'); assert.ok(r.same, 'та сама весь день'); assert.equal(r.rep, false, 'без повторів підряд');
  assert.equal(r.uniq, r.n, 'за коло — кожна по разу'); assert.equal(r.body, false, 'без тиску на тіло');
  assert.equal(await page.locator('#app .qod blockquote').count(), 1);
  assert.deepEqual(errors, []); await ctx.close();
});

test('п.104: перемикач у «Налаштуваннях» ховає й повертає цитату', async () => {
  const { page, errors, ctx } = await openApp(browser, srv.url, { file: '_test.html', hash: 'nal' });
  await page.locator('[data-nrow="qod"] summary').click();
  await page.locator('[data-pset="qod|off"]').click();
  assert.match(await page.locator('[data-nrow="qod"] .nv').innerText(), /не показувати/);
  await page.evaluate(() => { location.hash = 'home'; }); await page.waitForTimeout(200);
  assert.equal(await page.locator('#app .qod').count(), 0);
  await page.evaluate(() => { location.hash = 'nal'; }); await page.waitForTimeout(200);
  await page.locator('[data-nrow="qod"] summary').click(); await page.locator('[data-pset="qod|on"]').click();
  await page.evaluate(() => { location.hash = 'home'; }); await page.waitForTimeout(200);
  assert.equal(await page.locator('#app .qod').count(), 1);
  assert.deepEqual(errors, []); await ctx.close();
});
