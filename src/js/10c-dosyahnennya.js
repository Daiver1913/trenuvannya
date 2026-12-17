/* ---------- досягнення з рівнями й нагородами (пункт 83, Daiver 16.12.2026: «добавити треба досягнення і поділити їх
   за рівнями, наприклад пробіжка 100 км, 500 км, 1000 км, і якісь нагороди там придумай») ----------
   Усе рахується з історії на телефоні (без інтернету); стара історія зараховується одразу. Медаль отримана — назавжди,
   поки є тренування, що її дали (відмінене тренування — пункт 78 — забирає й медаль, бо його більше немає). */
const ACH_G=['Бронзи','Срібла','Золота','Платини','Діаманта'];   // «до Золота ще …»
const ACH_LV=[['Бронза','#d08a4e'],['Срібло','#c9d3dd'],['Золото','#ffcf4a'],['Платина','#7fe3d0'],['Діамант','#b48cff']];
// i — значок (контур 24×24), f — формат значення
const ACH=[
 {k:'km',n:'Дистанція бігу',u:'км',lv:[100,500,1000,2500,5000],t:['Бігун','Стаєр','Тисячник','Залізні ноги','Легенда дороги'],
  i:'<circle cx="14" cy="4.5" r="2"/><path d="M8 21l3-6 3 2v5M6 11l3-3h4l2 4 3 1M11 8l-1 5"/>'},
 {k:'long',n:'Найдовша пробіжка',u:'км',lv:[5,10,21.1,30,42.2],t:['П’ятірка','Десятка','Півмарафонець','Тридцятка','Марафонець'],
  i:'<path d="M6 21V4M6 4h11l-2 4 2 4H6"/>'},
 {k:'kg',n:'Піднято за весь час',u:'т',lv:[10,100,500,1000,2500],t:['Вантажник','Силач','Богатир','Титан','Атлант'],
  i:'<path d="M9 8a3 3 0 0 1 6 0"/><path d="M7.5 9h9l1.5 10a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2z"/>'},
 {k:'str',n:'Силових тренувань',u:'',lv:[10,50,100,250,500],t:['Початок','Завзятий','Сотник','Ветеран','Залізний'],
  i:'<path d="M3 10v4M6 8v8M18 8v8M21 10v4M6 12h12"/>'},
 {k:'wk',n:'Тижнів поспіль з тренуванням',u:'тиж.',lv:[4,12,26,52,104],t:['Місяць','Сезон','Пів року','Рік без пропусків','Два роки'],
  i:'<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M9 3v4M15 3v4M9 15l2 2 4-4"/>'},
 {k:'h',n:'Годин тренувань',u:'год',lv:[10,50,100,250,500],t:['Перші години','Півсотні','Сотня годин','Відданий','Пів тисячі'],
  i:'<circle cx="12" cy="12" r="8.5"/><path d="M12 7v5l3 2"/>'},
 {k:'kc',n:'Спалено калорій',u:'ккал',lv:[1e4,5e4,1e5,2.5e5,5e5],t:['Розігрів','Вогник','Полум’я','Пожежа','Вулкан'],
  i:'<path d="M12 21a6 6 0 0 0 6-6c0-4-3-6-4-10-2 2-3 4-3 6-1-1-2-2-2-3-2 2-3 4-3 7a6 6 0 0 0 6 6z"/>'}];
// калорії одного тренування — як у «Усе твоє тренування» (годинник, біг або оцінка за формулою)
function wKcal(w){let k=null;try{k=+w.wkcal>0?+w.wkcal:w.run?runKcal(w.run.km,w.run.sec,w.run.kg):(insights(w,null,null)||{}).kcal}catch(e){}return k>0?k:0}
// найдовша серія тижнів (пн–нд) поспіль, у кожному — хоч одне тренування
function wkStreak(H){const ws=[...new Set(H.map(w=>weekStart(w.finished)))].sort((a,b)=>a-b);let best=0,run=0,prev=null;
 ws.forEach(s=>{run=prev!=null&&addWeeks(prev,1)===s?run+1:1;best=Math.max(best,run);prev=s});return best}
// значення всіх категорій за історією H
function achVals(H=hist){const str=H.filter(strength),runs=H.filter(w=>w.run);
 return{km:runs.reduce((a,w)=>a+(+w.run.km||0),0),long:runs.reduce((a,w)=>Math.max(a,+w.run.km||0),0),kg:str.reduce((a,w)=>a+(w.volume||0),0)/1000,
  str:str.length,wk:wkStreak(H),h:H.reduce((a,w)=>a+(w.run?(+w.run.sec||+w.dur||0):(+w.dur||0)),0)/3600,kc:H.reduce((a,w)=>a+wKcal(w),0)}}
