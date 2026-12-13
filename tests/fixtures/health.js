// Вигаданий годинник і пульсометр (пункт 26): дані Health Connect і плагін Bluetooth для тестів і знімків.
// Жодних справжніх даних: усе згенеровано тут відносно NOW (10.12.2026, 12:00, Київ).
const T = s => Date.parse(s + '+02:00');

/** Записи Health Connect за типами — у форматі, який віддає PLAT.health.read (див. src/js/00-platform.js). */
export function makeHealth() {
  const d = { HeartRate: [], RestingHeartRate: [], SleepSession: [], Steps: [], TotalCaloriesBurned: [], ActiveCaloriesBurned: [], ExerciseSession: [], Distance: [] };
  const app = 'OHealth';
  // пульс у спокої: звичний 54 (медіана за 30 днів), сьогодні 58 → «+4 від звичного»
  const base = [54, 53, 55, 54, 52, 56, 54];
  for (let k = 30; k >= 1; k--) d.RestingHeartRate.push({ t: T('2026-12-10T06:30:00') - k * 864e5, bpm: base[k % 7], app });
  d.RestingHeartRate.push({ t: T('2026-12-10T06:30:00'), bpm: 58, app });
  // сон: сьогодні 23:35 → 06:15 = 6 год 40 хв; раніше — по 7 з чимось
  d.SleepSession.push({ s: T('2026-12-09T23:35:00'), e: T('2026-12-10T06:15:00'), app });
  for (let k = 1; k <= 3; k++) d.SleepSession.push({ s: T('2026-12-08T23:10:00') - (k - 1) * 864e5, e: T('2026-12-09T06:40:00') - (k - 1) * 864e5, app });
  // кроки: сьогодні 8 412 до полудня; попередні 6 днів
  [['07', 5400], ['08', 900], ['09', 700], ['10', 812], ['11', 600]].forEach(([h, n]) =>
    d.Steps.push({ s: T(`2026-12-10T${h}:00:00`), e: T(`2026-12-10T${h}:59:59`), n, app }));
  [7200, 9100, 6400, 10300, 5800, 8000].forEach((n, i) => { const s = T('2026-12-04T09:00:00') + i * 864e5; d.Steps.push({ s, e: s + 10 * 3600e3, n, app }); });
  d.TotalCaloriesBurned.push({ s: T('2026-12-10T00:00:00'), e: T('2026-12-10T12:00:00'), kcal: 1486, app });
  // пробіжка з годинника сьогодні: 10,0 км за 1:02:00
  const rs = T('2026-12-10T07:00:00'), re = rs + 62 * 60e3;
  d.ExerciseSession.push({ s: rs, e: re, t: 56, title: 'Біг', app });
  d.Distance.push({ s: rs, e: re, m: 10000, app });
  d.ActiveCaloriesBurned.push({ s: rs, e: re, kcal: 640, app });
  for (let k = 0, t = rs; t <= re; k++, t += 5000) d.HeartRate.push({ t, bpm: Math.round(150 + 14 * Math.sin(k / 40) + (k % 7) - 3) });
  // силова програма 11:10–12:00 (у знімках і тестах її завершують о 12:00): пульс і активні калорії
  const ws = T('2026-12-10T11:10:00'), we = T('2026-12-10T12:00:00');
  d.ExerciseSession.push({ s: ws, e: we, t: 70, title: 'Силове тренування', app });
  d.ActiveCaloriesBurned.push({ s: ws, e: we, kcal: 412, app });
  for (let k = 0, t = ws; t <= we; k++, t += 5000) d.HeartRate.push({ t, bpm: Math.round(112 + 30 * Math.max(0, Math.sin(k / 9)) + (k % 5)) });
  // учора — ходьба (не біг, не пропонується)
  d.ExerciseSession.push({ s: T('2026-12-09T17:00:00'), e: T('2026-12-09T17:40:00'), t: 79, title: 'Ходьба', app });
  return d;
}

/**
 * Імітація застосунку Android з плагінами «Health» (наш, Health Connect) і «BluetoothLe».
 * Для openApp({ init: [FAKE_DEVICES, cfg] }). cfg: { status, granted, deny, data, ble: [{deviceId,name,rssi}], bpm, bleInitErr }.
 * Виклики плагінів пишуться в window.__calls.
 */
export const FAKE_DEVICES = cfg => {
  const L = {}, calls = window.__calls = [];
  let granted = (cfg.granted || []).slice();
  const ok = v => Promise.resolve(v || {}), later = (ms, f) => new Promise(r => setTimeout(() => r(f ? f() : {}), ms));
  window.__fire = (k, v) => { if (L[k]) L[k](v); };
  window.Capacitor = {
    getPlatform: () => 'android',
    PluginHeaders: [{ name: 'Health', methods: [] }, { name: 'BluetoothLe', methods: [] }],
    nativeCallback: (plugin, method, o, cb) => { L[plugin + '|' + o.eventName] = cb; return 'cb'; },
    nativePromise: (plugin, method, o = {}) => {
      calls.push({ plugin, method, options: o });
      if (plugin === 'Health') {
        if (method === 'status') return ok({ status: cfg.status || 'ok' });
        if (method === 'permissions') return ok({ granted });
        if (method === 'request') { if (!cfg.deny) granted = [...new Set(granted.concat(o.read || []))]; return later(150, () => ({ granted })); }
        if (method === 'read') {
          if (!granted.includes(o.type)) return Promise.reject(new Error('немає дозволу ' + o.type));
          const R = ((cfg.data || {})[o.type] || []).filter(x => x.s != null ? x.e > o.from && x.s < o.to : x.t >= o.from && x.t <= o.to);
          return ok({ records: R });
        }
        return ok();
      }
      if (plugin === 'BluetoothLe') {
        // Android 11 і старіші: справжній плагін відмовляє, бо геолокації в маніфесті немає (tools/android/setup.py)
        if (method === 'initialize' && cfg.bleInitErr) return Promise.reject(new Error(cfg.bleInitErr));
        if (method === 'requestLEScan') { (cfg.ble || []).forEach((d, i) => setTimeout(() => window.__fire('BluetoothLe|onScanResult', { device: { deviceId: d.deviceId, name: d.name }, rssi: d.rssi }), (cfg.bleDelay || 300) * (i + 1))); return ok(); }
        if (method === 'connect') return later(300);
        if (method === 'startNotifications') {
          const k = `BluetoothLe|notification|${o.deviceId}|${o.service}|${o.characteristic}`, hex = '00' + (cfg.bpm || 72).toString(16).padStart(2, '0');
          setTimeout(() => window.__fire(k, { value: hex }), 100); return ok();
        }
        return ok();
      }
      return ok();
    },
  };
};
