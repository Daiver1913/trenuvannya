// Вигадані записи в усіх форматах, які вже бували в історії (структура — як у справжніх копіях, значення вигадані).
const T = s => Date.parse(s + '+02:00');

export function oldFormats() {
  const w = [];
  // 1) імпорт з Lyfta (2024–2025): id «l…», підходи без підпису ваги, позначка «невдалий», старі вправи, день «X»
  w.push({ id: 'l1726300000000', title: 'Груди, руки', day: 'A', started: T('2024-09-14T17:00:00'), finished: T('2024-09-14T18:05:00'), dur: 3900, volume: 2880, src: 'lyfta',
    ex: [{ id: 'conc_curl', sets: [{ w: 12, r: 10 }, { w: 12, r: 8, bad: 1 }] }, { id: 'low_fly', sets: [{ w: 10, r: 12 }] }, { id: 'arnold', sets: [{ w: 12, r: 10 }] }] });
  w.push({ id: 'l1730000000000', title: 'Вечерняя тренировка', day: 'X', started: T('2024-10-27T19:00:00'), finished: T('2024-10-27T20:10:00'), dur: 4200, volume: 5000, src: 'lyfta',
    ex: [{ id: 'swing', sets: [{ w: 24, r: 20 }, { w: 24, r: 20 }] }, { id: 'figure8', sets: [{ w: 16, r: 10 }] }, { id: 'bottoms_up', sets: [{ w: 12, r: 6 }] },
      { id: 'dbl_clean', sets: [{ w: 16, r: 8 }] }, { id: 'two_arm_row', sets: [{ w: 16, r: 10 }] }, { id: 'upright_row', sets: [{ w: 16, r: 10 }] }, { id: 'alt_curl', sets: [{ w: 12, r: 10 }] }] });
  // 2) імпорт з Health Connect: силове без вправ (day H + тип) і пробіжка без пульсу
  w.push({ id: 'h1745000000000', title: 'Силове', day: 'H', hct: 70, started: T('2025-04-18T18:00:00'), finished: T('2025-04-18T18:50:00'), dur: 3000, volume: 0, ex: [], src: 'hc', app: 'OHealth' });
  w.push({ id: 'h1746000000000', title: 'Біг', day: 'R', started: T('2025-04-30T07:00:00'), finished: T('2025-04-30T07:55:00'), dur: 3300, volume: 0, ex: [], run: { km: 9, sec: 3300, hr: null }, src: 'hc', app: 'OHealth' });
  // 3) ранні версії застосунку: підходи з підписом ваги, без часу підходів і без відпочинку
  w.push({ id: 'a1764000000000', title: 'Спина, плечі, ноги', day: 'B', started: T('2025-11-24T18:00:00'), finished: T('2025-11-24T18:55:00'), dur: 3300, volume: 1920,
    ex: [{ id: 'row', sets: [{ w: 24, k: '24', r: 10 }, { w: 24, k: '24', r: 10 }] }, { id: 'halo', sets: [{ w: 16, k: '16', r: 10 }] }] });
  w.push({ id: 'a1764500000000', title: 'Біг', day: 'R', started: T('2025-11-30T09:00:00'), finished: T('2025-11-30T10:00:00'), dur: 3600, volume: 0, ex: [], run: { km: 10.1, sec: 3600, hr: 151 } });
  // 4) теперішній формат: час підходів, відпочинок, пульс з годинника
  w.push({ id: 'a1765000000000', title: 'Прес, передпліччя, ноги', day: 'C', started: T('2026-11-20T18:00:00'), finished: T('2026-11-20T18:30:00'), dur: 1800, volume: 640, rest: 90,
    ex: [{ id: 'windmill', sets: [{ w: 16, k: '16', r: 10, at: 300 }, { w: 16, k: '16', r: 10, at: 420 }] }, { id: 'snatch', sets: [{ w: 16, k: '16', r: 10, at: 600 }, { w: 16, k: '16', r: 10, at: 720 }] }],
    hr: [0, 90, 300, 135, 420, 140, 600, 150, 720, 155, 1800, 110] });
  return w.sort((x, y) => y.finished - x.finished);
}

// Профіль старих версій: рік народження, зріст і пульс рядками, без статі
export const oldProfile = () => ({ name: 'Тест', born: '1990', height: '180', hrmax: '', kb: [16, 24], db: [10], plan: { s: 3, r: 2, km: 10 }, rest: 90, recov: 1,
  bw: [{ t: T('2025-01-10T08:00:00'), kg: 84 }], meas: [{ t: T('2025-01-10T08:00:00'), chest: 104, waist: 88 }], goals: [{ id: 'g1700000000000', t: 'run', km: 10, min: 55 }],
  wake: 'on', sig: 'both', theme: 'auto', fs: 'n', bkr: 'off', bk: 0, bkNext: 0 });
