/* ---------- головна, нові блоки (пункт 50, погоджено Daiver 14.12.2026) ---------- */
// 1) усі дані про тренування; 2) календар поточного місяця; 3) готові програми (поки макет: які саме — підберемо разом).
function homeAll(){if(!hist.length)return'';
 const str=hist.filter(strength),runs=hist.filter(w=>w.run),first=hist.reduce((a,w)=>Math.min(a,w.finished),Infinity),days=Math.max(1,Math.floor((Date.now()-first)/864e5)),wk=Math.floor(days/7),yr=Math.floor(days/365);
 const km=runs.reduce((a,w)=>a+(+w.run.km||0),0),kg=str.reduce((a,w)=>a+(w.volume||0),0),sec=hist.reduce((a,w)=>a+(w.run?(+w.run.sec||+w.dur||0):(+w.dur||0)),0);
 let kc=0;hist.forEach(w=>{let k=null;try{k=+w.wkcal>0?+w.wkcal:w.run?runKcal(w.run.km,w.run.sec,w.run.kg):(insights(w,null,null)||{}).kcal}catch(e){}if(k>0)kc+=k});
 const since=yr?`${yr} ${pl(yr,'рік','роки','років')}`+(wk-yr*52>0?` ${wk-yr*52} ${pl(wk-yr*52,'тиждень','тижні','тижнів')}`:''):wk?`${wk} ${pl(wk,'тиждень','тижні','тижнів')}`:`${days} ${pl(days,'день','дні','днів')}`;
 const h=Math.floor(sec/3600),t=(l,v,u,c,s)=>`<div class="glass"><div class="tag">${l}</div><div class="num"${c?` style="color:${c}"`:''}>${v}${u?`<small>${u}</small>`:''}</div>${s?`<div class="tag" style="font-size:11px">${s}</div>`:''}</div>`;
 return`<div class="glass pad hall" style="margin-top:16px"><h3 style="margin-top:0">Усе твоє тренування</h3><div class="kpi">
 ${t('Тренувань',`<span style="color:var(--neo)">${str.length}</span><small style="margin:0 4px">/</small><span style="color:var(--neo2)">${runs.length}</span>`,'','','силові / пробіжки')}
 ${t('Тренуєшся',since,'','',`з ${fmtD(first)}`)}
 ${t('Дистанція бігу',Math.round(km).toLocaleString('uk-UA'),'км','var(--neo2)')}
 ${t('Піднято',tn(kg)[0],'кг','var(--neo)')}
 ${t('Час тренувань',h.toLocaleString('uk-UA'),'год','',`${h?'':fmtDur(sec)}`)}
 ${t('Калорії',kc?Math.round(kc).toLocaleString('uk-UA'):'—','ккал','var(--neo2)',kc?'орієнтовна оцінка':'вкажи вагу тіла в профілі')}
 </div></div>`}
function homeCal(){const n=new Date();return`<div class="glass hcal" style="margin-top:16px;padding:14px 0 16px">${calMonth(n.getFullYear(),n.getMonth(),calMap(),dk(Date.now()))}<div style="text-align:center;margin-top:10px"><button class="ghost" data-calall>Увесь календар ›</button></div></div>`}
// готові програми (пункт 50): гиря і власна вага × 3 рівні. Склад підібрано з наявних вправ; рівень — орієнтовно.
const PRE_EQ={kb:'Гиря',bw:'Власна вага'},PRE_LV=['Легкий','Середній','Важкий'];
const PRE={
 kb:[{goblet:3,floor_press:3,row:3,halo:3,suitcase:3},{goblet:4,side_press:5,row:5,suitcase:4,twist:4},{snatch:5,windmill:5,side_press:6,row:6,suitcase:6,twist:5}],
 bw:[{squat:3,pushup:3,glute_bridge:3,superman:3,crunch:3},{squat:4,pushup:5,lunge:4,glute_bridge:4,crunch:5},{jump_squat:5,decline_pushup:6,lunge:6,pike_pushup:5,burpee:5,superman:5}]};
