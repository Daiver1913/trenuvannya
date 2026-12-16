// Пункт 50: головна — готові програми (гиря / власна вага × Легкий / Середній / Важкий). Вигадані дані.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer, launch, openApp, tick, finishSess, hist } from './helpers.js';

let srv, browser;
before(async () => { srv = await startServer(); browser = await launch(); });
after(async () => { await browser?.close(); srv?.close(); });

test('п.50: усі вправи готових програм існують, мають техніку й рівень', async () => {
  const { page, errors, ctx } = await openApp(browser, srv.url, { file: '_test.html' });
  const bad = await page.evaluate(() => {
    const T = window.__T, out = [];
    for (const id of ['pushup', 'squat', 'lunge', 'glute_bridge', 'superman', 'crunch', 'jump_squat', 'pike_pushup', 'burpee']) {
      const e = T.EX[id], t = T.TECH[id];
      if (!e || e.eq !== 'bw' || !e.pr.length || !e.h || e.h.length !== 2) out.push(id + ': EX');
      if (!t || !(t.l >= 1 && t.l <= 3) || t.k.length < 3 || t.p.length < 2) out.push(id + ': TECH');
    }
    return out;
  });
  assert.deepEqual(bad, []);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('п.50, п.85: на «Головній» по 3 готові програми для гирі й власної ваги; опис показує склад; «Почати» — програма з назвою готової', async () => {
  const { page, errors, ctx } = await openApp(browser, srv.url, { hash: 'home' });
  await page.locator('#app [data-heq="bw"]').click();   // спершу людина обирає снаряд
  assert.equal(await page.locator('#app .prgrid [data-pre]').count(), 3);
  assert.equal(await page.locator('#app .prgrid [data-pre][disabled]').count(), 0);
  assert.equal(await page.locator('#app [data-start]').count(), 0, 'на «Головній» — лише готові програми');
  await page.locator('#app [data-pre="bw|0"]').click();
  assert.match(await page.locator('#sheet h1').innerText(), /Власна вага · Легкий/);
  assert.equal(await page.locator('#sheet .prex').count(), 5);
  assert.match(await page.locator('#sheet .prex').first().innerText(), /Присідання[\s\S]*3\s*підходи/);
  // вправа → опис → «Назад» повертає до програми, а не на головну
  await page.locator('#sheet .prex').first().click();
  assert.match(await page.locator('#sheet h1').innerText(), /Присідання/);
  await page.locator('#sheet [data-close]').click();
  assert.match(await page.locator('#sheet h1').innerText(), /Власна вага · Легкий/);
  await page.locator('#sheet [data-prego]').click();
  const s = await page.evaluate(() => JSON.parse(localStorage.getItem('gym2.sess')));
  assert.equal(s.day, 'F');
  assert.equal(s.ttl, 'Власна вага · Легкий');
  assert.deepEqual(s.ex.map(x => [x.id, x.sets.length]), [['squat', 3], ['pushup', 3], ['glute_bridge', 3], ['superman', 3], ['crunch', 3]]);
  assert.match((await page.locator('#sheet').innerText()).toUpperCase(), /ВЛАСНА ВАГА · ЛЕГКИЙ/);
  // зроблено 1 підхід → у записі назва готової програми і «не все»
  await tick(page, 0);
  await finishSess(page);
  const w = (await hist(page)).find(x => x.day === 'F');
  assert.equal(w.title, 'Власна вага · Легкий');
  assert.equal(w.left, 14);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('п.50: незавершена програма — «Почати» готову лише з другого натискання', async () => {
  const { page, errors, ctx } = await openApp(browser, srv.url, { hash: 'train' });   // п.85: свої програми — на «Тренування»
  await page.locator('.hero [data-start]').click();
  await page.locator('#sheet [data-pause]').click();
  await page.locator('.tab', { hasText: 'Головна' }).click();   // готові — на «Головній»
  await page.locator('#app [data-heq="kb"]').click();
  const before = await page.evaluate(() => localStorage.getItem('gym2.sess'));
  await page.locator('#app [data-pre="kb|2"]').click();
  assert.equal(await page.locator('#sheet .prex').count(), 6);
  const go = page.locator('#sheet [data-prego]');
  await go.click();
  assert.equal(await page.evaluate(() => localStorage.getItem('gym2.sess')), before, 'перше натискання нічого не міняє');
  assert.match(await go.innerText(), /Натисни ще раз/);
  await go.click();
  assert.equal(await page.evaluate(() => JSON.parse(localStorage.getItem('gym2.sess')).ttl), 'Гиря · Важкий');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('п.50: sessFix не пропускає зіпсовану назву', async () => {
  const { page, errors, ctx } = await openApp(browser, srv.url, { file: '_test.html' });
  const r = await page.evaluate(() => {
    const f = window.__T.sessFix, base = { day: 'F', started: Date.now(), idx: 0, ex: [{ id: 'squat', sets: [{ w: 0, k: '0', r: 10, done: false }] }] };
    const a = f({ ...base, ttl: 'Гиря · Легкий' }), b = f({ ...base, ttl: { x: 1 } }), c = f({ ...base, ttl: 'x'.repeat(200) });
    return [a && a.ttl, b && 'ttl' in b, c && 'ttl' in c];
  });
  assert.deepEqual(r, ['Гиря · Легкий', false, false]);
  assert.deepEqual(errors, []);
  await ctx.close();
});
