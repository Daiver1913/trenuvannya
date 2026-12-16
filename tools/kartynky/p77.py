"""П.77: промпти для 160 нових вправ (Gemini, стиль як у kartynky/).
Читає PROMPTY.md (розділ «П.77»), пише tools/kartynky/p77-prompty.json.
Запуск: python3 tools/kartynky/p77.py — без запитів до мережі, нічого не генерує."""
import json, os, re
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
MUS = {'chest':'the CHEST (pectorals)','shoulders':'the SHOULDERS (deltoids)','triceps':'the TRICEPS (back of the upper arms)',
 'biceps':'the BICEPS','forearms':'the FOREARMS','abs':'the ABS and obliques','quads':'the QUADRICEPS (front of the thighs)',
 'calves':'the CALVES (back of the lower legs)','traps':'the TRAPEZIUS (upper back and neck)','lats':'the LATS (wide back muscles)',
 'lowerback':'the LOWER BACK (along the lower spine)','glutes':'the GLUTES','hamstrings':'the HAMSTRINGS (back of the thighs)'}
EQ = {'Гиря':'ONE glowing translucent glass kettlebell','Дві гирі':'TWO glowing translucent glass kettlebells, one in each hand',
 'Гантелі':'small glowing translucent glass DUMBBELLS (NOT kettlebells)',
 'Штанга':'a plate-loaded BARBELL: a long glowing glass bar with round weight plates on both ends (NOT kettlebells)',
 'Власна вага':'NO weights — bodyweight only, nothing in the hands unless the description names an object'}
STYLE = ('STYLE: futuristic 3D holographic anatomy render. The person is a translucent glowing cyan "X-ray hologram" figure: '
 'glass-like semi-transparent body with soft cyan rim light, the muscle shapes and the skeleton faintly visible inside in cyan lines. '
 'Faceless, smooth head. WORKING MUSCLES glow warm ORANGE from inside (like lit embers): {MUS} ALL other muscles stay cyan with no orange at all. '
 'Weights, benches, racks, boxes and bars are glowing translucent white-cyan glass. Dark navy background (#0b1220) with a faint reflective floor, '
 'one continuous background, no divider line. Anatomically correct proportions, safe technique, the same person in both images.\n'
 'Absolutely no text, letters, numbers, labels, logos or watermark. Square image.')
FLAT = re.compile(r'\b(lying|lie|lies|plank|push-?up|supine|prone|on (?:their|his) back|bench press|hollow|bridge)\b', re.I)
def muscles(pr, se):
    s = ' and '.join(MUS[m] for m in pr) + ' glow strongest bright orange'
    if se: s += '; ' + ', '.join(MUS[m] for m in se) + ' glow WEAK dim orange'
    return s + '.'
def build(it):
    stack = bool(FLAT.search(it['desc']))
    lay = ('Exactly TWO images stacked one ABOVE the other (START on top, END at the bottom), filling the whole square'
           if stack else 'Exactly TWO panels side by side (LEFT = START, RIGHT = END), no more')
    side = (' ONE-SIDED exercise: the working arm/leg is the person\'s LEFT one (single weight in the LEFT hand).' if it['side'] else '')
    return (f"Fitness app exercise card. {lay}, one continuous dark background, NO frame, NO border, NO lines, NO TEXT.\n"
            f"FULL BODY: the WHOLE person from the head to the feet is visible in BOTH images, nothing cut off, with empty space around. "
            f"The SAME male figure and the SAME camera angle in both.\nEquipment: {EQ[it['eq']]}.{side}\n"
            f"{it['desc']}\nIf a direction of movement helps, add one small glowing cyan arrow.\n\n" + STYLE.replace('{MUS}', muscles(it['pr'], it['se'])))
def parse():
    t = open(os.path.join(ROOT, 'PROMPTY.md'), encoding='utf-8').read().split('## П.77')[1].split('\n## ')[0].splitlines()
    out = []
    for i, l in enumerate(t):
        if not l.startswith('- `'): continue
        p = [x.strip() for x in l[2:].split(' · ')]
        side = 'one side' in p
        if side: p.remove('one side')
        pr = p[3].strip('*').split('+'); se = [] if p[4] in ('', '—', '-') else p[4].split('+')
        st, en = [x.strip() for x in p[5].split('→')]
        out.append({'id': p[0].strip('`'), 'eq': p[1], 'name': p[2], 'side': side, 'pr': pr, 'se': se,
                    'start': st, 'end': en, 'desc': t[i + 1].strip()})
    return out
if __name__ == '__main__':
    items = parse()
    for it in items: it['layout'] = 'stack' if FLAT.search(it['desc']) else 'side'; it['prompt'] = build(it)
    for it in items:
        for m in it['pr'] + it['se']: assert m in MUS, (it['id'], m)
    json.dump(items, open(os.path.join(ROOT, 'tools', 'kartynky', 'p77-prompty.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print(len(items), 'промптів;', sum(i['layout'] == 'stack' for i in items), 'горизонтальних (одна над одною)')
