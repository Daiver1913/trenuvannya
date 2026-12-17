// Пункт 43 (ZAVDANNYA.md): примітка «Як правильно» біля назви вправи (пробна — жим угору; партія 1 — ще 20 вправ). Вигадані дані.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer, launch, openApp, tick } from './helpers.js';

let srv, browser;
before(async () => { srv = await startServer(); browser = await launch(); });
after(async () => { await browser?.close(); srv?.close(); });

async function toPress(page) {
  await page.locator('[data-pick="B"]').click();
  await page.locator('.hero [data-start]').click();
  const i = await page.locator('#sheet .exnav [data-jump]').evaluateAll(a => a.findIndex(b => /Жим гирі однією рукою вгору/.test(b.textContent)));
  assert.ok(i >= 0, 'жим вгору є в програмі «Спина, плечі, ноги»');
  await page.locator(`#sheet .exnav [data-jump="${i}"]`).click();
  return i;
}

test('п.43: «Як правильно» — згорнуто; відкрив — початок, рух, помилки й застереження; після підходу лишається відкритим', async () => {
  const { page, errors, ctx } = await openApp(browser, srv.url);
  const i = await toPress(page);
  const n = page.locator('#sheet details.enote');
  assert.equal(await n.count(), 1);
  assert.equal(await n.evaluate(d => d.open), false, 'за замовчуванням згорнуто');
  assert.ok((await n.locator('summary').boundingBox()).height >= 48);
  await n.locator('summary').click();
  const t = await n.innerText();
  for (const re of [/Початок/, /лікоть притиснутий/, /Рух/, /рука біля вуха/, /Типові помилки/, /Прогин у попереку/, /порадься з лікарем/]) assert.match(t, re);
  assert.doesNotMatch(t, /Дихання/, 'дихання не вказуємо, доки немає надійного правила');
  await tick(page, 0);
  assert.equal(await page.locator('#sheet details.enote').evaluate(d => d.open), true, 'після підходу не згорнулось');
  // інша вправа — своя примітка (партія 1, 17.12.2026) або жодної, але не від жиму вгору
  await page.locator(`#sheet .exnav [data-jump="${i ? 0 : 1}"]`).click();
  assert.ok(await page.locator('#sheet details.enote').count() <= 1);
  if (await page.locator('#sheet details.enote').count()) assert.doesNotMatch(await page.locator('#sheet details.enote').evaluate(d => d.textContent), /лікоть притиснутий/);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('п.43: вузький екран і великий шрифт — примітка не вилазить за край', async () => {
  for (const width of [320, 360]) {
    const { page, errors, ctx } = await openApp(browser, srv.url, { width, textZoom: 130 });
    await toPress(page);
    await page.locator('#sheet details.enote summary').click();
    await page.evaluate(() => document.fonts.ready);   // міряємо з завантаженим шрифтом (під навантаженням запасний шрифт ширший)
    // ширина батьківського блоку (з великим системним шрифтом емулятор розширює всю шторку — це не від примітки)
    const r = await page.locator('#sheet details.enote').evaluate(d => { const b = d.getBoundingClientRect(), p = d.parentElement.getBoundingClientRect(); return { right: b.right, pr: p.right, sw: d.scrollWidth, cw: d.clientWidth }; });
    assert.ok(r.right <= r.pr + 0.5 && r.sw <= r.cw + 1, `${width} px: ${JSON.stringify(r)}`);
    assert.deepEqual(errors, []);
    await ctx.close();
  }
});

test('п.43 партія 1: примітки для 20 вправ — початок, рух, помилки; без дихання', async () => {
  const { page, errors, ctx } = await openApp(browser, srv.url, { file: '_test.html' });
  const r = await page.evaluate(() => { const ids = ['pushup', 'decline_pushup', 'deep_pushup', 'squat', 'jump_squat', 'lunge', 'glute_bridge', 'superman', 'crunch', 'pike_pushup', 'burpee', 'goblet', 'floor_press', 'row', 'halo', 'suitcase', 'swing', 'snatch', 'windmill', 'twist'];
    return ids.map(id => { const n = __T.NOTE[id]; return [id, !!n && !!n.s && !!n.m && !!n.e && !/дих|вдих|видих/i.test(n.s + n.m + n.e)]; }).filter(x => !x[1]); });
  assert.deepEqual(r, []);
  assert.deepEqual(errors, []); await ctx.close();
});

test('п.43 партія 2: примітка «Як правильно» є для кожної вправи (крім бігу), без дихання', async () => {
  const { page, errors, ctx } = await openApp(browser, srv.url, { file: '_test.html' });
  const r = await page.evaluate(() => Object.keys(__T.EX).filter(e => e !== 'run').filter(e => { const n = __T.NOTE[e]; return !(n && n.s && n.m && n.e) || /дих/i.test(n.s + n.m + n.e); }));
  assert.deepEqual(r, []);
  assert.deepEqual(errors, []); await ctx.close();
});
