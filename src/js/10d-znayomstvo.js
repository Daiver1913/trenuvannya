/* ---------- пункт 92: знайомство перед першим запуском (рішення Daiver 16.12.2026) ---------- */
// Кроки: рівень → мета → про тебе (стать, рік) → зріст і вага (кг/фунти одним екраном) → обмеження → нагадування → «Твій план».
// Кожен крок необов'язковий; нічого наявного не стирає: поля підставляються з профілю, «Далі» зберігає лише те, що вибрано/вписано.
// Показується саме один раз — коли ще немає жодного тренування; повторно — з «Налаштувань». Усе лише на телефоні.
const ONB_LV=[['0','Початківець','Тренуюсь недавно або після довгої перерви'],['1','Середній','Тренуюсь регулярно кілька місяців'],['2','Досвідчений','Тренуюсь давно, знаю техніку']];
const ONB_AIM=[['lose','Схуднути','Більше руху й кардіо'],['gain','Набрати м\'язи','Силові з поступовим збільшенням ваги'],['keep','Підтримувати форму','Збалансовано: сила й біг'],['str','Стати сильнішим','Важкі підходи, менше повторів'],['end','Витривалість / біг','Біг і кардіо, довші тренування']];
const ONB_LIM=[['','Без обмежень','Усі вправи'],['low','Низьке навантаження','Без стрибків і ривкових вправ з гирею']];   // «Без стрибків» прибрано (Daiver, 16.12.2026)
const ONB_N=7,LB=0.45359237;
// обмеження (пункт 92): які вправи прибрати з готових програм і чим замінити (якщо заміни ще немає в програмі)
const LIM_X={low:['jump_squat','burpee','snatch','swing1','clean','clean_press','push_press','jerk','long_cycle','thruster','high_pull']};
const LIM_ALT={jump_squat:'squat',burpee:'crunch',snatch:'goblet'};
function limEx(ex){const L=LIM_X[PROF.lim];if(!L)return ex;const o={};
 for(const[e,n]of Object.entries(ex)){let k=e;if(L.includes(e)){k=LIM_ALT[e];if(!k||k in ex||k in o||L.includes(k))continue}o[k]=n}
 return o}
const onbNeed=()=>!hist.length&&!LS.get('gym2.onb',0);
function onbStart(){const bw=bodyKg();
 S.onb={i:0,lvl:PROF.lvl||'',aim:(PROF.aim||[]).slice(),sex:PROF.sex||'',born:PROF.born||'',h:PROF.height||'',kg:bw?String(bw):'',u:'kg',lim:PROF.lim||'',rOn:!!PROF.rmd,rmd:PROF.rmd||'18:00',heq:PROF.heq||''};
 renderOnb()}
