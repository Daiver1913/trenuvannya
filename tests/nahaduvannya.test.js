// Пункт 68: різниця часу словами («на 12 хв і 23 с швидше, ніж минулого разу»); завеликий минулий час — не порівнюємо;
// нагадування в телефон, якщо програма триває довше, ніж зазвичай. Вигадані дані.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer, launch, openApp, tickOnly } from './helpers.js';

let srv, browser;
before(async () => { srv = await startServer(); browser = await launch(); });
after(async () => { await browser?.close(); srv?.close(); });
const NOW = '2026-12-10T12:00:00+02:00', T = Date.parse(NOW);
const C = (id, daysAgo, dur) => { const f = T - daysAgo * 864e5; return { id, title: 'Прес, передпліччя, ноги', day: 'C', started: f - dur * 1000, finished: f, dur, volume: 500,
  ex: [{ id: 'windmill', sets: [{ w: 16, k: '16', r: 8, at: f - dur * 1000 + 60e3 }] }] }; };

const FAKE = () => {
  window.__calls = [];
  window.Capacitor = { getPlatform: () => 'android', PluginHeaders: [{ name: 'LocalNotifications', methods: [] }],
    nativePromise: (plugin, method, o) => { window.__calls.push({ plugin, method, o: JSON.parse(JSON.stringify(o || {})) });
      if (method === 'checkPermissions') return Promise.resolve({ display: 'prompt' });
      if (method === 'requestPermissions') return Promise.resolve({ display: 'granted' });
      return Promise.resolve({}); } };
};
const ntf = page => page.evaluate(() => window.__calls.filter(c => c.plugin === 'LocalNotifications'));
async function finish(page) {
  await tickOnly(page, 0);
  const f = page.locator('#sheet [data-finish]').last(); await f.click();
  if (await page.locator('#sheet [data-finish]').count()) await page.locator('#sheet [data-finish]').last().click();
  await page.waitForSelector('#sheet :text("Зроблено")');
}

test('п.68: програма довша, ніж зазвичай — нагадування в телефон; дозвіл питаємо раз; після «Завершити» — скасовано', async () => {
  const { page, errors, ctx } = await openApp(browser, srv.url, { file: 'www/index.html', now: NOW, init: [FAKE], history: [C('c1', 2, 2400), C('c2', 5, 2700), C('c3', 9, 2100)] });
  await page.locator('[data-pick="C"]').click(); await page.locator('.hero [data-start]').click();
  await page.waitForFunction(() => window.__calls.some(c => c.method === 'schedule' && c.o.notifications[0].id === 6801));
  const c = await ntf(page);
  assert.deepEqual(c.slice(0, 2).map(x => x.method), ['checkPermissions', 'requestPermissions'], 'дозвіл — на початку першої програми');
  const s = c.filter(x => x.method === 'schedule').map(x => x.o.notifications[0]).filter(n => n.id === 6801).pop();
  // звичний час — медіана 40 хв; нагадування — через max(40×1,3; 40 + 15) = 55 хв
  assert.equal(Date.parse(s.schedule.at) - T, 55 * 60e3);
  assert.equal(s.smallIcon, 'ic_stat_trenuvannya'); assert.ok(s.schedule.allowWhileIdle);
  assert.equal(s.isExactNotification, false, 'не точний будильник — без системного екрана «Будильники й нагадування» (Android 12+)');
  assert.match(s.title, /Програма ще не завершена/); assert.match(s.body, /довше, ніж зазвичай[\s\S]*«Завершити»/);
  const s2 = c.filter(x => x.method === 'schedule').map(x => x.o.notifications[0]).find(n => n.id === 6802);
  assert.equal(Date.parse(s2.schedule.at) - T, 115 * 60e3, 'друге — ще через годину');
  await finish(page);
  const cn = (await ntf(page)).filter(x => x.method === 'cancel').pop();
  assert.deepEqual(cn.o.notifications.map(n => n.id), [6801, 6802], 'після «Завершити» нагадувань немає');
  await page.locator('#sheet [data-close]').first().click().catch(() => {});
  await page.evaluate(() => { window.__calls = []; });
  await page.locator('[data-pick="A"]').click(); await page.locator('.hero [data-start]').click();
  await page.waitForFunction(() => window.__calls.some(c => c.method === 'schedule'));
  assert.equal((await ntf(page)).filter(x => /Permissions/.test(x.method)).length, 0, 'вдруге дозвіл не питаємо');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('п.68: «Зроблено» — «на … швидше, ніж минулого разу»; минулого разу 4 год — «неточний»', async () => {
  for (const [dur, re] of [[2400, /Час на (\d+ хв)?( і )?(\d+ с)? ?швидше, ніж минулого разу/], [4 * 3600, /Час — минулого разу неточний/]]) {
    const { page, errors, ctx } = await openApp(browser, srv.url, { now: NOW, history: [C('c1', 2, dur)] });
    await page.locator('[data-pick="C"]').click(); await page.locator('.hero [data-start]').click();
    await finish(page);
    const t = (await page.locator('#sheet').innerText()).replace(/\s+/g, ' ');
    assert.match(t, re, String(dur));
    assert.doesNotMatch(t, /Час [−+]\d/, 'без голого «−2:12:23»');
    // «Загальний час» на «Зроблено» — теж словами (саме тут було «−2:12:23»)
    assert.match(t, dur === 2400 ? /Загальний час \d+:\d\d минулого разу 40:00 · на \d+ хв( і \d+ с)? швидше/ : /Загальний час \d+:\d\d минулого разу 4:00:00 · неточно/, 'загальний час');
    assert.doesNotMatch(t, /минулого разу [\d:]+ · [−+]\d/);
    assert.deepEqual(errors, []);
    await ctx.close();
  }
});
