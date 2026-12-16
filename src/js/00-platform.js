/* ---------- platform: усе, що різниться між Claude, сайтом і телефоном ---------- */
// Решта коду звертається до пристрою лише через PLAT. Для Android/iOS (Capacitor) міняється тільки цей модуль.
// BUILD підставляє tools/build.py: 'claude' — артефакт у Claude, 'web' — сайт, 'app' — застосунок Android/iPhone (Capacitor).
const BUILD='claude';
const PLAT=(()=>{
 // у застосунку: виклик плагіна Capacitor через його міст (Filesystem, Share, Haptics, KeepAwake)
 const native=BUILD==='app',nat=(p,m,o)=>window.Capacitor&&window.Capacitor.nativePromise?window.Capacitor.nativePromise(p,m,o||{}):Promise.reject(Error('Capacitor недоступний'));
 const os=()=>{try{return window.Capacitor.getPlatform()}catch(e){return'web'}};
 // дані на пристрої (ключ → JSON)
 const kv={get(k,d){try{const v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v));return true}catch(e){return false}}};
 // збереження файлу: у Claude — дозвіл «downloads», на сайті — «Поділитися» або звичайне завантаження
 let claudeDl=null;
 async function webSave({filename,data}){const b=new Blob([data],{type:'application/json'});
  try{const f=new File([b],filename,{type:'application/json'});if(navigator.canShare&&navigator.canShare({files:[f]})&&!S.forceDl){await navigator.share({files:[f],title:filename});return}}catch(e){if(e&&e.name==='AbortError')throw{code:'declined'}}
  const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=filename;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1500)}
 // у застосунку: файл у тимчасову папку, далі системне «Поділитися» (Google Диск, Файли, Telegram…)
 async function appSave({filename,data}){const f=await nat('Filesystem','writeFile',{path:filename,data,directory:'CACHE',encoding:'utf8'});
  try{await nat('Share','share',{title:filename,files:[f.uri],dialogTitle:'Зберегти копію'})}catch(e){if(/cancel/i.test((e&&e.message)||''))throw{code:'declined'};throw e}}
 const files={can:()=>BUILD==='claude'?!!claudeDl:true,save:o=>BUILD==='claude'?claudeDl.save(o):native?appSave(o):webSave(o),useClaude(x){claudeDl=x}};
 // екран не гасне під час тренування
 let WL=null,awake=false;
 async function keepAwake(on){if(native){if(on===awake)return;awake=on;nat('KeepAwake',on?'keepAwake':'allowSleep').catch(()=>{awake=!on});return}
  if(on&&!WL&&navigator.wakeLock){try{WL=await navigator.wakeLock.request('screen');WL.addEventListener('release',()=>{WL=null})}catch(e){WL=null}}else if(!on&&WL){const w=WL;WL=null;try{await w.release()}catch(e){}}}
 // вібрація: true — є, false — заблоковано, null — не підтримується
 function vibrate(p){if(native){let t=0;p.forEach((d,i)=>{if(i%2===0)setTimeout(()=>nat('Haptics','vibrate',{duration:d}).catch(()=>{}),t);t+=d});return true}
  try{return'vibrate' in navigator?navigator.vibrate(p):null}catch(e){return false}}
 // нативні плагіни є лише в застосунку Android; перевірка за назвою
 const hasPl=n=>{try{const C=window.Capacitor;return native&&!!C&&((C.PluginHeaders||[]).some(h=>h.name===n)||(C.isPluginAvailable&&C.isPluginAvailable(n)))}catch(e){return false}};
 // події плагіна: один слухач на подію, обробник можна замінити (повторне підключення не множить слухачів)
 const LSN={},onEv=(p,ev,cb)=>{const k=p+'|'+ev,had=k in LSN;LSN[k]=cb;if(had)return true;try{window.Capacitor.nativeCallback(p,'addListener',{eventName:ev},x=>{const f=LSN[k];if(f)f(x)});return true}catch(e){delete LSN[k];return false}};
 // пульсометр по Bluetooth (стандартний сервіс Heart Rate 0x180D, характеристика 0x2A37)
 // сайт — Web Bluetooth (браузер сам показує вікно вибору); застосунок — плагін BluetoothLe (@capacitor-community/bluetooth-le):
 // дозвіл «Пристрої поблизу» (BLUETOOTH_SCAN з neverForLocation + BLUETOOTH_CONNECT), без геолокації; пошук лише пульсометрів
 // (на Android 11 і старіших пошук BLE без геолокації неможливий, а її застосунок не оголошує — там пульсометр недоступний)
 const BLE='BluetoothLe',HRS='0000180d-0000-1000-8000-00805f9b34fb',HRC='00002a37-0000-1000-8000-00805f9b34fb';
 // значення 0x2A37: прапорець, далі пульс 8 або 16 біт (DataView у браузері, hex-рядок «16 48» від плагіна)
 const bpmOf=v=>{try{let b;if(v&&typeof v.getUint8==='function')b=[...Array(v.byteLength)].map((_,i)=>v.getUint8(i));else if(typeof v==='string')b=(v.replace(/[^0-9a-f]/gi,'').match(/../g)||[]).map(x=>parseInt(x,16));else return null;
  if(b.length<2)return null;const r=b[0]&1?b[1]|(b[2]<<8):b[1];return r>20&&r<250?r:null}catch(e){return null}};
 const hrm={can:()=>native?hasPl(BLE):!!navigator.bluetooth,
  mode:()=>native?'scan':'pick',   // scan — свій список знайдених; pick — вікно вибору браузера
  allow:()=>native?nat(BLE,'initialize',{androidNeverForLocation:true}):Promise.resolve(),
  async scan(found){onEv(BLE,'onScanResult',r=>{const d=r&&r.device;if(d&&d.deviceId)found({id:d.deviceId,name:d.name||r.localName||'Пульсометр',rssi:r.rssi})});
   await nat(BLE,'requestLEScan',{services:[HRS],allowDuplicates:false});return{stop:()=>nat(BLE,'stopLEScan').catch(()=>{})}},
  async connect({id,picked,bpm,gone}){
   if(native){onEv(BLE,'disconnected|'+id,()=>gone());await nat(BLE,'connect',{deviceId:id,timeout:10000});
    onEv(BLE,`notification|${id}|${HRS}|${HRC}`,r=>{const v=bpmOf(r&&r.value);if(v)bpm(v)});
    await nat(BLE,'startNotifications',{deviceId:id,service:HRS,characteristic:HRC});return{off(){nat(BLE,'disconnect',{deviceId:id}).catch(()=>{})}}}
   const dev=await navigator.bluetooth.requestDevice({filters:[{services:['heart_rate']}]});picked(dev.name||'',dev.id);
   dev.addEventListener('gattserverdisconnected',gone);
   const ch=await(await(await dev.gatt.connect()).getPrimaryService('heart_rate')).getCharacteristic('heart_rate_measurement');
   ch.addEventListener('characteristicvaluechanged',e=>{const v=bpmOf(e.target.value);if(v)bpm(v)});
   await ch.startNotifications();return{off(){try{if(dev.gatt.connected)dev.gatt.disconnect()}catch(e){}}}}};
 // Health Connect напряму — власний плагін «Health» у застосунку Android (tools/android/java/HealthPlugin.java). ЛИШЕ ЧИТАННЯ:
 // жодного запису в Health Connect і жодної передачі з телефона. Запис (час — мс від 1970):
 //  HeartRate {t,bpm} · RestingHeartRate {t,bpm} · SleepSession {s,e} · Steps {s,e,n} · TotalCaloriesBurned, ActiveCaloriesBurned {s,e,kcal}
 //  ExerciseSession {s,e,t,title,app} (t — тип вправи Health Connect, як у файлі експорту) · Distance {s,e,m,app}
 //  History — лише дозвіл (п.53): читати записи старші за 30 днів; read('History') — помилка
 // Без плагіна (сайт, Claude) can() — false, лишається імпорт файлу експорту (18-import-health-connect.js).
 // У тестах плагін підмінює вигаданий window.Capacitor (tests/fixtures/health.js).
 const HC_READ=['HeartRate','RestingHeartRate','SleepSession','Steps','TotalCaloriesBurned','ActiveCaloriesBurned','ExerciseSession','Distance','History'],hcOnly=a=>(Array.isArray(a)?a:[]).filter(t=>HC_READ.includes(t));
 const health={types:HC_READ,can:()=>hasPl('Health'),
  status:()=>nat('Health','status').then(r=>r&&r.status||'none'),   // 'ok' — є; 'none' — не встановлено; 'update' — треба оновити
  install:()=>nat('Health','openStore'),                              // лише відкриває сторінку Health Connect у Google Play
  settings:()=>nat('Health','openSettings'),                          // дозволи застосунку в Health Connect
  permissions:()=>nat('Health','permissions').then(r=>hcOnly(r&&r.granted)),
  request:types=>nat('Health','request',{read:hcOnly(types)}).then(r=>hcOnly(r&&r.granted)),
  read:(type,from,to)=>HC_READ.includes(type)&&type!=='History'?nat('Health','read',{type,from,to}).then(r=>r&&Array.isArray(r.records)?r.records:[]):Promise.reject(Error('Невідомий тип даних'))};
 // запуск: на сайті — офлайн-режим і захист даних від автоочищення браузером
 function init(){if(BUILD!=='web')return;try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist()}catch(e){}
  if('serviceWorker' in navigator)addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}))}
 // оновлення з GitHub: плагін AppUpdate є лише в Android-збірці з GitHub (див. tools/android/java)
 const hasUpd=()=>hasPl('AppUpdate');
 const update={can:hasUpd,info:()=>nat('AppUpdate','info'),check:()=>nat('AppUpdate','check'),open:url=>nat('AppUpdate','open',{url})};
 // системна кнопка «Назад» Android (плагін @capacitor/app): поки є слухач, застосунок сам вирішує, куди повертатись
 const back={on(cb){if(!native)return false;try{window.Capacitor.nativeCallback('App','addListener',{eventName:'backButton'},()=>cb());return true}catch(e){return false}},
  exit(){return nat('App','exitApp').catch(()=>{})}};
 // сповіщення (пункт 68, @capacitor/local-notifications): лише нагадування застосунку «програма ще не завершена»;
 // без точних будильників — дозвіл SCHEDULE_EXACT_ALARM прибрано з маніфесту (правила Google Play), час — приблизний
 // isExactNotification:false — інакше плагін (типово «точне») на Android 12+ відкриває системний екран «Будильники й нагадування»
 const NTF='LocalNotifications';
 const notify={can:()=>hasPl(NTF),
  async ask(){if(!hasPl(NTF))return false;try{let p=await nat(NTF,'checkPermissions');if(/^prompt/.test(p.display))p=await nat(NTF,'requestPermissions');return p.display==='granted'}catch(e){return false}},
  at(id,t,title,body){return nat(NTF,'schedule',{notifications:[{id,title,body,schedule:{at:new Date(t).toISOString(),allowWhileIdle:true},isExactNotification:false,smallIcon:'ic_stat_trenuvannya',iconColor:'#2FD6FF'}]}).catch(()=>{})},
  off(ids){return nat(NTF,'cancel',{notifications:ids.map(id=>({id}))}).catch(()=>{})}};
 // меню ☰: «Поділитися з друзями» — системне вікно (Android: @capacitor/share; сайт: navigator.share, інакше — копія посилання); версія застосунку
 const share=async(text,url)=>{try{if(native){await nat('Share','share',{title:'Тренування',text,url,dialogTitle:'Поділитися'});return'ok'}
   if(navigator.share){await navigator.share({title:'Тренування',text,url});return'ok'}
   if(navigator.clipboard){await navigator.clipboard.writeText(text+' '+url);return'copy'}}catch(e){return'no'}return'no'};
 const appInfo=()=>native?nat('App','getInfo').catch(()=>null):Promise.resolve(null);
 return{native,os,kv,files,keepAwake,vibrate,hrm,health,update,back,notify,init,share,appInfo}})();