const onbOpt=(da,v,t,s,on)=>`<button class="glass onbo${on?' on':''}" data-${da}="${v}" aria-pressed="${on}"><span><b>${t}</b>${s?`<span class="tag">${s}</span>`:''}</span><i>${on?'✓':''}</i></button>`;
const onbKgT=o=>(onbW(o)?`≈ ${onbW(o)} кг. `:'')+'У застосунку вага записується в кілограмах.';
const onbW=o=>{const v=parseFloat(String(o.kg).replace(',','.'));return v>0?(o.u==='lb'?Math.round(v*LB*10)/10:v):''};
function onbStep(o){const i=o.i,yr=new Date().getFullYear();
 if(i===0)return`<h1>Рівень підготовки</h1><div class="tag onbi">Кілька коротких запитань, щоб підібрати програми. Відповіді лишаються тільки на цьому телефоні; будь-яке питання можна пропустити.</div>
  <div class="onbl">${ONB_LV.map(q=>onbOpt('onblvl',q[0],q[1],q[2],o.lvl===q[0])).join('')}</div>`;
 if(i===1)return`<h1>Твоя мета</h1><div class="tag onbi">Можна обрати кілька.</div><div class="onbl">${ONB_AIM.map(q=>onbOpt('onbaim',q[0],q[1],q[2],o.aim.includes(q[0]))).join('')}</div>`;
 if(i===2)return`<h1>Про тебе</h1><div class="tag onbi">Потрібно для орієнтовного підрахунку калорій.</div>
  <div class="tag onbh">Стать</div><div class="seg">${[['m','Чоловік'],['f','Жінка'],['','Не вказувати']].map(q=>`<button data-onbsex="${q[0]}" aria-pressed="${o.sex===q[0]}">${q[1]}</button>`).join('')}</div>
  <label class="fl onbf">Рік народження<input id="onbborn" inputmode="numeric" maxlength="4" placeholder="напр. ${yr-30}" value="${esc(o.born)}" autocomplete="off"></label>`;
 if(i===3)return`<h1>Зріст і вага</h1><div class="tag onbi">Для калорій. Вагу потім можна оновлювати в профілі.</div>
  <label class="fl onbf">Зріст, см<input id="onbh" inputmode="numeric" maxlength="3" placeholder="напр. 178" value="${esc(o.h)}" autocomplete="off"></label>
  <div class="tag onbh">Вага</div><div class="onbw"><input class="pin" id="onbkg" inputmode="decimal" maxlength="5" placeholder="${o.u==='lb'?'напр. 176':'напр. 80'}" value="${esc(o.kg)}" autocomplete="off">
  <div class="seg">${[['kg','кг'],['lb','фунти']].map(q=>`<button data-onbu="${q[0]}" aria-pressed="${o.u===q[0]}">${q[1]}</button>`).join('')}</div></div>
  ${o.u==='lb'?`<div class="tag" id="onbkgt">${onbKgT(o)}</div>`:''}`;
 if(i===4)return`<h1>Фізичні обмеження</h1><div class="tag onbi">Готові програми підберемо без незручних вправ.</div><div class="onbl">${ONB_LIM.map(q=>onbOpt('onblim',q[0]||'none',q[1],q[2],o.lim===q[0])).join('')}</div>
  <div class="tag" style="margin-top:12px">Якщо є травма чи біль — перед тренуваннями порадься з лікарем.</div>`;
 if(i===5)return`<h1>Нагадування</h1><div class="tag onbi">Раз на день нагадаю про тренування. Час приблизний — телефон може трохи зсунути.</div>
  <div class="onbl">${onbOpt('onbr','on','Нагадувати','Щодня, крім днів, коли вже потренувався',o.rOn)}${o.rOn?`<div class="fl onbf onbt">О котрій${selBtn('rmd','onbrmd')}</div>`:''}${onbOpt('onbr','off','Не треба','',!o.rOn)}</div>
  ${PLAT.notify.can()?'':'<div class="tag" style="margin-top:12px">Нагадування працюють у застосунку на телефоні; тут час лише запам\'ятається.</div>'}`;
 const lv=ONB_LV.find(q=>q[0]===PROF.lvl),k=o.heq,am=ONB_AIM.filter(q=>(PROF.aim||[]).includes(q[0])).map(q=>q[1].toLowerCase()),lm=ONB_LIM.find(q=>q[0]&&q[0]===PROF.lim);
 const sum=[lv?'рівень: '+lv[1].toLowerCase():'',am.length?'мета: '+am.join(', '):'',lm?lm[1].toLowerCase():''].filter(Boolean).join(' · ');
 return`<h1>Твій план</h1><div class="tag onbi">${sum?esc(sum[0].toUpperCase()+sum.slice(1))+'. ':''}Обери снаряд — ось готові програми для нього. Натисни програму — побачиш склад і почнеш.</div>
  <div class="lrows hrows">${LEQM.map(q=>eqPill(q,PRE[q[0]]?PRE_LV.length:0,k===q[0],'onbeq')).join('')}</div>
  ${!k?'':PRE[k]?`<div class="prgrid">${PRE_LV.map((_,l)=>preCard(k,l)).join('')}</div>`:`<div class="glass pad tag hpick">Готових програм ${HEQ_Z[k]} поки немає — з'являться разом з новими вправами.</div>`}
  <div class="tag" style="margin-top:12px">Програми під кожну мету додамо згодом. Змінити відповіді — «Налаштування» → «Знайомство».</div>`}
function renderOnb(keep){const o=S.onb,sh=$('#sheet');if(!o)return;S.open='onb';sh.hidden=false;
 sh.innerHTML=`<div class="wrap onb" style="max-width:640px"><div class="bar">${o.i?'<button class="ghost" data-onbback>‹ Назад</button>':'<span></span>'}<button class="ghost" data-onbskip>Пропустити</button></div>
 <div class="onbp" aria-label="Крок ${o.i+1} з ${ONB_N}">${Array.from({length:ONB_N},(_,j)=>`<i${j<=o.i?' class="on"':''}></i>`).join('')}</div>
 ${onbStep(o)}<button class="neo-btn onbgo" data-onbnext>${o.i===ONB_N-1?'ГОТОВО':'ДАЛІ'}</button></div>`;if(!keep)sh.scrollTo(0,0)}
// поля з вводу → S.onb (щоб «Назад»/перемикач кг-фунти не губили вписане)
function onbRead(){const o=S.onb,v=q=>{const e=$(q);return e?e.value.trim():null};let x;
 if((x=v('#onbborn'))!==null)o.born=x;if((x=v('#onbh'))!==null)o.h=x;if((x=v('#onbkg'))!==null)o.kg=x}
// «Далі»: перевірка і запис кроку в профіль; false — лишаємось на кроці
function onbSave(){const o=S.onb,i=o.i;onbRead();
 if(i===0&&o.lvl)PROF.lvl=o.lvl;
 if(i===1)PROF.aim=o.aim.slice();
 if(i===2){const b=o.born;PROF.sex=o.sex;if(b)PROF.born=b}   // рік — без обмежень (Daiver: «підлітки теж тренуються»)
 if(i===3){const h=o.h,w=onbW(o);if(h&&!(+h>=120&&+h<=230)){toast('Зріст — від 120 до 230 см');return false}
  if(o.kg&&!(w>30&&w<250)){toast(o.u==='lb'?'Вага — від 67 до 550 фунтів':'Вага — від 30 до 250 кг');return false}
  if(h)PROF.height=h;if(w&&Math.abs(w-(bodyKg()||0))>=0.05)PROF.bw=[...(PROF.bw||[]),{t:Date.now(),kg:w}]}
 if(i===4)PROF.lim=o.lim;
 if(i===5){const t=/^\d\d:\d\d$/.test(o.rmd)?o.rmd:'18:00';PROF.rmd=o.rOn?t:'';
  if(o.rOn&&PLAT.notify.can()){LS.set('gym2.ntfAsk',1);PLAT.notify.ask().then(()=>rmdSync())}else rmdSync()}
 if(i===6)PROF.heq=o.heq;
 saveProf(1);return true}
function onbEnd(){LS.set('gym2.onb',1);const sh=$('#sheet');S.onb=null;S.open=null;sh.hidden=true;sh.innerHTML='';S.view='home';try{history.replaceState(null,'','#home')}catch(e){}render();scrollTo(0,0)}
function onbNext(){if(!onbSave())return;if(S.onb.i>=ONB_N-1){onbEnd();return}S.onb.i++;renderOnb()}
function onbBack(){onbRead();if(S.onb.i>0){S.onb.i--;renderOnb()}}
// нагадування про тренування (пункт 92): наступні 7 днів, неточний час (без SCHEDULE_EXACT_ALARM); сьогодні — лише якщо ще не тренувався
// час нагадування — власна панель вибору (п.52), кожні 30 хв з 05:00 до 23:00
const RMD_T=Array.from({length:37},(_,i)=>{const m=300+i*30;return String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0')});   // панель — SEL_DEF.rmd у 16b-vybir.js
const RMD_ID=[9301,9302,9303,9304,9305,9306,9307];
function rmdSync(){if(!PLAT.notify.can())return;const m=/^(\d\d):(\d\d)$/.exec(PROF.rmd||'');
 PLAT.notify.off(RMD_ID).then(()=>{if(!m)return;const n=new Date(),done=hist.some(w=>dk(w.finished)===dk(Date.now()));let j=0;
  for(let d=0;d<8&&j<RMD_ID.length;d++){const t=new Date(n.getFullYear(),n.getMonth(),n.getDate()+d,+m[1],+m[2]).getTime();if(t<Date.now()+6e4||(d===0&&done))continue;
   PLAT.notify.at(RMD_ID[j++],t,'Час тренування','Програма на сьогодні — у вкладці «Тренування».')}})}
// «Налаштування» → «Знайомство»
function onbSet(){const lv=ONB_LV.find(q=>q[0]===PROF.lvl),am=ONB_AIM.filter(q=>(PROF.aim||[]).includes(q[0])).map(q=>q[1]),lm=ONB_LIM.find(q=>q[0]===(PROF.lim||''));
 const hn=[lv?lv[1]:'',am.join(', '),PROF.rmd?'нагадування о '+PROF.rmd:''].filter(Boolean).join(' · ').toLowerCase();
 return`${secS('zn','Знайомство',hn?hn[0].toUpperCase()+hn.slice(1):'Рівень, мета, обмеження, нагадування')}
 <div class="tag" style="line-height:1.5">Рівень: <b>${lv?lv[1]:'не вказано'}</b><br>Мета: <b>${am.length?am.join(', '):'не вказано'}</b><br>Обмеження: <b>${lm?lm[1]:'—'}</b><br>Нагадування: <b>${PROF.rmd?'щодня о '+PROF.rmd:'вимкнено'}</b></div>
 <button class="ghost" data-onbagain style="margin-top:12px">${S.onbArm?'Твої дані лишаться. Натисни ще раз — почати':'Пройти знайомство знову'}</button></div></details>`}
