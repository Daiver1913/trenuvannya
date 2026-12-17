// Пункт 87 (ZAVDANNYA.md, разом з п.71): важкість — 4 риски одного кольору; рівень рахується від вправи і ваги
// п.87 (17.12.2026): еталон — з твоєї історії, повтори теж враховуються; без історії — звична вага й 10 повторів.
// Вигадані дані.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer, launch, openApp } from './helpers.js';

let srv, browser;
before(async () => { srv = await startServer(); browser = await launch(); });
after(async () => { await browser?.close(); srv?.close(); });

test('п.87: рівень від вправи і ваги — легка вага знижує, велика підвищує, межі 1–4', async () => {
  const { page, errors, ctx } = await openApp(browser, srv.url, { file: '_test.html' });
  const r = await page.evaluate(() => {
    const { lvlW, REFW, TECH, EX } = window.__T, f = (e, ws) => ws.map(w => lvlW(e, w));
    return { fp: f('floor_press', [0, 8, 16, 20, 32]), sn: f('snatch', [0, 8, 16, 20, 28]), dl: f('deadlift', [24, 48, 56, 80]),
      run: lvlW('run', 10), bad: Object.keys(REFW).filter(e => !EX[e] || !TECH[e] || !(REFW[e] > 0)),
      noref: Object.keys(TECH).filter(e => !EX[e].old && /kb|db/.test(EX[e].eq) && !REFW[e]) };
  });
  assert.deepEqual(r.fp, [1, 1, 1, 2, 3], 'жим лежачи (базово 1, норма 16 кг)');
  assert.deepEqual(r.sn, [3, 2, 3, 4, 4], 'ривок (базово 3, норма 16 кг)');
  assert.deepEqual(r.dl, [1, 2, 3, 4], 'станова тяга (базово 2, норма 48 кг)');
  assert.equal(r.run, 0, 'у бігу рівня немає');
  assert.deepEqual(r.bad, [], 'норми лише для наявних вправ');
  assert.deepEqual(r.noref, [], 'у кожної вправи з гирями чи гантелями є норма ваги');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('п.87: під час тренування риски показують рівень для вибраної ваги і змінюються разом з вагою', async () => {
  const { page, errors, ctx } = await openApp(browser, srv.url, { file: '_test.html', width: 390 });
  await page.locator('.hero [data-start]').click();
  const sh = page.locator('#sheet');
  // переходимо до першої вправи з вагою (гиря чи гантелі)
  for (let i = 0; i < 8 && !(await sh.locator('[data-wp="0"]').count()); i++) await sh.locator('[data-next]').click();
  assert.ok(await sh.locator('[data-wp="0"]').count(), 'є вправа з вагою');
  assert.equal(await sh.locator('.vzrow .vzl .vzb i').count(), 4);
  const now = () => page.evaluate(() => { const s = window.__T.S.sess; const x = s.ex[s.idx]; const t = x.sets.find(q => !q.done) || x.sets[0];
    return { calc: window.__T.lvlOf(x.id, +t.w || 0, +t.r || 0), shown: +document.querySelector('#sheet .vzrow .vzl').dataset.lv }; });
  let r = await now();
  assert.equal(r.shown, r.calc, 'рівень — для вибраної ваги');
  await sh.locator('[data-wp="0"]').click();
  await sh.locator('[data-wsel]').last().click();
  const r2 = await now();
  assert.equal(r2.shown, r2.calc, 'після зміни ваги рівень перераховано');
  assert.ok(r2.shown >= r.shown, 'більша вага — не легше');
  await sh.locator('[data-wp="0"]').click();
  await sh.locator('[data-wsel]').first().click();
  r = await now();
  assert.equal(r.shown, r.calc);
  assert.ok(r.shown <= r2.shown, 'менша вага — не важче');
  assert.deepEqual(errors, []);
  await ctx.close();
});
