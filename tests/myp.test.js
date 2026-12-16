// Пункт 89 (Daiver, 16.12.2026): «Мої програми» — створити свою програму (назва, вправи зі списку з фільтрами «Бібліотеки», без пошуку,
// підходи для кожної вправи, порядок), редагувати, дублювати, видаляти; наявні програми й «Біг» — одразу в «Моїх програмах» (за тими самими
// ключами, тож історія й черга «Радимо сьогодні» не губляться); на екрані вправи — «Нова програма» і «Додати до програми…». Вигадані дані.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer, launch, openApp, hist, tick, finishSess } from './helpers.js';

let srv, browser;
before(async () => { srv = await startServer(); browser = await launch(); });
after(async () => { await browser?.close(); srv?.close(); });

const prof = page => page.evaluate(() => JSON.parse(localStorage.getItem('gym2.prof') || '{}'));
const chips = page => page.$$eval('#app .pick [data-pick] b', b => b.map(x => x.textContent));

test('п.89: наявні програми й «Біг» — одразу в «Моїх програмах» (Бібліотека й вибір на «Тренуванні»), нічого не записуючи', async () => {
  const { page, errors, ctx } = await openApp(browser, srv.url, { hash: 'lib' });
  assert.deepEqual(await page.$$eval('#app .myps [data-mypedit]', b => b.map(x => [x.dataset.mypedit, x.querySelector('b').textContent])),
    [['A', 'Груди, руки'], ['B', 'Спина, плечі, ноги'], ['C', 'Прес, передпліччя, ноги'], ['R', 'Біг']]);
  assert.equal(await page.locator('#app .myps [data-mypnew]').count(), 1);
  // порядок: «Мої програми» — над фільтрами, пошуку немає
  const y = s => page.locator(s).first().evaluate(e => e.getBoundingClientRect().top);
  assert.ok(await y('#app .myps') < await y('#app .lgrp'));
  assert.equal(await page.locator('#app input[type=search], #libq').count(), 0);
  await page.locator('.tab', { hasText: 'Тренування' }).click();
  assert.deepEqual(await chips(page), ['Груди, руки', 'Спина, плечі, ноги', 'Прес, передпліччя, ноги', 'Біг', 'Вільна програма']);
  assert.equal('myp' in await prof(page), false, 'поки нічого не змінено — у профілі нічого нового');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('п.89: створити програму — назва, вправи з фільтрами, підходи, порядок; з\'являється в «Бібліотеці» й на «Тренуванні»; запускається', async () => {
  const { page, errors, ctx } = await openApp(browser, srv.url, { file: '_test.html', hash: 'lib', width: 390 });
  await page.locator('#app [data-mypnew]').click();
  const sh = page.locator('#sheet');
  assert.match(await sh.locator('.eyebrow').first().innerText(), /НОВА ПРОГРАМА/);
  // без назви й вправ не зберігається
  await sh.locator('[data-mypsave]').click();
  assert.equal(await sh.locator('#mypn').count(), 1, 'лишились у редакторі');
  await sh.locator('#mypn').fill('Субота <b>вдома</b>');
  await sh.locator('[data-mypsave]').click();
  assert.equal(await sh.locator('#mypn').count(), 1, 'без вправ — не зберігається');
  // вибір вправ: ті самі фільтри, що в «Бібліотеці», пошуку немає
  await sh.locator('[data-myppick]').click();
  assert.ok(await sh.locator('.lgrp .lg').count() === 7 && await sh.locator('.lrows .lrow').count() === 6 && await sh.locator('.lvzs .lvz').count() === 4);
  assert.equal(await sh.locator('input[type=search], #libq').count(), 0);
  assert.equal(await sh.locator('[data-mypt="run"]').count(), 0, 'біг — не вправа для силової програми');
  await sh.locator('[data-libe="kb"]').click();
  const kb = await sh.locator('[data-mypt]').evaluateAll( b => b.map(x => x.dataset.mypt));
  const eqs = await page.evaluate(ids => ids.map(i => __T.EX[i].eq), kb);
  assert.ok(kb.length > 5 && eqs.every(q => /^kb2?$/.test(q)), 'фільтр «Гиря» діє');
  await sh.locator('[data-mypt="snatch"]').click();
  await sh.locator('[data-mypt="goblet"]').click();
  await sh.locator('[data-mypt="swing1"]').click();
  await sh.locator('[data-mypt="swing1"]').click();   // повторний натиск прибирає
  assert.equal(await sh.locator('[data-mypt].on').count(), 2);
  assert.match(await sh.locator('[data-pickdone]').innerText(), /2/);
  await sh.locator('[data-pickdone]').click();
  assert.deepEqual(await sh.locator('.mypr .prn b').evaluateAll( b => b.map(x => x.textContent)), await page.evaluate(() => [__T.EX.snatch.n, __T.EX.goblet.n]));
  // підходи й порядок
  await sh.locator('[data-mypset="0|1"]').click();
  await sh.locator('[data-mypset="0|1"]').click();
  const n0 = +(await sh.locator('.mypr').first().locator('.mypst b').innerText()).match(/\d+/)[0];
  await sh.locator('[data-mypmv="0|1"]').click();
  assert.deepEqual(await sh.locator('.mypr .prn b').evaluateAll( b => b.map(x => x.textContent)), await page.evaluate(() => [__T.EX.goblet.n, __T.EX.snatch.n]));
  await sh.locator('[data-mypsave]').click();
  assert.equal(await page.locator('#sheet').isHidden(), true, 'після «Зберегти» редактор закрився');
  // збережено в профілі: назва без розмітки, вправи по порядку, підходи
  const p = (await prof(page)).myp, mine = p.find(q => !['A', 'B', 'C', 'R'].includes(q.k));
  assert.deepEqual(p.slice(0, 4).map(q => q.k), ['A', 'B', 'C', 'R'], 'наявні — на місці, з тими самими ключами');
  assert.equal(mine.n, 'Субота bвдома/b');
  assert.deepEqual(Object.keys(mine.x), ['goblet', 'snatch']);
  assert.equal(mine.x.snatch, n0);
  assert.ok(await page.locator(`#app [data-mypedit="${mine.k}"]`).count(), 'у «Бібліотеці»');
  // на «Тренуванні» — серед програм на вибір; запуск — саме ці вправи й підходи
  await page.locator('.tab', { hasText: 'Тренування' }).click();
  assert.deepEqual((await chips(page)).slice(-3), ['Біг', 'Субота bвдома/b', 'Вільна програма']);
  await page.locator(`#app [data-pick="${mine.k}"]`).click();
  assert.match(await page.locator('#app .hero h1').innerText(), /Субота bвдома\/b/);
  await page.locator('#app .neo-btn[data-start]').click();
  const s = await page.evaluate(() => JSON.parse(localStorage.getItem('gym2.sess')));
  assert.equal(s.day, mine.k);
  assert.deepEqual(s.ex.map(x => [x.id, x.sets.length]), [['goblet', mine.x.goblet], ['snatch', n0]]);
  await tick(page, 0);
  await finishSess(page);
  const w = (await hist(page)).find(x => x.day === mine.k);
  assert.equal(w.title, 'Субота bвдома/b');
  // після перезапуску — на місці
  await page.reload();
  await page.locator('.tab', { hasText: 'Бібліотека' }).click();
  assert.ok(await page.locator(`#app [data-mypedit="${mine.k}"]`).count());
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('п.89: змінити наявну програму — ключ той самий (історія й черга не губляться); дублювати; видалити (назва в історії лишається)', async () => {
  const { page, errors, ctx } = await openApp(browser, srv.url, { file: '_test.html', hash: 'lib', width: 390 });
  const before_ = await page.evaluate(() => [__T.recDay ? null : null, JSON.parse(localStorage.getItem('gym2.hist')).filter(w => w.day === 'A').length]);
  await page.locator('#app [data-mypedit="A"]').click();
  const sh = page.locator('#sheet');
  assert.match(await sh.locator('.eyebrow').first().innerText(), /МОЯ ПРОГРАМА/);
  assert.equal(await sh.locator('.mypr').count(), 5);
  await sh.locator('#mypn').fill('Груди й руки');
  await sh.locator('[data-mypdel="4"]').click();
  await sh.locator('[data-mypsave]').click();
  let p = (await prof(page)).myp;
  assert.deepEqual(p[0], { k: 'A', n: 'Груди й руки', x: { decline_pushup: 4, floor_press: 6, oh_ext: 6, calf_shrug: 4 } });
  // історія за ключем — з новою назвою, нічого не загубилось
  await page.evaluate(() => { location.hash = 'hist'; });
  assert.ok(await page.locator('#app .hrow summary b', { hasText: 'Груди й руки' }).count() >= Math.min(1, before_[1]));
  // дублювати
  await page.evaluate(() => { location.hash = 'lib'; });
  await page.locator('#app [data-mypedit="A"]').click();
  await sh.locator('[data-mypdup]').click();
  assert.equal(await sh.locator('#mypn').inputValue(), 'Груди й руки (копія)');
  p = (await prof(page)).myp;
  const cp = p.find(q => q.n === 'Груди й руки (копія)');
  assert.ok(cp && cp.k !== 'A');
  assert.deepEqual(cp.x, p[0].x);
  // видалити копію: перший натиск лише просить підтвердити
  await sh.locator('[data-mypx]').click();
  assert.equal((await prof(page)).myp.find(q => q.k === cp.k).del, undefined);
  assert.match(await sh.locator('[data-mypx]').innerText(), /ще раз/);
  await sh.locator('[data-mypx]').click();
  assert.equal((await prof(page)).myp.find(q => q.k === cp.k).del, 1, 'позначена видаленою (назва лишається для історії)');
  assert.equal(await page.locator(`#app [data-mypedit="${cp.k}"]`).count(), 0, 'у списку її немає');
  await page.locator('.tab', { hasText: 'Тренування' }).click();
  assert.ok(!(await chips(page)).includes('Груди й руки (копія)'));
  // «Біг» — лише назва, видалити не можна
  await page.locator('.tab', { hasText: 'Бібліотека' }).click();
  await page.locator('#app [data-mypedit="R"]').click();
  assert.equal(await sh.locator('[data-myppick], [data-mypx], [data-mypdup]').count(), 0);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('п.89: екран вправи — «Нова програма» (вправа вже вибрана) і «Додати до програми…»; під час тренування кнопок немає', async () => {
  const { page, errors, ctx } = await openApp(browser, srv.url, { file: '_test.html', hash: 'lib', width: 390 });
  const sh = page.locator('#sheet');
  await page.locator('#app .card[data-info="snatch"]').click();
  assert.deepEqual(await sh.locator('.mypbtns button').allInnerTexts(), ['＋ Нова програма', 'Додати до програми…']);
  await sh.locator('.mypbtns [data-mypnew]').click();
  assert.deepEqual(await sh.locator('.mypr .prn b').evaluateAll( b => b.map(x => x.textContent)), await page.evaluate(() => [__T.EX.snatch.n]));
  // «Назад» без збереження: спершу попередження? — змін ще не було, тож одразу назад на екран вправи
  await sh.locator('[data-close]').first().click();
  assert.equal((await sh.locator('h1').innerText()).trim(), await page.evaluate(() => __T.EX.snatch.n));
  // «Додати до програми…»: у «Прес, передпліччя, ноги» ривок уже є — недоступно; додаємо до «Спина, плечі, ноги»
  await sh.locator('[data-mypto]').click();
  assert.equal(await sh.locator('[data-myptok="C"]').isDisabled(), true);
  assert.equal(await sh.locator('[data-myptok="R"]').count(), 0, 'біг — не для силових вправ');
  await sh.locator('[data-myptok="B"]').click();
  assert.equal((await prof(page)).myp.find(q => q.k === 'B').x.snatch > 0, true);
  assert.equal(Object.keys((await prof(page)).myp.find(q => q.k === 'B').x).pop(), 'snatch', 'у кінець програми');
  assert.equal((await sh.locator('h1').innerText()).trim(), await page.evaluate(() => __T.EX.snatch.n), 'повернулись на екран вправи');
  await sh.locator('[data-close]').first().click();
  // під час тренування кнопок немає
  await page.locator('.tab', { hasText: 'Тренування' }).click();
  await page.locator('#app .neo-btn[data-start]').click();
  await sh.locator('.vzbtn').click();
  assert.equal(await sh.locator('.mypbtns').count(), 0);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('п.89: «Назад» з незбереженими змінами спершу попереджає; вибір вправ «Назад» — без змін; фільтри «Бібліотеки» не змінюються', async () => {
  const { page, errors, ctx } = await openApp(browser, srv.url, { file: '_test.html', hash: 'lib', width: 390 });
  await page.locator('#app [data-libm="chest"]').click();   // фільтр бібліотеки
  await page.locator('#app [data-mypedit="B"]').click();
  const sh = page.locator('#sheet');
  await sh.locator('[data-myppick]').click();
  assert.equal(await sh.locator('.lg.on').count(), 0, 'у виборі фільтри свої');
  await sh.locator('[data-libm="legs"]').click();
  const first = await sh.locator('[data-mypt]:not(.on)').first().getAttribute('data-mypt');
  await sh.locator(`[data-mypt="${first}"]`).click();
  await sh.locator('[data-pickback]').click();
  assert.equal(await sh.locator('.mypr').count(), 5, '«Назад» з вибору — без змін');
  await sh.locator('[data-mypset="0|-1"]').click();
  await page.evaluate(() => window.__T.goBack());
  assert.equal(await sh.locator('#mypn').count(), 1, 'перше «Назад» — лише попередження');
  assert.match(await page.locator('#toast').innerText(), /не збережено/);
  await page.evaluate(() => window.__T.goBack());
  assert.equal(await page.locator('#sheet').isHidden(), true);
  assert.equal((await prof(page)).myp, undefined, 'нічого не збережено');
  assert.equal(await page.locator('#app [data-libm="chest"]').getAttribute('aria-pressed'), 'true', 'фільтр бібліотеки як був');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('п.89: дані «Моїх програм» з профілю, копії чи хмари перевіряються', async () => {
  const { page, errors, ctx } = await openApp(browser, srv.url, { file: '_test.html' });
  const r = await page.evaluate(() => window.__T.profFix({ myp: [
    { k: 'A', n: 'Груди', x: { floor_press: 5, nope: 3, deadlift: 99 } },
    { k: 'A', n: 'Двічі', x: { row: 3 } },
    { k: '<x>', n: 'Погано', x: { row: 3 } },
    { k: 'u1', n: '  <img src=x onerror=1>  Моя\u0000 ', x: { goblet_mob: 4, run: 2 } },
    { k: 'u2', n: '', x: { row: 3 } },
    { k: 'u3', n: 'Порожня', x: {} },
    { k: 'F', n: 'Вільна', x: { row: 3 } },
    'сміття', null,
  ] }).myp);
  assert.deepEqual(r, [
    { k: 'A', n: 'Груди', x: { floor_press: 5 } },
    { k: 'u1', n: 'img src=x onerror=1 Моя', x: { goblet: 4 } },
    { k: 'R', n: 'Біг', x: {} },
  ]);
  assert.equal('myp' in await page.evaluate(() => window.__T.profFix({ myp: 'зламано' })), false);
  assert.deepEqual(errors, []);
  await ctx.close();
});
