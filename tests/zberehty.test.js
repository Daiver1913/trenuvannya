// Кінець програми (Daiver, 11.12.2026): програму можна закрити, навіть коли жоден підхід не позначено;
// у кінці — вибір «Зберегти тренування» / «Не зберігати». Вигадані дані.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer, launch, openApp, hist, tick, finishSess } from './helpers.js';
import { NOW } from './fixtures/history.js';

let srv, browser;
before(async () => { srv = await startServer(); browser = await launch(); });
after(async () => { await browser?.close(); srv?.close(); });
const sess = page => page.evaluate(() => JSON.parse(localStorage.getItem('gym2.sess') || 'null'));

test('жоден підхід не позначено: «Точно завершити» закриває програму без запису; можна повернутись', async () => {
  const { page, errors, ctx } = await openApp(browser, srv.url);
  const n0 = (await hist(page)).length;
  await page.locator('.hero [data-start]').click();
  await finishSess(page);
  assert.match(await page.locator('#sheet').innerText(), /Програму закрито[\s\S]*Жодного підходу не позначено/);
  assert.equal(await sess(page), null, 'програма закрита');
  assert.equal((await hist(page)).length, n0, 'нічого не записано');
  await page.locator('#sheet [data-backsess]').click();
  assert.equal(await page.locator('#sheet [data-tick="0"], #sheet [data-tick2="0|l"]').count(), 1, 'повернувся до програми');
  assert.ok(await sess(page));
  await finishSess(page);
  await page.locator('#sheet [data-close]').click();
  assert.equal(await page.locator('#sheet').isHidden(), true);
  assert.equal(await sess(page), null);
  assert.equal((await hist(page)).length, n0);
  assert.match(await page.locator('#app').innerText(), /ПОЧАТИ/, 'на головній — «Почати», а не «Продовжити»');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('«Зберегти тренування» — запис в історії; «Не зберігати» (двічі) — запису немає', async () => {
  for (const save of [true, false]) {
    const { page, errors, ctx } = await openApp(browser, srv.url);
    const ids0 = new Set((await hist(page)).map(w => w.id));
    await page.locator('.hero [data-start]').click();
    await tick(page, 0);
    await finishSess(page);
    await page.waitForSelector('#sheet :text("Зроблено")');
    assert.equal(await page.locator('#sheet [data-nosave]').count(), 1);
    if (save) await page.locator('#sheet [data-close]').click();
    else {
      const ns = page.locator('#sheet [data-nosave]');
      await ns.click();
      assert.equal(await ns.innerText(), 'Точно не зберігати?', 'спершу перепитує');
      assert.equal((await hist(page)).filter(w => !ids0.has(w.id)).length, 1, 'після першого натискання ще не прибрано');
      await ns.click();
      await page.waitForFunction(() => /Тренування не збережено/.test(document.getElementById('toast').textContent));
    }
    assert.equal(await page.locator('#sheet').isHidden(), true);
    assert.equal((await hist(page)).filter(w => !ids0.has(w.id)).length, save ? 1 : 0);
    assert.deepEqual(errors, []);
    await ctx.close();
  }
});

test('продовжена програма: «Не зберігати» лишає попередній запис, як був', async () => {
  const { page, ctx } = await openApp(browser, srv.url);
  const t0 = Date.parse(NOW), ids0 = new Set((await hist(page)).map(w => w.id));
  await page.locator('.hero [data-start]').click();
  await tick(page, 0); await tick(page, 1);
  await page.clock.setFixedTime(new Date(t0 + 120e3));
  await finishSess(page);
  await page.locator('#sheet [data-close]').click();
  const w1 = (await hist(page)).find(w => !ids0.has(w.id));
  await page.evaluate(() => { location.hash = 'hist'; location.hash = 'train'; });
  await page.locator('.hero [data-cont]').click();
  await tick(page, 2);
  await finishSess(page);
  await page.locator('#sheet [data-nosave]').click(); await page.locator('#sheet [data-nosave]').click();
  await page.waitForFunction(() => /попередній запис/.test(document.getElementById('toast').textContent));
  const now = (await hist(page)).filter(w => !ids0.has(w.id));
  assert.equal(now.length, 1);
  assert.deepEqual(now[0], w1, 'попередній запис без змін');
  await ctx.close();
});

// Пункт 78 (Daiver, 16.12.2026): «Відмінити тренування» — над «Зберегти»; «видаляє все тренування і не залишає після себе нічого»
const snap = page => page.evaluate(() => {
  const o = {}; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); o[k] = localStorage.getItem(k); } return o; });
test('«Відмінити тренування» над «Зберегти»; двічі — стан як до початку, на головній та сама програма', async () => {
  const { page, errors, ctx } = await openApp(browser, srv.url);
  const ls0 = await snap(page), h0 = await hist(page), app0 = await page.locator('.hero').innerText();
  await page.locator('.hero [data-start]').click();
  await tick(page, 0); await tick(page, 1);
  await finishSess(page);
  await page.waitForSelector('#sheet :text("Зроблено")');
  const order = await page.locator('#sheet .finch button').evaluateAll(b => b.map(x => x.dataset.cancelw !== undefined ? 'cancel' : x.dataset.close !== undefined ? 'save' : 'nosave'));
  assert.deepEqual(order, ['cancel', 'save', 'nosave'], '«Відмінити» — перед «Зберегти»');
  const cb = page.locator('#sheet [data-cancelw]');
  await cb.click();
  assert.match(await cb.innerText(), /Точно відмінити/, 'спершу перепитує');
  assert.equal((await hist(page)).length, h0.length + 1, 'після першого натискання ще не прибрано');
  await cb.click();
  await page.waitForFunction(() => /Тренування відмінено/.test(document.getElementById('toast').textContent));
  assert.equal(await page.locator('#sheet').isHidden(), true, 'повернув на головну');
  assert.deepEqual(await hist(page), h0, 'історія — як до початку');
  const ls1 = await snap(page);
  for (const k of new Set([...Object.keys(ls0), ...Object.keys(ls1)])) if (k !== 'gym2.hist') assert.equal(ls1[k] ?? 'null', ls0[k] ?? 'null', `сховище ${k} — як до початку`);
  assert.equal(await page.locator('.hero').innerText(), app0, 'головна — та сама програма, як до початку');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('продовжена програма: «Відмінити тренування» прибирає все тренування (і першу частину)', async () => {
  const { page, ctx } = await openApp(browser, srv.url);
  const t0 = Date.parse(NOW), h0 = await hist(page);
  await page.locator('.hero [data-start]').click();
  await tick(page, 0);
  await page.clock.setFixedTime(new Date(t0 + 120e3));
  await finishSess(page);
  await page.locator('#sheet [data-close]').click();
  await page.evaluate(() => { location.hash = 'hist'; location.hash = 'train'; });
  await page.locator('.hero [data-cont]').click();
  await tick(page, 1);
  await finishSess(page);
  await page.locator('#sheet [data-cancelw]').click(); await page.locator('#sheet [data-cancelw]').click();
  await page.waitForFunction(() => /Тренування відмінено/.test(document.getElementById('toast').textContent));
  assert.deepEqual(await hist(page), h0, 'запису немає взагалі');
  await ctx.close();
});
