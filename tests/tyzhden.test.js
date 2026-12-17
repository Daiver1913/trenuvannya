// Пункт 91 (Daiver, 16.12.2026): скрізь, де є пара «тиждень + місяць», — спершу тиждень, потім місяць.
// Пункт 90 (Daiver, 16.12.2026): у картці вправи немає блоку «Моя статистика» (дані лишаються в історії й «Рекордах»). Вигадані дані.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer, launch, openApp } from './helpers.js';

let srv, browser;
before(async () => { srv = await startServer(); browser = await launch(); });
after(async () => { await browser?.close(); srv?.close(); });

// обидві позиції — за один вимір (раніше міряли по черзі, а екран між вимірами ще домальовувався — тест іноді падав на 1100 px)
const before_ = async (page, sel, a, b, w) => {
  await page.locator(sel, { hasText: a }).first().waitFor(); await page.locator(sel, { hasText: b }).first().waitFor();
  await page.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));
  const ok = await page.evaluate(([sel, a, b]) => {
    const f = t => [...document.querySelectorAll(sel)].find(e => e.textContent.includes(t)).getBoundingClientRect();
    const A = f(a), B = f(b); return A.top < B.top || (A.top === B.top && A.left < B.left);
  }, [sel, a, b]);
  assert.ok(ok, `${w}: «${a}» перед «${b}»`);
};

test('п.91: тиждень перед місяцем — «Статистика» (обсяг, план, кардіо) і «Тренування» (кола)', async () => {
  for (const width of [390, 1100]) {
    const { page, errors, ctx } = await openApp(browser, srv.url, { hash: 'stats', width });
    await before_(page, '#app h3', 'Обсяг за тиждень', 'Тренувань за місяць', width);
    await before_(page, '#app .kplan .tag, #app .kplan b, #app .kplan span', 'Цього тижня', 'Цього місяця', width);
    await before_(page, '#app .kcard .prow span', 'Тиждень', 'Місяць', width);
    await page.locator('.tab', { hasText: 'Тренування' }).click();
    await before_(page, '#app .tag', 'Силові цього тижня', 'Силові за місяць', width);
    assert.deepEqual(errors, []);
    await ctx.close();
  }
});

test('п.90: картка вправи — без «Моя статистика»; рекорди лишаються у «Статистиці»', async () => {
  const { page, errors, ctx } = await openApp(browser, srv.url, { hash: 'lib' });
  await page.locator('#app .card[data-info="floor_press"]').click();
  assert.match(await page.locator('#sheet h1').innerText(), /Жим/);
  const t = await page.locator('#sheet').innerText();
  assert.doesNotMatch(t, /Моя статистика|Тренувань з цією вправою|Найкращий підхід за пів року/);
  await page.locator('#sheet [data-close]').click();
  await page.locator('.tab', { hasText: 'Статистика' }).click();
  assert.ok(await page.locator('#app h3', { hasText: 'Рекорди' }).count(), 'рекорди на місці');
  assert.deepEqual(errors, []);
  await ctx.close();
});