const achLvl=(a,v)=>a.lv.filter(x=>v>=x).length;   // 0 — ще немає, 1–5 — рівень
const achNum=(a,v)=>{const r=a.k==='long'?Math.floor(v*10)/10:Math.floor(v);return r.toLocaleString('uk-UA')};
// медаль: кольорове коло зі стрічкою й значком категорії; l=0 — тьмяна (ще не отримана)
function medal(a,l,sz=44){const c=l?ACH_LV[l-1][1]:'var(--mute)',o=l?1:.35;
 return`<svg class="medal" width="${sz}" height="${sz}" viewBox="0 0 48 48" aria-hidden="true" style="opacity:${o}"><path d="M15 3h7l-4 14h-7zM33 3h-7l4 14h7z" fill="${c}" opacity=".55"/><circle cx="24" cy="29" r="15" fill="none" stroke="${c}" stroke-width="2.5"/><circle cx="24" cy="29" r="11.5" fill="${c}" opacity="${l?.22:.08}"/><g transform="translate(14.4 19.4) scale(.8)" fill="none" stroke="${c}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${a.i}</g></svg>`}
// один рядок у «Статистиці»: медалі всіх 5 рівнів, назва-нагорода, поступ до наступного
function achRow(a,v){const l=achLvl(a,v),nx=a.lv[l],u=a.u?' '+a.u:'',pv=l?a.lv[l-1]:0,pc=nx?Math.max(0,Math.min(100,Math.round((v-pv)/(nx-pv)*100))):100;
 return`<div class="ach"><div class="achh">${medal(a,l,40)}<div class="achn"><b>${a.n}</b><span class="tag">${l?`<b style="color:${ACH_LV[l-1][1]}">${a.t[l-1]}</b> · ${ACH_LV[l-1][0]}`:'ще попереду'} · зараз ${achNum(a,v)}${u}</span></div></div>
 <div class="achl">${a.lv.map((x,i)=>`<span class="${i<l?'on':''}" style="--mc:${ACH_LV[i][1]}" title="${ACH_LV[i][0]} — ${a.t[i]}">${medal(a,i<l?i+1:0,26)}<i>${(a.k==='kc'?x/1000+' тис.':x.toLocaleString('uk-UA'))}</i></span>`).join('')}</div>
 ${nx?`<div class="achp"><i style="width:${pc}%;background:${ACH_LV[l][1]}"></i></div><div class="tag achq">до ${ACH_G[l]} ще ${achNum(a,nx-v)||'0'}${u}</div>`:'<div class="tag achq">Усі рівні пройдено 💎</div>'}</div>`}
// Daiver 17.12.2026: «дай кнопку згорнути» — блок «Досягнення» в «Статистиці» згортається; стан пам’ятається на телефоні
const achFolded=()=>LS.get('gym2.achc',false)===true;
function achStats(){if(!hist.length)return'';const V=achVals(),c=achFolded();return`<div class="glass pad${c?' achc':''}" id="achs" style="margin-top:16px"><div class="hs"><h3 style="margin:0">Досягнення</h3><button class="ghost" data-achfold aria-expanded="${!c}">${c?'Розгорнути':'Згорнути'}</button></div>${c?'':`<div class="tag" style="margin:10px 0 6px">5 рівнів: ${ACH_LV.map(([n,c])=>`<b style="color:${c}">${n}</b>`).join(' → ')}</div>${ACH.map(a=>achRow(a,V[a.k])).join('')}`}</div>`}
// головна: рядок отриманих медалей (найвищий рівень у кожній категорії) і «Усі досягнення ›»
function homeAch(){if(!hist.length)return'';const V=achVals(),got=ACH.map(a=>[a,achLvl(a,V[a.k])]).filter(x=>x[1]);
 return`<div class="glass pad hach" style="margin-top:16px"><div class="hs"><h3 style="margin:0">Досягнення</h3><span class="tag">${got.length} з ${ACH.length}</span></div>
 <div class="hachm">${got.length?got.map(([a,l])=>`<span title="${a.n}: ${a.t[l-1]} (${ACH_LV[l-1][0]})">${medal(a,l,40)}<i>${a.t[l-1]}</i></span>`).join(''):'<span class="tag">Перша медаль — після 10 силових тренувань або 100 км бігу.</span>'}</div>
 <div style="text-align:center;margin-top:8px"><button class="ghost" data-achall>Усі досягнення ›</button></div></div>`}
// «Зроблено»: нові медалі цього тренування (порівняння історії без нього й з ним) — однаково для силових і бігу (пункт 81)
function achNew(w){const B=achVals(hist.filter(x=>x.id!==w.id)),A=achVals();return ACH.map(a=>[a,achLvl(a,B[a.k]),achLvl(a,A[a.k])]).filter(x=>x[2]>x[1]).map(([a,,l])=>[a,l])}
function achDone(w){const N=achNew(w);return N.length?`<div class="glass pad achnew" style="margin-top:14px;text-align:left">${N.map(([a,l])=>`<div class="achh">${medal(a,l,48)}<div class="achn"><span class="tag">🏅 Нове досягнення</span><b style="color:${ACH_LV[l-1][1]}">${a.t[l-1]} · ${ACH_LV[l-1][0]}</b><span class="tag">${a.n} — ${a.k==='kc'?(a.lv[l-1]/1000)+' тис.':a.lv[l-1].toLocaleString('uk-UA')}${a.u?' '+a.u:''}</span></div></div>`).join('')}</div>`:''}
