#!/usr/bin/env python3
"""Автоматична перевірка словника перекладу (i18n/<код>/glossary.json).

Без залежностей (лише стандартна бібліотека Python; для правил множини — `node`, якщо є).

Запуск:
  python3 tools/i18n/perevirka.py de                       # файли з робочої копії
  python3 tools/i18n/perevirka.py de --ref origin/preview/pereklad-de   # файли з гілки (git show)
  python3 tools/i18n/perevirka.py --all                    # усі 8 мов з їхніх гілок origin/preview/pereklad-*
  --terms FILE  — перелік дозволених ключів term.* (по одному в рядку або JSON-масив);
                  без нього term.* звіряються між мовами (ключ є в одних мовах і немає в інших → 🟠).
  --source REF  — звідки брати вправи й м'язи (типово робоча копія; напр. origin/main).

Код виходу: 0 — 🔴 немає, 1 — є 🔴.
"""
import argparse, json, re, subprocess, sys, unicodedata

LANGS = ['en', 'de', 'fr', 'es', 'it', 'tr', 'zh-Hans', 'ko']
BRANCH = {l: 'preview/pereklad-' + ('zh' if l == 'zh-Hans' else l) for l in LANGS}
CATS = ['bodyweight', 'kettlebell', 'dumbbell', 'barbell', 'pullup_bar', 'machine', 'bands', 'cardio']
TY = ['ty.s', 'ty.c', 'ty.m']
PLURAL_FALLBACK = {  # якщо node немає: Intl.PluralRules(...).resolvedOptions().pluralCategories (node 22)
    'en': ['one', 'other'], 'de': ['one', 'other'], 'fr': ['many', 'one', 'other'],
    'es': ['many', 'one', 'other'], 'it': ['many', 'one', 'other'], 'tr': ['one', 'other'],
    'zh-Hans': ['other'], 'ko': ['other']}
LIMITS = [  # (опис, перевірка ключа, межа)
    ('.chip', lambda k: k.startswith('cat.') and k.endswith('.chip'), 14),
    ('term.tab.*', lambda k: k.startswith('term.tab.'), 10),
    ('term.btn.*', lambda k: k.startswith('term.btn.'), 16),
]
CYR = re.compile(r'[Ѐ-ԯⷠ-ⷿꙀ-ꚟ]')
PH = re.compile(r'\{[^{}]*\}|%[sd]|\$\{[^}]*\}')


def git_show(ref, path):
    r = subprocess.run(['git', 'show', f'{ref}:{path}'], capture_output=True, text=True)
    return r.stdout if r.returncode == 0 else None


def read(path, ref=None):
    if ref:
        return git_show(ref, path)
    try:
        with open(path, encoding='utf-8') as f:
            return f.read()
    except OSError:
        return None


def source_keys(ref=None):
    ex_js = read('src/js/01-exercises.js', ref) or ''
    i = ex_js.find('const EX={')
    j = ex_js.find('const DAYS=', i)
    block = ex_js[i:j] if i >= 0 and j > i else ''
    ex = re.findall(r"(?m)^\s*([A-Za-z0-9_]+):\{[^\n]*?\bn:'", block)
    pr_js = read('src/js/02-profile.js', ref) or ''
    mm = re.search(r'const MN=\{(.*?)\};', pr_js, re.S)
    mus = re.findall(r"([A-Za-z0-9_]+):'", mm.group(1)) if mm else []
    if not ex or not mus:
        sys.exit('Не вдалося прочитати EX або MN з src/js — перевір шлях/гілку (--source).')
    return ex, mus


def plural_cats(lang):
    try:
        r = subprocess.run(['node', '-e', f"console.log(JSON.stringify(new Intl.PluralRules({json.dumps(lang)}).resolvedOptions().pluralCategories))"],
                           capture_output=True, text=True, timeout=20)
        if r.returncode == 0:
            return sorted(json.loads(r.stdout)), 'node'
    except (OSError, subprocess.SubprocessError, ValueError):
        pass
    return sorted(PLURAL_FALLBACK[lang]), 'вбудована таблиця'


