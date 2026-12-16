// Правила Google Play, які ми зобов’язались виконувати (див. CLAUDE.md, розділ «Google Play»).
// Тест ламається, якщо зміна в коді їх порушує.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { execFileSync } from 'node:child_process';
import { startServer, launch, openApp, text } from './helpers.js';

const root = path.resolve(import.meta.dirname, '..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');
let srv, browser;
before(async () => { srv = await startServer(); browser = await launch(); });
after(async () => { await browser?.close(); srv?.close(); });

test('Play: у застосунку є посилання на політику конфіденційності й медичне застереження', async () => {
  for (const file of ['index.html', 'www/index.html']) {
    const { page, errors, ctx } = await openApp(browser, srv.url, { file, hash: 'about' });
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
    [/Резервне копіювання Android і перенесення на новий телефон вимкнені: перенести дані можна лише своїм файлом копії/, 'без копіювання й перенесення Android'],
    [/Android backup and transfer to a new phone are turned off: you can move your data only with your own backup file/, 'те саме англійською'],
  ]) assert.match(p, re, why);
  assert.doesNotMatch(p, /\.pdf/i, 'політика — сторінка, не PDF');
});

test('Play: жодного самооновлення в обхід Play і дозволу на встановлення пакетів', () => {
  const files = ['tools/android/setup.py', 'tools/android/java/AppUpdatePlugin.java', 'tools/android/java/HealthPlugin.java',
    'tools/android/java/HealthRationaleActivity.java', '.github/workflows/test.yml', 'capacitor.config.json'];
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

// tools/android/setup.py на справжньому шаблоні Capacitor (node_modules/@capacitor/cli): що потрапляє в маніфест і MainActivity
// обох збірок — з GitHub (SELF_UPDATE=1) і для Google Play (--play). Gradle і Android SDK тут не потрібні.
function androidSetup() {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'trenuvannya-android-'));
  const py = `
import importlib.util, json, os, sys, tarfile
root, tmp = sys.argv[1], sys.argv[2]
with tarfile.open(os.path.join(root, 'node_modules/@capacitor/cli/assets/android-template.tar.gz')) as t:
    for n in ('app/src/main/AndroidManifest.xml', 'app/build.gradle', 'variables.gradle'):
        t.extract(n, os.path.join(tmp, 'android'), filter='data')
java = os.path.join(tmp, 'android/app/src/main/java/com/trenuvannya/app')
os.makedirs(java)
open(os.path.join(java, 'MainActivity.java'), 'w').write('package com.trenuvannya.app;\\npublic class MainActivity {}\\n')
spec = importlib.util.spec_from_file_location('setup', os.path.join(root, 'tools/android/setup.py'))
m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m)
m.APP, m.JAVA = os.path.join(tmp, 'android/app'), java
rd = lambda p: open(p, encoding='utf-8').read()
os.environ['SELF_UPDATE'] = '1'; sys.argv = ['setup.py']
m.main()
xml = os.path.join(m.APP, 'src/main/res/xml')
gh = {'manifest': rd(os.path.join(m.APP, 'src/main/AndroidManifest.xml')), 'gradle': rd(os.path.join(m.APP, 'build.gradle')),
      'main': rd(os.path.join(java, 'MainActivity.java')), 'files': sorted(os.listdir(java)),
      'xml': {f: rd(os.path.join(xml, f)) for f in sorted(os.listdir(xml))}}
sys.argv = ['setup.py', '--play']; m.main()
print(json.dumps({'gh': gh, 'play': {'manifest': rd(os.path.join(m.APP, 'src/main/AndroidManifest.xml')),
      'main': rd(os.path.join(java, 'MainActivity.java')), 'files': sorted(os.listdir(java))}}))
`;
  try { return JSON.parse(execFileSync('python3', ['-I', '-c', py, root, tmp], { encoding: 'utf8' }).trim().split('\n').pop()); }
  finally { fs.rmSync(tmp, { recursive: true, force: true }); }
}

