// Пункт 4 (ZAVDANNYA.md): системна кнопка «Назад» на телефоні повертає на попередній екран, а не закриває застосунок.
// Міст Capacitor імітовано: слухач backButton плагіна App і виклики плагінів записуються. Вигадані дані.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer, launch, openApp, tick, goTo } from './helpers.js';

let srv, browser;
before(async () => { srv = await startServer(); browser = await launch(); });
after(async () => { await browser?.close(); srv?.close(); });

const FAKE = () => {
  window.__calls = []; window.__back = null;
  window.Capacitor = {
    getPlatform: () => 'android',
    nativePromise: (plugin, method, options) => { window.__calls.push({ plugin, method }); return Promise.resolve({}); },
    nativeCallback: (plugin, method, options, cb) => { if (plugin === 'App' && method === 'addListener' && options.eventName === 'backButton') window.__back = cb; return 'cb1'; },
  };
};
const back = page => page.evaluate(() => window.__back({}));
const exits = page => page.evaluate(() => window.__calls.filter(c => c.plugin === 'App' && c.method === 'exitApp').length);

test('п.4, п.30: «Назад» — меню ☰, панель ваги → тренування згортається → попередня вкладка → «Тренування» → «Головна» → «ще раз, щоб вийти»', async () => {
  const { page, errors, ctx } = await openApp(browser, srv.url, { file: 'www/index.html', init: FAKE });
  assert.equal(await page.evaluate(() => typeof window.__back), 'function', 'слухач кнопки «Назад» зареєстровано');
  // вкладки: Тренування → Статистика → (меню ☰) Історія, «Назад» іде у зворотному порядку
  await page.locator('.tab', { hasText: 'Статистика' }).click();
  // п.30: відкрите меню ☰ «Назад» лише закриває, екран лишається той самий
  await page.locator('#app [data-menu]').click();
  assert.equal(await page.locator('#menu .mpanel').isVisible(), true, 'меню відкрилось');
  await back(page);
  assert.equal(await page.locator('#menu').isVisible(), false, '«Назад» закрив меню');
  assert.equal(await page.evaluate(() => location.hash), '#stats', 'і лишився на Статистиці');
  await goTo(page, 'Історія');
  assert.equal(await page.locator('#menu').isVisible(), false, 'після вибору пункту меню закрите');
  assert.equal(await page.evaluate(() => location.hash), '#hist');
  await back(page);
  assert.equal(await page.evaluate(() => location.hash), '#stats');
  await back(page);
  assert.equal(await page.evaluate(() => location.hash), '#train');
  // тренування: панель ваги закривається першою, далі тренування згортається (не скасовується)
  await page.locator('.hero [data-start]').click();
  await page.locator('#sheet [data-jump="1"]').first().click();
  await tick(page, 0);
  await page.locator('#sheet [data-wp="1"]').click();
  assert.equal(await page.locator('#sheet .wpanel').count(), 1);
  await back(page);
  assert.equal(await page.locator('#sheet .wpanel').count(), 0, 'закрилась панель ваги');
  assert.equal(await page.locator('#sheet').isVisible(), true, 'тренування ще відкрите');
  await back(page);
  assert.equal(await page.locator('#sheet').isVisible(), false, 'тренування згорнулось');
  assert.ok(await page.evaluate(() => !!localStorage.getItem('gym2.sess')), 'і не загубилось');
  assert.match(await page.locator('#app').innerText(), /ПРОДОВЖ|Продовжити незавершене/, 'можна продовжити');
  // календар → день → «Назад» → календар → «Назад» → головна
  await page.locator('[data-calopen]').click();
  await page.waitForSelector('#sheet .calbar');
  await back(page);
  assert.equal(await page.locator('#sheet').isVisible(), false, 'календар закрився');
  // п.85: з «Тренування» — на «Головну»
  await back(page);
  assert.equal(await page.evaluate(() => location.hash), '#home');
  // головна: перше «Назад» лише попереджає, друге — виходить
  await back(page);
  assert.match(await page.locator('#toast').innerText(), /Натисни «Назад» ще раз, щоб вийти/);
  assert.equal(await exits(page), 0, 'з першого разу не виходить');
  await back(page);
  await page.waitForTimeout(50);
  assert.equal(await exits(page), 1, 'з другого разу — вихід');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('п.4: на сайті й у Claude слухача кнопки «Назад» немає (там працює браузер)', async () => {
  const { page, errors, ctx } = await openApp(browser, srv.url, { init: FAKE });
  assert.equal(await page.evaluate(() => window.__back), null);
  assert.deepEqual(errors, []);
  await ctx.close();
});
