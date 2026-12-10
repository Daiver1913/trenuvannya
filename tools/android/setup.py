#!/usr/bin/env python3
"""Налаштування Android-проєкту після `npx cap add android` (запускає GitHub Actions).

- наші іконки та екран запуску (tools/android/res) замість стандартних Capacitor;
- allowBackup="false": дані тренувань не копіюються в хмарну резервну копію Google;
- номер версії з номера запуску GitHub (кожна нова збірка ставиться поверх попередньої).

  VERSION_CODE=12 python3 tools/android/setup.py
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
    print('android: іконки, allowBackup=false, версія 0.1.%d (%d)' % (code, code))


if __name__ == '__main__':
    main()
