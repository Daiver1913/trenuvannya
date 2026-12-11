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
 // пульсометр по Bluetooth (стандартний сервіс heart_rate)
 // у застосунку Web Bluetooth немає — буде окремий плагін
 const hrm={can:()=>!native&&!!navigator.bluetooth,
  async connect({picked,bpm,gone}){const dev=await navigator.bluetooth.requestDevice({filters:[{services:['heart_rate']}]});picked(dev.name||'');
   dev.addEventListener('gattserverdisconnected',gone);
   const ch=await(await(await dev.gatt.connect()).getPrimaryService('heart_rate')).getCharacteristic('heart_rate_measurement');
   ch.addEventListener('characteristicvaluechanged',e=>{const v=e.target.value,f=v.getUint8(0);bpm(f&1?v.getUint16(1,true):v.getUint8(1))});
   await ch.startNotifications();return{off(){try{if(dev.gatt.connected)dev.gatt.disconnect()}catch(e){}}}}};
 // Health Connect: зараз лише з файлу експорту. У телефонному застосунку тут буде пряме читання,
 // яке віддає такі самі рядки, як hcReadFile: {s,e,t,title,app,km?,hr?}
 const health={direct:false};
 // запуск: на сайті — офлайн-режим і захист даних від автоочищення браузером
 function init(){if(BUILD!=='web')return;try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist()}catch(e){}
  if('serviceWorker' in navigator)addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}))}
 // оновлення з GitHub: плагін AppUpdate є лише в Android-збірці з GitHub (див. tools/android/java)
 const hasUpd=()=>{try{const C=window.Capacitor;return native&&!!C&&((C.PluginHeaders||[]).some(h=>h.name==='AppUpdate')||(C.isPluginAvailable&&C.isPluginAvailable('AppUpdate')))}catch(e){return false}};
 const update={can:hasUpd,info:()=>nat('AppUpdate','info'),check:()=>nat('AppUpdate','check'),open:url=>nat('AppUpdate','open',{url})};
 // системна кнопка «Назад» Android (плагін @capacitor/app): поки є слухач, застосунок сам вирішує, куди повертатись
 const back={on(cb){if(!native)return false;try{window.Capacitor.nativeCallback('App','addListener',{eventName:'backButton'},()=>cb());return true}catch(e){return false}},
  exit(){return nat('App','exitApp').catch(()=>{})}};
 return{native,os,kv,files,keepAwake,vibrate,hrm,health,update,back,init}})();

