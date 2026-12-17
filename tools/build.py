#!/usr/bin/env python3
"""Збирання застосунку «Тренування».

src/shell.html + src/styles.css + src/js/*.js (по порядку номерів)
  -> dist/claude.html  версія для Claude (артефакт)
  -> index.html        сайт (PWA, з CSP); його віддає GitHub Pages
  -> www/              застосунок для Android та iPhone (Capacitor бере звідси; не комітиться)

  python3 tools/build.py           зібрати обидві версії
  python3 tools/build.py --check   лише перевірити, що index.html відповідає src (для CI)
  python3 tools/build.py --test    ще й _test.html: сайт, де тести мають доступ до функцій
"""
import base64, glob, hashlib, os, re, shutil, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
P = lambda *a: os.path.join(ROOT, *a)

# функції, які тести викликають напряму (є лише в _test.html)
TEST_API = ['BUILD', 'NOTE', 'QUOTES', 'quoteOfDay', 'S', 'preGet', 'rmdSync', 'IMG', 'IMG_F', 'exImgSrc', 'REFW', 'lvlW', 'lvlOf', 'lvlHist', 'PLAT', 'SAN', 'insights', 'exTimes', 'prevExTime', 'exSecNow', 'keytel', 'hrAt', 'monthPlan', 'dk', 'ago', 'weekStart', 'nextDay', 'hcIsRun', 'pl', 'goBack', 'recovery', 'DAYS', 'EX', 'dayRead', 'rcls', 'recDay', 'recCal', 'recExample', 'trainF', 'dayMain', 'feelSet', 'calReset', 'feelSan', 'RPE_K', 'saveW', 'delW', 'addMany', 'sessFix', 'hcReadFile', 'rpeRow', 'TECH', 'kcalSet', 'runKcal', 'profFix']

# --- що відрізняє сайт від версії для Claude -------------------------------
VID_RE = (r"const VID=\{decline_pushup:'[^']*'\};", "const VID={decline_pushup:'video/decline_pushup_k1.mp4'};")

# картинки до вправ (п.44, Gemini): усі файли з kartynky/ — на сайті, у збірці з GitHub і для Google Play
# (Daiver дозволив 15.12.2026 після перевірки умов Gemini)
IMG_DIR = 'kartynky'


def img_map(sub='', var='IMG'):
    # п.93: жіночі версії — kartynky/f/<вправа>.webp (IMG_F); немає файлу — показується чоловіча (IMG)
    rel = IMG_DIR + ('/' + sub if sub else '')
    d = P(rel)
    names = sorted(f[:-5] for f in os.listdir(d) if f.endswith('.webp')) if os.path.isdir(d) else []
    return 'const ' + var + '={' + ','.join(f"{n}:'{rel}/{n}.webp'" for n in names) + '};'

PWA_REPS = [
    ('<meta name="claude:viewport-fit-sides" content="cover">\n', '', 1),
    ("const FIGI={f:'/_blob/18b1be8a561a1f1f54c69a544a09b9f5',b:'/_blob/889b2ba891e015eec181ea34dc33a1ab'};",
     "const FIGI={f:'fig/front.webp',b:'fig/back.webp'};", 1),
    # платформа: сайт (див. src/js/00-platform.js)
    ("const BUILD='claude';", "const BUILD='@BUILD@';", 1),
    # шрифти — з самого застосунку/сайту (fonts/), без Google Fonts
    ('<link rel="preconnect" href="https://fonts.googleapis.com">\n', '', 1),
    ('<link href="https://fonts.googleapis.com/css2?family=Oswald:wght@400;500;600;700&family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">',
     '<link href="fonts/fonts.css" rel="stylesheet">', 1),
    # бібліотеки для імпорту Health Connect — з власного сайту, а не з CDN
    ("const LIB={zip:'https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',sql:'https://cdn.jsdelivr.net/npm/sql.js@1.10.3/dist/sql-wasm.js',wasm:'https://cdn.jsdelivr.net/npm/sql.js@1.10.3/dist/'};",
     "const LIB={zip:'lib/jszip.min.js',sql:'lib/sql-wasm.js',wasm:'lib/'};", 1),
]

