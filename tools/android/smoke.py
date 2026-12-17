#!/usr/bin/env python3
"""Перевірка APK на справжньому Android (емулятор у GitHub Actions): python3 smoke.py <apk> [--play].

1. Застосунок встановлюється, запускається і не падає; на екрані головна сторінка.
2. Натискання працюють: вкладка «Статистика» відкривається.
3. Оновлення поверх старої версії не стирає дані: розпочате тренування лишається після перевстановлення.
4. Кнопка «Перевірити оновлення» доходить до GitHub і показує результат (без мережі в емуляторі — лише попередження).
2б. Системна кнопка «Назад» повертає на головну, а не закриває застосунок.
2в. «Пристрої» → «＋ Додати пристрій»: є вибір типу; нативні плагіни Health і BluetoothLe є в APK (без системних запитів);
    екран пояснення дозволів Health Connect відкривається (вбудована політика конфіденційності).
--play — пакет для Google Play (універсальний APK, зроблений з AAB): чиста установка, кроки 1, 2, 2б, 2в, а замість 3 і 4 —
перевірка, що на сторінці «Резервна копія» НЕМАЄ оновлення з GitHub (у Play-збірці його бути не може),
а в «Про застосунок» є політика конфіденційності.
Знімки екрана й дерево елементів — у папці smoke/ (або smoke-play/; викладаються як артефакт).
"""
import os, re, subprocess, sys, time
import xml.etree.ElementTree as ET

PLAY = '--play' in sys.argv[1:]
APK, PKG, OUT = [a for a in sys.argv[1:] if not a.startswith('--')][0], 'com.trenuvannya.app', 'smoke-play' if PLAY else 'smoke'
os.makedirs(OUT, exist_ok=True)


def adb(*a, check=True):
    r = subprocess.run(['adb', *a], capture_output=True, text=True, timeout=180)
    if check and r.returncode:
        sys.exit(f'::error::adb {" ".join(a)}: {r.stdout}{r.stderr}')
    return r.stdout


def fail(msg, name='fail'):
    # знімок і всі написи — прямо в журнал, щоб причину було видно без завантаження артефакту
    root = snap(name)
    show(name)
    print('Написи на екрані:', [t for t in texts(root) if t][:80])
    sys.exit(f'::error::{msg} (див. артефакт {OUT}/{name}.png)')


def snap(name):
    """Знімок екрана і дерево елементів (WebView теж віддає свої елементи через спеціальні можливості)."""
    with open(f'{OUT}/{name}.png', 'wb') as f:
        f.write(subprocess.run(['adb', 'exec-out', 'screencap', '-p'], capture_output=True, timeout=60).stdout)
    for _ in range(3):
        # старий файл прибираємо: якщо dump не вдасться (емулятор «не в спокої»), не прочитаємо застаріле дерево
        adb('shell', 'rm', '-f', '/sdcard/ui.xml', check=False)
        d = adb('shell', 'uiautomator', 'dump', '/sdcard/ui.xml', check=False)
        x = adb('shell', 'cat', '/sdcard/ui.xml', check=False)
        if not x.lstrip().startswith('<?xml'):
            print(f'  дерево елементів не знято ({name}): {d.strip()[:160]}')
        if x.lstrip().startswith('<?xml'):
            open(f'{OUT}/{name}.xml', 'w').write(x)
            return ET.fromstring(x)
        time.sleep(2)
    return ET.fromstring('<hierarchy/>')


def show(name):
    """Зменшений знімок екрана прямо в журнал (base64), щоб його можна було подивитися без завантаження артефакту."""
    try:
        import base64, io
        from PIL import Image
        im = Image.open(f'{OUT}/{name}.png').convert('RGB')
        im = im.resize((360, round(im.height * 360 / im.width)))
        b = io.BytesIO(); im.save(b, 'JPEG', quality=60)
        d = base64.b64encode(b.getvalue()).decode()
        for i in range(0, len(d), 2000):
            print(f'IMG {name} {d[i:i + 2000]}')
    except Exception as e:
        print('знімок у журнал не вдався:', e)