def width(s, cjk):
    if not cjk:
        return len(s)
    return sum(2 if unicodedata.east_asian_width(c) in ('W', 'F') else 1 for c in s)


def forms(v):
    """Значення → список (назва_форми, рядок)."""
    if isinstance(v, dict):
        return [(f, x) for f, x in v.items()]
    return [('', v)]


def load_terms(path):
    txt = read(path)
    if txt is None:
        sys.exit(f'Немає файлу {path}')
    try:
        data = json.loads(txt)
        return set(data if isinstance(data, list) else data.keys())
    except ValueError:
        return {l.strip() for l in txt.splitlines() if l.strip() and not l.startswith('#')}


def check(lang, ref, ex, mus, terms, other_terms):
    """Повертає (red, orange, info) — списки рядків."""
    red, orange, info = [], [], []
    path = f'i18n/{lang}/glossary.json'
    txt = read(path, ref)
    if txt is None:
        return [f'Немає файлу `{path}`' + (f' у `{ref}`' if ref else '')], [], []
    try:
        g = json.loads(txt)
    except ValueError as e:
        return [f'JSON недійсний: {e}'], [], []
    if not isinstance(g, dict):
        return ['Корінь JSON — не об\'єкт {ключ: значення}'], [], []
    # вкладений формат {"ex": {"squat": ...}} → плаский
    if any(isinstance(v, dict) and k in ('ex', 'mus', 'cat', 'ty', 'term') for k, v in g.items()):
        red.append('Ключі вкладені (напр. {"ex":{...}}) — потрібні плоскі ключі `ex.<id>`')
        return red, orange, info

    need = {f'ex.{i}' for i in ex} | {f'mus.{m}' for m in mus} | set(TY)
    need |= {f'cat.{c}.{s}' for c in CATS for s in ('title', 'chip')}
    have = set(g)
    for k in sorted(need - have):
        red.append(f'`{k}` — немає ключа')
    tk = {k for k in have if k.startswith('term.')}
    if terms is not None:
        for k in sorted(terms - tk):
            red.append(f'`{k}` — немає ключа')
        for k in sorted(tk - terms):
            orange.append(f'`{k}` — поза списком term.*')
    elif other_terms:
        for k in sorted(other_terms - tk):
            orange.append(f'`{k}` — є в інших мовах, тут немає (переліку term.* не задано, звірка між мовами)')
    extra = sorted(k for k in have - need if not k.startswith('term.'))
    for k in extra:
        red.append(f'`{k}` — зайвий ключ (немає у вправах/м\'язах/категоріях)')
    if not tk:
        red.append('Немає жодного ключа term.*')

    cats, src = plural_cats(lang)
    cjk = lang in ('zh-Hans', 'ko')
    for k in sorted(have):
        v = g[k]
        if isinstance(v, dict):
            fs = sorted(v)
            if fs != cats:
                red.append(f'`{k}` — форми множини {fs}, а для {lang} потрібні {cats}')
            phs = {f: sorted(PH.findall(str(x))) for f, x in v.items()}
            if len({tuple(p) for p in phs.values()}) > 1:
                red.append(f'`{k}` — у формах множини різні підстановки: {phs}')
        elif not isinstance(v, str):
            red.append(f'`{k}` — значення не рядок і не об\'єкт форм множини ({type(v).__name__})')
            continue
        for f, s in forms(v):
            nm = f'`{k}`' + (f'.{f}' if f else '')
            if not isinstance(s, str):
                red.append(f'{nm} — не рядок')
                continue
            if not s.strip():
                red.append(f'{nm} — порожнє значення')
            if s != s.strip() or '  ' in s:
                orange.append(f'{nm} — зайві пробіли: {json.dumps(s, ensure_ascii=False)}')
            if CYR.search(s):
                red.append(f'{nm} — кирилиця: {json.dumps(s, ensure_ascii=False)}')
            for desc, pred, lim in LIMITS:
                if pred(k):
                    w = width(s, cjk)
                    if w > lim:
                        red.append(f'{nm} — довжина {w} > {lim} ({desc}{", CJK=2" if cjk else ""}): {json.dumps(s, ensure_ascii=False)}')
    if any(CYR.search(k) for k in have):
        red.append('Кирилиця в назвах ключів')

    # однакові переклади для різних вправ/м'язів — можлива плутанина
    for pre in ('ex.', 'mus.'):
        seen = {}
        for k in sorted(have):
            if k.startswith(pre) and isinstance(g[k], str):
                seen.setdefault(g[k].strip().lower(), []).append(k)
        for val, ks in seen.items():
            if len(ks) > 1:
                orange.append(f'Однаковий переклад «{val}» у {", ".join(f"`{x}`" for x in ks)} — перевірити, чи не зливаються різні вправи')

    notes = read(f'i18n/{lang}/NOTATKY.md', ref)
    if notes is None:
        orange.append('Немає `NOTATKY.md` (джерела термінів)')
    else:
        urls = re.findall(r'https?://[^\s)>\]]+', notes)
        info.append(f'NOTATKY.md: {len(urls)} посилань на джерела')
        if len(urls) < 5:
            orange.append(f'У NOTATKY.md лише {len(urls)} посилань — замало для вибіркової перевірки (треба ≥ 5)')
    info.append(f'Ключів: {len(have)} (вправ {len(ex)}, м\'язів {len(mus)}, term.* {len(tk)}); форми множини для {lang}: {cats} ({src})')
    return red, orange, info


