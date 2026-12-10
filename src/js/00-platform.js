/* ---------- platform: усе, що різниться між Claude, сайтом і телефоном ---------- */
// Решта коду звертається до пристрою лише через PLAT. Для Android/iOS (Capacitor) міняється тільки цей модуль.
// BUILD підставляє tools/build.py: 'claude' — артефакт у Claude, 'web' — сайт. Далі: 'android', 'ios'.
const BUILD='claude';
const PLAT=(()=>{
 // дані на пристрої (ключ → JSON)
 const kv={get(k,d){try{const v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
 // збереження файлу: у Claude — дозвіл «downloads», на сайті — «Поділитися» або звичайне завантаження
 let claudeDl=null;
 async function webSave({filename,data}){const b=new Blob([data],{type:'application/json'});
  try{const f=new File([b],filename,{type:'application/json'});if(navigator.canShare&&navigator.canShare({files:[f]})&&!S.forceDl){await navigator.share({files:[f],title:filename});return}}catch(e){if(e&&e.name==='AbortError')throw{code:'declined'}}
  const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=filename;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1500)}
 const files={can:()=>BUILD==='claude'?!!claudeDl:true,save:o=>BUILD==='claude'?claudeDl.save(o):webSave(o),useClaude(x){claudeDl=x}};
 // екран не гасне під час тренування
 let WL=null;
 async function keepAwake(on){if(on&&!WL&&navigator.wakeLock){try{WL=await navigator.wakeLock.request('screen');WL.addEventListener('release',()=>{WL=null})}catch(e){WL=null}}else if(!on&&WL){const w=WL;WL=null;try{await w.release()}catch(e){}}}
 // вібрація: true — є, false — заблоковано, null — не підтримується
 function vibrate(p){try{return'vibrate' in navigator?navigator.vibrate(p):null}catch(e){return false}}
 // пульсометр по Bluetooth (стандартний сервіс heart_rate)
 const hrm={can:()=>!!navigator.bluetooth,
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
 return{kv,files,keepAwake,vibrate,hrm,health,init}})();

