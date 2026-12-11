#!/usr/bin/env python3
"""Налаштування Android-проєкту після `npx cap add android` (запускає GitHub Actions).

- наші іконки та екран запуску (tools/android/res) замість стандартних Capacitor;
- allowBackup="false": дані тренувань не копіюються в хмарну резервну копію Google;
- номер версії з номера запуску GitHub (кожна нова збірка ставиться поверх попередньої);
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


def play():
    """Google Play: застосунок оновлює сам Play — плагін оновлення з GitHub прибирається (правила Play це забороняють)."""
    java = os.path.join(APP, 'src', 'main', 'java', 'com', 'trenuvannya', 'app')
    plugin = os.path.join(java, 'AppUpdatePlugin.java')
    if os.path.exists(plugin):
        os.remove(plugin)
    with open(os.path.join(java, 'MainActivity.java'), 'w', encoding='utf-8') as f:
        f.write('package com.trenuvannya.app;\n\nimport com.getcapacitor.BridgeActivity;\n\npublic class MainActivity extends BridgeActivity {}\n')
    print('android: збірка для Google Play, без оновлення з GitHub')


def main():
    if '--play' in sys.argv:
        return play()
    if not os.path.isdir(APP):
        sys.exit('setup.py: спершу npx cap add android')
    shutil.copytree(RES, os.path.join(APP, 'src', 'main', 'res'), dirs_exist_ok=True)
    patch(os.path.join(APP, 'src', 'main', 'AndroidManifest.xml'), r'android:allowBackup="true"', 'android:allowBackup="false"')
    code = int(os.environ.get('VERSION_CODE', '1'))
    gradle = os.path.join(APP, 'build.gradle')
    patch(gradle, r'versionCode \d+', f'versionCode {code}')
    patch(gradle, r'versionName "[^"]*"', f'versionName "0.1.{code}"')
    upd = os.environ.get('SELF_UPDATE') == '1'
    if upd:
        self_update()
    print('android: іконки, allowBackup=false, версія 0.1.%d (%d)%s' % (code, code, ', оновлення з GitHub' if upd else ''))


MAIN_ACTIVITY = '''package com.trenuvannya.app;

import android.os.Bundle;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(AppUpdatePlugin.class);
        super.onCreate(savedInstanceState);
    }
}
'''


def self_update():
    java = os.path.join(APP, 'src', 'main', 'java', 'com', 'trenuvannya', 'app')
    if not os.path.isfile(os.path.join(java, 'MainActivity.java')):
        sys.exit('setup.py: не знайдено MainActivity.java')
    shutil.copy(os.path.join(ROOT, 'tools', 'android', 'java', 'AppUpdatePlugin.java'), java)
    with open(os.path.join(java, 'MainActivity.java'), 'w', encoding='utf-8') as f:
        f.write(MAIN_ACTIVITY)


if __name__ == '__main__':
    main()
