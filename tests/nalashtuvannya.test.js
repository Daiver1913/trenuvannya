// Пункт 96 (Daiver, 17.12.2026): «Налаштування» — одна сторінка з групами (Профіль · Тренування · Вигляд · Пристрої й дані · Допомога).
// Рядок — значок, назва, поточне значення, ›; розгортається з керуванням або веде на свою сторінку. Без акаунта й ШІ. Вигадані дані.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer, launch, openApp } from './helpers.js';

let srv, browser;
before(async () => { srv = await startServer(); browser = await launch(); });
after(async () => { await browser?.close(); srv?.close(); });
const PROF = { name: 'Тест', bkr: 'off', theme: 'dark', sex: 'm', born: '1990', height: 180, lvl: '1', aim: ['gain'], kb: [16, 24], db: [], rest: 90,
  bw: [{ t: Date.parse('2026-12-01T09:00:00+02:00'), kg: 82 }], rmds: [{ id: 'r1', t: '14:00', d: [0, 1, 2, 3, 4, 5, 6], on: true, k: 'tr' }] };
const prof = page => page.evaluate(() => JSON.parse(localStorage.getItem('gym2.prof')));
const val = (page, k) => page.locator(`#app [data-nrow="${k}"] > summary .nv`).innerText();

test('п.96: меню → «Налаштування»: групи й рядки з поточними значеннями, без акаунта й ШІ', async () => {
  const { page, errors, ctx } = await openApp(browser, srv.url, { hash: 'train', profile: PROF });
  await page.locator('#app [data-menu]').click();
  await page.locator('#menu .mitem[data-tab="nal"]').click();
  assert.equal(await page.evaluate(() => location.hash), '#nal');
  assert.deepEqual(await page.locator('#app .ngrp').allInnerTexts().then(a => a.map(t => t.toUpperCase())), ['ПРОФІЛЬ', 'ТРЕНУВАННЯ', 'ВИГЛЯД', 'ПРИСТРОЇ Й ДАНІ', 'ДОПОМОГА']);
  const t = await page.locator('#app').innerText();
  for (const s of ['Мій профіль', 'Рівень підготовки', 'Мета', 'План на тиждень', 'Моє обладнання', 'Нагадування', 'Відпочинок між підходами', 'Відновлення м\'язів', 'Тема', 'Розмір тексту', 'Початок тижня', 'Мова', 'Резервна копія', 'Часті питання', 'Про застосунок']) assert.ok(t.includes(s), s);
  assert.doesNotMatch(t, /Акаунт|Увійти|ШІ|Обмеження/);
  assert.equal(await val(page, 'lvl'), 'середній');
  assert.equal(await val(page, 'rest'), '90 с');
  assert.equal(await val(page, 'eq'), '2 гирі');
  assert.match(await page.locator('#app .ngo', { hasText: 'Нагадування' }).innerText(), /14:00/);
  assert.match(await page.locator('#app .ngo', { hasText: 'Мій профіль' }).innerText(), /180 см · 82 кг/);
  // кожен рядок: значок зліва, › справа, на одній висоті
  const bad = await page.locator('#app .nrow > summary, #app .ngo').evaluateAll(a => a.filter(r => { const i = r.querySelector('.nic').getBoundingClientRect(), c = r.querySelector('.nch').getBoundingClientRect(), b = r.getBoundingClientRect(); return !(i.left < b.left + 30 && c.right > b.right - 30); }).length);
  assert.equal(bad, 0);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('п.96: рядок розгортається; вибір зберігається, значення в рядку оновлюється, рядок лишається відкритим', async () => {
  const { page, errors, ctx } = await openApp(browser, srv.url, { hash: 'nal', profile: PROF });
  await page.locator('[data-nrow="rest"] > summary').click();
  await page.locator('[data-restdef="150"]').click();
  assert.equal(await val(page, 'rest'), '150 с');
  assert.equal((await prof(page)).rest, 150);
  assert.equal(await page.locator('[data-nrow="rest"]').evaluate(d => d.open), true, 'не закрився після вибору');
  await page.locator('[data-nrow="lvl"] > summary').click();
  await page.locator('[data-pset="lvl|2"]').click();
  assert.equal(await val(page, 'lvl'), 'досвідчений');
  await page.locator('[data-nrow="aim"] > summary').click();
  await page.locator('[data-aimt="end"]').click();
  await page.locator('[data-aimt="gain"]').click();
  assert.deepEqual((await prof(page)).aim, ['end']);
  assert.equal(await val(page, 'aim'), 'витривалість / біг');
  await page.locator('[data-nrow="theme"] > summary').click();
  await page.locator('[data-pset="theme|light"]').click();
  assert.equal(await val(page, 'theme'), 'світла');
  // вийшов і повернувся — рядки знову згорнуті
  await page.locator('.tab', { hasText: 'Статистика' }).click();
  await page.evaluate(() => { location.hash = 'nal'; });
  assert.equal(await page.locator('#app details.nrow[open]').count(), 0);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('п.96: обладнання й план тижня змінюються прямо тут — профіль не відкривається', async () => {
  const { page, errors, ctx } = await openApp(browser, srv.url, { hash: 'nal', profile: PROF });
  await page.locator('[data-nrow="eq"] > summary').click();
  await page.locator('[data-nrow="eq"] input').first().fill('32');
  await page.locator('[data-nrow="eq"] [data-eqadd="kb"]').click();
  assert.deepEqual((await prof(page)).kb, [16, 24, 32]);
  assert.equal(await val(page, 'eq'), '3 гирі');
  await page.locator('[data-nrow="eq"] [data-eqdel="kb|16"]').click();
  assert.deepEqual((await prof(page)).kb, [24, 32]);
  await page.locator('[data-nrow="plan"] > summary').click();
  await page.locator('[data-plan="s|1"]').click();
  assert.equal((await prof(page)).plan.s, 4);
  assert.match(await val(page, 'plan'), /^4 силові · 2 пробіжки$/);
  assert.equal(await page.locator('#sheet').isVisible(), false, 'профіль не відкрився');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('п.96: переходи — Нагадування, Мій профіль, Часті питання; «Назад» повертає в Налаштування', async () => {
  const { page, errors, ctx } = await openApp(browser, srv.url, { hash: 'nal', profile: PROF });
  await page.locator('#app .ngo', { hasText: 'Нагадування' }).click();
  assert.equal(await page.evaluate(() => location.hash), '#rmd');
  await page.goBack(); await page.waitForTimeout(80);
  assert.equal(await page.evaluate(() => location.hash), '#nal');
  await page.locator('#app .ngo', { hasText: 'Мій профіль' }).click();
  await page.locator('#sheet .pf').waitFor();
  await page.locator('#sheet [data-close]').click();
  await page.locator('#app .ngo', { hasText: 'Часті питання' }).click();
  assert.equal(await page.evaluate(() => location.hash), '#faq');
  assert.deepEqual(errors, []);
  await ctx.close();
});
