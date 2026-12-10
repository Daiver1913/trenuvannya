#!/usr/bin/env python3
"""Збирання застосунку «Тренування».

src/shell.html + src/styles.css + src/js/*.js (по порядку номерів)
  -> dist/claude.html  версія для Claude (артефакт)
  -> index.html        сайт (PWA, з CSP); його віддає GitHub Pages

  python3 tools/build.py           зібрати обидві версії
  python3 tools/build.py --check   лише перевірити, що index.html відповідає src (для CI)
  python3 tools/build.py --test    ще й _test.html: сайт, де тести мають доступ до функцій
"""
import base64, glob, hashlib, os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
P = lambda *a: os.path.join(ROOT, *a)

# функції, які тести викликають напряму (є лише в _test.html)
TEST_API = ['SAN', 'monthPlan', 'dk', 'ago', 'weekStart', 'nextDay', 'hcIsRun', 'pl']

# --- що відрізняє сайт від версії для Claude -------------------------------
VID_RE = (r"const VID=\{decline_pushup:'[^']*'\};", "const VID={decline_pushup:'video/decline_pushup_k1.mp4'};")

PWA_REPS = [
    ('<meta name="claude:viewport-fit-sides" content="cover">\n', '', 1),
    ("const FIGI={f:'/_blob/18b1be8a561a1f1f54c69a544a09b9f5',b:'/_blob/889b2ba891e015eec181ea34dc33a1ab'};",
     "const FIGI={f:'fig/front.webp',b:'fig/back.webp'};", 1),
    # без акаунта Claude: історія в localStorage, копія — через «Поділитися» або завантаження
    ("function useLocal(){store='local';setHist(LS.get('gym2.hist',[]))}",
     """function useLocal(){store='local';DL={save:async({filename,data})=>{const b=new Blob([data],{type:'application/json'});
  try{const f=new File([b],filename,{type:'application/json'});if(navigator.canShare&&navigator.canShare({files:[f]})&&!S.forceDl){await navigator.share({files:[f],title:filename});return}}catch(e){if(e&&e.name==='AbortError')throw{code:'declined'}}
  const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=filename;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1500)}};
 const h=LS.get('gym2.hist',[]);if(!h.length)loadNote='Історії ще немає. Щоб перенести її: вкладка «Налаштування» внизу → Резервна копія → «Відновити з файлу».';setHist(h)}""", 1),
    ("'Історія зберігається у твоєму акаунті Claude.':'Історія зберігається лише в цьому браузері.'",
     "'Історія зберігається у твоєму акаунті Claude.':'Історія зберігається на цьому телефоні. Раз на місяць роби резервну копію в Налаштуваннях.'", 2),
    ("async function addMany(ws,prog){let ok=0;",
     "async function addMany(ws,prog){if(store==='local'){const m=new Map(LS.get('gym2.hist',[]).map(w=>[w.id,w]));ws.forEach(w=>m.set(w.id,w));const a=[...m.values()];LS.set('gym2.hist',a);loadNote='';setHist(a);return ws.length}let ok=0;", 1),
    # бібліотеки для імпорту Health Connect — з власного сайту, а не з CDN
    ("const LIB={zip:'https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',sql:'https://cdn.jsdelivr.net/npm/sql.js@1.10.3/dist/sql-wasm.js',wasm:'https://cdn.jsdelivr.net/npm/sql.js@1.10.3/dist/'};",
     "const LIB={zip:'lib/jszip.min.js',sql:'lib/sql-wasm.js',wasm:'lib/'};", 1),
    ("addEventListener('hashchange',()=>{route();render()});route();render();initStore();",
     "addEventListener('hashchange',()=>{route();render()});route();render();initStore();\ntry{navigator.storage&&navigator.storage.persist&&navigator.storage.persist()}catch(e){}\nif('serviceWorker' in navigator)addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));", 1),
]

HEAD = '''<!doctype html><html lang="uk"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="#06090d"><meta name="mobile-web-app-capable" content="yes"><meta name="description" content="Мої тренування з гирями та біг">
<link rel="manifest" href="manifest.webmanifest"><link rel="icon" href="icons/icon-192.png"><link rel="apple-touch-icon" href="icons/icon-192.png">
<style>body{margin:0}[hidden]{display:none!important}</style></head><body>
'''

CSP_REST = ("'wasm-unsafe-eval'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; "
            "font-src https://fonts.gstatic.com; img-src 'self' data: blob:; media-src 'self' blob:; connect-src 'self'; "
            "worker-src 'self'; manifest-src 'self'; object-src 'none'; base-uri 'none'; form-action 'none'")


def read(*a):
    with open(P(*a), encoding='utf-8', newline='') as f:
        return f.read()


def assemble():
    shell, css = read('src', 'shell.html'), read('src', 'styles.css')
    js = ''.join(read(os.path.relpath(f, ROOT)) for f in sorted(glob.glob(P('src', 'js', '*.js'))))
    assert shell.count('/*@CSS*/') == 1 and shell.count('/*@JS*/') == 1, 'shell placeholders'
    return shell.replace('/*@CSS*/', css, 1).replace('/*@JS*/', js, 1)


def to_pwa(s, test=False):
    s = re.sub(VID_RE[0], VID_RE[1], s)
    for a, b, n in PWA_REPS:
        assert s.count(a) == n, 'PWA replacement not found: ' + a[:70]
        s = s.replace(a, b)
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
    if '--test' in argv:
        write(P('_test.html'), to_pwa(app, test=True))
    print('ok: dist/claude.html, index.html' + (', _test.html' if '--test' in argv else ''), len(site))
    return 0


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
