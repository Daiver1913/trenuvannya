/* ---------- devices ---------- */
let BT={dev:null,bpm:null,st:'off',name:''};
const isOP=w=>w.src==='hc'&&/ohealth|oneplus/i.test(w.app||'');
async function btConnect(){if(!navigator.bluetooth){toast('Bluetooth тут недоступний. Відкрий застосунок як сайт у Chrome на телефоні.',6000);return}
 try{const dev=await navigator.bluetooth.requestDevice({filters:[{services:['heart_rate']}]});BT.dev=dev;BT.name=dev.name||'Пульсометр';BT.st='conn';render();
  dev.addEventListener('gattserverdisconnected',()=>{BT.st='off';BT.bpm=null;render()});
  const ch=await(await(await dev.gatt.connect()).getPrimaryService('heart_rate')).getCharacteristic('heart_rate_measurement');
  ch.addEventListener('characteristicvaluechanged',e=>{const v=e.target.value,f=v.getUint8(0);BT.bpm=f&1?v.getUint16(1,true):v.getUint8(1);const el=document.getElementById('btbpm');if(el)el.textContent=BT.bpm});
  await ch.startNotifications();BT.st='on';render()}
 catch(e){if(e&&e.name==='NotFoundError'){BT.st='off';render();return}BT.st='off';render();toast('Не вдалося під’єднати: '+((e&&e.message)||'помилка'),6000)}}
function btOff(){try{if(BT.dev&&BT.dev.gatt.connected)BT.dev.gatt.disconnect()}catch(e){}BT.st='off';BT.bpm=null;render()}
function vDev(){const op=hist.filter(isOP),last=op.length?Math.max(...op.map(w=>w.finished)):0,runs=op.filter(w=>w.run||/бег|біг|run/i.test(w.title||'')).length;
 const chip=(t,c)=>`<span class="devchip ${c}">${t}</span>`;
 return`<div class="topbar"><div><div class="eyebrow">ПРИСТРОЇ</div><h1 style="font-size:26px;margin-top:2px">Підключені пристрої</h1></div></div><div class="setw">
 <div class="glass pad"><div class="devh"><i class="devi"><svg viewBox="0 0 24 24">${ICON.dev}</svg></i><div><h3 style="margin:0">OnePlus Watch</h3><div class="tag">через OHealth → Health Connect</div></div>${op.length?chip('Дані є','ok'):chip('Не підключено','off')}</div>
  <div class="devstat"><div><b>${op.length}</b><span>тренувань</span></div><div><b>${runs}</b><span>з них біг</span></div><div><b style="font-size:17px">${last?fmtD(last):'—'}</b><span>останнє</span></div></div>
  <div class="tag" style="margin-top:8px">Пробіжки, які ти записав і сам, і годинником, рахуються один раз, тому тут лише ті, яких немає в твоїх записах.</div><div class="tag" style="margin-top:8px">Що застосунок бере з годинника: <b>біг</b> — час, дистанцію, середній пульс; <b>силові</b> — час тренування. Годинник передає дані в OHealth, OHealth — у Health Connect, а звідти — сюди.</div>
  <div class="tag" style="margin-top:8px">Як оновити: у Health Connect зроби експорт даних, потім натисни нижче й обери файл. Файл читається лише на цьому телефоні.</div>
  <div style="margin-top:12px">${hcCard(1)}</div>
  <div class="tag" style="margin-top:10px;opacity:.85">Без файлу, автоматично — наступний крок: для цього потрібна Android-версія застосунку з прямим доступом до Health Connect.</div></div>
 <div class="glass pad"><div class="devh"><i class="devi"><svg viewBox="0 0 24 24"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" stroke="currentColor" stroke-width="2" fill="none" stroke-linejoin="round"/></svg></i><div><h3 style="margin:0">Пульс наживо</h3><div class="tag">по Bluetooth, під час тренування</div></div>${BT.st==='on'?chip('Під’єднано','ok'):BT.st==='conn'?chip('Під’єдную…','wait'):chip('Вимкнено','off')}</div>
  ${BT.st==='on'?`<div class="bpm"><b id="btbpm">${BT.bpm??'—'}</b><span>уд/хв · ${esc(BT.name)}</span></div><button class="ghost" data-btoff>Від’єднати</button>`:`<div class="tag" style="margin:10px 0">Працює з пульсометрами й годинниками, які транслюють пульс по Bluetooth: нагрудні датчики, деякі годинники в режимі «трансляція пульсу». Чи вміє це твій OnePlus Watch, перевіримо кнопкою.</div><button class="ghost" data-bton ${BT.st==='conn'?'disabled':''}>Під’єднати пульсометр</button>`}</div>
 <div class="glass pad"><div class="devh"><i class="devi" style="opacity:.6"><svg viewBox="0 0 24 24">${ICON.dev}</svg></i><div><h3 style="margin:0">Інші годинники</h3><div class="tag">у планах</div></div>${chip('Скоро','wait')}</div>
  <div class="tag" style="margin-top:10px">Мета — підключати майже будь-який годинник. Основний шлях: годинники, чиї застосунки передають дані в Health Connect, плюс пульсометри по Bluetooth. Додаватимемо по одному й перевірятимемо на справжніх даних.</div></div>
 </div>`}
