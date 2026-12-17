// Вигадана історія тренувань для тестів (жодних справжніх даних).
// Час — київський (у грудні UTC+2), «сьогодні» в тестах — NOW.
export const NOW = '2026-12-10T12:00:00+02:00';
const T = s => Date.parse(s + '+02:00');

const PLAN = {
  A: { title: 'Груди, руки', ex: { decline_pushup: 4, floor_press: 6, oh_ext: 6, calf_shrug: 4, deadlift: 4 } },
  B: { title: 'Спина, плечі, ноги', ex: { row: 6, halo: 4, side_press: 6, gorilla: 4, goblet: 4 } },
  C: { title: 'Прес, передпліччя, ноги', ex: { windmill: 6, wrist: 6, twist: 4, snatch: 6, suitcase: 6 } },
};

// власна вага (decline_pushup) — без кг, як у справжніх даних
function strength(day, at) {
  const fin = T(at), dur = 3000;
  let volume = 0;
  const ex = Object.entries(PLAN[day].ex).map(([id, n], i) => ({
    id, sets: Array.from({ length: n }, (_, k) => { const bw = id === 'decline_pushup', w = bw ? 0 : 16 + (i % 2) * 8, r = 8 + ((i + k) % 4); volume += w * r; return { w, k: bw ? 'власна вага' : String(w), r }; }),
  }));
  return { id: 'a' + fin, title: PLAN[day].title, day, started: fin - dur * 1000, finished: fin, dur, volume, ex };
}
function run(at, km, min, hr = null, extra = {}) {
  const fin = T(at), sec = min * 60;
  return { id: 'a' + fin, title: 'Біг', day: 'R', started: fin - sec * 1000, finished: fin, dur: sec, volume: 0, ex: [], run: { km, sec, hr }, ...extra };
}

export function makeHistory() {
  const w = [];
  // листопад: щотижня A, B, C і дві пробіжки
  for (const [a, r1, b, c, r2] of [
    ['2026-11-02', '2026-11-03', '2026-11-04', '2026-11-06', '2026-11-07'],
    ['2026-11-09', '2026-11-10', '2026-11-11', '2026-11-13', '2026-11-14'],
    ['2026-11-16', '2026-11-17', '2026-11-18', '2026-11-20', '2026-11-21'],
    ['2026-11-23', '2026-11-24', '2026-11-25', '2026-11-27', '2026-11-28'],
  ]) {
    w.push(strength('A', a + 'T18:00:00'), run(r1 + 'T07:30:00', 8.2, 48), strength('B', b + 'T18:00:00'),
      strength('C', c + 'T18:00:00'), run(r2 + 'T09:00:00', 10.1, 58, 151));
  }
  w.push(strength('A', '2026-11-29T18:00:00'));
  // грудень, 1–6: лише 2 силові з 3 і 2 пробіжки з 2 → «не встиг: 1 силове»
  w.push(strength('B', '2026-12-01T18:00:00'), run('2026-12-02T07:30:00', 8.5, 49, 148),
    strength('C', '2026-12-04T18:00:00'),
    run('2026-12-05T09:00:00', 9.8, 57, 150, { src: 'hc', app: 'OHealth' }));
  return w.sort((x, y) => y.finished - x.finished);
}

// Файл копії з «отруєними» записами: застосунок має їх відкинути або очистити.
export function poisonedBackup() {
  const X = '<img src=x onerror="window.__pwn=1">';
  return {
    app: 'trenuvannya', v: 1,
    profile: { name: 'Тест' + X, born: '1990', theme: '<b>', kb: [16, '24', 9999, 'x'], __proto__: { admin: 1 }, evil: X,
      goals: [{ id: 'g1', t: 'ex', e: 'goblet', w: 16, r: 10 }, { id: 'g2"><img>', t: 'ex', e: 'goblet', w: 16, r: 10 }, { id: 'g3', t: 'ex', e: 'nope', w: 1, r: 1 }] },
    workouts: [
      { id: 'e1', title: 'День ' + X, day: 'A', started: 1790000000000, finished: 1790000600000, dur: 600, volume: 100, app: X, src: 'hc',
        ex: [{ id: 'goblet', sets: [{ w: 16, k: '16' + X, r: 10 }, { w: '<svg onload=alert(1)>', r: 5 }, { w: 16, r: 1e9 }] },
          { id: '__proto__', sets: [{ w: 1, r: 1 }] }, { id: 'notreal', sets: [{ w: 1, r: 1 }] }] },
      { id: 'e2', title: 'Біг', day: 'R', started: 1790100000000, finished: 1790102000000, dur: 2000, volume: 0, ex: [], run: { km: '5' + X, sec: 2000, hr: 150 } },
      { id: 'e3"><img src=x onerror=alert(1)>', finished: 1790000000000 },
      { id: 'e4', finished: '<img>' },
      { id: 'e5', finished: 99999999999999 },
      'not an object', null,
      { id: 'e1', title: 'дубль', finished: 1790000600000 },
    ],
  };
}

// Багато років тренувань у теперішньому форматі (час кожного підходу, відпочинок): 3 силові й 2 пробіжки на тиждень.
// hr: true — ще й пульс з годинника кожні 5 с (так його зберігатиме застосунок, коли читатиме годинник напряму).
export function makeYears(years, { hr = false } = {}) {
  const w = [], end = Date.parse(NOW), week = 7 * 864e5;
  for (let k = Math.round(years * 52); k > 0; k--) {
    const mon = end - k * week;
    ['A', 'B', 'C'].forEach((day, i) => {
      const fin = mon + (i * 2 * 864e5) + 18 * 3600e3, x = strength(day, new Date(fin).toISOString().slice(0, 19));
      x.id = 'a' + fin; x.started = fin - x.dur * 1000; x.finished = fin; x.rest = 90;
      let t = 120; x.ex.forEach(e => e.sets.forEach(s => { t += s.r * 3 + 90; s.at = t; }));
      if (hr) { x.hr = []; for (let s = 0; s <= x.dur; s += 5) x.hr.push(s, 95 + ((s / 5) % 60)); }
      w.push(x);
    });
    for (const d of [1, 5]) { const fin = mon + d * 864e5 + 8 * 3600e3; w.push({ ...run('2026-01-01T00:00:00', 8.4, 49, 150), id: 'a' + fin, started: fin - 49 * 60e3, finished: fin }); }
  }
  return w.sort((x, y) => y.finished - x.finished);
}
