// Правила Google Play, які ми зобов’язались виконувати (див. CLAUDE.md, розділ «Google Play»).
// Тест ламається, якщо зміна в коді їх порушує.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { startServer, launch, openApp, text } from './helpers.js';

const root = path.resolve(import.meta.dirname, '..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');
let srv, browser;
before(async () => { srv = await startServer(); browser = await launch(); });
after(async () => { await browser?.close(); srv?.close(); });

test('Play: у застосунку є посилання на політику конфіденційності й медичне застереження', async () => {
  for (const file of ['index.html', 'www/index.html']) {
    const { page, errors, ctx } = await openApp(browser, srv.url, { file, hash: 'set' });
    const a = page.locator('a', { hasText: 'Політика конфіденційності' });
    assert.equal(await a.getAttribute('href'), 'https://daiver1913.github.io/trenuvannya/privacy.html', file);
    const med = await text(page, '#medinfo');
    assert.match(med, /не є медичним виробом/, file);
    assert.match(med, /порадься з лікарем/, file);
    assert.deepEqual(errors, [], file);
    await ctx.close();
  }
});

test('Play: політика конфіденційності містить усе, що вимагає Google', () => {
  const p = read('privacy.html');
  for (const [re, why] of [
    [/<title>[^<]*політика конфіденційності/i, 'назва «політика конфіденційності»'],
    [/Privacy Policy/, 'англійська версія'],
    [/«Тренування»/, 'назва застосунку'],
    [/com\.trenuvannya\.app/, 'ідентифікатор'],
    [/<h2>Безпека<\/h2>/, 'як захищені дані'],
    [/<h2>Видалення даних<\/h2>/, 'видалення даних'],
    [/не є медичним виробом/, 'медичне застереження'],
    [/порадься з лікарем/, 'нагадування звернутися до лікаря'],
    [/not a medical device and does not diagnose, treat, cure or prevent/, 'застереження англійською'],
    [/Health Connect/, 'Health Connect'],
    [/контакт|GitHub Issues/i, 'контакт для питань'],
  ]) assert.match(p, re, why);
  assert.doesNotMatch(p, /\.pdf/i, 'політика — сторінка, не PDF');
});

test('Play: жодного самооновлення в обхід Play і дозволу на встановлення пакетів', () => {
  const files = ['tools/android/setup.py', 'tools/android/java/AppUpdatePlugin.java', '.github/workflows/test.yml', 'capacitor.config.json'];
  for (const f of files) assert.doesNotMatch(read(f), /android\.permission\.REQUEST_INSTALL_PACKAGES|ACTION_INSTALL_PACKAGE|PackageInstaller/, f);
  const setup = read('tools/android/setup.py');
  assert.match(setup, /def play\(\)/, 'режим збірки для Play');
  assert.match(setup, /os\.remove\(plugin\)/, 'у Play-збірці плагін оновлення видаляється');
  const wf = read('.github/workflows/test.yml');
  assert.match(wf, /setup\.py --play/);
  assert.match(wf, /grep -aq AppUpdatePlugin/, 'CI перевіряє, що в AAB немає плагіна оновлення');
  // застосунок не тягне виконуваний код з інтернету: усе вбудовано, CSP без зовнішніх script-src
  const app = read('www/index.html');
  const csp = app.match(/Content-Security-Policy" content="([^"]+)"/)[1];
  assert.doesNotMatch(csp, /script-src[^;]*https?:/, 'скрипти лише вбудовані');
  assert.doesNotMatch(app, /<script[^>]+src="https?:/, 'жодних зовнішніх скриптів');
});
