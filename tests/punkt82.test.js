// п.82 (17.12.2026, Daiver: «досі немає загальної кількості спалених калорій … додай там, де час зверху»): загальні калорії програми —
// у закріпленій смужці вгорі біля часу, ростуть з кожним підходом; для бігу — так само. Вигадані дані.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer, launch, openApp, tickOnly } from './helpers.js';

let srv, browser;
before(async () => { srv = await startServer(); browser = await launch(); });
after(async () => { await browser?.close(); srv?.close(); });
const P = { name: 'Т', bkr: 'off', bw: [{ d: '2026-12-01', kg: 80 }] };
const num = t => parseInt(String(t).replace(/\D/g, '')) || 0;

for (const [w, z] of [[390, null], [320, 130]]) test(`силова: калорії вгорі біля часу, ростуть (${w} px${z ? ', великий шрифт' : ''})`, async () => {
  const { page, errors, ctx } = await openApp(browser, srv.url, { width: w, textZoom: z, profile: P });
  await page.locator('.hero [data-start]').click();
  const k = page.locator('#sheet .ptop #tkc');
  assert.equal(num(await k.innerText()), 0);
  await tickOnly(page, 0);
  await page.evaluate(() => document.querySelector('#rest [data-rest="0"]')?.click());
  const a = num(await k.innerText());
  assert.ok(a > 0, 'після підходу — більше нуля');
  await tickOnly(page, 1);
  await page.evaluate(() => document.querySelector('#rest [data-rest="0"]')?.click());
  const b = num(await k.innerText());
  assert.ok(b > a, `росте: ${a} → ${b}`);
  assert.equal(b, num(await page.locator('#sheet #prkc').innerText()), 'те саме число, що в шапці програми');
  // поруч із часом, усе в межах смужки, нічого не налазить
  const r = await page.evaluate(() => { const bar = document.querySelector('#sheet .ptop'), el = [...bar.children].map(e => e.getBoundingClientRect()), B = bar.getBoundingClientRect(), out = [];
    for (let i = 0; i < el.length; i++) { if (el[i].right > B.right + .5 || el[i].left < B.left - .5) out.push('поза ' + i); for (let j = i + 1; j < el.length; j++) { const p = el[i], q = el[j];
      if (Math.min(p.right, q.right) - Math.max(p.left, q.left) > .5 && Math.min(p.bottom, q.bottom) - Math.max(p.top, q.top) > .5) out.push(i + '/' + j); } }
    const c = document.querySelector('#clock').getBoundingClientRect(), t = document.querySelector('#tkc').getBoundingClientRect();
    return { out, near: c.left - t.right, row: Math.abs((c.top + c.bottom) / 2 - (t.top + t.bottom) / 2) }; });
  assert.deepEqual(r.out, []);
  assert.ok(r.near >= 0 && r.near < 30 && r.row < 4, `біля часу: ${JSON.stringify(r)}`);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('біг: калорії вгорі біля «Згорнути», поки біжиш', async () => {
  const { page, errors, ctx } = await openApp(browser, srv.url, { width: 390, profile: P });
  await page.locator('[data-pick="R"]').click();
  await page.locator('.hero [data-start]').click();
  await page.locator('#sheet [data-rstart]').click();
  const t = page.locator('#sheet .bar #rtkc');
  await t.waitFor();
  assert.match(await t.innerText(), /^≈ \d+ ккал$/);
  assert.equal(await t.innerText(), await page.locator('#sheet #rkc').innerText(), 'те саме, що під таймером');
  assert.deepEqual(errors, []);
  await ctx.close();
});
