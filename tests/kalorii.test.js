// Пункти 11, 21, 29, 37, 39, 40 (ZAVDANNYA.md): калорії під час тренування — оцінка лише за ВИКОНАНІ підходи.
// На старті 0; біля виконаного підходу «+N ккал»; у рядку «Час вправи … · ≈ N ккал» — сума за вправу (зеленим);
// біля прогресу — сума за програму. Формула враховує вагу гирі; відпочинок фіксується в мить виконання підходу.
// Вигадані дані.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer, launch, openApp, tick, hist, finishSess, tickOnly } from './helpers.js';
import { NOW } from './fixtures/history.js';

let srv, browser;
before(async () => { srv = await startServer(); browser = await launch(); });
after(async () => { await browser?.close(); srv?.close(); });
const PROF = { name: 'Тест', bkr: 'off', sex: 'm', born: '1990', rest: 90, bw: [{ t: Date.parse(NOW) - 864e5, kg: 80 }] };

// формула (пункт 40), незалежно від коду застосунку: вага тіла 80 кг;
// робота — MET 8 × повтори × 3 с × (вага в руці ÷ 16)^1,5, відпочинок — MET 2 × секунди
const K = (w, r, rest = 90, bw = false) => Math.max(1, Math.round((8 * r * 3 * (bw ? 1 : (w / 16) ** 1.5) + 2 * rest) * 80 / 3600));
// вправа однією рукою (пункт 63: жим лежачи, тяга в нахилі) — повтори на кожну руку, тобто роботи вдвічі більше
const KU = (w, r, rest = 90) => K(w, 2 * r, rest);
const num = s => +(String(s).match(/\d+/) || [0])[0];

async function start(page) {
  await page.locator('.hero [data-start]').click();
  await page.locator('#sheet .exnav [data-jump="1"]').click();   // «Жим гирі лежачи» — з гирею
}
const val = (page, sel) => page.locator(sel).innerText();
// п.109: у вправі на одну руку калорії підходу — під Л і П окремо (#skcNl, #skcNr); разом = калорії підходу
const skc = async (page, i) => {
  await page.locator(`#sheet #skc${i}, #sheet #skc${i}l`).first().waitFor();
  if (await page.locator(`#sheet #skc${i}`).count()) return val(page, `#sheet #skc${i}`);
  const n = s => page.locator(`#sheet #skc${i}${s}`).innerText().then(t => parseInt(t.slice(1)));
  return `+${(await n('l')) + (await n('r'))} ккал`;
};
const kgOf = async (page, i) => num(await page.locator(`#sheet [data-wp="${i}"]`).innerText());
const repsOf = async (page, i) => +(await page.locator(`#sheet #r${i}`).inputValue());

test('п.37: на старті програми — 0 ккал (заплановані підходи не рахуються); без ваги тіла — підказка', async () => {
  const { page, errors, ctx } = await openApp(browser, srv.url, { profile: PROF });
  await page.locator('.hero [data-start]').click();
  assert.equal(await val(page, '#sheet #exkc'), '0 ккал', 'вправа');
  assert.equal(await val(page, '#sheet #prkc'), '0 ккал', 'програма');
  assert.equal(await page.locator('#sheet .tk small').count(), 0, 'біля невиконаних підходів позначок немає');
  assert.match(await page.locator('#sheet .extime').innerText(), /^Час вправи \d+:\d\d · 0 ккал/);
  assert.match(await page.locator('#sheet .hs .tag').first().innerText(), /^0 з \d+ підходів · 0 кг · 0 ккал$/);
  // підказка про оцінку — у title
  assert.match(await page.locator('#sheet #exkc').getAttribute('title'), /орієнтовна оцінка, не точний вимір/);
  assert.match(await page.locator('#sheet #prkc').getAttribute('title'), /орієнтовна оцінка, не точний вимір/);
  // зелений — як і раніше (пункт 29: колір --neo2, без нових кольорів)
  const green = await page.evaluate(() => { const d = document.createElement('i'); d.style.color = 'var(--neo2)'; document.body.append(d); const c = getComputedStyle(d).color; d.remove(); return c; });
  for (const s of ['#exkc', '#prkc']) assert.equal(await page.locator('#sheet ' + s).evaluate(e => getComputedStyle(e).color), green, s);
  assert.deepEqual(errors, []);
  await ctx.close();
  const b = await openApp(browser, srv.url);
  await b.page.locator('.hero [data-start]').click();
  assert.equal(await b.page.locator('#sheet .kc').count(), 0);
  assert.match(await b.page.locator('#sheet').innerText(), /Щоб бачити калорії вправи — вкажи вагу тіла в профілі/);
  await b.ctx.close();
});

