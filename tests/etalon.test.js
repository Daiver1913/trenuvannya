// Крок 5 (13.12.2026): еталонна таблиця — готовність програми (найвтомленіший головний м'яз) через 0–72 год після
// типових тренувань і пробіжок. Будь-яка зміна алгоритму, що зсуває ці цифри, має бути свідомою: оновити таблицю
// разом із Daiver. Вигадані дані (tests/fixtures/etalon.js).
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer, launch, openApp } from './helpers.js';
import { ETALON, PROFILE, HOURS, T, H } from './fixtures/etalon.js';

let srv, browser;
before(async () => { srv = await startServer(); browser = await launch(); });
after(async () => { await browser?.close(); srv?.close(); });

test('крок 5: еталонна таблиця відновлення — цифри не зсуваються непомітно', async () => {
  for (const [day, name, hist, prof, want] of ETALON) {
    const { page, errors, ctx } = await openApp(browser, srv.url, { file: '_test.html', history: hist, profile: { ...PROFILE, ...(prof || {}) } });
    const got = await page.evaluate(([d, hs, T, H]) => { const M = window.__T.dayMain(d);
      return hs.map(h => { const R = window.__T.recovery(T + h * H); return Math.min(...M.map(m => R[m].p)) }) }, [day, HOURS, T, H]);
    assert.deepEqual(got, want, `${name}: год ${HOURS.join('/')}`);
    assert.deepEqual(errors, []);
    await ctx.close();
  }
});

test('крок 5: еталон — здоровий глузд між рядками', () => {
  const row = n => ETALON.find(r => r[1].startsWith(n))[4];
  const le = (a, b, why) => a.forEach((x, i) => assert.ok(x <= b[i], `${why}: ${a} vs ${b}`));
  le(row('Груди, руки — подвійний'), row('Груди, руки — звичайна'), 'подвійний обсяг — не швидше');
  le(row('Груди, руки — після місяця'), row('Груди, руки — звичайна'), 'після перерви — не швидше');
  le(row('Груди, руки — режим «Повільно»'), row('Груди, руки — звичайна'), '«Повільно» — не швидше');
  le(row('Біг 10 км, 60 хв (6'), row('Біг 5 км'), '10 км — не легше за 5');
  le(row('Біг 10 км, 52'), row('Біг 10 км, 60 хв (6'), 'швидший темп — не легше');
  le(row('Біг 10 км, 60 хв + жилет'), row('Біг 10 км, 60 хв (6'), 'з жилетом — не легше');
  le(row('Напівмарафон'), row('Біг 10 км, 52'), 'напівмарафон — найважче');
  ETALON.forEach(([, n, , , w]) => assert.equal(w[w.length - 1] >= 68 && w[0] < 70, true, n));
});
