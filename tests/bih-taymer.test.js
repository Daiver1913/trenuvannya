// Пункт 24 (ZAVDANNYA.md, 12–13.12.2026): біг як вправа — таймер наживо (за мітками часу, переживає перезапуск),
// «минулого разу», введення після таймера, ручне введення, калорії, додаткова вага (запам'ятовується остання).
// Вигадані дані.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer, launch, openApp, hist } from './helpers.js';
import { NOW } from './fixtures/history.js';

let srv, browser;
before(async () => { srv = await startServer(); browser = await launch(); });
after(async () => { await browser?.close(); srv?.close(); });
const T = Date.parse(NOW), H = 36e5, M = 6e4;
const RUN = (id, agoH, km, sec, extra = {}) => ({ id, title: 'Біг', day: 'R', started: T - agoH * H - sec * 1000, finished: T - agoH * H, dur: sec, volume: 0, ex: [], run: { km, sec, ...extra } });
const BW = { name: 'Тест', bkr: 'off', bw: [{ t: T - 5 * 864e5, kg: 80 }] };

async function openRun(page) {
  await page.locator('[data-pick="R"]').click();
  await page.locator('.hero [data-start]').click();
  await page.locator('#sheet h1').waitFor();
}
const at = (page, ms) => page.clock.setFixedTime(new Date(T + ms));
const newest = async page => (await hist(page)).sort((a, b) => b.finished - a.finished)[0];
const pressedKg = page => page.locator('#sheet .rkg [aria-pressed="true"]').innerText();

