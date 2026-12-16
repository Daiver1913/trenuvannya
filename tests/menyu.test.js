// Пункт 30 (ZAVDANNYA.md): кнопка-меню ☰ зверху зліва; у меню — «Історія» й «Налаштування», унизу лишаються
// Тренування, Статистика, Вправи, Пристрої. Меню — панель зліва над затемненим фоном. Вигадані дані.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer, launch, openApp, goTo } from './helpers.js';

let srv, browser;
before(async () => { srv = await startServer(); browser = await launch(); });
after(async () => { await browser?.close(); srv?.close(); });

const menuOpen = page => page.locator('#menu .mpanel').isVisible();
const hash = page => page.evaluate(() => location.hash);

test('п.30: кнопка ☰ зверху зліва на кожному головному екрані, ліворуч від заголовка (і календаря з профілем)', async () => {
  const { page, errors, ctx } = await openApp(browser, srv.url, { width: 320 });
  for (const v of ['train', 'stats', 'hist', 'lib', 'dev', 'set']) {
    await page.evaluate(h => { location.hash = h; }, v); await page.waitForTimeout(80);
    const btn = page.locator('#app [data-menu]');
    assert.equal(await btn.count(), 1, `${v}: є кнопка меню`);
    assert.equal(await btn.getAttribute('aria-label'), 'Меню');
    assert.equal(await btn.getAttribute('aria-expanded'), 'false');
    const r = await page.evaluate(() => {
      const b = document.querySelector('#app [data-menu]').getBoundingClientRect(), h = document.querySelector('#app h1').getBoundingClientRect();
      const others = [...document.querySelectorAll('#app .topbar .ava:not(.mbtn)')].map(e => e.getBoundingClientRect().left);
      return { left: b.left, top: b.top, right: b.right, w: b.width, h: b.height, h1: h.left, others };
    });
    assert.ok(r.left < 40 && r.top < 80, `${v}: кнопка зверху зліва (${Math.round(r.left)}, ${Math.round(r.top)})`);
    assert.ok(r.w >= 44 && r.h >= 44, `${v}: кнопку зручно натиснути пальцем (${r.w}×${r.h})`);
    assert.ok(r.right <= r.h1, `${v}: заголовок праворуч від кнопки`);
    for (const x of r.others) assert.ok(x > r.right, `${v}: календар і профіль — праворуч`);
  }
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('п.30: меню відкривається й закривається — ☰, ✕, тло, Esc; пункти меню по групах', async () => {
  const { page, errors, ctx } = await openApp(browser, srv.url);
  assert.equal(await page.locator('#menu').isVisible(), false, 'спершу меню закрите');
  await page.locator('#app [data-menu]').click();
  assert.equal(await menuOpen(page), true);
  await page.waitForTimeout(300);                            // панель доїхала
  assert.equal(await page.locator('#app [data-menu]').getAttribute('aria-expanded'), 'true');
  assert.deepEqual((await page.locator('#menu .mitem b').allInnerTexts()), ['Мій профіль', 'Налаштування тренування', 'Загальні', 'Нагадування', 'Історія', 'Резервна копія й оновлення', 'Поділитися з друзями', 'Оцінити нас', 'Часті питання', 'Про застосунок']);
  assert.deepEqual((await page.locator('#menu .mgrp').allInnerTexts()).map(t => t.toUpperCase()), ['НАЛАШТУВАННЯ', 'ЗАСТОСУНОК']);
  assert.equal(await page.evaluate(() => getComputedStyle(document.body).overflowY), 'hidden', 'сторінка під меню не гортається');
  // панель — зліва, праворуч лишається смуга затемненого фону
  const p = await page.locator('#menu .mpanel').boundingBox();
  assert.ok(p.x === 0 && p.width < 390 - 40, `панель зліва (${p.x}, ширина ${p.width})`);
  await page.locator('#menu .mclose').click();
  assert.equal(await page.locator('#menu').isVisible(), false, '✕ закриває');
  assert.equal(await page.locator('#app [data-menu]').getAttribute('aria-expanded'), 'false');
  await page.locator('#app [data-menu]').click();
  await page.mouse.click(380, 450);                          // тло праворуч від панелі
  assert.equal(await page.locator('#menu').isVisible(), false, 'дотик до тла закриває');
  await page.locator('#app [data-menu]').click();
  await page.keyboard.press('Escape');
  assert.equal(await page.locator('#menu').isVisible(), false, 'Esc закриває');
  assert.equal(await hash(page), '#train', 'екран не змінився');
  assert.equal(await page.evaluate(() => getComputedStyle(document.body).overflowY), 'visible', 'сторінка знову гортається');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('п.30: пункти меню відкривають Історію й Налаштування (#hist, #set); поточний пункт позначено; у браузері «Назад» повертає', async () => {
  const { page, errors, ctx } = await openApp(browser, srv.url, { hash: 'lib' });
  await goTo(page, 'Історія');
  assert.equal(await hash(page), '#hist');
  assert.match(await page.locator('#app .eyebrow').first().innerText(), /ІСТОРІЯ/);
  assert.equal(await page.locator('#menu').isVisible(), false, 'меню закрилось');
  assert.equal(await page.locator('.tabs .tab[aria-current="true"]').count(), 0, 'внизу жодна вкладка не позначена');
  await page.locator('#app [data-menu]').click();
  assert.equal(await page.locator('#menu .mitem[aria-current="true"]').innerText().then(t => t.split('\n')[0]), 'Історія');
  await page.locator('#menu .mitem', { hasText: 'Налаштування тренування' }).click();
  assert.equal(await hash(page), '#set');
  assert.match(await page.locator('#app .eyebrow').first().innerText(), /НАЛАШТУВАННЯ/);
  // браузерна «Назад»: Налаштування → Історія → Вправи; відкрите меню при цьому закривається
  await page.locator('#app [data-menu]').click();
  await page.goBack(); await page.waitForTimeout(80);
  assert.equal(await hash(page), '#hist');
  assert.equal(await page.locator('#menu').isVisible(), false, 'зміна адреси закриває меню');
  await page.goBack(); await page.waitForTimeout(80);
  assert.equal(await hash(page), '#lib');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('п.30: посилання #hist і #set працюють, як і раніше; нові сторінки меню — теж', async () => {
  for (const [h, re] of [['hist', /ІСТОРІЯ/], ['set', /НАЛАШТУВАННЯ/], ['gen', /НАЛАШТУВАННЯ/], ['rmd', /НАЛАШТУВАННЯ/], ['bkp', /ЗАСТОСУНОК/], ['faq', /ЗАСТОСУНОК/], ['about', /ЗАСТОСУНОК/]]) {
    const { page, errors, ctx } = await openApp(browser, srv.url, { hash: h });
    assert.match(await page.locator('#app .eyebrow').first().innerText(), re);
    assert.equal(await page.locator('#app [data-menu]').count(), 1, 'і звідти є меню');
    assert.deepEqual(errors, []);
    await ctx.close();
  }
});

test('п.30: великий шрифт і системний шрифт 130 % на 320/360 px — пункти меню вміщаються в панель', async () => {
  for (const [width, fs, textZoom] of [[320, 'l', null], [360, 'n', 130], [320, 'n', 130]]) {
    const { page, ctx } = await openApp(browser, srv.url, { width, textZoom, profile: { name: 'Тест', bkr: 'off', fs } });
    await page.locator('#app [data-menu]').click(); await page.waitForTimeout(300);
    const bad = await page.evaluate(() => {
      const p = document.querySelector('#menu .mpanel').getBoundingClientRect(), out = [];
      if (p.right > innerWidth - 30) out.push(`панель ${Math.round(p.right)} з ${innerWidth}`);
      for (const e of document.querySelectorAll('#menu .mitem, #menu .mitem b, #menu .mitem small, #menu .mclose, #menu h2')) {
        const r = e.getBoundingClientRect(); if (r.right > p.right + 1 || r.left < p.left - 1) out.push(`${e.className || e.tagName} ${Math.round(r.left)}…${Math.round(r.right)}`);
      }
      const it = [...document.querySelectorAll('#menu .mitem')].map(e => e.getBoundingClientRect());
      if (it[1].top < it[0].bottom) out.push('пункти один на одному');
      return out;
    });
    assert.deepEqual(bad, [], `${width} px, шрифт ${fs}${textZoom ? ', ' + textZoom + ' %' : ''}`);
    await ctx.close();
  }
});
