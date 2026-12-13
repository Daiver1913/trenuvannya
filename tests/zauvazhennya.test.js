// Зауваження перевіряльника перед Google Play (13.12.2026): пошкоджена історія не стирається; незавершене тренування
// з вправою чи програмою, якої вже немає, не дає чорного екрана; завеликий експорт Health Connect не читається. Вигадані дані.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer, launch, openApp } from './helpers.js';
import { NOW } from './fixtures/history.js';

let srv, browser;
before(async () => { srv = await startServer(); browser = await launch(); });
after(async () => { await browser?.close(); srv?.close(); });

const BAD = '[{"id":"a1","finished":1}, зіпсовано';
const once = (k, v) => [([k, v]) => { if (sessionStorage.getItem('__' + k)) return; sessionStorage.setItem('__' + k, '1'); localStorage.setItem(k, v); }, [k, v]];
const W = id => ({ id, title: 'Груди, руки', day: 'A', started: Date.parse(NOW) - 36e5, finished: Date.parse(NOW), dur: 3600, volume: 100, ex: [{ id: 'floor_press', sets: [{ w: 16, k: 1, r: 10 }] }] });

test('🔴 історія не читається — нове тренування, видалення й імпорт її НЕ перезаписують; є попередження', async () => {
  const { page, errors, ctx } = await openApp(browser, srv.url, { file: '_test.html', init: once('gym2.hist', BAD) });
  assert.match(await page.locator('#app').innerText(), /Історію на телефоні не вдалося прочитати/);
  assert.equal(await page.evaluate(w => window.__T.saveW(w), W('t1')), false, 'saveW відмовляє');
  await page.evaluate(() => window.__T.delW('a1'));
  assert.equal(await page.evaluate(() => localStorage.getItem('gym2.hist')), BAD, 'зіпсований запис лишився як був');
  assert.match(await page.locator('#toast, .toast').first().innerText(), /не вдалося прочитати/);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('🔴 відновлення з файлу при пошкодженій історії: старий запис відкладено в gym2.hist.bad, копія записана', async () => {
  const { page, errors, ctx } = await openApp(browser, srv.url, { file: '_test.html', init: once('gym2.hist', BAD) });
  const n = await page.evaluate(w => window.__T.addMany([w]), W('t2'));
  assert.equal(n, 1);
  const st = await page.evaluate(() => [localStorage.getItem('gym2.hist.bad'), JSON.parse(localStorage.getItem('gym2.hist')).map(w => w.id)]);
  assert.equal(st[0], BAD); assert.deepEqual(st[1], ['t2']);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('🔴 звичайна історія: нове тренування додається до наявних, нічого не губиться', async () => {
  const { page, ctx } = await openApp(browser, srv.url, { file: '_test.html' });
  const n0 = await page.evaluate(() => JSON.parse(localStorage.getItem('gym2.hist')).length);
  assert.ok(n0 > 5);
  assert.equal(await page.evaluate(w => window.__T.saveW(w), W('t3')), true);
  assert.equal(await page.evaluate(() => JSON.parse(localStorage.getItem('gym2.hist')).length), n0 + 1);
  await ctx.close();
});

test('🟠 незавершене тренування: зникла вправа прибирається, зникла програма — сесія відкидається', async () => {
  const { page, ctx } = await openApp(browser, srv.url, { file: '_test.html' });
  const r = await page.evaluate(() => {
    const f = window.__T.sessFix, set = [{ w: 16, k: 1, r: '', done: false }];
    return {
      nemaDay: f({ day: 'ZZ', ex: [{ id: 'floor_press', sets: set }], idx: 0 }),
      nemaEx: f({ day: 'A', ex: [{ id: 'nema_takoi', sets: set }], idx: 0 }),
      mix: f({ day: 'A', ex: [{ id: 'nema_takoi', sets: set }, { id: 'floor_press', sets: set }], idx: 5 }),
      run: f({ day: 'R' }), broken: f('[]'), arr: f([1]),
    };
  });
  assert.equal(r.nemaDay, null); assert.equal(r.nemaEx, null); assert.equal(r.broken, null); assert.equal(r.arr, null);
  assert.deepEqual(r.mix.ex.map(z => z.id), ['floor_press']); assert.equal(r.mix.idx, 0);
  assert.deepEqual(r.run.run, {});
  await ctx.close();
});

test('🟠 сесія з неіснуючою програмою в пам’яті — застосунок відкривається без помилок і без «Продовжити»', async () => {
  const sess = JSON.stringify({ day: 'ZZ', ex: [{ id: 'nema_takoi', sets: [] }], idx: 0, started: Date.parse(NOW) - 6e5 });
  const { page, errors, ctx } = await openApp(browser, srv.url, { init: once('gym2.sess', sess) });
  assert.doesNotMatch(await page.locator('#app').innerText(), /Продовжити незавершене/);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('🟠 експорт Health Connect понад 200 МБ — зрозуміла відмова, файл не читається в пам’ять', async () => {
  const { page, ctx } = await openApp(browser, srv.url, { file: '_test.html' });
  const msg = await page.evaluate(async () => {
    const f = { size: 201 * 1048576, arrayBuffer: () => { throw Error('читати не можна') } };
    try { await window.__T.hcReadFile(f, async () => {}); return 'прочитано' } catch (e) { return e.message }
  }).catch(e => 'нема hcReadFile: ' + e.message);
  assert.match(msg, /завеликий/);
  await ctx.close();
});
