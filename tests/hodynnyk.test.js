// Пункт 26 (ZAVDANNYA.md, 13.12.2026), попередній показ: годинник через Health Connect і пульсометр по Bluetooth.
// Плагіни «Health» і «BluetoothLe» — вигадані (tests/fixtures/health.js), дані — вигадані.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { startServer, launch, openApp, hist, text, ROOT } from './helpers.js';
import { makeHistory } from './fixtures/history.js';
import { makeHealth, FAKE_DEVICES } from './fixtures/health.js';

let srv, browser;
before(async () => { srv = await startServer(); browser = await launch(); });
after(async () => { await browser?.close(); srv?.close(); });

const ALL = ['HeartRate', 'RestingHeartRate', 'SleepSession', 'Steps', 'TotalCaloriesBurned', 'ActiveCaloriesBurned', 'ExerciseSession', 'Distance'];
const BLE = [{ deviceId: 'A1:B2:C3:00:11:22', name: 'Polar H10 A1B2C3', rssi: -58 }, { deviceId: '4D:5E:00:33:44:55', name: 'HRM-Pro 4D5E', rssi: -71 }];
const PROF = { name: 'Тест', bkr: 'off', upd: 'off', sex: 'm', born: '1990', bw: [{ t: Date.parse('2026-12-01T09:00:00+02:00'), kg: 80 }] };
const RUN_S = Date.parse('2026-12-10T07:00:00+02:00');
// застосунок Android з вигаданими плагінами; watch — годинник уже підключено (налаштування в localStorage)
async function app({ hash = 'dev', cfg = {}, watch = false, history = makeHistory(), extra = null } = {}) {
  const seed = ([w, x]) => { if (sessionStorage.getItem('__w')) return; sessionStorage.setItem('__w', 1);
    if (w) localStorage.setItem('gym2.watch', JSON.stringify(w)); for (const [k, v] of Object.entries(x || {})) localStorage.setItem(k, JSON.stringify(v)); };
  const o = await openApp(browser, srv.url, { file: 'www/index.html', hash, history, profile: PROF,
    init: [FAKE_DEVICES, { data: makeHealth(), ble: BLE, bpm: 72, ...(watch ? { granted: ALL } : {}), ...cfg }] });
  if (watch || extra) { await o.ctx.addInitScript(seed, [watch ? { on: true, at: 1, granted: ALL, ...(watch === true ? {} : watch) } : null, extra]); await o.page.reload(); await o.page.waitForSelector('#app .topbar, #app .top'); }
  return o;
}
const calls = (page, plugin) => page.evaluate(p => window.__calls.filter(c => !p || c.plugin === p), plugin);

