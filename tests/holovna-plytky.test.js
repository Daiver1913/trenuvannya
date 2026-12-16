// Пункт 75 (Daiver, 16.12.2026): «Усе твоє тренування» на головній — тонкі рядки (підпис ліворуч, число праворуч),
// великі числа й великий шрифт телефона не вилазять за край і не накладаються. Вигадані дані.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer, launch, openApp } from './helpers.js';

let srv, browser;
before(async () => { srv = await startServer(); browser = await launch(); });
after(async () => { await browser?.close(); srv?.close(); });

for (const textZoom of [null, 130]) test(`п.75: тонкі рядки, довгі числа не вилазять${textZoom ? ' (шрифт 130 %)' : ''}`, async () => {
  const { page, errors, ctx } = await openApp(browser, srv.url, { width: 360, textZoom });
  await page.locator('.hall').waitFor();
  await page.evaluate(() => { const V = ['120 / 50', '1 рік 6 тижнів', '7 000<small>км</small>', '19 900 000<small>кг</small>', '3 000<small>год</small>', '2 500 000<small>ккал</small>'];
    document.querySelectorAll('.hall .kpi .num').forEach((e, i) => { e.innerHTML = V[i]; }); });
  const r = await page.evaluate(() => { const box = document.querySelector('.hall').getBoundingClientRect();
    return [...document.querySelectorAll('.hall .kpi>div')].map(d => { const n = d.querySelector('.num').getBoundingClientRect(), t = d.querySelector('.tag').getBoundingClientRect();
      return { h: d.getBoundingClientRect().height, nr: n.right, nl: n.left, tr: t.right, br: box.right, cols: getComputedStyle(d).gridTemplateColumns.split(' ').length }; }); });
  assert.equal(r.length, 6);
  for (const x of r) {
    assert.equal(x.cols, 2, 'рядок: підпис і число');
    assert.ok(x.nr <= x.br + 0.5, `число в межах блоку ${JSON.stringify(x)}`);
    assert.ok(x.tr <= x.nl + 0.5, `підпис не наїжджає на число ${JSON.stringify(x)}`);
    assert.ok(x.h < (textZoom ? 110 : 80), `рядок тонкий ${JSON.stringify(x)}`);
  }
  assert.deepEqual(errors, []);
  await ctx.close();
});
