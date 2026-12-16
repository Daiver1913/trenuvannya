// Пункти 92 і 93 (Daiver, 16.12.2026). 92: знайомство перед першим запуском — рівень, мета (кілька), стать і рік, зріст і вага
// (кг/фунти одним екраном), обмеження, нагадування, «Твій план» (готові програми під снаряд і рівень); нічого наявного не стирає;
// повторно — з «Налаштувань». 93: жіноча картинка вправи, коли стать «жінка» і картинка є, інакше чоловіча. Вигадані дані.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer, launch, openApp, hist } from './helpers.js';

let srv, browser;
before(async () => { srv = await startServer(); browser = await launch(); });
after(async () => { await browser?.close(); srv?.close(); });

const prof = page => page.evaluate(() => JSON.parse(localStorage.getItem('gym2.prof') || '{}'));
const onbOn = page => page.evaluate(() => !document.querySelector('#sheet').hidden && !!document.querySelector('#sheet .onb'));
const h1 = page => page.locator('#sheet .onb h1').innerText();
const next = page => page.locator('#sheet [data-onbnext]').click();

test('п.92: перший запуск — знайомство з 7 кроків, відповіді в профілі, далі «Головна» і більше не показується', async () => {
  const { page, errors, ctx } = await openApp(browser, srv.url, { file: '_test.html', hash: 'home', history: [], profile: {}, onb: true });
  assert.ok(await onbOn(page));
  assert.equal(await page.locator('#sheet .onbp i').count(), 7);
  assert.equal(await h1(page), 'Рівень підготовки');
  assert.match(await page.locator('#sheet .onbi').innerText(), /тільки на цьому телефоні/);
  await page.click('#sheet [data-onblvl="1"]'); await next(page);
  assert.equal(await h1(page), 'Твоя мета');
  assert.deepEqual(await page.locator('#sheet [data-onbaim] b').allInnerTexts(), ['Схуднути', 'Набрати м\'язи', 'Підтримувати форму', 'Стати сильнішим', 'Витривалість / біг']);
  await page.click('#sheet [data-onbaim="lose"]'); await page.click('#sheet [data-onbaim="str"]'); await page.click('#sheet [data-onbaim="end"]'); await next(page);
  assert.equal(await h1(page), 'Про тебе');
  await page.click('#sheet [data-onbsex="f"]'); await page.fill('#onbborn', '1990'); await next(page);
  assert.equal(await h1(page), 'Зріст і вага');
  await page.fill('#onbh', '170');
  await page.click('#sheet [data-onbu="lb"]'); await page.fill('#onbkg', '154'); await next(page);
  assert.equal(await h1(page), 'Фізичні обмеження');
  assert.equal(await page.locator('#sheet [data-onblim]').count(), 2);   // «Без стрибків» прибрано
  await page.click('#sheet [data-onblim="low"]'); await next(page);
  assert.equal(await h1(page), 'Нагадування');
  await page.click('#sheet [data-onbr="on"]'); await page.click('#onbrmd'); await page.click('#selp [data-tmh="7"]'); await page.click('#selp [data-tmm="30"]'); await page.click('#selp [data-tmok]');
  assert.match(await page.locator('#onbrmd').innerText(), /07:30/); await next(page);
  assert.equal(await h1(page), 'Твій план');
  assert.match(await page.locator('#sheet .onbi').innerText(), /Рівень: середній · мета: схуднути, стати сильнішим, витривалість \/ біг · низьке навантаження/);
  await page.click('#sheet [data-onbeq="bw"]');
  assert.equal(await page.locator('#sheet .prc').count(), 3);
  assert.equal(await page.locator('#sheet .prc').nth(1).locator('.prme').count(), 1);   // середній рівень — «твій рівень»
  assert.equal(await page.locator('#sheet .prme').count(), 1);
  assert.doesNotMatch(await page.locator('#sheet .prc').nth(2).innerText(), /Берпі|вистрибуванням/);   // низьке навантаження
  assert.equal(await page.locator('#sheet [data-onbnext]').innerText(), 'ГОТОВО');
  await next(page);
  assert.equal(await onbOn(page), false);
  assert.equal(await page.evaluate(() => __T.S.view), 'home');
  const p = await prof(page);
  assert.equal(p.lvl, '1'); assert.deepEqual(p.aim, ['lose', 'str', 'end']); assert.equal(p.sex, 'f'); assert.equal(p.born, '1990');
  assert.equal(p.height, '170'); assert.equal(p.bw.length, 1); assert.equal(p.bw[0].kg, 69.9);   // 154 фунти ≈ 69,9 кг
  assert.equal(p.lim, 'low'); assert.deepEqual(p.rmds, [{ id: 'r1', t: '07:30', d: [0, 1, 2, 3, 4, 5, 6], on: true, k: 'tr' }]); assert.equal(p.heq, 'bw');
  assert.equal(await page.evaluate(() => localStorage.getItem('gym2.onb')), '1');
  await page.reload(); await page.waitForSelector('#app .topbar');
  assert.equal(await onbOn(page), false);
  assert.deepEqual(errors, []); await ctx.close();
});

