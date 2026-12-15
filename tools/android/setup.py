#!/usr/bin/env python3
"""Налаштування Android-проєкту після `npx cap add android` (запускає GitHub Actions).

- наші іконки та екран запуску (tools/android/res) замість стандартних Capacitor;
- allowBackup="false": дані тренувань не копіюються в хмарну резервну копію Google; на Android 12+ цього мало —
  перенесення на новий телефон (device-to-device) вимикають правила res/xml/data_extraction_rules.xml (виключено все),
  для Android 11 і старіших — res/xml/backup_rules.xml. Дані ніколи не йдуть з телефона, лише файлом копії;
- номер версії з номера запуску GitHub (кожна нова збірка ставиться поверх попередньої);
- Health Connect (пункт 26): плагін tools/android/java/HealthPlugin.java (лише ЧИТАННЯ), READ-дозволи health.*,
  екран пояснення дозволів (HealthRationaleActivity) — в обох збірках (GitHub і Google Play);
- Bluetooth-пульсометр (@capacitor-community/bluetooth-le): «Пристрої поблизу» з neverForLocation, без геолокації;
- SELF_UPDATE=1 — перевірка нової версії на GitHub Releases і посилання на неї (плагін tools/android/java/AppUpdatePlugin.java).
  Без дозволу REQUEST_INSTALL_PACKAGES: з ним Google Play Захист блокує застосунок. Для Google Play не вмикати.

  VERSION_CODE=12 SELF_UPDATE=1 python3 tools/android/setup.py
  python3 tools/android/setup.py --play   # після збирання APK: прибрати оновлення з GitHub для збірки в Google Play
"""
import os, re, shutil, sys

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
APP = os.path.join(ROOT, 'android', 'app')
RES = os.path.join(ROOT, 'tools', 'android', 'res')


def patch(path, old, new):
    with open(path, encoding='utf-8') as f:
        s = f.read()
    if len(re.findall(old, s)) != 1:
        sys.exit(f'setup.py: у {os.path.relpath(path, ROOT)} не знайдено рівно один «{old}»')
    with open(path, 'w', encoding='utf-8') as f:
        f.write(re.sub(old, new, s))


JAVA = os.path.join(APP, 'src', 'main', 'java', 'com', 'trenuvannya', 'app')

# жодного резервного копіювання й перенесення даних з телефона (правила — у tools/android/res/xml)
NO_BACKUP = ('android:allowBackup="false"\n'
             '        android:fullBackupContent="@xml/backup_rules"\n'
             '        android:dataExtractionRules="@xml/data_extraction_rules"')


def play():
    """Google Play: застосунок оновлює сам Play — плагін оновлення з GitHub прибирається (правила Play це забороняють).
    Health Connect лишається."""
    plugin = os.path.join(JAVA, 'AppUpdatePlugin.java')
    if os.path.exists(plugin):
        os.remove(plugin)
    main_activity(['HealthPlugin'])
    # картинки до вправ з Gemini (п.44) — лише для збірки з GitHub, доки не перевірено умови використання Gemini;
    # без них застосунок показує звичайну заглушку
    shutil.rmtree(os.path.join(APP, 'src', 'main', 'assets', 'public', 'kartynky'), ignore_errors=True)
    print('android: збірка для Google Play, без оновлення з GitHub і без картинок Gemini')


def main():
    if '--play' in sys.argv:
        return play()
    if not os.path.isdir(APP):
        sys.exit('setup.py: спершу npx cap add android')
    shutil.copytree(RES, os.path.join(APP, 'src', 'main', 'res'), dirs_exist_ok=True)
    patch(os.path.join(APP, 'src', 'main', 'AndroidManifest.xml'), r'android:allowBackup="true"', NO_BACKUP)
    code = int(os.environ.get('VERSION_CODE', '1'))
    gradle = os.path.join(APP, 'build.gradle')
    patch(gradle, r'versionCode \d+', f'versionCode {code}')
    patch(gradle, r'versionName "[^"]*"', f'versionName "0.1.{code}"')
    health()
    upd = os.environ.get('SELF_UPDATE') == '1'
    if upd:
        self_update()
    main_activity(['HealthPlugin'] + (['AppUpdatePlugin'] if upd else []))
    print('android: іконки, без резервного копіювання й перенесення даних, Health Connect (читання), версія 0.1.%d (%d)%s' % (code, code, ', оновлення з GitHub' if upd else ''))


def main_activity(plugins):
    """MainActivity реєструє наші власні плагіни (плагіни з npm Capacitor підключає сам під час cap sync)."""
    if not os.path.isfile(os.path.join(JAVA, 'MainActivity.java')):
        sys.exit('setup.py: не знайдено MainActivity.java')
    reg = ''.join(f'        registerPlugin({p}.class);\n' for p in plugins)
    with open(os.path.join(JAVA, 'MainActivity.java'), 'w', encoding='utf-8') as f:
        f.write('package com.trenuvannya.app;\n\nimport android.os.Bundle;\nimport com.getcapacitor.BridgeActivity;\n\n'
                'public class MainActivity extends BridgeActivity {\n    @Override\n    public void onCreate(Bundle savedInstanceState) {\n'
                + reg + '        super.onCreate(savedInstanceState);\n    }\n}\n')


def self_update():
    shutil.copy(os.path.join(ROOT, 'tools', 'android', 'java', 'AppUpdatePlugin.java'), JAVA)


# Health Connect: стабільна androidx.health.connect:connect-client (minSdk 26, як у Capacitor 9). Методи Health Connect —
# suspend-функції Kotlin; HealthPlugin.java викликає їх через kotlinx-coroutines (runBlocking у фоновому потоці).
HC_DEPS = ('    implementation "androidx.health.connect:connect-client:1.1.0"\n'
           '    implementation "org.jetbrains.kotlinx:kotlinx-coroutines-android:1.10.2"\n')