HEAD = '''<!doctype html><html lang="uk"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="#06090d"><meta name="mobile-web-app-capable" content="yes"><meta name="description" content="Мої тренування з гирями та біг">
<link rel="manifest" href="manifest.webmanifest"><link rel="icon" href="icons/icon-192.png"><link rel="apple-touch-icon" href="icons/icon-192.png">
<style>body{margin:0}[hidden]{display:none!important}</style></head><body>
'''

CSP_REST = ("'wasm-unsafe-eval'; style-src 'self' 'unsafe-inline'; "
            "font-src 'self'; img-src 'self' data: blob:; media-src 'self' blob:; connect-src 'self'; "
            "worker-src 'self'; manifest-src 'self'; object-src 'none'; base-uri 'none'; form-action 'none'")


def read(*a):
    with open(P(*a), encoding='utf-8', newline='') as f:
        return f.read()


def assemble():
    shell, css = read('src', 'shell.html'), read('src', 'styles.css')
    js = ''.join(read(os.path.relpath(f, ROOT)) for f in sorted(glob.glob(P('src', 'js', '*.js'))))
    assert shell.count('/*@CSS*/') == 1 and shell.count('/*@JS*/') == 1, 'shell placeholders'
    return shell.replace('/*@CSS*/', css, 1).replace('/*@JS*/', js, 1)


def to_pwa(s, test=False, build='web'):
    s = re.sub(VID_RE[0], VID_RE[1], s)
    assert s.count('const IMG={};') == 1, 'IMG placeholder'
    s = s.replace('const IMG={};', img_map(), 1)
    assert s.count('const IMG_F={};') == 1, 'IMG_F placeholder'
    s = s.replace('const IMG_F={};', img_map('f', 'IMG_F'), 1)
    for a, b, n in PWA_REPS:
        assert s.count(a) == n, 'PWA replacement not found: ' + a[:70]
        s = s.replace(a, b.replace('@BUILD@', build))
    if test:
        end = '\n}\n</script>'
        assert s.count(end) == 1
        s = s.replace(end, "\ntry{window.__T={" + ','.join(TEST_API) + "}}catch(e){console.error('TEST_API',e)}" + end)
    scripts = re.findall(r'<script>(.*?)</script>', s, re.S)
    assert scripts and not re.search(r'\son[a-z]+="', s), 'CSP: inline handlers are not allowed'
    hashes = ' '.join("'sha256-" + base64.b64encode(hashlib.sha256(x.encode()).digest()).decode() + "'" for x in scripts)
    csp = "default-src 'self'; script-src 'self' " + hashes + " " + CSP_REST
    head = HEAD.replace('<meta charset="utf-8">', '<meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="' + csp + '">', 1)
    return head + s + '\n</body></html>\n'


def write(path, text):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, 'w', encoding='utf-8', newline='') as f:
        f.write(text)


# файли, які потрібні застосунку поруч з index.html (без sw.js: у телефонному застосунку все й так локально);
# privacy.html — для екрана пояснення дозволів Health Connect (tools/android/java/HealthRationaleActivity.java), працює без інтернету
APP_FILES = ['manifest.webmanifest', 'privacy.html', 'icons', 'fig', 'lib', 'video', 'fonts', 'kartynky']


def write_app(html):
    out = P('www')
    shutil.rmtree(out, ignore_errors=True)
    os.makedirs(out)
    write(os.path.join(out, 'index.html'), html)
    for f in APP_FILES:
        (shutil.copytree if os.path.isdir(P(f)) else shutil.copy2)(P(f), os.path.join(out, f))


def main(argv):
    app = assemble()
    site = to_pwa(app)
    if '--check' in argv:
        if read('index.html') != site:
            print('index.html застарів: запусти python3 tools/build.py і закоміть результат')
            return 1
        print('index.html відповідає src')
        return 0
    write(P('dist', 'claude.html'), app)
    write(P('index.html'), site)
    write_app(to_pwa(app, build='app'))
    if '--test' in argv:
        write(P('_test.html'), to_pwa(app, test=True))
    print('ok: dist/claude.html, index.html, www/' + (', _test.html' if '--test' in argv else ''), len(site))
    return 0


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
