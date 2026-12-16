#!/usr/bin/env python3
"""Іконки та екран запуску для Android з icons/icon-maskable-512.png -> tools/android/res/.

Запускати лише коли змінилася іконка (результат комітиться):  python3 tools/android/make_res.py
"""
import os
from PIL import Image, ImageDraw

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
OUT = os.path.join(ROOT, 'tools', 'android', 'res')
BG = (5, 12, 29, 255)   # тло нової іконки (16.12.2026) — щоб на екрані запуску не було видно квадрата
SRC = Image.open(os.path.join(ROOT, 'icons', 'icon-maskable-512.png')).convert('RGBA')
DPI = {'mdpi': 1, 'hdpi': 1.5, 'xhdpi': 2, 'xxhdpi': 3, 'xxxhdpi': 4}


def save(im, folder, name):
    d = os.path.join(OUT, folder)
    os.makedirs(d, exist_ok=True)
    im.save(os.path.join(d, name), optimize=True)


def fit(size):
    return SRC.resize((size, size), Image.LANCZOS)


for q, k in DPI.items():
    n = round(48 * k)
    save(fit(n), 'mipmap-' + q, 'ic_launcher.png')
    m = Image.new('L', (n * 4, n * 4), 0)
    ImageDraw.Draw(m).ellipse((0, 0, n * 4 - 1, n * 4 - 1), fill=255)
    r = fit(n)
    r.putalpha(m.resize((n, n), Image.LANCZOS))
    save(r, 'mipmap-' + q, 'ic_launcher_round.png')
    # адаптивна іконка: полотно 108dp, безпечне коло 66dp = 80% іконки maskable
    c = round(108 * k)
    fg = Image.new('RGBA', (c, c), BG)
    s = round(66 * k / 0.8)
    fg.alpha_composite(fit(s), ((c - s) // 2, (c - s) // 2))
    save(fg, 'mipmap-' + q, 'ic_launcher_foreground.png')

# екран запуску: темне тло й іконка по центру
SPLASH = {'drawable': (480, 320), 'drawable-port-mdpi': (320, 480), 'drawable-port-hdpi': (480, 800),
          'drawable-port-xhdpi': (720, 1280), 'drawable-port-xxhdpi': (960, 1600), 'drawable-port-xxxhdpi': (1280, 1920),
          'drawable-land-mdpi': (480, 320), 'drawable-land-hdpi': (800, 480), 'drawable-land-xhdpi': (1280, 720),
          'drawable-land-xxhdpi': (1600, 960), 'drawable-land-xxxhdpi': (1920, 1280)}
for folder, (w, h) in SPLASH.items():
    im = Image.new('RGBA', (w, h), BG)
    s = round(min(w, h) * 0.32)
    im.alpha_composite(fit(s), ((w - s) // 2, (h - s) // 2))
    save(im.convert('RGB'), folder, 'splash.png')

os.makedirs(os.path.join(OUT, 'values'), exist_ok=True)
with open(os.path.join(OUT, 'values', 'ic_launcher_background.xml'), 'w', encoding='utf-8') as f:
    f.write('<?xml version="1.0" encoding="utf-8"?>\n<resources>\n    <color name="ic_launcher_background">#050C1D</color>\n</resources>\n')
print('ok', OUT)