test('п.24: перед бігом — «минулого разу» (дистанція, час, темп) і вага з минулого бігу', async () => {
  const { page, errors, ctx } = await openApp(browser, srv.url, { file: '_test.html', profile: BW, history: [RUN('o', 200, 8, 2950), RUN('p', 72, 10, 3700, { kg: 6 })] });
  await openRun(page);
  const last = await page.locator('#sheet .rlast').innerText();
  assert.match(last, /Минулого разу · 3 дні тому/, last);
  assert.match(last, /10\s*км[\s\S]*1:01:40[\s\S]*6:10\s*\/км[\s\S]*\+6 кг/, last);
  assert.equal(await pressedKg(page), '6 кг', 'вага з минулого бігу вже вибрана');
  assert.ok(await page.locator('#sheet [data-rstart]').isVisible());
  assert.ok(await page.locator('#sheet [data-rman]').isVisible(), 'ручне введення лишилось');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('п.24: таймер іде за мітками часу — пауза, перезапуск застосунку, «Завершити», дистанція → запис', async () => {
  const { page, errors, ctx } = await openApp(browser, srv.url, { file: '_test.html', profile: BW, history: [RUN('p', 72, 10, 3700, { kg: 8 })] });
  await openRun(page);
  await page.locator('[data-rstart]').click();
  await at(page, 10 * M);
  await page.waitForFunction(() => document.querySelector('#rclock')?.textContent === '10:00');
  assert.match(await page.locator('#rkc').innerText(), /≈ \d+ ккал/, 'калорії наживо');
  assert.match(await page.locator('#sheet .rtimer').innerText(), /минулого разу 1:01:40 · 10 км/);
  await page.locator('[data-rpause]').click();
  await at(page, 25 * M);                                     // 15 хв паузи — не рахуються
  await page.reload();                                         // застосунок закрили й відкрили знову
  await page.waitForSelector('#app .topbar');
  await page.locator('[data-pick="R"]').click();
  assert.match(await page.locator('.hero [data-start]').innerText(), /ПРОДОВЖИТИ/);
  await page.locator('.hero [data-start]').click();
  assert.equal(await page.locator('#rclock').innerText(), '10:00', 'після перезапуску час той самий');
  assert.match(await page.locator('#sheet .rtimer').innerText(), /Пауза/);
  await page.locator('[data-rgo]').click();
  await at(page, 45 * M);
  await page.waitForFunction(() => document.querySelector('#rclock')?.textContent === '30:00');
  // згорнули застосунок (вкладка схована) — час однаково рахується від міток
  await page.locator('#sheet [data-pause]').click();
  await at(page, 47 * M + 30e3);
  await page.locator('.hero [data-start]').click();
  assert.equal(await page.locator('#rclock').innerText(), '32:30');
  await page.locator('[data-rstop]').click();
  assert.equal(await page.locator('#rmin').inputValue(), '32:30', 'час з таймера');
  assert.equal(await page.locator('#rdt').count(), 0, 'дату й початок питати не треба — їх знає таймер');
  await page.locator('#rkm').fill('5');
  await page.locator('#rhr').fill('150');
  assert.match(await page.locator('#rpace').innerText(), /6:30/);
  assert.match(await page.locator('#rsum').innerText(), /≈ \d+ ккал/);
  await page.locator('#sheet [data-finish]').click();
  await page.waitForSelector('#runtime');
  assert.match(await page.locator('#runtime').innerText(), /32:30/);
  const w = (await hist(page)).find(x => x.run && x.id !== 'p');
  assert.equal(w.run.sec, 1950); assert.equal(w.run.km, 5); assert.equal(w.run.hr, 150); assert.equal(w.run.kg, 8);
  assert.equal(w.finished, T + 47 * M + 30e3, 'кінець — мить «Завершити»');
  assert.equal(w.started, T, 'початок — перший старт таймера');
  assert.equal(w.dur, 1950);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('п.24: після таймера час можна виправити (г:хв:с), «Продовжити біг» — якщо завершив випадково', async () => {
  const { page, ctx } = await openApp(browser, srv.url, { file: '_test.html', profile: BW, history: [] });
  await openRun(page);
  await page.locator('[data-rstart]').click();
  await at(page, 20 * M);
  await page.locator('[data-rstop]').click();
  await at(page, 22 * M);
  await page.locator('#sheet [data-rgo]').click();               // ще біжу: 2 хв між «Завершити» і «Продовжити» не йдуть
  await at(page, 30 * M);
  await page.waitForFunction(() => document.querySelector('#rclock')?.textContent === '28:00');
  await page.locator('[data-rstop]').click();
  assert.equal(await page.locator('#rmin').inputValue(), '28:00');
  await page.locator('#rmin').fill('1:02:30');
  await page.locator('#rkm').fill('10,5');
  await page.locator('#sheet [data-finish]').click();
  await page.waitForSelector('#runtime');
  const w = (await newest(page));
  assert.equal(w.run.sec, 3750); assert.equal(w.run.km, 10.5);
  assert.equal(w.run.kg, 0, 'без ваги — 0');
  await ctx.close();
});

test('п.24: без дистанції пробіжку з таймера не зберегти', async () => {
  const { page, ctx } = await openApp(browser, srv.url, { file: '_test.html', history: [] });
  await openRun(page);
  await page.locator('[data-rstart]').click();
  await at(page, 5 * M);
  await page.locator('[data-rstop]').click();
  await page.locator('#sheet [data-finish]').click();
  assert.equal(await page.locator('#runtime').count(), 0);
  assert.equal((await hist(page)).length, 0);
  await ctx.close();
});

test('п.24: ручне введення без таймера — як раніше; калорії з додатковою вагою; «+10 кг» в Історії', async () => {
  const { page, errors, ctx } = await openApp(browser, srv.url, { file: '_test.html', profile: BW, history: [] });
  await openRun(page);
  await page.locator('[data-rkg="10"]').click();
  await page.locator('[data-rman]').click();
  assert.equal(await page.locator('#rdt, #rst').count(), 0, 'дата й початок — з телефона (п.52, 15.12.2026)');
  await page.locator('#rkm').fill('10');
  await page.locator('#rmin').fill('60');
  // ACSM: 5 ккал/л × (80 + 10 кг) × (0,2 × 10000 м + 3,5 × 60 хв) / 1000 = 994,5
  assert.match(await page.locator('#rsum').innerText(), /≈ 995 ккал/);
  await page.locator('#sheet [data-finish]').click();
  await page.waitForSelector('#runtime');
  const rt = await page.locator('#runtime').innerText();
  assert.match(rt, /1:00:00/); assert.match(rt, /≈ 995 ккал/); assert.match(rt, /\+10 кг/);
  const green = await page.evaluate(() => { const e = document.createElement('b'); e.style.color = 'var(--neo2)'; document.body.append(e); const c = getComputedStyle(e).color; e.remove(); return c; });
  assert.equal(await page.locator('#runtime .kc').evaluate(e => getComputedStyle(e).color), green, 'калорії зеленим, як у вправах');
  const w = (await newest(page));
  assert.deepEqual([w.run.km, w.run.sec, w.run.kg], [10, 3600, 10]);
  await page.locator('#sheet [data-close]').click();
  await page.evaluate(() => { location.hash = 'hist'; });
  await page.locator('.hrow summary').first().click();
  const row = await page.locator('.hrow[open]').innerText();
  assert.match(row, /Час 1:00:00 · темп 6:00 \/км · \+10 кг · ≈ 995 ккал/, row);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('п.24: вага запам’ятовується — і 0, і «інша»; старі записи без kg не скидають її', async () => {
  // найновіший запис — імпортований/старий без kg; вага береться з останнього, де вона є
  const { page, ctx } = await openApp(browser, srv.url, { file: '_test.html', history: [RUN('o', 100, 8, 2950, { kg: 4 }), RUN('n', 30, 6, 2200)] });
  await openRun(page);
  assert.equal(await pressedKg(page), '4 кг');
  await page.locator('[data-rkg="0"]').click();
  await page.locator('[data-rman]').click();
  await page.locator('#rkm').fill('5'); await page.locator('#rmin').fill('30');
  await page.locator('#sheet [data-finish]').click(); await page.waitForSelector('#runtime');
  await page.locator('#sheet [data-close]').click();
  await at(page, 2 * H);
  await openRun(page);
  assert.equal(await pressedKg(page), 'Без ваги', '0 теж запам’ятовується');
  await page.locator('[data-rkgo]').click();
  await page.locator('#rkgx').fill('12,5');
  await page.locator('[data-rman]').click();
  await page.locator('#rkm').fill('5'); await page.locator('#rmin').fill('29');
  await page.locator('#sheet [data-finish]').click(); await page.waitForSelector('#runtime');
  assert.equal((await newest(page)).run.kg, 12.5);
  await page.locator('#sheet [data-close]').click();
  await openRun(page);
  assert.equal(await pressedKg(page), '12.5 кг', 'інша вага — на кнопці «Інша»');
  await page.locator('[data-rkgo]').click();
  await page.locator('#rkgx').fill('80');                        // більше 50 — обмежуємо
  await page.locator('[data-rkg="2"]').click();
  assert.equal(await pressedKg(page), '2 кг');
  await ctx.close();
});

test('п.24: старі записи бігу (без kg, імпорт без км) показуються як раніше; копія перевіряє межі kg', async () => {
  const old = RUN('i', 30, 0, 2400, { hr: 140 }); old.src = 'hc'; old.app = 'Годинник';
  const { page, errors, ctx } = await openApp(browser, srv.url, { file: '_test.html', hash: 'hist', profile: BW, history: [RUN('a', 96, 10, 3700), old] });
  const rows = page.locator('.hrow');
  assert.match(await rows.nth(0).locator('.vol').innerText(), /40 хв/, 'імпорт без км — тривалість');
  await rows.nth(0).locator('summary').click();
  const t0 = await rows.nth(0).innerText();
  assert.doesNotMatch(t0, /ккал|кг/, 'без дистанції калорій не вигадуємо');
  await rows.nth(1).locator('summary').click();
  const t1 = await rows.nth(1).innerText();
  assert.match(t1, /Час 1:01:40 · темп 6:10 \/км · ≈ \d+ ккал/, t1);
  assert.doesNotMatch(t1, /\+\d+ кг/);
  const S = await page.evaluate(() => window.__T.SAN({ workouts: [8, 80, -1, 'x', 0, '4'].map((kg, i) => ({ id: 'r' + i, title: 'Біг', day: 'R', started: 1765000000000, finished: 1765003600000, run: { km: 10, sec: 3600, kg } })) }));
  assert.deepEqual(S.workouts.map(w => w.run.kg), [8, undefined, undefined, undefined, 0, 4]);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('п.24: незавершений біг зі старої версії (лише км і хвилини) відкривається ручним введенням', async () => {
  const init = s => { if (!sessionStorage.getItem('__s2')) { sessionStorage.setItem('__s2', 1); localStorage.setItem('gym2.sess', s); } };
  const { page, ctx } = await openApp(browser, srv.url, { file: '_test.html', history: [], init: [init, JSON.stringify({ day: 'R', started: T - H, run: { km: '7', min: '40', hr: '' } })] });
  await page.locator('[data-pick="R"]').click();
  await page.locator('.hero [data-start]').click();
  assert.equal(await page.locator('#rkm').inputValue(), '7');
  assert.equal(await page.locator('#rmin').inputValue(), '40');
  await ctx.close();
});

// Пункт 78 + 81 (Daiver, 16.12.2026): «Відмінити тренування» і для бігу — та сама кнопка, над «Зберегти пробіжку»; видаляє все без сліду
test('п.78/81: біг — «Відмінити тренування» над «Зберегти пробіжку»; двічі — без запису й без сесії', async () => {
  const { page, errors, ctx } = await openApp(browser, srv.url, { file: '_test.html', profile: BW, history: [RUN('p', 72, 10, 3700)] });
  const h0 = await hist(page);
  await openRun(page);
  await page.locator('[data-rstart]').click();
  await at(page, 20 * M);
  await page.locator('[data-rstop]').click();
  const order = await page.locator('#sheet .finch button').evaluateAll(b => b.map(x => x.dataset.cancelw !== undefined ? 'cancel' : x.dataset.finish !== undefined ? 'save' : 'other'));
  assert.deepEqual(order, ['cancel', 'save'], '«Відмінити» — перед «Зберегти пробіжку»');
  assert.equal(await page.locator('#sheet [data-cancelw]').getAttribute('class'), 'ghost cancw', 'та сама кнопка, що й у силових (cancBtn)');
  assert.equal(await page.locator('#sheet [data-cancelw]').innerText(), '✕ Відмінити тренування');
  const cb = page.locator('#sheet [data-cancelw]');
  await cb.click();
  assert.match(await cb.innerText(), /Точно відмінити/);
  assert.ok(await page.evaluate(() => localStorage.getItem('gym2.sess') !== 'null' && !!localStorage.getItem('gym2.sess')), 'після першого натискання ще є');
  await cb.click();
  await page.waitForFunction(() => /Тренування відмінено/.test(document.getElementById('toast').textContent));
  assert.equal(await page.locator('#sheet').isHidden(), true);
  assert.equal(await page.evaluate(() => JSON.parse(localStorage.getItem('gym2.sess') || 'null')), null, 'сесії бігу немає');
  assert.deepEqual(await hist(page), h0, 'запису немає');
  assert.deepEqual(errors, []);
  await ctx.close();
});