def scrolled(name):
    """Головна, прокручена до середини: видно, що робиться під нижньою панеллю і біля системної смуги."""
    W, H = map(int, re.findall(r'(\d+)x(\d+)', adb('shell', 'wm', 'size'))[-1])
    adb('shell', 'input', 'swipe', str(W // 2), str(int(H * .7)), str(W // 2), str(int(H * .3)), '500')
    time.sleep(2)
    snap(name); show(name)


def texts(root):
    return [n.get('text') or n.get('content-desc') or '' for n in root.iter('node')]


ANR = {'n': 0}


def system_anr(root):
    """Вікно «… isn't responding» від системи емулятора (Pixel Launcher, System UI) — не наш застосунок: натискаємо «Wait».
    Якщо після двох «Wait» вікно з’являється знову — «Close app» (система перезапустить свій екран) і знову відкриваємо
    «Тренування» (дані зберігаються). Якщо не відповідає сам застосунок «Тренування» — це помилка, і вікно не закриваємо."""
    t = ' '.join(texts(root))
    if not re.search(r"isn.t responding|не відповідає", t) or re.search(r'Тренування', t):
        return False
    ANR['n'] += 1
    close = ANR['n'] > 2
    for n in root.iter('node'):
        txt, rid = n.get('text') or '', n.get('resource-id') or ''
        if (close and (txt in ('Close app', 'Закрити застосунок') or rid == 'android:id/aerr_close')) or \
           (not close and (txt in ('Wait', 'Зачекати') or rid == 'android:id/aerr_wait')):
            x, y = center(n)
            print(f'  системне вікно «не відповідає» емулятора — натискаю «{txt or rid}»:', [v for v in texts(root) if v])
            adb('shell', 'input', 'tap', str(x), str(y))
            time.sleep(2)
            if close:
                ANR['n'] = 0
                time.sleep(3)
                start()
            return True
    return False


def wait_for(pattern, name, sec=40, last=False, soft=False):
    """Чекає, поки на екрані з’явиться текст за шаблоном; повертає вузол (last — останній з таких, напр. у нижній панелі).
    soft — не падати, а повернути None, якщо не з’явилось."""
    end = time.time() + sec
    while time.time() < end:
        root = snap(name)
        if system_anr(root):
            end += 5
            continue
        found = [n for n in root.iter('node') if re.search(pattern, ((n.get('text') or '') + ' ' + (n.get('content-desc') or '')).strip())]
        if found:
            return found[-1] if last else found[0]
        time.sleep(3)
    print('Текст на екрані:', [t for t in texts(root) if t])
    if soft:
        return None
    fail(f'на екрані не з’явилось «{pattern}»', name)


def center(node):
    x1, y1, x2, y2 = map(int, re.findall(r'\d+', node.get('bounds')))
    return (x1 + x2) // 2, (y1 + y2) // 2


def tap(node, pattern=None, name='tap'):
    """Натискає на елемент; якщо він за краєм екрана або під нижньою панеллю — спершу прокручує."""
    W, H = map(int, re.findall(r'(\d+)x(\d+)', adb('shell', 'wm', 'size'))[-1])
    for _ in range(8):
        x, y = center(node)
        print(f'  «{node.get("text")}» {node.get("bounds")} екран {W}x{H}')
        if 0.12 * H < y < 0.78 * H or pattern is None:
            adb('shell', 'input', 'tap', str(x), str(y))
            return
        # елемент за краєм екрана Android віддає з нульовими координатами — тоді гортаємо вниз
        d = 0.35 * H if (x, y) == (0, 0) or y >= 0.78 * H else -0.35 * H
        adb('shell', 'input', 'swipe', str(W // 2), str(int(H / 2 + d / 2)), str(W // 2), str(int(H / 2 - d / 2)), '400')
        time.sleep(1.5)
        node = wait_for(pattern, name)
    fail(f'не вдалося докрутити до «{pattern}»', name)


def alive():
    return adb('shell', 'pidof', PKG, check=False).strip() != ''


def start():
    adb('shell', 'am', 'start', '-W', '-n', f'{PKG}/.MainActivity')


print('Android', adb('shell', 'getprop', 'ro.build.version.release').strip(),
      '| WebView', (re.findall(r'versionName=(\S+)', adb('shell', 'dumpsys', 'package', 'com.google.android.webview', check=False)) or ['?'])[0])

# 1. встановлення і запуск (пакет для Play — чиста установка: інший набір плагінів, ніж у пакета з GitHub)
if PLAY:
    adb('uninstall', PKG, check=False)
    adb('install', APK)
else:
    adb('install', '-r', APK)
adb('logcat', '-c')
start()
wait_for(r'Головна|Тренування', '1-zapusk')
time.sleep(3)
if not alive():
    fail('застосунок закрився одразу після запуску', '1-zapusk')
# п.92: при першому запуску — «знайомство» (7 кроків); воно мусить з'явитись, пропускаємо його
onb = wait_for(r'^Пропустити$', '1a-znayomstvo', sec=20, soft=True)
if onb is None:
    fail('при першому запуску не з’явилось «знайомство»', '1a-znayomstvo')
tap(onb)
if wait_for(r'Крок 1 з|Рівень підготовки', '1a-znayomstvo', sec=4, soft=True) is not None:
    fail('«Пропустити» не закрило знайомство', '1a-znayomstvo')

# п.85: на «Головній» тепер лише готові програми; «ПОЧАТИ/ПРОДОВЖИТИ» — у вкладці «Тренування»
HOME = r'Готові програми|ПОЧАТИ|ПРОДОВЖ'


def train(name):
    tap(wait_for(r'^Тренування$', name, last=True))
    return wait_for(r'ПОЧАТИ|ПРОДОВЖ', name)


# 1б. низ екрана з прокрученим вмістом: жестова навігація і три кнопки
scrolled('1b-zhesty')
adb('shell', 'cmd', 'overlay', 'enable', 'com.android.internal.systemui.navbar.threebutton', check=False)
time.sleep(4)
scrolled('1c-knopky')
adb('shell', 'cmd', 'overlay', 'enable', 'com.android.internal.systemui.navbar.gestural', check=False)
time.sleep(4)
# після зміни навігації WebView інколи перестає віддавати свої елементи для перевірки — перезапуск (дані зберігаються)
adb('shell', 'am', 'force-stop', PKG)
start()
wait_for(HOME, '1d-perezapusk')
train('1d-perezapusk')

# 2. натискання: вкладка «Статистика»
tap(wait_for(r'Статистика', '2-vkladky', last=True))
# натискання могло прийти, поки WebView ще зайнятий або поверх системного вікна «не відповідає» — тоді ще раз
if wait_for(r'Твій прогрес|СТАТИСТИКА', '2-statystyka', sec=15, soft=True) is None:
    tap(wait_for(r'Статистика', '2-vkladky', last=True))
    wait_for(r'Твій прогрес|СТАТИСТИКА', '2-statystyka')

# 2б. системна кнопка «Назад» (плагін @capacitor/app): зі «Статистики» — на головну, застосунок не закривається
adb('shell', 'input', 'keyevent', '4')
wait_for(HOME, '2b-nazad')

# 2в. пункт 26: «Пристрої» → майстер «＋ Додати пристрій». Справжніх дозволів не даємо (системні вікна не відкриваються):
# перевіряємо лише, що плагіни Health і BluetoothLe є в APK і застосунок доходить до свого екрана пояснення.
def menu(name):
    m = wait_for(r'(^|\s)Меню(\s|$)', name, soft=True)
    if m is None:
        W, H = map(int, re.findall(r'(\d+)x(\d+)', adb('shell', 'wm', 'size'))[-1])
        m = next((n for n in snap(name).iter('node') if n.get('clickable') == 'true' and n.get('bounds')
                  and center(n)[0] < 0.25 * W and 0.02 * H < center(n)[1] < 0.15 * H), None)
        if m is None:
            fail('не знайшов кнопку меню ☰', name)
    tap(m)


# «Пристрої» — нижня вкладка (не в меню ☰)
tap(wait_for(r'^Пристрої$', '2v-prystroi', last=True))
tap(wait_for(r'ДОДАТИ ПРИСТРІЙ', '2v-prystroi'), r'ДОДАТИ ПРИСТРІЙ', '2v-prystroi')
wait_for(r'Що підключаємо', '2v-typ')
wait_for(r'Нагрудний пульсометр', '2v-typ')
tap(wait_for(r'Годинник або браслет', '2v-typ'), r'Годинник або браслет', '2v-typ')
# Health Connect в емуляторі (Android 14+) вбудований: «ok» → наше пояснення; на старших — «не встановлено»
hc = wait_for(r'Дані з годинника|Health Connect не встановлено|Health Connect треба оновити|Health Connect у цій збірці застосунку недоступний', '2v-health')
if 'збірці застосунку недоступний' in (hc.get('text') or ''):
    fail('у застосунку немає плагіна Health (Health Connect)', '2v-health')
show('2v-health')
tap(wait_for(r'Назад', '2v-health'))
tap(wait_for(r'Нагрудний пульсометр', '2v-typ'), r'Нагрудний пульсометр', '2v-typ')
bt = wait_for(r'Пульс наживо по Bluetooth|пульсометр у цій збірці застосунку недоступний', '2v-bluetooth')
if 'збірці застосунку недоступний' in (bt.get('text') or ''):
    fail('у застосунку немає плагіна Bluetooth', '2v-bluetooth')
tap(wait_for(r'Не зараз', '2v-bluetooth'), r'Не зараз', '2v-bluetooth')
# екран пояснення дозволів, який відкриває Health Connect (Android 13 і нижче — ця дія; 14+ — лише системою)
adb('shell', 'am', 'start', '-W', '-a', 'androidx.health.ACTION_SHOW_PERMISSIONS_RATIONALE', '-n', f'{PKG}/.HealthRationaleActivity')
wait_for(r'Health Connect', '2v-poyasnennya')
wait_for(r'лише читає|Політика конфіденційності', '2v-poyasnennya')
show('2v-poyasnennya')
adb('shell', 'input', 'keyevent', '4')
# «Назад» закриває екран пояснення; якщо Android відкрив його в окремому завданні — повертаємось у застосунок самі
if wait_for(r'Підключені пристрої', '2v-povernennya', sec=15, soft=True) is None:
    start()
    wait_for(r'Підключені пристрої', '2v-povernennya')
adb('shell', 'input', 'keyevent', '4')
wait_for(HOME, '2v-holovna')

def collect(name, until=None):
    """Гортає поточну сторінку до кінця, збираючи всі тексти (або доки не знайдеться until)."""
    W, H = map(int, re.findall(r'(\d+)x(\d+)', adb('shell', 'wm', 'size'))[-1])
    seen, last = [], None
    for k in range(10):
        root = snap(f'{name}-{k}')
        t = [x for x in texts(root) if x]
        seen += t
        if until and any(re.search(until, x) for x in seen):
            break
        if t == last:   # сторінка більше не гортається — кінець
            break
        last = t
        adb('shell', 'input', 'swipe', str(W // 2), str(int(H * .75)), str(W // 2), str(int(H * .3)), '400')
        time.sleep(1.5)
    return seen


def no_update():
    """Пакет для Play: на сторінці «Резервна копія» (п.94: там і оновлення) немає оновлення з GitHub,
    а в «Про застосунок» є політика конфіденційності й застереження, що це не медичний виріб."""
    menu('4p-menyu')
    tap(wait_for(r'^Резервна копія', '4p-kopiya', last=True))
    wait_for(r'Резервна копія й оновлення|Зберегти копію', '4p-kopiya')
    seen = collect('4p-kopiya')
    bad = [t for t in seen if re.search(r'Перевірити оновлення|Оновлення застосунку', t)]
    if bad:
        fail(f'у пакеті для Google Play є оновлення з GitHub: {bad[:3]}', '4p-kopiya')
    menu('4p-menyu2')
    tap(wait_for(r'^Про застосунок', '4p-about', last=True))
    seen = collect('4p-about', r'Політика конфіденційності')
    if not any(re.search(r'Політика конфіденційності', t) for t in seen):
        fail('у «Про застосунок» немає політики конфіденційності', '4p-about')
    if not any(re.search(r'не є медичним виробом', t) for t in seen):
        fail('у «Про застосунок» немає застереження «не є медичним виробом»', '4p-about')
    show('4p-about')
    print('Пакет для Google Play: оновлення з GitHub немає, політика й застереження є ✓')


def logs_ok():
    crash = adb('logcat', '-d', '-b', 'crash', check=False)
    if PKG in crash:
        print(crash)
        fail('у журналі є падіння застосунку', '5-kinec')
    log = adb('logcat', '-d', check=False)
    # помилки сторінки (журнал WebView); системне «JavaBinder: Uncaught remote exception» — не наше
    bad = [l for l in log.splitlines() if re.search(r'Uncaught (\w*Error|\(in promise\))|Content Security Policy', l) and 'JavaBinder' not in l]
    if bad:
        print('\n'.join(bad[:20]))
        fail('у журналі є помилки JavaScript або блокування CSP', '5-kinec')
    snap('5-kinec')


if PLAY:
    # 3 (оновлення поверх) і 4 (оновлення з GitHub) — не для пакета з Play: оновлює сам Play
    no_update()
    logs_ok()
    print('Перевірка пакета для Google Play на Android пройдена ✓')
    sys.exit(0)

# 3. оновлення поверх себе зберігає дані
tap(train('3-trenuvannya'), r'ПОЧАТИ', '3-trenuvannya')   # п.85: «ПОЧАТИ» — у вкладці «Тренування»
# п.68: на початку першої програми застосунок один раз питає дозвіл на сповіщення (Android 13+, системне вікно) —
# вікно має з'явитись; дозволяємо, інакше воно закриває екран програми
ntf = wait_for(r'^(Allow|Дозволити)$', '3-dozvil', sec=20, soft=True)
if ntf is not None:
    tap(ntf)
# п.68: точних будильників немає — системного екрана «Будильники й нагадування» бути не повинно
if wait_for(r'(?i)alarms and reminders|setting alarms|будильник', '3-budylnyk', sec=4, soft=True) is not None:
    fail('після дозволу на сповіщення відкрився системний екран точних будильників', '3-budylnyk')
wait_for(r'ЗАВЕРШИТИ|Завершити', '3-trenuvannya')
time.sleep(2)
adb('shell', 'am', 'force-stop', PKG)
adb('install', '-r', APK)
start()
wait_for(HOME, '3-pislya-onovlennya')
n = train('3-pislya-onovlennya')
if 'ПРОДОВЖ' not in (n.get('text') or '') + (n.get('content-desc') or ''):
    fail('після оновлення поверх незавершене тренування не збереглося', '3-pislya-onovlennya')

# 4. кнопка «Перевірити оновлення» (плагін AppUpdate, мережа до GitHub)
# п.94: «Резервна копія й оновлення» — у меню ☰ зверху зліва (кнопка з підписом «Меню» для читачів екрана)
# запасний шлях у menu(): WebView не віддав підпис кнопки — беремо клікабельний елемент у лівому верхньому куті
menu('4-menyu')
tap(wait_for(r'^Резервна копія', '4-kopiya', last=True))   # п.94: оновлення — на сторінці «Резервна копія»
tap(wait_for(r'Перевірити оновлення', '4-nalashtuvannya'), r'Перевірити оновлення', '4-nalashtuvannya')
# натискання одразу після прокрутки може промахнутись (екран ще рухається) — тоді натискаємо ще раз
if wait_for(r'Перевіряю|остання версія|Є нова версія|Немає з’єднання|Не вдалося перевірити', '4-onovlennya', sec=15, soft=True) is None:
    time.sleep(2)
    tap(wait_for(r'Перевірити оновлення', '4-nalashtuvannya'), r'Перевірити оновлення', '4-nalashtuvannya')
# результат залежить від мережі емулятора до GitHub: без неї — попередження, а не падіння. Кнопка й сама перевірка мусять
# працювати: якщо немає ні результату, ні повідомлення про мережу — це помилка
if wait_for(r'остання версія|Є нова версія', '4-onovlennya', sec=40, soft=True) is None:
    t = ' '.join(texts(snap('4-onovlennya')))
    m = re.search(r'Немає з’єднання[^.]*|Не вдалося перевірити[^.]*', t)
    if not m:
        fail('після «Перевірити оновлення» немає ні результату, ні повідомлення про мережу', '4-onovlennya')
    print(f'::warning::Перевірка оновлення не дійшла до GitHub (мережа емулятора): «{m.group(0)}». Крок 4 пропущено.')
show('4-onovlennya')

logs_ok()
print('Перевірка на Android пройдена ✓')
