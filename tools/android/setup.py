#!/usr/bin/env python3
"""Налаштування Android-проєкту після `npx cap add android` (запускає GitHub Actions).

- наші іконки та екран запуску (tools/android/res) замість стандартних Capacitor;
- allowBackup="false": дані тренувань не копіюються в хмарну резервну копію Google;
- номер версії з номера запуску GitHub (кожна нова збірка ставиться поверх попередньої);
- SELF_UPDATE=1 — кнопка «Оновити» з GitHub Releases (плагін tools/android/java/AppUpdatePlugin.java,
  дозвіл REQUEST_INSTALL_PACKAGES). Для Google Play не вмикати: там оновлює сам Play, а такий дозвіл заборонений.

  VERSION_CODE=12 SELF_UPDATE=1 python3 tools/android/setup.py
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


def main():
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
    patch(os.path.join(APP, 'src', 'main', 'AndroidManifest.xml'), r'(<uses-permission android:name="android.permission.INTERNET" />)',
          r'\1\n    <uses-permission android:name="android.permission.REQUEST_INSTALL_PACKAGES" />')
    # завантажений APK лежить у cache — FileProvider має його віддавати
    paths = os.path.join(APP, 'src', 'main', 'res', 'xml', 'file_paths.xml')
    with open(paths, encoding='utf-8') as f:
        x = f.read()
    if '<cache-path' not in x:
        patch(paths, r'</paths>', '    <cache-path name="cache" path="." />\n</paths>')


if __name__ == '__main__':
    main()
