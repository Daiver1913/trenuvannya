// Пункти 85, 88, 84 (Daiver, 16.12.2026): п'ять вкладок — Головна (лише готові програми) · Бібліотека · Тренування · Статистика · Пристрої;
// застосунок відкривається на «Головній»; «Назад» веде на «Головну»; шкала «Як почуваються м'язи» — під списком вправ, прямо перед «Почати».
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer, launch, openApp } from './helpers.js';

let srv, browser;
before(async () => { srv = await startServer(); browser = await launch(); });
after(async () => { await browser?.close(); srv?.close(); });

test('п.85: без адреси відкривається «Головна» з готовими програмами; вибір на сьогодні, кола й календар — у «Тренуванні»', async () => {
  const { page, errors, ctx } = await openApp(browser, srv.url, { hash: '' });
  assert.equal(await page.locator('.tab[aria-current="true"]').innerText(), 'Головна');
  await page.locator('#app [data-heq="kb"]').click();
  assert.equal(await page.locator('#app .prc').count(), 3);
  for (const s of ['[data-pick]', '[data-start]', '.rings', '.hcal', '.hall']) assert.equal(await page.locator('#app ' + s).count(), 0, s);
  await page.locator('.tab', { hasText: 'Тренування' }).click();
  for (const s of ['[data-pick]', '[data-start]', '.rings', '.hcal', '.hall']) assert.ok(await page.locator('#app ' + s).count() > 0, s);
  assert.equal(await page.locator('#app .prc, #app .hpre').count(), 0, 'готових програм у «Тренуванні» немає');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('п.84: шкала «Як почуваються м’язи» — після списку вправ і прямо перед «Почати»', async () => {
  const { page, errors, ctx } = await openApp(browser, srv.url, { width: 390 });
  const y = async s => (await page.locator(s).first().boundingBox()).y;
  assert.equal(await page.locator('#app .feel').count(), 1);
  assert.ok(await y('#app .hexl') < await y('#app .feel'), 'шкала під списком вправ');
  assert.ok(await y('#app .feel') < await y('#app .neo-btn[data-start]'), 'шкала над «Почати»');
  const gap = await page.evaluate(() => document.querySelector('#app .neo-btn[data-start]').getBoundingClientRect().top - document.querySelector('#app .feel').getBoundingClientRect().bottom);
  assert.ok(gap >= 0 && gap < 60, `між шкалою й «Почати» нічого: ${gap}`);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('«Головна»: людина сама обирає снаряд (ті самі плитки, що в «Бібліотеці»); вибір пам\'ятається; для снаряда без програм — напис', async () => {
  const { page, errors, ctx } = await openApp(browser, srv.url, { file: '_test.html', hash: 'home', width: 390 });
  // спершу нічого не вибрано — жодна програма не нав'язується
  assert.equal(await page.locator('#app .prc').count(), 0);
  assert.match(await page.locator('#app .hpick').innerText(), /Обери снаряд/);
  assert.deepEqual(await page.locator('#app .hrows .lrow b').allInnerTexts(), ['Штанга', 'Гантелі', 'Гиря', 'Власна вага', 'Тренажер', 'Еспандер']);
  assert.deepEqual(await page.locator('#app .hrows .lrow .lgn').allInnerTexts(), ['—', '—', '3', '3', '—', '—'], 'число — скільки програм');
  // штанга: програм поки немає — чесний напис
  await page.locator('#app [data-heq="bb"]').click();
  assert.equal(await page.locator('#app [data-heq="bb"]').getAttribute('aria-pressed'), 'true');
  assert.equal(await page.locator('#app .prc').count(), 0);
  assert.match(await page.locator('#app .hpick').innerText(), /зі штангою поки немає/);
  // гиря — лише гирьові програми; вибір пам'ятається після перезапуску
  await page.locator('#app [data-heq="kb"]').click();
  assert.deepEqual(await page.$$eval('#app .prc', b => b.map(x => x.dataset.pre)), ['kb|0', 'kb|1', 'kb|2']);
  await page.reload();
  assert.equal(await page.locator('#app [data-heq="kb"]').getAttribute('aria-pressed'), 'true');
  assert.equal(await page.locator('#app .prc').count(), 3);
  // повторний натиск знімає вибір
  await page.locator('#app [data-heq="kb"]').click();
  assert.equal(await page.locator('#app .prc').count(), 0);
  // плитки такі самі, як у «Бібліотеці» (п.81: одна реалізація)
  const h = await page.locator('#app .hrows .lrow').first().evaluate(e => [e.className, Math.round(e.getBoundingClientRect().height)]);
  await page.locator('.tab', { hasText: 'Бібліотека' }).click();
  const l = await page.locator('#app .lrows .lrow').first().evaluate(e => [e.className, Math.round(e.getBoundingClientRect().height)]);
  assert.deepEqual(h, l);
  // зіпсоване значення в профілі не ламає «Головну»
  assert.equal(await page.evaluate(() => window.__T.profFix({ heq: '<x>' }).heq), '');
  assert.deepEqual(errors, []);
  await ctx.close();
});