const PRE_TIP=['Для початку або легкого дня: 5 вправ по 3 підходи, простіші рухи.','Звичайне тренування: 5 вправ по 4–5 підходів.','Для підготовлених: 5–6 вправ по 5–6 підходів, є складні вправи.'];
// 'kb|0' → {k,l,ex,ttl}; чужий чи зіпсований ключ → null
function preGet(key){const m=/^(kb|bw)\|([0-2])$/.exec(String(key||''));if(!m)return null;const k=m[1],l=+m[2],ex=limEx(PRE[k][l]);return{k,l,ex,ttl:PRE_EQ[k]+' · '+PRE_LV[l]}}
// опис готової програми: вправи × підходи і «Почати»
function renderPre(key){const p=preGet(key);if(!p)return;const sh=$('#sheet');S.open='pre';S.pre=key;sh.hidden=false;const ids=Object.keys(p.ex),n=ids.reduce((a,e)=>a+p.ex[e],0);
 sh.innerHTML=`<div class="wrap" style="max-width:640px"><div class="bar"><button class="ghost" data-close>‹ Назад</button></div><div class="eyebrow">ГОТОВА ПРОГРАМА</div><h1 style="margin:4px 0 6px">${esc(p.ttl)}</h1>
 <div class="tag">${ids.length} ${pl(ids.length,'вправа','вправи','вправ')} · ${n} ${pl(n,'підхід','підходи','підходів')}. ${PRE_TIP[p.l]}</div>
 <div class="glass prelist" style="margin-top:14px">${ids.map((e,i)=>`<button class="prex" data-info="${e}"><span class="pri">${i+1}</span><span class="prn"><b>${EX[e].n}</b>${lvlTag(e)}</span><span class="prs">${p.ex[e]}<small> ${pl(p.ex[e],"підхід","підходи","підходів")}</small></span></button>`).join('')}</div>
 ${LIM_X[PROF.lim]?`<div class="tag" style="margin-top:10px">З урахуванням обмежень: ${ONB_LIM.find(q=>q[0]===PROF.lim)[1].toLowerCase()}.</div>`:''}<div class="tag" style="margin-top:10px">Вагу й повтори підставимо з твоїх минулих разів, змінити можна під час тренування. Рівень — орієнтовний, слухай своє тіло.</div>
 <button class="neo-btn" data-prego="${key}" style="width:100%;margin-top:16px">ПОЧАТИ</button></div>`;sh.scrollTo(0,0)}
function preSess(key){const p=preGet(key);return{day:'F',ttl:p.ttl,started:Date.now(),idx:0,ex:Object.entries(p.ex).map(([e,n])=>({id:e,sets:setsFor(e,n)}))}}
const homeMore=()=>homeAll()+homeAch()+homeCal();   // досягнення — під «Усе твоє тренування» (пункт 83); готові програми — на «Головній» (пункт 85)

// пункт 85 (Daiver, 16.12.2026): нова «Головна» — лише готові програми з вправами; вибір на сьогодні, «Почати», кола, календар і
// «Усе твоє тренування» — у вкладці «Тренування». Застосунок відкривається на «Головній».
function preCard(k,l){const p=preGet(k+'|'+l),ids=Object.keys(p.ex),n=ids.reduce((a,e)=>a+p.ex[e],0),pr=[...new Set(ids.flatMap(e=>EX[e].pr))];
 return`<button class="glass prc" data-pre="${k}|${l}"><span class="prt"><b>${esc(p.ttl)}</b><span class="tag">${ids.length} ${pl(ids.length,'вправа','вправи','вправ')} · ${n} ${pl(n,'підхід','підходи','підходів')}</span>${PROF.lvl===String(l)?'<span class="prme">твій рівень</span>':''}</span>
 <span class="prl">${ids.map(e=>esc(EX[e].n)).join(' · ')}</span>${mchips(pr,[],5)}<span class="go">›</span></button>`}
// Daiver, 16.12.2026: на «Головній» спершу людина обирає снаряд (ті самі плитки, що в «Бібліотеці»), потім бачить готові програми
// для нього; вибір пам'ятаємо в профілі (PROF.heq). Для снаряда без програм — чесний напис. Число на плитці — скільки програм.
const HEQ_Z={bb:'зі штангою',db:'з гантелями',kb:'з гирею',bw:'з власною вагою',mach:'на тренажері',band:'з еспандером'};
function homeEq(){const k=PROF.heq||'';
 const body=!k?`<div class="glass pad tag hpick">Обери снаряд, з яким тренуєшся, — покажу готові програми для нього.</div>`
  :PRE[k]?`<div class="prgrid">${PRE_LV.map((_,l)=>preCard(k,l)).join('')}</div>`
  :`<div class="glass pad tag hpick">Готових програм ${HEQ_Z[k]} поки немає — з'являться разом з новими вправами.</div>`;
 return`<div class="lrows hrows">${LEQM.map(q=>eqPill(q,PRE[q[0]]?PRE_LV.length:0,k===q[0],'heq')).join('')}</div>${body}`}
function vHome(){const ini=(PROF.name||'').trim().split(/\s+/).filter(Boolean).map(x=>x[0]).join('').slice(0,2).toUpperCase()||'Я';
 return`<div class="topbar"><div class="hd">${mbtn()}<div><div class="eyebrow">ГОЛОВНА</div><h1 style="font-size:26px;margin-top:2px">${PROF.name?'Привіт, '+esc(PROF.name.trim().split(/\s+/)[0]):'Привіт!'}</h1></div></div><button class="ava" data-prof aria-label="Мій профіль">${esc(ini)}</button></div>
 <h2 style="margin:6px 2px 4px">Готові програми</h2><div class="tag" style="margin:0 2px 12px">Обери снаряд. Рівень — орієнтовно, за твоєю підготовкою. Натисни програму — побачиш склад і почнеш.</div>
 ${homeEq()}
 <div class="tag" style="margin-top:14px">Твої програми на сьогодні — у вкладці «Тренування».</div>`}
