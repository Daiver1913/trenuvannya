// Пункти 58 і 61: вибір ваги — панель відпочинку не закриває плитки; гантельна вправа — лише гантелі;
// будь-яку вагу (напр. 12 кг) можна ввести вручну, вона запам'ятовується в «Моє обладнання». Вигадані дані.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer, launch, openApp, tickOnly } from './helpers.js';

let srv, browser;
before(async () => { srv = await startServer(); browser = await launch(); });
after(async () => { await browser?.close(); srv?.close(); });

async function wristSession(page) {
  await page.locator('[data-pick="C"]').click();
  await page.locator('.hero [data-start]').click();
  const i = await page.evaluate(() => [...document.querySelectorAll('#sheet .exnav [data-jump]')].findIndex(b => /зап’ястя/.test(b.textContent)));
  await page.locator(`#sheet .exnav [data-jump="${i}"]`).click();
  await page.locator('#sheet [data-wp="0"]').waitFor();
}

test('п.58: під час відпочинку вибір ваги доступний — панель відпочинку схована, таймер іде', async () => {
  const { page, errors, ctx } = await openApp(browser, srv.url, { history: [], width: 390 });
  await wristSession(page);
  await tickOnly(page, 0);
  await page.locator('#rest:not([hidden])').waitFor();
  await page.locator('#sheet [data-wp="1"]').click();
  await page.locator('#sheet .wpanel').waitFor();
  assert.equal(await page.locator('#rest').isVisible(), false, 'відпочинок не перекриває панель ваги');
  const hit = await page.evaluate(() => { document.querySelectorAll('#sheet .wpanel details').forEach(d => { d.open = true; }); return [...document.querySelectorAll('#sheet .wpanel .wt')].every(b => { b.scrollIntoView({ block: 'nearest' }); const r = b.getBoundingClientRect(), e = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return e && b.contains(e); }); });   // п.111: «Усе обладнання» розгорнуто
  assert.ok(hit, 'кожну плитку ваги можна натиснути');
  const low = await page.evaluate(() => { const p = document.querySelector('#sheet .wpanel'), r = p.getBoundingClientRect(), n = document.querySelector('.nbar').getBoundingClientRect(); return { pb: r.bottom, nt: n.top }; });
  assert.ok(low.nt >= low.pb - 1, `смуга внизу не закриває низ панелі ваги: ${JSON.stringify(low)}`);
  await page.locator('#sheet .wpanel .wt').first().click();
  await page.locator('#rest:not([hidden])').waitFor();
  assert.ok(await page.locator('#rest').isVisible(), 'після вибору — відпочинок знову видно (таймер не скинувся)');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('п.61: гантельна вправа — лише гантелі; «Інша вага» 12,5 кг вибирається й запам’ятовується', async () => {
  const { page, errors, ctx } = await openApp(browser, srv.url, { history: [], width: 390 });
  await wristSession(page);
  await page.locator('#sheet [data-wp="0"]').click();
  const subs = await page.locator('#sheet .wpanel .wt span').allInnerTexts();
  assert.ok(subs.length >= 1 && subs.every(t => t === 'гантеля'), 'гир у списку немає: ' + subs.join(', '));
  assert.equal(await page.locator('#wox').getAttribute('inputmode'), 'decimal', 'цифрова клавіатура з комою');
  await page.locator('#wox').fill('500');
  await page.locator('#sheet [data-wox="0"]').click();
  assert.match(await page.locator('#toast').innerText(), /від 0.5 до 100 кг/);
  await page.locator('#wox').fill('12,5');
  await page.locator('#wox').press('Enter');
  await page.locator('#sheet .wpanel').waitFor({ state: 'detached' });
  assert.equal((await page.locator('#sheet [data-wp="0"]').innerText()).trim(), '12.5 кг');
  assert.ok((await page.evaluate(() => JSON.parse(localStorage.getItem('gym2.prof')).db)).includes(12.5), 'нова вага — у наборі гантель');
  await page.locator('#sheet [data-wp="1"]').click();
  assert.ok((await page.locator('#sheet .wpanel .wt b').allInnerTexts()).some(t => /^12\.5/.test(t)), 'тепер 12.5 кг — серед плиток');
  assert.equal(await page.locator('#sheet input[data-r="0"]').getAttribute('inputmode'), 'numeric', 'повтори — цифрова клавіатура');
  assert.deepEqual(errors, []);
  await ctx.close();
});
