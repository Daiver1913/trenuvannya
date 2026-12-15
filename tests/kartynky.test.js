// Пункт 44: картинки «початок / кінець» до вправ (Gemini) — на сайті, у збірці з GitHub і (з 15.12.2026, дозвіл Daiver)
// у збірці для Google Play (CI перевіряє, що вони є в AAB). Вправа без картинки — звичайна заглушка. Вигадані дані.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { startServer, launch, openApp, ROOT } from './helpers.js';

let srv, browser;
before(async () => { srv = await startServer(); browser = await launch(); });
after(async () => { await browser?.close(); srv?.close(); });
const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const IDS = fs.readdirSync(path.join(ROOT, 'kartynky')).filter(f => f.endsWith('.webp')).map(f => f.slice(0, -5));
const loaded = loc => loc.evaluate(i => i.complete && i.naturalWidth > 0);

test('п.44: файли картинок — webp, невеликі, для наявних вправ; копіюються в застосунок', async () => {
  assert.ok(IDS.length >= 3, 'є картинки');
  const ex = read('src/js/01-exercises.js');
  for (const id of IDS) {
    assert.match(ex, new RegExp(`\\n${id}:\\{`), `${id}: така вправа є`);
    const size = fs.statSync(path.join(ROOT, 'kartynky', id + '.webp')).size;
    assert.ok(size < 250_000, `${id}: ${size} байт — застосунок не роздувається`);
    assert.ok(fs.existsSync(path.join(ROOT, 'www', 'kartynky', id + '.webp')), `${id}: є у www/`);
  }
  assert.match(read('dist/claude.html'), /const IMG=\{\};/, 'в артефакті Claude картинок немає');
  assert.match(read('index.html'), new RegExp(`const IMG=\\{[^}]*${IDS[0]}:'kartynky/${IDS[0]}\\.webp'`), 'на сайті є');
});

test('п.44: у збірці для Google Play картинки теж є (дозвіл Daiver 15.12.2026; setup.py --play їх не прибирає, CI перевіряє AAB)', () => {
  const setup = read('tools/android/setup.py');
  const play = setup.slice(setup.indexOf('def play()'), setup.indexOf('def main()'));
  assert.doesNotMatch(play, /kartynky/, 'setup.py --play картинки не чіпає');
  const wf = read('.github/workflows/test.yml');
  assert.match(wf, /if ! unzip -l "play\/trenuvannya-\$\{\{ github\.run_number \}\}\.aab" \| grep -q 'assets\/public\/kartynky\/'/);
  assert.ok(wf.indexOf('setup.py --play') < wf.indexOf("assets/public/kartynky/"), 'перевірка — після збирання AAB');
  assert.match(wf, /cp -r [^\n]*\bkartynky\b[^\n]*_site\//, 'на сайт картинки теж копіюються');
});

test('п.44: на екрані вправи й у бібліотеці — картинка; вправа без картинки — заглушка', async () => {
  const { page, errors, csp, ctx } = await openApp(browser, srv.url, { hash: 'lib', width: 390 });
  const card = page.locator(`#app .card[data-info="${IDS[0]}"] img.exi`);
  await card.scrollIntoViewIfNeeded();
  await page.waitForFunction(id => { const i = document.querySelector(`#app .card[data-info="${id}"] img.exi`); return i && i.complete && i.naturalWidth > 0; }, IDS[0]);
  await page.locator(`#app .card[data-info="${IDS[0]}"]`).click();
  const img = page.locator('#sheet .media.mimg img.exi');
  await img.waitFor();
  await page.waitForFunction(() => { const i = document.querySelector('#sheet .media img.exi'); return i && i.complete && i.naturalWidth > 0; });
  assert.ok(await loaded(img), 'картинка завантажилась');
  const box = await page.locator('#sheet .media.mimg').boundingBox();
  assert.ok(Math.abs(box.width - box.height) < 2, 'квадратна, як сама картинка — нічого не обрізано');
  assert.ok(box.width <= 300, 'п.62: плитка менша за ширину екрана');
  const fit = await img.evaluate(i => getComputedStyle(i).objectFit);
  assert.equal(fit, 'contain', 'людину не обрізано');
  await page.locator('#sheet [data-close]').click();
  await page.locator('#app .card[data-info="windmill"]').click();
  if (!IDS.includes('windmill')) {
    assert.equal(await page.locator('#sheet .media img').count(), 0);
    assert.equal(await page.locator('#sheet .media .nov').count(), 1, 'без картинки — заглушка');
  }
  assert.deepEqual(errors, []); assert.deepEqual(csp, []);
  await ctx.close();
});

test('п.44: файлу картинки немає (як у збірці для Play) — заглушка замість зламаної картинки', async () => {
  const { page, errors, ctx } = await openApp(browser, srv.url, { hash: 'lib', width: 390 });
  await page.route('**/kartynky/**', r => r.fulfill({ status: 404, body: '' }));
  await page.evaluate(() => { location.hash = 'train'; });
  await page.evaluate(() => { location.hash = 'lib'; });
  await page.locator(`#app .card[data-info="${IDS[0]}"]`).scrollIntoViewIfNeeded();
  await page.waitForFunction(id => !document.querySelector(`#app .card[data-info="${id}"] img.exi`) && document.querySelector(`#app .card[data-info="${id}"] .nov`), IDS[0]);
  await page.locator(`#app .card[data-info="${IDS[0]}"]`).click();
  await page.waitForFunction(() => document.querySelector('#sheet .media .nov') && !document.querySelector('#sheet .media img'));
  assert.equal(await page.locator('#sheet .media.mimg').count(), 0, 'рамка знову звичайна');
  assert.match(await page.locator('#sheet .media .nov').innerText(), /скоро/);
  assert.deepEqual(errors, []);
  await ctx.close();
});
