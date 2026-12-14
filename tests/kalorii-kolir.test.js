// Пункт 21 (і повторно 14.12.2026): калорії — зеленим, не червоним. Перевіряємо код: жоден рядок з «ккал» не має червоного кольору.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { ROOT } from './helpers.js';

test('калорії ніде не червоні (var(--hot))', () => {
  const dir = path.join(ROOT, 'src/js'), bad = [];
  for (const f of fs.readdirSync(dir)) fs.readFileSync(path.join(dir, f), 'utf8').split('\n').forEach((l, i) => {
    for (const m of l.matchAll(/var\(--hot\)/g)) {
      const near = l.slice(Math.max(0, m.index - 50), m.index + 60);
      if (/ккал|Калорі|Спалено|kcal/.test(near)) bad.push(`${f}:${i + 1}`);
    }
  });
  assert.deepEqual(bad, []);
});