test('Play: Health Connect — лише READ-дозволи, екран пояснення дозволів, в обох збірках; Bluetooth без геолокації', () => {
  const { gh, play } = androidSetup();
  const perms = m => [...m.matchAll(/<uses-permission\s+android:name="([^"]+)"([^>]*)\/>/g)].map(x => ({ name: x[1], attrs: x[2] }));
  for (const [name, b] of [['GitHub', gh], ['Google Play', play]]) {
    const m = b.manifest, P = perms(m), names = P.map(p => p.name);
    // Health Connect: лише читання, і саме ті типи, що читає застосунок
    assert.deepEqual(names.filter(n => n.startsWith('android.permission.health.')).sort(), [
      'READ_ACTIVE_CALORIES_BURNED', 'READ_DISTANCE', 'READ_EXERCISE', 'READ_HEALTH_DATA_HISTORY', 'READ_HEART_RATE', 'READ_RESTING_HEART_RATE',
      'READ_SLEEP', 'READ_STEPS', 'READ_TOTAL_CALORIES_BURNED'].map(p => 'android.permission.health.' + p), name);
    assert.doesNotMatch(m, /health\.WRITE_/, name + ': жодного дозволу на запис');
    assert.doesNotMatch(m, /REQUEST_INSTALL_PACKAGES|BODY_SENSORS|ACCESS_BACKGROUND_LOCATION|READ_HEALTH_DATA_IN_BACKGROUND/, name);
    // екран пояснення дозволів: Android 13- і Android 14+ (лише для системи)
    assert.match(m, /<activity\s[^>]*android:name="\.HealthRationaleActivity"[^>]*>[\s\S]*?<action android:name="androidx\.health\.ACTION_SHOW_PERMISSIONS_RATIONALE" \/>[\s\S]*?<\/activity>/, name);
    const alias = m.match(/<activity-alias[\s\S]*?<\/activity-alias>/);
    assert.ok(alias, name + ': activity-alias для Android 14+');
    assert.match(alias[0], /android:targetActivity="\.HealthRationaleActivity"/);
    assert.match(alias[0], /android:permission="android\.permission\.START_VIEW_PERMISSION_USAGE"/);
    assert.match(alias[0], /android\.intent\.action\.VIEW_PERMISSION_USAGE[\s\S]*android\.intent\.category\.HEALTH_PERMISSIONS/);
    assert.match(m, /<queries>[\s\S]*<package android:name="com\.google\.android\.apps\.healthdata" \/>[\s\S]*<\/queries>/, name);
    // Bluetooth: «Пристрої поблизу» без геолокації; геолокацію з плагіна Bluetooth прибрано
    assert.match(P.find(p => p.name === 'android.permission.BLUETOOTH_SCAN').attrs, /usesPermissionFlags="neverForLocation"/, name);
    assert.ok(names.includes('android.permission.BLUETOOTH_CONNECT'), name);
    for (const old of ['BLUETOOTH', 'BLUETOOTH_ADMIN']) assert.match(P.find(p => p.name === 'android.permission.' + old).attrs, /maxSdkVersion="30"/, name);
    for (const loc of P.filter(p => /LOCATION/.test(p.name))) assert.match(loc.attrs, /tools:node="remove"/, name + ': ' + loc.name);
    assert.match(m, /xmlns:tools="http:\/\/schemas\.android\.com\/tools"/);
    assert.match(m, /<uses-feature android:name="android\.hardware\.bluetooth_le" android:required="false" \/>/);
    assert.match(m, /android:allowBackup="false"/, name);
    // дані ніколи не йдуть з телефона: Android 12+ — правила резервної копії й перенесення на новий телефон, ≤ 11 — свої
    assert.match(m, /<application[^>]*\sandroid:dataExtractionRules="@xml\/data_extraction_rules"/, name);
    assert.match(m, /<application[^>]*\sandroid:fullBackupContent="@xml\/backup_rules"/, name);
    // плагін Health зареєстровано в обох збірках
    assert.match(b.main, /registerPlugin\(HealthPlugin\.class\)/, name);
    assert.ok(b.files.includes('HealthPlugin.java') && b.files.includes('HealthRationaleActivity.java'), name);
  }
  assert.match(gh.main, /registerPlugin\(AppUpdatePlugin\.class\)/);
  // правила: і хмарна копія, і перенесення на інший телефон виключають УСЕ, нічого не включають
  const DOMAINS = ['root', 'file', 'database', 'sharedpref', 'external', 'device_root', 'device_file', 'device_database', 'device_sharedpref'];
  const ex = s => [...s.matchAll(/<exclude domain="(\w+)" path="\." \/>/g)].map(x => x[1]).sort();
  const der = gh.xml['data_extraction_rules.xml'];
  assert.ok(der, 'res/xml/data_extraction_rules.xml потрапляє в проєкт');
  for (const sec of ['cloud-backup', 'device-transfer']) {
    const b = der.match(new RegExp(`<${sec}>([\\s\\S]*?)</${sec}>`));
    assert.ok(b, sec);
    assert.deepEqual(ex(b[1]), [...DOMAINS].sort(), sec + ': виключено все');
  }
  assert.doesNotMatch(der, /<include\b/, 'нічого не включено');
  assert.match(der, /^<\?xml[^>]*\?>\s*(<!--[\s\S]*?-->\s*)?<data-extraction-rules>/);
  const fb = gh.xml['backup_rules.xml'];
  assert.ok(fb, 'res/xml/backup_rules.xml');
  assert.deepEqual(ex(fb), [...DOMAINS].sort());
  assert.doesNotMatch(fb, /<include\b/);
  assert.doesNotMatch(play.main, /AppUpdatePlugin/, 'у Play-збірці немає оновлення з GitHub');
  assert.ok(!play.files.includes('AppUpdatePlugin.java'));
  assert.match(gh.gradle, /implementation "androidx\.health\.connect:connect-client:\d+\.\d+\.\d+"/, 'стабільна версія Health Connect');
});