def placeholder_cross(gs):
    """Підстановки ({n} тощо) мають збігатися між мовами для того самого ключа."""
    out = {l: [] for l in gs}
    keys = set().union(*[set(g) for g in gs.values()]) if gs else set()
    for k in keys:
        per = {}
        for l, g in gs.items():
            if k in g:
                per[l] = sorted(set(sum((PH.findall(str(s)) for _, s in forms(g[k])), [])))
        if len({tuple(v) for v in per.values()}) > 1:
            for l, v in per.items():
                out[l].append(f'`{k}` — підстановки {v} відрізняються від інших мов ({per})')
    return out


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('langs', nargs='*')
    ap.add_argument('--all', action='store_true')
    ap.add_argument('--ref', help='гілка/коміт для однієї мови')
    ap.add_argument('--terms')
    ap.add_argument('--source')
    ap.add_argument('--json', action='store_true', help='вивести результат у JSON')
    a = ap.parse_args()
    langs = LANGS if a.all else a.langs
    bad = [l for l in langs if l not in LANGS]
    if not langs or bad:
        ap.error(f'мови: {", ".join(LANGS)}; невідомі: {bad}')
    ex, mus = source_keys(a.source)
    terms = load_terms(a.terms) if a.terms else None
    refs = {l: (a.ref if a.ref else ('origin/' + BRANCH[l] if a.all else None)) for l in langs}

    gs = {}
    for l in langs:
        t = read(f'i18n/{l}/glossary.json', refs[l])
        try:
            gs[l] = json.loads(t) if t else None
        except ValueError:
            gs[l] = None
    gs_ok = {l: g for l, g in gs.items() if isinstance(g, dict)}
    all_terms = {l: {k for k in g if k.startswith('term.')} for l, g in gs_ok.items()}
    cross = placeholder_cross(gs_ok) if len(gs_ok) > 1 else {}

    res, any_red = {}, False
    for l in langs:
        others = set().union(*[v for x, v in all_terms.items() if x != l]) if len(all_terms) > 1 else set()
        r, o, i = check(l, refs[l], ex, mus, terms, others)
        o += cross.get(l, [])
        res[l] = {'red': r, 'orange': o, 'info': i, 'ref': refs[l] or 'робоча копія'}
        any_red |= bool(r)
    if a.json:
        print(json.dumps(res, ensure_ascii=False, indent=1))
    else:
        for l, x in res.items():
            v = '🔴' if x['red'] else ('🟠' if x['orange'] else '✅')
            print(f'## {l} — {v}  ({x["ref"]})')
            for s in x['info']:
                print(f'- ℹ️ {s}')
            for s in x['red']:
                print(f'- 🔴 {s}')
            for s in x['orange']:
                print(f'- 🟠 {s}')
            print()
    sys.exit(1 if any_red else 0)


if __name__ == '__main__':
    main()