HC_MIN_SDK = 26

# ЛИШЕ читання — жодного health.WRITE_*. Перелік збігається з HealthPlugin.READ і docs/play-health-connect.md.
HC_READ = ['READ_HEART_RATE', 'READ_RESTING_HEART_RATE', 'READ_SLEEP', 'READ_STEPS',
           'READ_TOTAL_CALORIES_BURNED', 'READ_ACTIVE_CALORIES_BURNED', 'READ_EXERCISE', 'READ_DISTANCE',
           'READ_HEALTH_DATA_HISTORY']   # п.53: історія тренувань з годинника (старша за 30 днів), лише читання

PERMISSIONS = ''.join(f'    <uses-permission android:name="android.permission.health.{p}" />\n' for p in HC_READ) + '''\
    <!-- пульсометр: «Пристрої поблизу»; neverForLocation — Bluetooth не використовується для визначення місця -->
    <uses-permission android:name="android.permission.BLUETOOTH_SCAN" android:usesPermissionFlags="neverForLocation" tools:targetApi="s" />
    <uses-permission android:name="android.permission.BLUETOOTH_CONNECT" />
    <uses-permission android:name="android.permission.BLUETOOTH" android:maxSdkVersion="30" />
    <uses-permission android:name="android.permission.BLUETOOTH_ADMIN" android:maxSdkVersion="30" />
    <!-- геолокацію плагін Bluetooth оголошує сам (для Android 11 і старіших) — прибираємо: застосунок її не запитує -->
    <uses-permission android:name="android.permission.ACCESS_FINE_LOCATION" tools:node="remove" />
    <uses-permission android:name="android.permission.ACCESS_COARSE_LOCATION" tools:node="remove" />
    <!-- п.68: нагадування «програма ще не завершена» (@capacitor/local-notifications). Точні будильники плагін оголошує сам —
         прибираємо (правила Google Play: лише для будильників і календарів); нагадування приходить приблизно вчасно -->
    <uses-permission android:name="android.permission.SCHEDULE_EXACT_ALARM" tools:node="remove" />
    <uses-permission android:name="android.permission.USE_EXACT_ALARM" tools:node="remove" />
    <uses-feature android:name="android.hardware.bluetooth_le" android:required="false" />
    <queries>
        <!-- Health Connect на Android 13 і нижче — окремий застосунок: перевірка, чи він встановлений -->
        <package android:name="com.google.android.apps.healthdata" />
        <!-- назви застосунків-джерел даних (OHealth тощо): вони оголошують екран пояснення дозволів Health Connect -->
        <intent>
            <action android:name="androidx.health.ACTION_SHOW_PERMISSIONS_RATIONALE" />
        </intent>
        <intent>
            <action android:name="android.intent.action.VIEW_PERMISSION_USAGE" />
            <category android:name="android.intent.category.HEALTH_PERMISSIONS" />
        </intent>
    </queries>
'''

# Екран пояснення дозволів Health Connect (без нього Google Play не приймає застосунок з дозволами health.*).
RATIONALE = '''\
        <!-- Health Connect: пояснення дозволів (Android 13 і нижче) — вбудована політика конфіденційності -->
        <activity
            android:name=".HealthRationaleActivity"
            android:exported="true"
            android:label="@string/app_name"
            android:theme="@style/AppTheme.NoActionBar">
            <intent-filter>
                <action android:name="androidx.health.ACTION_SHOW_PERMISSIONS_RATIONALE" />
            </intent-filter>
        </activity>
        <!-- Health Connect: те саме для Android 14+; відкрити може лише система (START_VIEW_PERMISSION_USAGE) -->
        <activity-alias
            android:name="ViewPermissionUsageActivity"
            android:exported="true"
            android:targetActivity=".HealthRationaleActivity"
            android:permission="android.permission.START_VIEW_PERMISSION_USAGE">
            <intent-filter>
                <action android:name="android.intent.action.VIEW_PERMISSION_USAGE" />
                <category android:name="android.intent.category.HEALTH_PERMISSIONS" />
            </intent-filter>
        </activity-alias>
'''


def health():
    """Health Connect (лише читання) і Bluetooth-пульсометр — у кожній збірці."""
    var = os.path.join(os.path.dirname(APP), 'variables.gradle')
    m = re.search(r'minSdkVersion\s*=\s*(\d+)', open(var, encoding='utf-8').read()) if os.path.isfile(var) else None
    if not m or int(m.group(1)) < HC_MIN_SDK:
        sys.exit(f'setup.py: Health Connect потребує minSdkVersion ≥ {HC_MIN_SDK} (android/variables.gradle)')
    for f in ('HealthPlugin.java', 'HealthRationaleActivity.java'):
        shutil.copy(os.path.join(ROOT, 'tools', 'android', 'java', f), JAVA)
    patch(os.path.join(APP, 'build.gradle'), r"(    implementation project\(':capacitor-android'\)\n)", lambda m: m.group(1) + HC_DEPS)
    man = os.path.join(APP, 'src', 'main', 'AndroidManifest.xml')
    patch(man, r'<manifest xmlns:android="http://schemas.android.com/apk/res/android">',
          '<manifest xmlns:android="http://schemas.android.com/apk/res/android" xmlns:tools="http://schemas.android.com/tools">')
    patch(man, r'\n[ \t]*</application>', lambda m: '\n' + RATIONALE + '    </application>')
    patch(man, r'</manifest>', lambda m: PERMISSIONS + m.group(0))


if __name__ == '__main__':
    main()
