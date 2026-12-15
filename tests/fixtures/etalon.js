// Еталонні приклади відновлення (крок 5, 13.12.2026). Вигадані дані.
// Фон «тренований»: 9 силових 8–27 днів тому (поза 7-денним вікном втоми) + 8 пробіжок по 10 км за 6:00/км.
import { NOW } from './history.js';
export const T = Date.parse(NOW), H = 36e5, D = 864e5;
export const HOURS = [0, 6, 12, 24, 36, 48, 72];
const sets = (n, r = 10) => Array.from({ length: n }, (_, i) => ({ w: 16, k: '16', r, at: 120 * (i + 1) }));
const DX = {
  A: { decline_pushup: 4, floor_press: 6, oh_ext: 6, calf_shrug: 4, deadlift: 4 },
  B: { row: 6, halo: 4, side_press: 6, gorilla: 4, goblet: 4 },
  C: { windmill: 6, wrist: 6, twist: 4, snatch: 6, suitcase: 6 },
};
const P = (id, day, endT, mul = 1) => ({ id, title: day, day, started: endT - 2700e3, finished: endT, dur: 2700, volume: 0, ex: Object.entries(DX[day]).map(([e, n]) => ({ id: e, sets: sets(n * mul) })) });
const RUN = (id, endT, km, sec, kg) => ({ id, title: 'Біг', day: 'R', started: endT - sec * 1000, finished: endT, dur: sec, volume: 0, ex: [], run: kg ? { km, sec, kg } : { km, sec } });
const bgW = Array.from({ length: 9 }, (_, i) => P('bg' + i, 'ABC'[i % 3], T - (8 + 2 * i) * D));
const bgR = Array.from({ length: 8 }, (_, i) => RUN('bgr' + i, T - (8 + 2.5 * i) * D, 10, 3600));
const BG = [...bgW, ...bgR];
export const PROFILE = { name: 'Тест', bkr: 'off', bw: [{ d: '2026-12-01', kg: 80 }] };
// [програма, назва, історія, профіль, очікувана готовність програми (%) на HOURS]
export const ETALON = [
  ['A', 'Груди, руки — звичайна', [...BG, P('x', 'A', T)], null, [41, 55, 63, 76, 90, 100, 100]],
  ['B', 'Спина, плечі, ноги — звичайна', [...BG, P('x', 'B', T)], null, [30, 44, 51, 65, 79, 92, 100]],
  ['C', 'Прес, передпліччя, ноги — звичайна', [...BG, P('x', 'C', T)], null, [22, 35, 43, 56, 65, 74, 92]], // 15.12.2026: було 28/41/47 — у «валізі» головні тепер сідниці, біцепс стегна, прес (рішення Daiver)
  ['A', 'Груди, руки — подвійний обсяг', [...BG, P('x', 'A', T, 2)], null, [17, 30, 38, 51, 65, 79, 100]],
  ['A', 'Груди, руки — після місяця перерви', [...bgR.slice(0, 2), P('x', 'A', T)], null, [28, 42, 50, 63, 77, 91, 100]],
  ['A', 'Груди, руки — режим «Повільно»', [...BG, P('x', 'A', T)], { recov: 1.25 }, [41, 54, 60, 71, 82, 93, 100]],
  ['R', 'Біг 5 км, 30 хв (6:00/км)', [...BG, RUN('x', T, 5, 1800)], null, [69, 80, 85, 94, 100, 100, 100]],
  ['R', 'Біг 10 км, 60 хв (6:00/км)', [...BG, RUN('x', T, 10, 3600)], null, [35, 49, 55, 64, 73, 82, 100]],
  ['R', 'Біг 10 км, 52 хв (5:12/км, швидше звичного)', [...BG, RUN('x', T, 10, 3120)], null, [21, 35, 40, 49, 59, 68, 86]],
  ['R', 'Біг 10 км, 60 хв + жилет 8 кг', [...BG, RUN('x', T, 10, 3600, 8)], null, [28, 42, 47, 56, 65, 74, 93]],
  ['R', 'Напівмарафон 21,1 км, 2:15', [...BG, RUN('x', T, 21.1, 8100)], null, [7, 18, 23, 32, 41, 50, 68]],
];
