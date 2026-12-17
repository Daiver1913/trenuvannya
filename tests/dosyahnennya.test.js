// Пункт 83 (Daiver, 16.12.2026): досягнення з рівнями (Бронза → Діамант) і нагородами; рахуються з історії,
// нова медаль — на «Зроблено» (силові й біг однаково), відмінене тренування медаль забирає. Вигадані дані.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer, launch, openApp } from './helpers.js';
import { NOW } from './fixtures/history.js';

let srv, browser;
before(async () => { srv = await startServer(); browser = await launch(); });
after(async () => { await browser?.close(); srv?.close(); });
const T = Date.parse(NOW), D = 864e5;
// 12 тижнів поспіль: силова (5 т) і пробіжка 8 км щотижня → 96 км, 60 т, 12 силових, 12 тижнів
const H = [];
for (let i = 1; i <= 12; i++) { const t = T - i * 7 * D;
  H.push({ id: 's' + i, title: 'А', day: 'A', started: t - 3000e3, finished: t, dur: 3000, volume: 5000, ex: [{ id: 'goblet', sets: [{ w: 24, k: '24', r: 10 }] }] });
  H.push({ id: 'r' + i, title: 'Біг', day: 'R', started: t + D - 2880e3, finished: t + D, dur: 2880, volume: 0, ex: [], run: { km: 8, sec: 2880 } }); }

test('п.83: «Статистика» → «Досягнення» — рівні, назви-нагороди й поступ до наступного', async () => {
  const { page, errors, ctx } = await openApp(browser, srv.url, { hash: 'stats', history: H });
  const rows = page.locator('#achs .ach');
  assert.equal(await rows.count(), 7);
  const txt = await page.locator('#achs').innerText();
  assert.match(txt, /Дистанція бігу\s*ще попереду · зараз 96 км/);
  assert.match(txt, /до Бронзи ще 4 км/);
  assert.match(txt, /Найдовша пробіжка\s*П’ятірка · Бронза · зараз 8 км[\s\S]*до Срібла ще 2 км/);
  assert.match(txt, /Піднято за весь час\s*Вантажник · Бронза · зараз 60 т[\s\S]*до Срібла ще 40 т/);
  assert.match(txt, /Силових тренувань\s*Початок · Бронза · зараз 12/);
  assert.match(txt, /Тижнів поспіль з тренуванням\s*Сезон · Срібло · зараз 12 тиж\./);
  assert.equal(await page.locator('#achs .ach').first().locator('.achl span.on').count(), 0, 'дистанція: жодної медалі');
  assert.equal(await page.locator('#achs .ach').nth(4).locator('.achl span.on').count(), 2, 'тижні: Бронза й Срібло');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('п.83: головна — рядок медалей; нова медаль на «Зроблено» бігу; «Відмінити» її забирає', async () => {
  const { page, errors, ctx } = await openApp(browser, srv.url, { history: H });
  const home = () => page.locator('.hach').innerText();
  assert.doesNotMatch(await home(), /Бігун/);
  await page.locator('[data-achall]').click();
  assert.equal(await page.evaluate(() => location.hash), '#stats', '«Усі досягнення ›» — у «Статистику»');
  await page.evaluate(() => { location.hash = 'train'; });
  await page.locator('[data-pick="R"]').click();
  await page.locator('.hero [data-start]').click();
  await page.locator('[data-rstart]').click();
  await page.clock.setFixedTime(new Date(T + 30 * 6e4));
  await page.locator('[data-rstop]').click();
  await page.locator('#rkm').fill('5');
  await page.locator('[data-finish]').click();
  await page.waitForSelector('#sheet :text("Зроблено")');
  assert.match(await page.locator('#sheet .achnew').innerText(), /Нове досягнення\s*Бігун · Бронза\s*Дистанція бігу — 100 км/);
  await page.locator('#sheet [data-cancelw]').click(); await page.locator('#sheet [data-cancelw]').click();
  await page.waitForFunction(() => /Тренування відмінено/.test(document.getElementById('toast').textContent));
  assert.doesNotMatch(await home(), /Бігун/, 'відмінене тренування медаль забрало');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('п.83: тренування без нового порогу — картки «Нове досягнення» немає', async () => {
  const { page, ctx } = await openApp(browser, srv.url, { history: H });
  await page.locator('[data-pick="R"]').click();
  await page.locator('.hero [data-start]').click();
  await page.locator('[data-rstart]').click();
  await page.clock.setFixedTime(new Date(T + 10 * 6e4));
  await page.locator('[data-rstop]').click();
  await page.locator('#rkm').fill('2');
  await page.locator('[data-finish]').click();
  await page.waitForSelector('#sheet :text("Зроблено")');
  assert.equal(await page.locator('#sheet .achnew').count(), 0);
  await ctx.close();
});

test('Daiver 17.12: «Досягнення» в «Статистиці» — кнопка «Згорнути», стан пам’ятається; «Усі досягнення ›» розгортає', async () => {
  const { page, errors, ctx } = await openApp(browser, srv.url, { hash: 'stats', history: H });
  const b = page.locator('#achs [data-achfold]');
  assert.equal(await b.innerText(), 'Згорнути');
  assert.ok(await page.locator('#achs .ach').count() > 0);
  await b.click();
  assert.equal(await page.locator('#achs .ach').count(), 0, 'згорнуто — медалей не видно');
  assert.equal(await page.locator('#achs [data-achfold]').innerText(), 'Розгорнути');
  assert.equal(await page.locator('#achs [data-achfold]').getAttribute('aria-expanded'), 'false');
  await page.reload(); await page.locator('#achs').waitFor();
  assert.equal(await page.locator('#achs .ach').count(), 0, 'після перезапуску — так само згорнуто');
  for (const k of ['home', 'train']) { if (await page.locator('[data-achall]').count()) break; await page.locator(`#tabs [data-tab="${k}"]`).click(); }
  await page.locator('[data-achall]').click();
  await page.locator('#achs .ach').first().waitFor();
  assert.equal(await page.locator('#achs [data-achfold]').innerText(), 'Згорнути', '«Усі досягнення ›» з головної — розгорнуто');
  assert.deepEqual(errors, []);
  await ctx.close();
});
