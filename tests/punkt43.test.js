// Пункт 43 (ZAVDANNYA.md): пробна примітка «Як правильно» біля назви вправи — поки лише для жиму вгору. Вигадані дані.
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
  // інша вправа — примітки поки немає
  await page.locator(`#sheet .exnav [data-jump="${i ? 0 : 1}"]`).click();
  assert.equal(await page.locator('#sheet details.enote').count(), 0);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('п.43: вузький екран і великий шрифт — примітка не вилазить за край', async () => {
  for (const width of [320, 360]) {
    const { page, errors, ctx } = await openApp(browser, srv.url, { width, textZoom: 130 });
    await toPress(page);
    await page.locator('#sheet details.enote summary').click();
    // ширина батьківського блоку (з великим системним шрифтом емулятор розширює всю шторку — це не від примітки)
    const r = await page.locator('#sheet details.enote').evaluate(d => { const b = d.getBoundingClientRect(), p = d.parentElement.getBoundingClientRect(); return { right: b.right, pr: p.right, sw: d.scrollWidth, cw: d.clientWidth }; });
    assert.ok(r.right <= r.pr + 0.5 && r.sw <= r.cw + 1, `${width} px: ${JSON.stringify(r)}`);
    assert.deepEqual(errors, []);
    await ctx.close();
  }
});