test('п.92: кроки необов\'язкові — «Пропустити» і «Назад» на першому кроці; перевірка зросту й ваги (рік — без обмежень); кг↔фунти', async () => {
  const { page, errors, ctx } = await openApp(browser, srv.url, { file: '_test.html', hash: 'home', history: [], profile: {}, onb: true });
  await next(page); await next(page);   // рівень і мету не обрали — нічого не записалось
  assert.equal(await h1(page), 'Про тебе');
  assert.equal(await page.locator('#sheet .onb').getByText('18').count(), 0);   // напису «від 18 років» немає, рік — без обмежень (Daiver)
  await page.fill('#onbborn', ''); await next(page);
  await page.fill('#onbkg', '80'); await page.click('#sheet [data-onbu="lb"]');
  assert.equal(await page.inputValue('#onbkg'), '176.4');
  await page.click('#sheet [data-onbu="kg"]');
  assert.equal(await page.inputValue('#onbkg'), '80');
  await page.fill('#onbkg', '500'); await next(page);
  assert.equal(await h1(page), 'Зріст і вага');
  await page.click('#sheet [data-onbback]');
  assert.equal(await h1(page), 'Про тебе');
  await page.click('#sheet [data-onbskip]');
  assert.equal(await onbOn(page), false);
  const p = await prof(page);
  assert.equal(p.lvl, ''); assert.deepEqual(p.aim, []); assert.equal(p.born, ''); assert.deepEqual(p.bw, []);
  assert.equal(await page.evaluate(() => localStorage.getItem('gym2.onb')), '1');
  await ctx.close();
  // кнопка «Назад» телефону на першому кроці — теж пропустити
  const b = await openApp(browser, srv.url, { file: '_test.html', hash: 'home', history: [], profile: {}, onb: true });
  assert.ok(await onbOn(b.page));
  await b.page.evaluate(() => __T.goBack());
  assert.equal(await onbOn(b.page), false);
  assert.deepEqual([...errors, ...b.errors], []); await b.ctx.close();
});

test('п.92: є історія — знайомство само не з\'являється; з «Налаштувань» (два натискання) — дані підставлені й лишаються ті самі', async () => {
  const profile = { name: 'Тест', bkr: 'off', born: '1985', height: '180', sex: 'm', heq: 'kb', bw: [{ t: 1, kg: 82 }],
    myp: [{ k: 'u1', n: 'Моя', x: { goblet: 3 } }, { k: 'R', n: 'Біг', x: {} }] };
  const { page, errors, ctx } = await openApp(browser, srv.url, { file: '_test.html', hash: 'gen', profile, onb: true });
  assert.equal(await onbOn(page), false);
  const h0 = await hist(page), p0 = await prof(page);
  const again = page.locator('#app [data-onbagain]');
  await again.click();
  assert.match(await again.innerText(), /Твої дані лишаться/);
  assert.equal(await onbOn(page), false);
  await again.click();
  assert.ok(await onbOn(page));
  for (let i = 0; i < 2; i++) await next(page);
  assert.equal(await page.inputValue('#onbborn'), '1985');
  assert.equal(await page.locator('#sheet [data-onbsex="m"]').getAttribute('aria-pressed'), 'true');
  await next(page);
  assert.equal(await page.inputValue('#onbh'), '180'); assert.equal(await page.inputValue('#onbkg'), '82');
  for (let i = 0; i < 4; i++) await next(page);
  assert.equal(await onbOn(page), false);
  const p = await prof(page);
  assert.deepEqual(await hist(page), h0);
  for (const k of ['name', 'born', 'height', 'sex', 'heq', 'bw', 'myp']) assert.deepEqual(p[k], p0[k], k);
  assert.deepEqual(p.rmds, []);
  assert.deepEqual(errors, []); await ctx.close();
});

