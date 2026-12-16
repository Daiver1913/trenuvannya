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
  assert.equal(await page.locator('#app .prc').count(), 6);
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