test('п.37: після кожного виконаного підходу — «+N ккал», сума вправи й програми лише ростуть; на іншій вправі сума програми зберігається', async () => {
  const { page, errors, ctx } = await openApp(browser, srv.url, { profile: PROF });
  await start(page);
  let ex = 0, prog = 0;
  for (let i = 0; i < 3; i++) {
    const w = await kgOf(page, i), r = await repsOf(page, i);
    await tick(page, i);
    const mark = await skc(page, i);
    assert.equal(mark, `+${KU(w, r)} ккал`, `підхід ${i + 1}: ${w} кг × ${r}`);
    ex += KU(w, r); prog += KU(w, r);
    assert.equal(await val(page, '#sheet #exkc'), `≈ ${ex} ккал`);
    assert.equal(await val(page, '#sheet #prkc'), `≈ ${prog} ккал`);
    assert.equal(await page.locator('#sheet .set:has(.tk small)').count(), i + 1, 'позначки лише біля виконаних');
  }
  // інша вправа: її сума з нуля, сума програми — вже набрана, і росте далі
  await page.locator('#sheet .exnav [data-jump="2"]').click();
  assert.equal(await val(page, '#sheet #exkc'), '0 ккал');
  assert.equal(await val(page, '#sheet #prkc'), `≈ ${prog} ккал`);
  const w = await kgOf(page, 0), r = await repsOf(page, 0);
  await tick(page, 0);
  assert.equal(await val(page, '#sheet #exkc'), `≈ ${KU(w, r)} ккал`);
  assert.equal(await val(page, '#sheet #prkc'), `≈ ${prog + KU(w, r)} ккал`);
  // «Вправу завершено» — та сама сума, що й у рядку «Час вправи»
  await page.locator('#sheet .exnav [data-jump="1"]').click();
  for (let i = 3; await page.locator(`#sheet [data-tick="${i}"], #sheet [data-tick2="${i}|l"]`).count(); i++) await tick(page, i);
  const exAll = num((await val(page, '#sheet #exkc')).replace(/\s/g, ''));
  assert.match(await page.locator('#sheet .exdone').innerText(), new RegExp(`≈ ${exAll} ккал`));
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('п.39: 30 → 20 повторів виконаного підходу зменшує калорії рівно на частку цього підходу; історія й аналіз — за новими повторами', async () => {
  const { page, errors, ctx } = await openApp(browser, srv.url, { file: '_test.html', profile: PROF });
  await start(page);
  await tick(page, 0);
  await page.locator('#sheet #r1').fill('30');
  const w = await kgOf(page, 1);
  await tick(page, 1);
  const before = { ex: num(await val(page, '#sheet #exkc')), pr: num(await val(page, '#sheet #prkc')) };
  assert.equal(await skc(page, 1), `+${KU(w, 30)} ккал`);
  // сам змінив повтори вже виконаного підходу — перераховано одразу, без перемальовування екрана
  await page.locator('#sheet #r1').fill('20');
  assert.equal(await skc(page, 1), `+${KU(w, 20)} ккал`, 'позначка підходу');
  assert.equal(num(await val(page, '#sheet #exkc')), before.ex - (KU(w, 30) - KU(w, 20)), 'сума вправи');
  assert.equal(num(await val(page, '#sheet #prkc')), before.pr - (KU(w, 30) - KU(w, 20)), 'сума програми');
  // кнопками «−»/«+» — так само
  await page.locator('#sheet [data-rp="1|-1"]').click();
  assert.equal(await skc(page, 1), `+${KU(w, 19)} ккал`);
  await page.locator('#sheet [data-rp="1|1"]').click();
  // вага виконаного підходу: важча гиря — більше калорій (пункт 39, уточнення: так само перераховувати)
  const heavier = await page.locator('#sheet [data-wp="1"]').click().then(() => page.locator('#sheet .wt:not(.on)').evaluateAll(b => b.map(x => x.dataset.wsel).filter(s => +s.split('|')[1] > 0)));
  const sel = heavier.sort((a, b) => +b.split('|')[1] - +a.split('|')[1])[0], w2 = +sel.split('|')[1];
  await page.locator(`#sheet [data-wsel="${sel}"]`).click();
  assert.equal(await skc(page, 1), `+${KU(w2, 20)} ккал`, `вага ${w} → ${w2} кг`);
  const shown = num(await val(page, '#sheet #prkc'));
  // завершити: в історії — 20 повторів і нова вага; «Аналіз програми» без пульсу — та сама сума, що була на екрані
  await page.locator('#sheet .fin-btn').click(); await page.locator('#sheet .fin-btn.armed').click();
  await page.locator('#sheet #finins').waitFor();
  const rec = (await hist(page)).sort((a, b) => b.finished - a.finished)[0];
  const fp = rec.ex.find(x => x.id === 'floor_press');
  assert.equal(fp.sets[1].r, 20); assert.equal(fp.sets[1].w, w2); assert.equal(fp.sets[1].rs, 90, 'відпочинок підходу збережено');
  const a = await page.evaluate(id => window.__T.insights(JSON.parse(localStorage.getItem('gym2.hist')).find(x => x.id === id)), rec.id);
  assert.equal(a.src, 'met'); assert.equal(a.kcal, shown, 'аналіз = сума на екрані тренування');
  assert.match(await page.locator('#sheet #finins').innerText(), new RegExp(`Спалено\\s*${shown}\\s*ккал`));
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('п.39: відновлення м\'язів бере нові повтори виконаного підходу (після «Завершити», пункт 41)', async () => {
  const chestAfter = async reps => {
    const { page, errors, ctx } = await openApp(browser, srv.url, { file: '_test.html', profile: PROF });
    await start(page);
    await page.locator('#sheet #r0').fill('20');
    await tick(page, 0);
    if (reps !== 20) await page.locator('#sheet #r0').fill(String(reps));   // змінив повтори вже виконаного підходу
    await finishSess(page);
    await page.waitForSelector('#sheet :text("Зроблено")');
    const p = await page.evaluate(() => window.__T.recovery().chest.p);
    assert.deepEqual(errors, []);
    await ctx.close();
    return p;
  };
  const p20 = await chestAfter(20), p10 = await chestAfter(10);
  assert.ok(p10 > p20, `менше повторів — менша втома грудей: ${p10} > ${p20}`);
});

test('п.40: зміна відпочинку вправи не змінює калорій уже виконаних підходів; новий підхід — з новим відпочинком', async () => {
  const { page, errors, ctx } = await openApp(browser, srv.url, { profile: PROF });
  await start(page);
  const w = await kgOf(page, 0), r = await repsOf(page, 0);
  await tickOnly(page, 0);
  await page.locator('#rest:not([hidden])').waitFor();
  const ex0 = await val(page, '#sheet #exkc');
  // саме так падало 93 → 90 → 86: «−15» на таймері відпочинку зменшував відпочинок вправи для всіх підходів
  for (let k = 0; k < 3; k++) await page.locator('[data-rest="-15"]').click();
  await page.locator('[data-rest="0"]').click();
  await page.locator('#sheet .exnav [data-jump="1"]').click();   // перемалювати екран
  assert.equal(await val(page, '#sheet #exkc'), ex0, 'сума вправи та сама');
  assert.equal(await skc(page, 0), `+${KU(w, r)} ккал`, 'підхід — з відпочинком 90 с, як у мить виконання');
  const rest = num(await page.locator('#sheet [data-restlen]').innerText());
  assert.equal(rest, 45);
  const w1 = await kgOf(page, 1), r1 = await repsOf(page, 1);
  await tick(page, 1);
  assert.equal(await skc(page, 1), `+${KU(w1, r1, rest)} ккал`, 'новий підхід — з новим відпочинком');
  assert.equal(await skc(page, 0), `+${KU(w, r)} ккал`);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('п.40: формула — 24 кг × 12 не менше, ніж 16 кг × 20; власна вага — як раніше; порядок величини той самий; біг не змінився', async () => {
  const { page, ctx } = await openApp(browser, srv.url, { file: '_test.html', profile: PROF });
  const r = await page.evaluate(() => {
    const T = window.__T, k = (id, w, r, rest = 90, kk) => T.kcalSet(id, { w, r, k: kk || String(w) }, rest, 80);
    const prog = Object.entries(T.DAYS.A.x).reduce((a, [id, n]) => a + n * k(id, T.EX[id].eq === 'bw' ? 0 : 16, 10), 0);
    return {
      h24: k('row', 24, 12), l16: k('row', 16, 20), h24w: k('row', 24, 12, 0), l16w: k('row', 16, 20, 0),
      bw: k('decline_pushup', 0, 10), kb16: k('row', 16, 10), two: k('deadlift', 48, 10, 90, '2×24'), one24: k('deadlift', 24, 10),
      none: T.kcalSet('row', { w: 16, r: 10 }, 90, null), prog,
      run: T.runKcal(10, 3600, 0), runKg: T.runKcal(5, 1800, 5),
    };
  });
  assert.ok(r.h24 >= r.l16, `з відпочинком: 24×12 = ${r.h24}, 16×20 = ${r.l16}`);
  assert.ok(r.h24w >= r.l16w, `лише робота: 24×12 = ${r.h24w}, 16×20 = ${r.l16w}`);
  assert.equal(r.h24, KU(24, 12)); assert.equal(r.l16, KU(16, 20));
  assert.equal(r.bw, Math.round((8 * 10 * 3 + 2 * 90) * 80 / 3600), 'власна вага — як у пункті 11');
  assert.equal(r.kb16, Math.round((8 * 10 * 2 * 3 + 2 * 90) * 80 / 3600), 'гиря 16 кг — як було (тяга однією рукою — повтори × 2, п.63)');
  assert.equal(r.two, r.one24, 'дві гирі 2×24 — вага на одну руку 24 кг');
  assert.equal(r.none, null, 'без ваги тіла калорій немає');
  assert.ok(r.prog > 100 && r.prog < 400, `типова програма — сотні ккал, не тисячі: ${r.prog}`);
  // біг (пункт 24, ACSM): 5 × 80 × (0,2 × 10 000 + 3,5 × 60) ÷ 1000
  assert.equal(r.run, Math.round(5 * 80 * (0.2 * 10000 + 3.5 * 60) / 1000));
  assert.equal(r.runKg, Math.round(5 * 85 * (0.2 * 5000 + 3.5 * 30) / 1000));
  await ctx.close();
});

test('п.40: «Аналіз програми» без пульсу — за тією ж формулою; калорії з годинника — пріоритет', async () => {
  const { page, ctx } = await openApp(browser, srv.url, { file: '_test.html', profile: PROF });
  const r = await page.evaluate(() => {
    const T = window.__T, t0 = Date.parse('2026-12-09T18:00:00+02:00');
    const w = { id: 'k1', title: 'Груди, руки', day: 'A', started: t0, finished: t0 + 600e3, dur: 600, volume: 0, rest: 120,
      ex: [{ id: 'floor_press', sets: [{ w: 24, k: '24', r: 12, at: 40, rs: 90 }, { w: 16, k: '16', r: 20, at: 200, rs: 60 }] },
        { id: 'decline_pushup', sets: [{ w: 0, k: 'власна вага', r: 15, at: 400 }] }] };
    const a = T.insights(w), b = T.insights(Object.assign({}, w, { wkcal: 321 }));
    return { kcal: a.kcal, src: a.src, per: a.perEx.map(e => [e.id, e.kcal]), carbs: a.carbs, wk: b.kcal, wsrc: b.src };
  });
  const fp = KU(24, 12, 90) + KU(16, 20, 60), pu = K(0, 15, 120, true);   // без rs — відпочинок програми (120 с)
  assert.equal(r.src, 'met'); assert.equal(r.kcal, fp + pu);
  assert.deepEqual(r.per, [['floor_press', fp], ['decline_pushup', pu]]);
  assert.equal(r.carbs, Math.round((fp + pu) * 0.65 / 4));
  assert.equal(r.wk, 321); assert.equal(r.wsrc, 'watch');
  await ctx.close();
});