test('сайт: «Пристрої» — годинник не підключено, є «Додати пристрій» і запасний імпорт файлу', async () => {
  const { page, errors, ctx } = await openApp(browser, srv.url, { hash: 'dev' });
  const t = await text(page, '#app');
  assert.match(t, /Мої пристрої/); assert.match(t, /Годинник \(Health Connect\)/);
  assert.match(t, /Пряме підключення працює в Android-застосунку/);
  assert.equal(await page.locator('#hcfile').count(), 1, 'імпорт файлу експорту лишився');
  await page.locator('[data-addev]').click();
  assert.match(await text(page, '#sheet'), /Годинник OnePlus напряму по Bluetooth сторонні застосунки не підключають/);
  await page.locator('#sheet [data-addk="hc"]').click();
  assert.match(await text(page, '#sheet'), /На сайті Health Connect недоступний/);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('годинник: спершу наше пояснення й згода, лише потім системний запит Health Connect (лише читання)', async () => {
  const { page, errors, csp, ctx } = await app();
  assert.match(await text(page, '#app'), /Не підключено/);
  await page.locator('[data-addk="hc"]').first().click();
  await page.waitForSelector('#sheet [data-hcallow]');
  const why = await text(page, '#sheet');
  assert.match(why, /Дані лишаються лише на цьому телефоні/);
  assert.match(why, /нічого не передає в інтернет, не записує в Health Connect/);
  assert.match(why, /Відновлення[\s\S]*Калорії[\s\S]*Пробіжки/);
  assert.equal((await calls(page, 'Health')).filter(c => c.method === 'request').length, 0, 'до «Дозволити» системного запиту немає');
  // «Не зараз» — нічого не запитано, не підключено
  await page.locator('#sheet [data-addclose]').click();
  assert.equal((await calls(page, 'Health')).filter(c => c.method === 'request').length, 0);
  assert.equal(await page.evaluate(() => JSON.parse(localStorage.getItem('gym2.watch') || '{}').on || false), false);
  // «Назад» на телефоні в поясненні — теж не згода
  await page.locator('[data-addk="hc"]').first().click(); await page.waitForSelector('#sheet [data-hcallow]');
  await page.evaluate(() => window.__fire('App|backButton'));
  assert.equal(await page.locator('#sheet [data-hcallow]').count(), 0);
  assert.equal((await calls(page, 'Health')).filter(c => c.method === 'request').length, 0);
  await page.locator('#sheet [data-addback]').click();
  // вимикаю «Сон» і дозволяю
  await page.locator('[data-addk="hc"]').first().click(); await page.waitForSelector('#sheet [data-hcallow]');
  await page.locator('#sheet [data-auuse="sleep"]').click();
  await page.locator('#sheet [data-hcallow]').click();
  await page.waitForSelector('#sheet .dvok');
  assert.match(await text(page, '#sheet'), /OnePlus Watch підключено[\s\S]*остання синхронізація сьогодні о 12:00[\s\S]*Перевір, що в OHealth увімкнено синхронізацію з Health Connect/);
  const req = (await calls(page, 'Health')).filter(c => c.method === 'request');
  assert.equal(req.length, 1);
  assert.ok(!req[0].options.read.includes('SleepSession'), 'вимкнений вид даних не запитується');
  for (const t of req[0].options.read) assert.ok(ALL.includes(t), 'лише дозволені типи: ' + t);
  const all = await calls(page, 'Health');
  assert.ok(all.every(c => ['status', 'permissions', 'request', 'read'].includes(c.method)), 'лише читання: ' + all.map(c => c.method));
  assert.ok(!all.some(c => c.method === 'read' && c.options.type === 'SleepSession'), 'сон не читається');
  await page.locator('#sheet [data-addclose]').click();
  const t = await text(page, '#app');
  assert.match(t, /OnePlus Watch[\s\S]*синхронізовано сьогодні о 12:00[\s\S]*Підключено/);
  assert.match(t, /Остання синхронізація: сьогодні о 12:00/);
  assert.deepEqual(errors, []); assert.deepEqual(csp, []);
  await ctx.close();
});

test('годинник: Health Connect не встановлено — лише відкриває сторінку в Google Play', async () => {
  const { page, errors, ctx } = await app({ cfg: { status: 'none' } });
  await page.locator('[data-addev]').click(); await page.locator('#sheet [data-addk="hc"]').click();
  await page.waitForSelector('#sheet [data-hcinst]');
  assert.match(await text(page, '#sheet'), /Health Connect не встановлено/);
  await page.locator('#sheet [data-hcinst]').click();
  const h = await calls(page, 'Health');
  assert.ok(h.some(c => c.method === 'openStore'));
  assert.ok(!h.some(c => c.method === 'request'));
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('годинник: дозвіл не надано — нічого не читається, можна спробувати ще', async () => {
  const { page, errors, ctx } = await app({ cfg: { deny: true } });
  await page.locator('[data-addk="hc"]').first().click(); await page.locator('#sheet [data-hcallow]').click();
  await page.waitForSelector('#sheet :text("Дозволу не надано")');
  assert.ok(!(await calls(page, 'Health')).some(c => c.method === 'read'));
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('головний екран: сон і пульс у спокої з годинника; відсотки відновлення ті самі', async () => {
  const plain = await app({ hash: 'train' });
  const pick0 = await text(plain.page, '.pick');
  await plain.ctx.close();
  const { page, errors, ctx } = await app({ hash: 'train', watch: true });
  await page.waitForSelector('.dvnight');
  assert.match(await text(page, '.dvnight'), /Сон 6 год 40 хв · Пульс у спокої 58 \(\+4 від звичного\)/);
  assert.match(await text(page, '.dvnight'), /у відсоток відновлення поки не входить/);
  assert.equal(await text(page, '.pick'), pick0, 'алгоритм відновлення не змінився');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('пробіжка з годинника: одним дотиком, з пульсом і калоріями, без дубля', async () => {
  const { page, errors, ctx } = await app({ hash: 'train', watch: true });
  await page.waitForSelector('.dvrun');
  assert.match(await text(page, '.dvrun'), /Пробіжка з годинника: 10,0 км · 1:02:00 — додати\?/);
  const n0 = (await hist(page)).length;
  await page.locator('[data-wrun]').click();
  await page.waitForSelector('#sheet #wdone .dvdone');
  const sh = await text(page, '#sheet');
  assert.match(sh, /Зроблено/); assert.match(sh, /1:02:00/);
  assert.match(sh, /Пульс\s*150\s*сер\.\s*макс 1\d\d/); assert.match(sh, /640\s*ккал/);
  assert.doesNotMatch(sh, /≈\s*\d+\s*ккал/, 'є калорії з годинника — оцінки за формулою немає, лише одне число');
  const w = (await hist(page)).find(x => x.id === 'h' + RUN_S);
  assert.equal(w.run.km, 10); assert.equal(w.run.sec, 3720); assert.equal(w.run.hr, 150); assert.ok(w.run.hrmax > 150);
  assert.equal(w.wkcal, 640); assert.equal(w.src, 'hc'); assert.equal(w.app, 'OHealth');
  await page.locator('#sheet [data-close]').click();
  assert.equal(await page.locator('.dvrun').count(), 0, 'пропозиція зникла');
  await page.reload(); await page.waitForSelector('.dvnight');
  assert.equal(await page.locator('.dvrun').count(), 0, 'після перезапуску не пропонується знову');
  assert.equal((await hist(page)).length, n0 + 1, 'рівно один запис');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('пробіжка з годинника: не пропонується, якщо біг цього дня вже записано; «Ні» — більше не питає', async () => {
  const fin = Date.parse('2026-12-10T08:05:00+02:00');
  const mine = { id: 'a' + fin, title: 'Біг', day: 'R', started: fin - 3700e3, finished: fin, dur: 3700, volume: 0, ex: [], run: { km: 10, sec: 3700, hr: null } };
  const a = await app({ hash: 'train', watch: true, history: [mine, ...makeHistory()] });
  await a.page.waitForSelector('.dvnight');
  assert.equal(await a.page.locator('.dvrun').count(), 0);
  await a.ctx.close();
  const { page, errors, ctx } = await app({ hash: 'train', watch: true });
  await page.waitForSelector('.dvrun'); await page.locator('[data-wrunno]').click();
  assert.equal(await page.locator('.dvrun').count(), 0);
  await page.reload(); await page.waitForSelector('.dvnight');
  assert.equal(await page.locator('.dvrun').count(), 0);
  // і в самій пробіжці (вкладка «Біг») пропонується одним дотиком замість ручного введення
  await page.evaluate(() => { const w = JSON.parse(localStorage.getItem('gym2.watch')); w.skip = []; localStorage.setItem('gym2.watch', JSON.stringify(w)); });
  await page.reload(); await page.waitForSelector('.dvrun');
  await page.locator('[data-pick="R"]').click(); await page.locator('[data-start="R"]').first().click();
  assert.match(await text(page, '#sheet'), /Пробіжка з годинника: 10,0 км · 1:02:00 — додати\?[\s\S]*ПОЧАТИ БІГ/);
  await page.locator('#sheet [data-wrun]').click(); await page.waitForSelector('#sheet #wdone .dvdone');
  assert.equal(await page.evaluate(() => localStorage.getItem('gym2.sess')), 'null', 'ручну пробіжку закрито');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('після силової програми: пульс (сер./макс) і калорії з годинника, аналіз — за ними', async () => {
  const st = Date.parse('2026-12-10T11:10:00+02:00');
  const sess = { day: 'A', started: st, idx: 0, ex: [['decline_pushup', 4], ['floor_press', 6], ['oh_ext', 6], ['calf_shrug', 4], ['deadlift', 4]].map(([id, n], i) => ({ id, sets: Array.from({ length: n }, (_, k) => ({ w: 16, k: '16', r: 10, done: true, at: st + (i * 600 + k * 100 + 60) * 1000 })) })) };
  const { page, errors, ctx } = await app({ hash: 'train', watch: true, extra: { 'gym2.sess': sess } });
  await page.locator('[data-pick="A"]').click(); await page.locator('[data-start="A"]').first().click();
  await page.locator('#sheet [data-finish]').first().click();
  await page.waitForSelector('#sheet #wdone .dvdone');
  assert.match(await text(page, '#wdone'), /Пульс\s*1\d\d\s*сер\.\s*макс 1\d\d[\s\S]*412\s*ккал/);
  assert.match(await text(page, '#finins'), /Спалено\s*412\s*ккал\s*з годинника/);
  const w = (await hist(page)).find(x => x.finished === Date.parse('2026-12-10T12:00:00+02:00'));
  assert.equal(w.wkcal, 412); assert.ok(w.hr.length >= 2 * 250, 'пульс за всю програму, не частіше ніж раз на 10 с');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('Статистика: кроки й калорії за день; вимкнений вид даних не читається', async () => {
  const { page, errors, ctx } = await app({ hash: 'stats', watch: true });
  await page.waitForSelector('.dvday');
  assert.match(await text(page, '.dvday'), /8\s412\s*кроків[\s\S]*1\s486\s*ккал/);
  await page.locator('.tab', { hasText: 'Пристрої' }).click();
  await page.locator('[data-wuse="sleep"]').click();
  await page.evaluate(() => { window.__calls.length = 0; });
  await page.locator('[data-wsync]').click();
  await page.waitForFunction(() => window.__calls.some(c => c.options.type === 'Steps'));
  assert.ok(!(await calls(page, 'Health')).some(c => c.options.type === 'SleepSession'));
  await page.locator('.tab', { hasText: 'Тренування' }).click();
  const n = await text(page, '.dvnight');
  assert.doesNotMatch(n, /Сон/); assert.match(n, /Пульс у спокої 58/);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('пульсометр Bluetooth: пояснення → пошук → підключено; на тренуванні під’єднується сам; «Забути»', async () => {
  const { page, errors, ctx } = await app();
  await page.locator('[data-addev]').click(); await page.locator('#sheet [data-addk="bt"]').click();
  const why = await text(page, '#sheet');
  assert.match(why, /«Пристрої поблизу»/); assert.match(why, /Геолокацію застосунок не запитує/);
  assert.equal((await calls(page, 'BluetoothLe')).length, 0, 'до згоди нічого не запитано');
  await page.locator('#sheet [data-btallow]').click();
  const init = (await calls(page, 'BluetoothLe'))[0];
  assert.equal(init.method, 'initialize'); assert.equal(init.options.androidNeverForLocation, true);
  assert.match(await text(page, '#sheet'), /Шукаю пристрої/);
  await page.waitForSelector('#sheet [data-btpick]:nth-child(2)');
  assert.match(await text(page, '#sheet'), /Polar H10 A1B2C3[\s\S]*HRM-Pro 4D5E/);
  const scan = (await calls(page, 'BluetoothLe')).find(c => c.method === 'requestLEScan');
  assert.deepEqual(scan.options.services, ['0000180d-0000-1000-8000-00805f9b34fb'], 'шукаються лише пульсометри');
  await page.locator('#sheet [data-btpick]').first().click();
  await page.waitForFunction(() => /Підключено · пульс 72/.test(document.querySelector('#sheet').innerText));
  assert.deepEqual(await page.evaluate(() => JSON.parse(localStorage.getItem('gym2.devs')).bt.id), 'A1:B2:C3:00:11:22');
  await page.locator('#sheet [data-addclose]').click();
  assert.match(await text(page, '#app'), /Polar H10 A1B2C3[\s\S]*пульс 72[\s\S]*Підключено/);
  // зв'язок зник — «немає зв’язку»
  await page.evaluate(() => window.__fire('BluetoothLe|disconnected|A1:B2:C3:00:11:22'));
  assert.match(await text(page, '#app'), /Немає зв’язку/);
  // після перезапуску: початок тренування сам під'єднує запам'ятований пристрій
  await page.reload(); await page.waitForSelector('#app .topbar');
  assert.match(await text(page, '#app'), /підключиться на початку тренування/);
  await page.locator('.tab', { hasText: 'Тренування' }).click();
  await page.locator('[data-pick="A"]').click(); await page.locator('[data-start="A"]').first().click();
  await page.waitForSelector('#sheet .btchip.on');
  assert.ok((await calls(page, 'BluetoothLe')).some(c => c.method === 'connect' && c.options.deviceId === 'A1:B2:C3:00:11:22'));
  await page.waitForFunction(() => /♥ 72/.test(document.querySelector('#sheet .btchip').innerText), null, { timeout: 5000 });
  await page.locator('#sheet [data-pause]').click();
  await page.locator('.tab', { hasText: 'Пристрої' }).click();
  await page.locator('[data-btforget]').click(); await page.locator('[data-btforget]').click();
  assert.equal(await page.evaluate(() => JSON.parse(localStorage.getItem('gym2.devs')).bt), undefined);
  assert.doesNotMatch(await text(page, '#app'), /Polar H10/);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('пульсометр на Android 11 і старіших: без геолокації пошук неможливий — зрозуміле пояснення', async () => {
  // так відповідає Capacitor, коли дозволу немає в маніфесті (setup.py прибирає ACCESS_*_LOCATION з плагіна Bluetooth)
  const err = 'Missing the following permissions in AndroidManifest.xml:\nandroid.permission.ACCESS_COARSE_LOCATION\nandroid.permission.ACCESS_FINE_LOCATION\n';
  const { page, errors, ctx } = await app({ cfg: { bleInitErr: err } });
  await page.locator('[data-addev]').click(); await page.locator('#sheet [data-addk="bt"]').click();
  await page.locator('#sheet [data-btallow]').click();
  await page.waitForFunction(() => /Android 11 і старіших/.test(document.querySelector('#sheet').innerText));
  const t = await text(page, '#sheet');
  assert.match(t, /застосунок його не запитує/); assert.match(t, /Android 12 і новіших/);
  assert.ok(!(await calls(page, 'BluetoothLe')).some(c => c.method === 'requestLEScan'), 'пошук не почався');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('резервна копія зберігає пульс і калорії з годинника', async () => {
  const { page, ctx } = await openApp(browser, srv.url, { file: '_test.html' });
  const r = await page.evaluate(() => window.__T.SAN({ workouts: [
    { id: 'h1', title: 'Біг', day: 'R', started: 1796875200000, finished: 1796878920000, dur: 3720, volume: 0, ex: [], src: 'hc', app: 'OHealth', wkcal: 640, run: { km: 10, sec: 3720, hr: 150, hrmax: 168 } },
    { id: 'h2', title: 'Біг', day: 'R', started: 1796875200000, finished: 1796878920000, dur: 3720, volume: 0, ex: [], wkcal: 'x<img>', run: { km: 10, sec: 3720, hr: 150, hrmax: 999 } }] }).workouts);
  assert.equal(r[0].wkcal, 640); assert.equal(r[0].run.hrmax, 168);
  assert.equal(r[1].wkcal, undefined); assert.equal(r[1].run.hrmax, undefined);
  await ctx.close();
});

test('Play: годинник лише читає Health Connect; плагін Bluetooth без геолокації; нічого не відправляється', () => {
  const src = fs.readFileSync(path.join(ROOT, 'src/js/00-platform.js'), 'utf8');
  assert.match(src, /androidNeverForLocation:true/);
  assert.doesNotMatch(src, /nat\('Health','(insert|write|update|delete)/i);
  const dev = fs.readFileSync(path.join(ROOT, 'src/js/17-devices.js'), 'utf8');
  assert.doesNotMatch(dev, /fetch\(|XMLHttpRequest|sendBeacon|https?:\/\//, 'жодних запитів у мережу');
  const p = fs.readFileSync(path.join(ROOT, 'privacy.html'), 'utf8');
  assert.match(p, /лише читає/); assert.match(p, /Пристрої поблизу/);
});