test('п.92: обмеження міняють готові програми; нагадування — 7 днів поспіль о вибраній годині, лише в майбутньому', async () => {
  const { page, errors, ctx } = await openApp(browser, srv.url, { file: '_test.html', hash: 'home', profile: { name: 'Тест', bkr: 'off', lim: 'low', rmd: '07:30' } });
  const ex = (k, l) => page.evaluate(([k, l]) => Object.keys(__T.preGet(k + '|' + l).ex), [k, l]);
  assert.deepEqual(await ex('kb', 2), ['goblet', 'windmill', 'side_press', 'row', 'suitcase', 'twist']);   // ривок → гоблет
  assert.deepEqual(await ex('bw', 2), ['squat', 'decline_pushup', 'lunge', 'pike_pushup', 'crunch', 'superman']);
  assert.deepEqual(await ex('kb', 0), ['goblet', 'floor_press', 'row', 'halo', 'suitcase']);   // без змін
  const calls = await page.evaluate(async () => {
    const out = [], N = __T.PLAT.notify; N.can = () => true; N.off = () => Promise.resolve(); N.at = (id, t) => { out.push([id, t]); return Promise.resolve(); };
    __T.rmdSync(); await new Promise(r => setTimeout(r, 50)); return out.map(([id, t]) => [id, new Date(t).getHours(), new Date(t).getMinutes(), t, Date.now()]);
  });
  assert.equal(calls.length, 7);
  assert.deepEqual(calls.map(c => c[0]), [9301, 9302, 9303, 9304, 9305, 9306, 9307]);
  assert.ok(calls.every(c => c[1] === 7 && c[2] === 30));
  assert.ok(calls.every(c => c[3] > c[4]));
  assert.ok(calls.slice(1).every((c, i) => Math.round((c[3] - calls[i][3]) / 864e5) === 1));
  assert.deepEqual(errors, []); await ctx.close();
});

test('п.93: стать «жінка» — жіноча картинка, якщо вона є; інакше й за «не вказувати» — чоловіча', async () => {
  const { page, errors, ctx } = await openApp(browser, srv.url, { file: '_test.html', hash: 'lib', profile: { name: 'Тест', bkr: 'off', sex: 'f' } });
  const src = () => page.evaluate(() => __T.exImgSrc('goblet'));
  const male = await page.evaluate(() => __T.IMG.goblet);
  assert.ok(male);
  assert.equal(await src(), male);   // жіночої ще немає — чоловіча
  await page.evaluate(() => { __T.IMG_F.goblet = 'kartynky/f/goblet.webp'; });
  assert.equal(await src(), 'kartynky/f/goblet.webp');
  await page.evaluate(() => { __T.S.view = 'lib'; document.querySelector('[data-tab="lib"]')?.click(); });
  for (const sex of ['m', '']) {
    await page.evaluate(s => { const p = JSON.parse(localStorage.getItem('gym2.prof')); p.sex = s; localStorage.setItem('gym2.prof', JSON.stringify(p)); }, sex);
    await page.reload(); await page.waitForSelector('#app .topbar, #app .top');
    await page.evaluate(() => { __T.IMG_F.goblet = 'kartynky/f/goblet.webp'; });
    assert.equal(await src(), male, sex || 'не вказано');
  }
  assert.deepEqual(errors, []); await ctx.close();
});