test('Play: плагін Health лише читає й не ходить у мережу; екран пояснення — вбудована політика конфіденційності', () => {
  const j = read('tools/android/java/HealthPlugin.java');
  assert.doesNotMatch(j, /insertRecords|updateRecords|deleteRecords|getWritePermission|health\.WRITE_|aggregate\(/, 'жодного запису');
  assert.doesNotMatch(j, /HttpURLConnection|java\.net\.URL|okhttp|Socket/, 'жодної мережі');
  // дозволи в плагіні — ті самі типи, що в JS (PLAT.health.types)
  const js = read('src/js/00-platform.js').match(/HC_READ=\[([^\]]+)\]/)[1].match(/'(\w+)'/g).map(x => x.slice(1, -1));
  const jv = [...j.matchAll(/READ\.put\("(\w+)", "android\.permission\.health\.READ_\w+"\)/g)].map(x => x[1]);
  assert.deepEqual(jv, js);
  const r = read('tools/android/java/HealthRationaleActivity.java');
  assert.match(r, /file:\/\/\/android_asset\/public\/privacy\.html#health/);
  assert.match(r, /setJavaScriptEnabled\(false\)/);
  assert.ok(fs.existsSync(path.join(root, 'www/privacy.html')), 'privacy.html є в застосунку (www → assets/public)');
  assert.match(read('privacy.html'), /<h2 id="health">Health Connect<\/h2>/);
  // CI перевіряє зведений маніфест пакета для Play
  const wf = read('.github/workflows/test.yml');
  assert.match(wf, /health\.WRITE_/); assert.match(wf, /ACCESS_\(FINE\|COARSE\|BACKGROUND\)_LOCATION/); assert.match(wf, /ACTION_SHOW_PERMISSIONS_RATIONALE/);
  assert.match(wf, /\(SCHEDULE\|USE\)_EXACT_ALARM/, 'п.68: CI перевіряє, що точних будильників немає');
});

test('п.68: нагадування — плагін сповіщень без точних будильників, значок свій, пояснення в політиці', () => {
  const pk = JSON.parse(read('package.json'));
  assert.match(pk.dependencies['@capacitor/local-notifications'] || '', /^\d+\.\d+\.\d+$/, 'точна версія плагіна');
  const setup = read('tools/android/setup.py');
  for (const p of ['SCHEDULE_EXACT_ALARM', 'USE_EXACT_ALARM']) assert.match(setup, new RegExp(`android\\.permission\\.${p}" tools:node="remove"`), p);
  assert.ok(fs.existsSync(path.join(root, 'tools/android/res/drawable/ic_stat_trenuvannya.xml')), 'значок сповіщень');
  assert.match(read('src/js/00-platform.js'), /smallIcon:'ic_stat_trenuvannya'/);
  assert.match(read('privacy.html'), /<h2 id="notify">/);
});
