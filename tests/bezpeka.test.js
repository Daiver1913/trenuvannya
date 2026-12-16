// Безпека (аудит): service worker кешує лише сам застосунок; у збірках для людей немає посилань на інструменти розробки;
// оновлення — лише з адрес релізів цього репозиторію; ключ підпису — лише для main. Очищення даних Health Connect — у app.test.js.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { startServer, launch, openApp, ROOT } from './helpers.js';

let srv, browser;
before(async () => { srv = await startServer(); browser = await launch(); });
after(async () => { await browser?.close(); srv?.close(); });

test('service worker: інші сторінки сайту (privacy.html) не потрапляють у кеш під ключем index.html', () => {
  const sw = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8');
  const m = sw.match(/const app=u\.origin===location\.origin&&\/(.+?)\/\.test\(u\.pathname\);/);
  assert.ok(m, 'немає перевірки «це сам застосунок»');
  const re = new RegExp(m[1]);
  for (const p of ['/trenuvannya/', '/trenuvannya/index.html', '/']) assert.ok(re.test(p), p);
  for (const p of ['/trenuvannya/privacy.html', '/trenuvannya/index.html.bak', '/trenuvannya/x/index.htmlx']) assert.ok(!re.test(p), p);
  assert.match(sw, /if\(r\.mode==='navigate'&&!app\)return;/);
});

test('посилання на промпти Gemini (claude.ai) є лише у версії для Claude, не на сайті й не в застосунку', async () => {
  const { page, ctx } = await openApp(browser, srv.url, { hash: 'lib' });
  assert.equal(await page.locator('a[href*="claude.ai"]').count(), 0);
  await ctx.close();
});

test('оновлення з GitHub: плагін приймає лише точну адресу APK з релізів цього репозиторію', () => {
  const src = fs.readFileSync(path.join(ROOT, 'tools/android/java/AppUpdatePlugin.java'), 'utf8');
  const m = src.match(/Pattern APK = Pattern\.compile\(\s*"(.+)"\);/);
  assert.ok(m, 'немає шаблону APK');
  assert.doesNotMatch(src, /startsWith\(DL\)/, 'перевірка лише за початком адреси');
  const re = new RegExp(m[1].replace(/\\\\/g, '\\'));
  const base = 'https://github.com/Daiver1913/trenuvannya/releases/download/';
  assert.ok(re.test(base + 'v0.1.120/trenuvannya-120.apk'));
  for (const bad of [base + '../../../evil/x/releases/download/v0.1.1/trenuvannya-1.apk', base + 'v0.1.1/trenuvannya-1.apk?x=1',
    base + 'v0.1.1/evil.apk', 'https://github.com.evil.io/Daiver1913/trenuvannya/releases/download/v0.1.1/trenuvannya-1.apk',
    'http://github.com/Daiver1913/trenuvannya/releases/download/v0.1.1/trenuvannya-1.apk', base + 'v0.1.1/trenuvannya-1.apk\n'])
    assert.ok(!re.test(bad), 'прийнято: ' + bad);
});

test('workflow: токен лише читає, дії закріплені на SHA, ключ підпису лише в середовищі для main, пароль — із секрету', () => {
  const dir = path.join(ROOT, '.github/workflows');
  for (const f of fs.readdirSync(dir)) {
    const y = fs.readFileSync(path.join(dir, f), 'utf8');
    for (const u of y.match(/uses: \S+/g) || []) assert.match(u, /@[0-9a-f]{40}$/, f + ': ' + u);
  }
  const y = fs.readFileSync(path.join(dir, 'test.yml'), 'utf8');
  assert.doesNotMatch(y, /trenuvannya-test/, 'пароль ключа відкритим текстом');
  assert.match(y, /^permissions:\n  contents: read/m);
  const job = y.split(/\n  android:\n/)[1].split(/\n  [a-z-]+:\n    needs/)[0];
  assert.match(job, /if: github\.ref == 'refs\/heads\/main'/);
  assert.match(job, /environment: android-signing/);
  assert.match(job, /ANDROID_KEYSTORE_PASS/);
  assert.doesNotMatch(y.replace(job, ''), /ANDROID_KEYSTORE/, 'секрет ключа в іншому job');
});
