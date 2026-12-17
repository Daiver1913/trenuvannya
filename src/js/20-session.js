/* ---------- session ---------- */
function setsFor(e,n,skip){const l=lastSets(e,skip),o=optsFor(e);return[...Array(n||(l&&l.length?l.length:3))].map((_,i)=>{const s=l&&l.length?(l[i]||l[l.length-1]):null;const m=s&&(s.k?o.find(x=>x.k===s.k):o.find(x=>x.w===s.w));return{w:s?s.w:o[0].w,k:s?(s.k||(m?m.k:String(s.w))):o[0].k,r:s?s.r:10,done:false}})}
function newSess(d){if(d==='R'){S.rkgx=false;return{day:'R',started:Date.now(),run:{km:'',min:'',hr:'',kg:lastRunKg()}}}const x=d==='F'?{}:DAYS[d].x;return{day:d,started:Date.now(),idx:0,ex:Object.entries(x).map(([e,n])=>({id:e,sets:setsFor(e,n)}))}}
const saveSess=()=>{const ok=LS.set('gym2.sess',S.sess);if(!ok)lsFull();remindSync();return ok};
// пункт 68: програма триває довше, ніж зазвичай, і давно нічого не відмічено — нагадування в телефон «не забув завершити?»
// (Daiver може закінчити тренування й забути натиснути «Завершити»). Звичний час — медіана останніх 10 разів цієї програми.
const RM_ID=[6801,6802];let rmAt=0;
function typDur(day,skip){const d=hist.filter(w=>w.day===day&&w.id!==skip&&+w.dur>0&&+w.dur<3*3600).slice(0,10).map(w=>+w.dur).sort((a,b)=>a-b);return d.length?d[Math.floor(d.length/2)]:0}
function lastAct(s){let a=+s.started||0;(s.ex||[]).forEach(z=>(z.sets||[]).forEach(t=>{if(+t.at>a)a=+t.at}));return a}
function remindAt(s){const typ=(typDur(s.day)||3600)*1000;return Math.max(s.started+Math.max(typ*1.3,typ+15*6e4),lastAct(s)+20*6e4)}
// дозвіл на сповіщення питаємо один раз — на початку першої програми (Android 13+ показує системне вікно)
let ntfWait=false;
function ntfAsk(){if(!PLAT.notify.can()||LS.get('gym2.ntfAsk',0))return;LS.set('gym2.ntfAsk',1);ntfWait=true;PLAT.notify.ask().then(()=>{ntfWait=false;rmAt=0;remindSync()})}
function remindSync(){if(!PLAT.notify.can()||ntfWait)return;const s=S.sess;if(!s||!s.started){if(rmAt){rmAt=0;PLAT.notify.off(RM_ID)}return}
 const t=remindAt(s);if(Math.abs(t-rmAt)<6e4)return;rmAt=t;const n=sessTtl(s);
 PLAT.notify.at(RM_ID[0],t,'Програма ще не завершена',`«${n}» триває довше, ніж зазвичай. Уже закінчив? Відкрий і натисни «Завершити».`);
 PLAT.notify.at(RM_ID[1],t+60*6e4,'Програма все ще відкрита',`Не забудь завершити «${n}», щоб час і калорії були правильні.`)}
// продовжити вже завершену програму (напр. випадково натиснув «Завершити»): зроблені підходи — як були, решта — за планом;
// перерва між завершенням і продовженням у час не йде; після завершення запис замінюється, а не дублюється
function contSess(w){const gap=Math.max(0,Date.now()-w.finished),st=w.started+gap,plan=w.day!=='F'&&DAYS[w.day]?DAYS[w.day].x:{},ids=[...Object.keys(plan)];
 (w.ex||[]).forEach(x=>{if(!ids.includes(x.id)&&EX[x.id])ids.push(x.id)});
 const ex=ids.filter(id=>EX[id]).map(id=>{const z=(w.ex||[]).find(x=>x.id===id),dn=(z&&z.sets||[]).map(t=>({w:+t.w||0,k:t.k||String(t.w||''),r:t.r,done:true,...(+t.rs>0||+w.rest>0?{rs:+t.rs>0?+t.rs:+w.rest}:{}),...(t.at!=null&&t.at!==''&&isFinite(+t.at)?{at:st+ +t.at*1000}:{})})),n=plan[id]||0;
  return{id,sets:dn.length<n?[...dn,...setsFor(id,n,w.id).slice(dn.length)]:dn.length?dn:setsFor(id,n||3,w.id)}});
 const i=ex.findIndex(z=>z.sets.some(t=>!t.done));return{day:w.day,started:st,idx:i<0?0:i,ex,cont:w.id,restLen:w.rest||undefined,...(w.day==='F'&&w.title&&w.title!=='Вільна програма'?{ttl:String(w.title).slice(0,60)}:{})}}
// пункт 49: «Завершив випадково? Продовжити» — лише якщо зроблено не все. Нові записи знають, скільки підходів лишилось (left);
// старі — порівнюємо з планом програми (кожна вправа плану — щонайменше стільки підходів, скільки в плані). Вільна — без плану, кнопка є.
function wFull(w){if(!w)return false;if('left' in w)return!(w.left>0);if(w.day==='F')return false;const p=DAYS[w.day]&&DAYS[w.day].x;if(!p)return false;
 return Object.entries(p).every(([id,n])=>{const z=(w.ex||[]).find(x=>x.id===id);return z&&(z.sets||[]).length>=n})}
// пункт 43: примітка «Як правильно» — згорнута; поки тренування на екрані, відкрита лишається відкритою (екран перемальовується після підходу)
function noteBox(id){const n=NOTE[id];if(!n)return'';const o=S.noteOpen&&S.noteOpen[id];
 return`<details class="how enote" data-note="${id}"${o?' open':''}><summary>Як правильно</summary><dl><dt>Початок</dt><dd>${n.s}</dd><dt>Рух</dt><dd>${n.m}</dd><dt>Типові помилки</dt><dd>${n.e}</dd></dl><div class="tag">Орієнтовні поради, не замінюють тренера. При болю зупинись і порадься з лікарем.</div></details>`}
// пункт 36 (варіант А, рішення Daiver 14.12.2026): усі заплановані підходи видно одразу, «+ Підхід» — понад план;
// біля назви — ціль «Підходи: 3 з 6». План — з програми; вільна програма чи додана вправа — скільки підходів у вправі
function exGoal(s,x){const P=s.day!=='F'&&DAYS[s.day]&&DAYS[s.day].x,plan=P&&P[x.id]?P[x.id]:x.sets.length,d=x.sets.filter(t=>t.done).length,ex=d-plan;
 return`<div class="tag exgoal">Підходи: <b style="color:var(--ink)">${Math.min(d,plan)} з ${plan}</b>${ex>0?` · <b style="color:var(--neo2)">+${ex} понад план</b>`:d>=plan?' · <b style="color:var(--neo2)">✓ ціль</b>':''}</div>`}
// назва програми: з розкладу (A, B, C), вільна або готова (пункт 50: s.ttl, напр. «Гиря · Легкий»)
const sessTtl=s=>s.day==='F'?(typeof s.ttl==='string'&&s.ttl?s.ttl.slice(0,60):'Вільна програма'):DAYS[s.day]?DAYS[s.day].n:'Тренування';
// відпочинок між підходами — свій для кожної вправи (запам’ятовується в профілі), інакше — загальний
const restFor=id=>{const v=PROF.restEx&&+PROF.restEx[id];return v>0?v:(S.sess&&S.sess.restLen)||+PROF.rest||90};
// пункти 37, 39, 40: калорії рахуються лише для ВИКОНАНИХ підходів (формула — kcalSet у 22-insights.js), тож на старті 0
// і цифра лише росте; зменшується тільки, коли сам змінив повтори чи вагу виконаного підходу. Відпочинок — зафіксований
// у мить виконання (t.rs). Пульсу наживо немає — точніше рахує «Аналіз програми», якщо годинник передав пульс.
const setKcal=(id,t)=>t&&t.done?kcalSet(id,t,+t.rs>0?+t.rs:restFor(id),insKg())||0:0;
// п.109 (Daiver 17.12.2026): у вправі на одну руку/ногу — калорії під кожною кнопкою Л і П: половина підходу на кожну (сума = підхід)
const armKc=(id,t,h)=>{if(!(t.done||t['a'+h]))return 0;const k=kcalSet(id,t,+t.rs>0?+t.rs:restFor(id),insKg())||0,l=Math.round(k/2);return h==='l'?l:k-l};
const exKcal=x=>x.sets.reduce((a,t)=>a+setKcal(x.id,t),0);
const sessKcal=s=>s.ex.reduce((a,x)=>a+exKcal(x),0);
// пункт 38: піднята вага (вага × повтори) — лише виконані підходи, як і калорії
const sxVol=x=>x.sets.reduce((a,t)=>a+(t.done?(+t.w||0)*(parseInt(t.r)||0)*UA(x.id):0),0),sessVol=s=>s.ex.reduce((a,x)=>a+sxVol(x),0),volTxt=n=>tns(n);
const kcTxt=k=>(k?'≈ ':'')+k+' ккал',KC_T='калорії — орієнтовна оцінка, не точний вимір';
function setRestEx(id,v){PROF.restEx=Object.assign({},PROF.restEx,{[id]:Math.max(15,Math.min(600,Math.round(v/5)*5))});saveProf()}
const reSet=()=>S.open==='prof'?renderProf(true):render();
// захист: якщо екран тренування не вдалося показати — не чорний екран, а пояснення й кнопки «Згорнути» / «Скинути»
function renderSession(){try{renderSess0()}catch(e){const sh=$('#sheet');sh.hidden=false;sh.innerHTML=`<div class="wrap" style="max-width:680px"><div class="glass pad" style="margin-top:24px"><h2 style="margin-top:0">Не вдалося відкрити тренування</h2><p class="tag">Можливо, після оновлення змінилась програма чи вправа. Можна згорнути й спробувати ще раз або скинути незавершене тренування.</p><div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:12px"><button class="ghost" data-pause>‹ Згорнути</button><button class="ghost" data-cancel>Скинути тренування</button></div></div></div>`}}
function renderSess0(){const s=S.sess,sh=$('#sheet');sh.hidden=false;wakeSync();const title=sessTtl(s);
 if(s.day==='R'){renderRun(s,sh);return}
 const x=s.ex[s.idx];const done=s.ex.reduce((a,z)=>a+z.sets.filter(t=>t.done).length,0),all=Math.max(1,s.ex.reduce((a,z)=>a+z.sets.length,0));const bw=x&&EX[x.id].eq==='bw',ua=x&&UA(x.id)>1,prev=x?lastSets(x.id,s.cont)||[]:[];
 sh.innerHTML=`<div class="wrap"><div class="bar ptop"><button class="ghost" data-pause>‹ Згорнути</button><div class="grow"><div class="prog"><i style="width:${done/all*100}%"></i></div></div>${btChip()}${insKg()?`<b class="kc tkc" id="tkc" title="${KC_T}">${kcTxt(sessKcal(s))}</b>`:''}<span class="num" style="font-size:20px" id="clock"></span></div>
 <div class="hs"><div><div class="eyebrow">${esc(title.toUpperCase())}</div><div class="tag">${done} з ${all} підходів · <b class="vl" id="prvol" title="піднято за програму: вага × повтори">${volTxt(sessVol(s))}</b>${insKg()?` · <b class="kc" id="prkc" title="за всю програму; ${KC_T}">${kcTxt(sessKcal(s))}</b>`:''}</div></div><button class="ghost" data-add>+ Вправа</button></div>
 <div class="exnav">${s.ex.map((z,i)=>`<button data-jump="${i}" aria-current="${i===s.idx}"${z.sets.every(t=>t.done)?' class="ok"':''}>${EX[z.id].n}<span class="c">${z.sets.filter(t=>t.done).length}/${z.sets.length}${z.sets.every(t=>t.done)?' · '+fmtT(exSecNow(s,i)||0):''}</span></button>`).join('')}</div>
 ${x?`<div class="layout"><div>${media(x.id)}${EX[x.id].h||TECH[x.id]?`<div class="glass pad" style="margin-top:12px">${EX[x.id].h?`<p class="tag" style="margin:0"><b style="color:var(--ink)">Початок:</b> ${EX[x.id].h[0]}<br><b style="color:var(--ink)">Кінець:</b> ${EX[x.id].h[1]}</p>`:''}${tipsBox(x.id)}${TECH[x.id]?`<button class="ghost vzbtn" data-info="${x.id}">Як виконувати й поради ›</button>`:''}</div>`:''}</div>
 <div><div class="hs" style="align-items:flex-start"><div style="min-width:0"><div class="vzrow">${eqb(x.id)}${lvlNow(x)}${tyTag(x.id)}${ua?`<span class="uat">${EX[x.id].ua==='n'?'на кожну ногу':'на кожну руку'}</span>`:''}</div><h2 style="font-size:26px">${EX[x.id].n}</h2>${exGoal(s,x)}${(()=>{const p=prevExTime(x.id,s.started);return`<div class="tag extime"><span>Час вправи <b class="num" id="exclock">${fmtT(exSecNow(s,s.idx)||0)}</b>${bw&&!x.sets.some(t=>+t.w>0)?'':` · <b class="vl" id="exvol" title="піднято у вправі: вага × повтори">${volTxt(sxVol(x))}</b>`}${insKg()?` · <b class="kc" id="exkc" title="за виконані підходи вправи; ${KC_T}">${kcTxt(exKcal(x))}</b>`:''}</span>${p?`<span>минулого разу <b>${fmtT(p.sec)}</b> · ${p.n} ${pl(p.n,'підхід','підходи','підходів')}</span>`:''}</div>`})()}</div><button class="ghost" style="flex:none" data-rmex>Прибрати</button></div>${noteBox(x.id)}${bw?dwRow(x,prev):''}${insKg()?'':'<div class="tag" style="margin-top:6px">Щоб бачити калорії вправи — вкажи вагу тіла в профілі.</div>'}
 ${x.sets.map((t,i)=>`<div class="set ${bw?'bw':''}${ua?' ua':''} ${t.done?'done':''}"><div class="i">${i+1}</div>${bw?'':`<div class="cw">${S.wp===i?`<div class="wedw"><input id="wox" class="in wbtn wed" inputmode="decimal" enterkeyhint="done" autocomplete="off" value="${+t.w>0?esc(String(t.w).replace('.',',')):''}" aria-label="Вага, кг, підхід ${i+1}" data-woxi="${i}"><span class="wkg" aria-hidden="true">кг</span></div>`:`<button class="in wbtn" data-wp="${i}" aria-label="Вага, підхід ${i+1}: ${esc(wtxt(t))}">${esc(wtxt(t))}</button>`}${prev[i]&&!sameW(prev[i],t)?`<small>було <b>${esc(wlabel(prev[i]))}</b></small>`:''}</div>`}<div class="reps"><button class="sq" data-rp="${i}|-1" aria-label="Менше">−</button><div class="rv"><input id="r${i}" inputmode="numeric" pattern="[0-9]*" enterkeyhint="done" autocomplete="off" value="${esc(t.r)}" data-r="${i}" aria-label="Повтори">${prev[i]?`<small>було <b>${sameW(prev[i],t)?esc(prev[i].r):'—'}</b></small>`:''}</div><button class="sq" data-rp="${i}|1" aria-label="Більше">+</button></div>${ua?`<div class="tk tk2">${['l','r'].map(h=>{const on=!!(t.done||t['a'+h]),L=h==='l'?'Л':'П',W=EX[x.id].ua==='n'?(h==='l'?'ліва нога':'права нога'):(h==='l'?'ліва рука':'права рука');return`<div class="tkh"><button class="tick th" data-tick2="${i}|${h}" aria-pressed="${on}" aria-label="Підхід ${i+1}, ${W} виконано">${L}</button>${on&&insKg()?`<small class="kc" id="skc${i}${h}" title="${KC_T}">+${armKc(x.id,t,h)} ккал</small>`:''}</div>`}).join('')}</div>`:`<div class="tk"><button class="tick" data-tick="${i}" aria-pressed="${t.done}" aria-label="Підхід виконано">✓</button>${t.done&&insKg()?`<small class="kc" id="skc${i}" title="${KC_T}">+${setKcal(x.id,t)} ккал</small>`:''}</div>`}</div>`).join('')}
 <div class="setbtns"><button class="ghost" data-addset>+ Підхід</button><button class="ghost" data-rmset ${x.sets.length>1?'':'disabled'}>− Підхід</button><button class="ghost" data-restlen aria-label="Відпочинок ${restFor(x.id)} с"><span class="rlw">Відпочинок </span><span class="rli" aria-hidden="true">⏱ </span>${restFor(x.id)} с</button></div>
 ${exDone(s)}${(()=>{const nx=nextEx(s);return done===all?`<div style="margin-top:16px"><button class="neo-btn" data-finish>ЗАВЕРШИТИ ПРОГРАМУ</button></div>`:nx!=null?`<div style="margin-top:16px"><button class="neo-btn" data-jump="${nx}" data-next>НАСТУПНА ВПРАВА ›</button></div>`:''})()}${exList(s)}${done<all?`<div style="margin-top:16px"><button class="fin-btn" data-finish>ЗАВЕРШИТИ ПРОГРАМУ · ${done}/${all}</button><div class="tag" style="margin-top:6px;text-align:center">Завершує всю програму на сьогодні</div></div>`:''}</div></div>`:`<div class="glass empty">Додай вправу кнопкою «+ Вправа».</div>`}
 <div id="picker" hidden></div>${x&&S.wp!=null&&x.sets[S.wp]?wpick(x,S.wp,prev):''}</div>`;clock()}
// підхід виконано / знято: час підходу, відпочинок, картка «вправу завершено»; вправа на одну руку — обидві руки разом (п.63)
function tickSet(s,i,keep){const z=s.ex[s.idx],t=z.sets[i];if(!t)return;t.done=!t.done;if(UA(z.id)>1&&!keep){t.al=t.ar=t.done}
 if(t.done){t.at=Date.now();t.rs=restFor(z.id)}else{delete t.at;delete t.rs}saveSess();REC=null;if(t.done)startRest(restFor(z.id),z.id);
 const y=$('#sheet').scrollTop;renderSession();$('#sheet').scrollTop=y;if(t.done&&z.sets.every(q=>q.done)){const c=$('#sheet .exdone');if(c)c.scrollIntoView({block:'center',behavior:'smooth'})}}
// наступна незавершена вправа після поточної (по колу)
function nextEx(s){const n=s.ex.length;for(let k=1;k<n;k++){const j=(s.idx+k)%n;if(s.ex[j].sets.some(t=>!t.done))return j}return null}
// картка «вправу завершено» над великою кнопкою (замість спливаючого повідомлення)
function exDone(s){const x=s.ex[s.idx];if(!x||!x.sets.every(t=>t.done))return'';const sec=exSecNow(s,s.idx)||0,p=prevExTime(x.id,s.started),k=exKcal(x);
 return`<div class="exdone"><span class="ok">✓</span><div><b>Вправу завершено</b><div class="tag"><b class="num">${fmtT(sec)}</b>${p?` · минулого разу ${fmtT(p.sec)} <b style="color:${dCol2(sec-p.sec)}">${dWords(Math.round(sec-p.sec))}</b>`:''}${EX[x.id].eq==='bw'?'':` · ${volTxt(sxVol(x))}`}${k?` · ≈ ${k} ккал`:''}</div></div></div>`}
// вага: підпис і панель вибору в стилі застосунку
// п.106 (17.12.2026, Daiver): додаткова вага у вправах з власною вагою (жилет, блін, гиря на спині) — «+ кг» кнопками −/+, від 0.
// Зберігається в кожному підході (w — кг, k — «+10 кг»); зміна — для ще не виконаних підходів (усі виконано — для всіх).
const DW_ST=2.5,DW_MAX=100,dwK=w=>w>0?'+'+String(w).replace('.',',')+' кг':'власна вага',
 dwCur=x=>{const t=x.sets.find(q=>!q.done)||x.sets[x.sets.length-1];return t?Math.max(0,+t.w||0):0},
 dwRow=(x,prev)=>{const w=dwCur(x),p=prev.length?Math.max(0,+prev[0].w||0):null;return`<div class="dwr"><span class="dwt">Додаткова вага${p!=null&&p!==w?`<small>минулого разу <b>${p?dwK(p):'без ваги'}</b></small>`:''}</span><button class="sq" data-dw="-1" aria-label="Менше додаткової ваги"${w>0?'':' disabled'}>−</button><b class="dwv${w>0?' on':''}" id="dwv">${w>0?dwK(w):'без ваги'}</b><button class="sq" data-dw="1" aria-label="Більше додаткової ваги"${w<DW_MAX?'':' disabled'}>+</button></div>`};
// п.110 (Daiver: «якщо нова вага — прочерк»): та сама вага (і одна/дві гирі) — тоді «було» повторів порівнюємо, інакше «—»
const sameW=(a,b)=>Math.abs((+a.w||0)-(+b.w||0))<1e-6&&/[×+]/.test(a.k||'')===/[×+]/.test(b.k||'');
const wtxt=t=>(t.k||String(t.w)).replace(' гантеля','')+(t.w?' кг':'');
// п.111 (Daiver 17.12.2026): дотик на вагу — одразу ручне введення (цифрова клавіатура); під ним 4 найчастіші ваги цієї вправи
// (за кількістю підходів в історії; бракує — з «Моє обладнання»); решта обладнання — згорнуто. Поле «Інша вага» прибрано.
function popW(e){const c=new Map();for(const w of hist)for(const x of w.ex||[])if(x.id===e)for(const t of x.sets||[]){if(t.bad||!(+t.w>0))continue;const k=t.k||String(t.w),o=c.get(k)||{w:+t.w,k,n:0};o.n++;c.set(k,o)}
 const L=[...c.values()].sort((a,b)=>b.n-a.n||a.w-b.w).slice(0,4);for(const o of optsFor(e)){if(L.length>=4)break;if(!L.some(q=>q.k===o.k))L.push(o)}return L}
function wpick(x,i,prev){const t=x.sets[i],pv=prev[i]||prev[prev.length-1];
 const sub=o=>/гантеля/.test(o.k)?'гантеля':/^\d+(\.\d+)?$/.test(o.k)?'гиря':o.k,tile=o=>`<button class="wt${o.k===t.k?' on':''}" data-wsel="${i}|${o.w}|${esc(o.k)}" aria-pressed="${o.k===t.k}"><b>${o.w}<small> кг</small></b><span>${esc(sub(o))}</span>${pv&&pv.k===o.k?'<i>було</i>':''}</button>`,P=popW(x.id),rest=optsFor(x.id).filter(o=>!P.some(q=>q.k===o.k));
 return`<button class="wpbg" data-wpclose aria-label="Закрити вибір ваги"></button><div class="wpanel glass" role="dialog" aria-label="Вибір ваги"><div class="hs"><h3 style="margin:0">Вага · підхід ${i+1}</h3><div class="wph"><button class="ghost" data-wox="${i}">Готово</button><button class="ghost" data-wpclose>Закрити</button></div></div>
 <div class="tag" style="margin-top:8px">Впиши вагу в рядку підходу вгорі — або обери:</div>
 <div class="tag" style="margin-top:10px">Найчастіше у цій вправі</div><div class="wgrid wpop">${P.map(tile).join('')}</div>
 ${rest.length?`<details class="wall"><summary>Усе обладнання</summary><div class="wgrid">${rest.map(tile).join('')}</div></details>`:''}
 <div class="tag" style="margin-top:8px">Нова вага запам’ятається в «Мій профіль» → «Моє обладнання».</div></div>`}
// пункт 61: будь-яка вага вручну (Daiver 17.12: вводиться прямо в рядку підходу, де «24 кг») (з комою чи крапкою); запам’ятовується в набір гир або гантель
function wOther(i){const s=S.sess,x=s&&s.ex[s.idx],z=x&&x.sets[i],el=$('#wox');if(!z||!el)return;const v=Math.round(parseFloat(String(el.value).replace(',','.'))*10)/10,db=EX[x.id].eq==='db',lo=db?.5:1;
 if(!(v>=lo&&v<=100)){toast(`Вага — від ${lo} до 100 кг`);el.focus();return}
 const key=db?'db':'kb',L=(PROF[key]||[]).map(Number);if(!L.includes(v)&&L.length<20){PROF[key]=[...L,v].sort((a,b)=>a-b);saveProf()}
 z.w=v;z.k=db?v+' гантеля':String(v);saveSess();REC=null;S.wp=null;const y=$('#sheet').scrollTop;renderSession();$('#sheet').scrollTop=y}
// пункт 65: вага минулого разу біля кількості підходів — «· гиря 24 кг», різні ваги — діапазон «24–32 кг»; вправи ще не було — «· нова»
const PW_EQ={kb:'гиря',db:'гантеля',kb2:'дві гирі',bb:'штанга'};
function prevW(e){const q=EX[e].eq;if(q==='bw')return'';const l=lastSets(e);if(!l||!l.length)return' · нова';const w=l.map(t=>+t.w).filter(v=>v>0);if(!w.length)return'';
 const a=Math.min(...w),b=Math.max(...w);return` · <span class="pw">${PW_EQ[q]||'вага'} ${a===b?a:a+'–'+b} кг</span>`}
function exList(s){const all=s.ex.map((z,i)=>({id:z.id,i,d:z.sets.filter(t=>t.done).length,n:z.sets.length})).filter(o=>o.i!==s.idx);if(!all.length)return'';
 const it=all.filter(o=>o.d<o.n),st=o=>o.d?'part':'todo';
 if(!it.length)return`<div class="glass pad xl"><div class="hs"><h3 style="margin:0">Інші вправи</h3><span class="tag" style="color:var(--neo2)">✓ усі виконано</span></div><button class="ghost" data-add style="margin-top:10px">+ Додати вправу</button></div>`;
 const th=o=>exThumb(o.id);
 return`<div class="glass pad xl"><div class="hs"><h3 style="margin:0">Залишилось вправ</h3><span class="tag">ще ${it.length}</span></div>${it.map(o=>`<button class="xcard ${st(o)}" data-jump="${o.i}">${th(o)}<span class="xn"><b>${EX[o.id].n}</b><span class="xbar"><i style="width:${o.d/o.n*100}%"></i></span><small>${o.d?o.d+' з '+o.n+' підходів':o.n+' '+pl(o.n,'підхід','підходи','підходів')}${prevW(o.id)}</small></span></button>`).join('')}<button class="ghost" data-add style="margin-top:10px">+ Додати вправу</button></div>`}
function picker(){const p=$('#picker'),have=new Set(S.sess.ex.map(z=>z.id));p.hidden=false;
 p.innerHTML=`<div class="glass pad" style="margin-top:16px"><div class="hs"><h2>Додати вправу</h2><button class="ghost" data-pclose>Закрити</button></div><div class="lib" style="margin-top:12px">${Object.keys(EX).filter(e=>e!=='run'&&!have.has(e)).map(e=>`<button class="glass card" data-addex="${e}"><div class="thumb" style="aspect-ratio:1.6/1">${VID[e]?`<video src="${vidOf(e)}" autoplay loop muted playsinline preload="metadata"></video>`:IMG[e]?exImg(e):noVid(e)}</div><b>${EX[e].n}</b></button>`).join('')}</div></div>`;p.scrollIntoView({behavior:'smooth'})}
function clock(){runTick();const c=$('#clock');if(c&&S.sess)c.textContent=fmtT((Date.now()-S.sess.started)/1000);const e=$('#exclock');if(e&&S.sess&&S.sess.ex){const v=exSecNow(S.sess,S.sess.idx);if(v!=null)e.textContent=fmtT(v)}}
// скільки триває поточна вправа: від останнього підходу іншої вправи (або старту) до зараз; коли всі підходи виконано — застигає
function exSecNow(s,i){const x=s.ex&&s.ex[i];if(!x)return null;const ats=x.sets.filter(t=>t.done&&t.at).map(t=>t.at).sort((a,b)=>a-b),first=ats.length?ats[0]:Infinity;
 const oth=s.ex.flatMap((z,j)=>j===i?[]:z.sets.filter(t=>t.done&&t.at&&t.at<first).map(t=>t.at)),from=oth.length?Math.max(...oth):s.started;
 const end=x.sets.every(t=>t.done)&&ats.length?ats[ats.length-1]:Date.now();return Math.max(0,(end-from)/1000)}
setInterval(clock,1000);
let rest=null,restT=null;
function startRest(sec,ex){audioOn();rest={end:Date.now()+sec*1000,total:sec,ex};clearInterval(restT);restT=setInterval(drawRest,250);drawRest()}
function drawRest(){const el=$('#rest');if(!rest){el.hidden=true;document.body.classList.remove('resting','restmini');return}const ms=rest.end-Date.now(),left=Math.max(0,Math.ceil(ms/1000));
 if(ms<=0){rest=null;clearInterval(restT);el.hidden=true;document.body.classList.remove('resting','restmini');if(document.visibilityState==='hidden')restHid=true;restSignal();return}
 const sh=$('#sheet'),mini=!S.sess||S.open!=='sess'||sh.hidden;el.classList.toggle('mini',mini);document.body.classList.toggle('restmini',mini);
 // п.107 (Daiver: «відпочинок залиш перший варіант, тільки … підіймай його»): поза екраном тренування — та сама повна панель, піднята НАД нижньою панеллю вкладок
 if(mini)document.body.classList.remove('resting');
 const C=2*Math.PI*29,f=ms/(rest.total*1000);el.hidden=false;el.innerHTML=`<div class="rring"><svg viewBox="0 0 70 70"><circle cx="35" cy="35" r="29" fill="none" stroke="var(--line)" stroke-width="7"/><circle cx="35" cy="35" r="29" fill="none" stroke="var(--hot)" stroke-width="7" stroke-linecap="round" stroke-dasharray="${C}" stroke-dashoffset="${C*(1-f)}" transform="rotate(-90 35 35)" style="filter:drop-shadow(0 0 5px var(--hot))"/></svg><b class="num">${fmtT(left)}</b></div><div class="rctl"><div class="tag">Відпочинок${rest.ex&&EX[rest.ex]?' · '+restFor(rest.ex)+' с для цієї вправи':''}</div><div class="rbtn"><button class="ghost" data-rest="-15">−15</button><button class="ghost" data-rest="15">+15</button><button class="ghost" data-rest="0">Далі</button></div></div>`;if(!mini)document.body.classList.toggle('resting',!el.hidden)}
// застосунок згорнутий: setInterval у WebView засинає чи запізнюється. Повернувшись, одразу перераховуємо відпочинок від міток
// часу (rest.end); якщо він скінчився, поки застосунок був згорнутий, — сигнал (вібрація/звук), як завжди, і підказка
let restHid=false;
document.addEventListener('visibilitychange',()=>{if(document.visibilityState!=='visible')return;
 const over=restHid||!!rest&&rest.end<=Date.now();restHid=false;if(rest)drawRest();if(over&&S.sess)toast('Відпочинок скінчився — час для наступного підходу',5000)});
async function finish(){const s=S.sess,fin=Date.now();let w;
 if(s.day==='R'){w=runRec(s,fin);if(!w)return}
 else{let vol=0;const ex=s.ex.map(z=>({id:z.id,sets:z.sets.filter(t=>t.done).map(t=>{const r=parseInt(t.r)||0;vol+=t.w*r*UA(z.id);const o={w:t.w,k:t.k,r};if(t.at)o.at=Math.max(0,Math.round((t.at-s.started)/1000));if(+t.rs>0)o.rs=+t.rs;return o})})).filter(z=>z.sets.length);
  if(!ex.length){finEmpty(s);return}
  w={id:s.cont||'a'+fin,title:sessTtl(s),day:s.day,started:s.started,finished:fin,dur:Math.round((fin-s.started)/1000),volume:Math.round(vol),ex,rest:s.restLen||+PROF.rest||90};w.left=s.ex.reduce((a,z)=>a+z.sets.filter(t=>!t.done).length,0);if(Array.isArray(s.hr)&&s.hr.length>=6)w.hr=s.hr.slice()}   // пульс наживо з Bluetooth-пульсометра
 const orig=s.cont?hist.find(h=>h.id===s.cont):null;   // продовжена програма (попередній запис)
 if(orig&&Number.isInteger(orig.rpe))w.rpe=orig.rpe;  // продовжив програму — попередня відповідь «Наскільки важко?» лишається (можна змінити)
 const before=w.ex.map(z=>[z.id,best(z.id)]);if(!(await saveW(w)))return;if(rmdOn())rmdSync();const pk=LS.get('gym2.pick',null);S.saved={id:w.id,pick:pk};
 const prs=before.filter(([e,b])=>{const z=w.ex.find(q=>q.id===e);return z.sets.some(t=>t.w>0&&(!b||t.w*1000+t.r>b.k))}).map(([e])=>EX[e].n);
 if(pk&&pk.k===w.day)LS.set('gym2.pick',null);S.sess=null;saveSess();rest=null;drawRest();S.open=null;wakeSync();doneScreen(w,prs)}
function doneScreen(w,prs){const v=tn(w.volume),sh=$('#sheet');sh.hidden=false;sh.innerHTML=`<div class="wrap" style="max-width:680px"><div class="glass pad" style="margin-top:24px;text-align:center"><div class="eyebrow">${esc(w.title).toUpperCase()} · ${fmtD(w.finished)}</div><h1 style="margin-top:8px">Зроблено</h1><div class="kpi" style="margin-top:18px;text-align:left">${w.run?(()=>{const c=runCmp(w)||{};return`<div class="glass" id="runtime" style="grid-column:1/-1"><div class="tag">Загальний час</div><div class="num">${fmtT(w.run.sec)}</div>${c.t?`<div class="tag" style="font-size:11px">${c.t}</div>`:''}${runKcTag(w.run,w.wkcal)}</div><div class="glass"><div class="tag">Дистанція</div><div class="num" style="color:var(--neo2)">${esc(w.run.km)}<small>км</small></div>${c.km?`<div class="tag" style="font-size:11px">${c.km}</div>`:''}</div><div class="glass"><div class="tag">Темп</div><div class="num">${pace(w.run.km,w.run.sec)}<small>/км</small></div>${c.pc?`<div class="tag" style="font-size:11px">${c.pc}</div>`:''}</div>`})():`<div class="glass"><div class="tag">Загальний час</div><div class="num">${fmtT(w.dur)}</div>${(()=>{const p=prevSame(w);return p&&p.dur?`<div class="tag" style="font-size:11px">минулого разу ${fmtT(p.dur)} · ${durOdd(p,p.dur)?'неточно (програма, мабуть, довго лишалась відкритою)':`<b style="color:${dCol2(w.dur-p.dur)}">${dWords(w.dur-p.dur)}</b>`}</div>`:''})()}</div><div class="glass"><div class="tag">Піднято загалом</div><div class="num" style="color:var(--neo)">${v[0]}<small>${v[1]}</small></div>${(()=>{const p=prevSame(w);return p&&p.volume?`<div class="tag" style="font-size:11px">минулого разу ${tns(p.volume)} · ${cmpB(w.volume-p.volume,p.volume,1,moreW(w.volume-p.volume,tns))}</div>`:''})()}</div>`}</div>${prs.length?`<p style="margin-top:16px"><b style="color:var(--rec)">Новий рекорд:</b> ${prs.join(', ')}</p>`:''}</div>${achDone(w)}${wDoneSlot(w)}${rpeRow(w)}${w.run?'':(()=>{const a=insights(w,null,prevSame(w));return`<div style="margin-top:14px;text-align:left" id="finins">${insMus(a,true)}${insCard(w,a,true)}</div>`})()}${finBtns()}</div>`;wDoneFill(w)}
// кінець програми: вибір «Відмінити тренування» / «Зберегти». Запис уже збережено (щоб не загубився, якщо застосунок закриють).
// «Відмінити тренування» (пункт 78, Daiver: «видаляє все тренування і не залишає після себе нічого»; «Не зберігати» прибрано) — прибирає
// запис повністю, і для продовженої програми теж (разом із першою частиною), повертає вибір програми на головній, як було до початку
// пункт 81: одна кнопка «Відмінити» для силових програм і для бігу. k='sess' — ще не збережено (екран введення бігу): прибирає сесію
const cancBtn=(k='')=>`<button class="ghost cancw" data-cancelw="${k}">✕ Відмінити тренування</button>`,cancTag='<div class="tag" id="cancwtag">«Відмінити» — тренування буде видалено повністю.</div>';
const finBtns=()=>`<div class="finch">${cancBtn()}<button class="neo-btn" data-close>✓ ЗБЕРЕГТИ ТРЕНУВАННЯ</button>${cancTag}</div>`;
// жодного підходу не позначено: програму все одно можна закрити (напр. відкрив лише подивитись) або повернутись до неї
function finEmpty(s){S.lastSess=s;S.sess=null;saveSess();rest=null;drawRest();wakeSync();S.open='empty';
 const sh=$('#sheet');sh.innerHTML=`<div class="wrap" style="max-width:680px"><div class="glass pad" style="margin-top:24px;text-align:center"><div class="eyebrow">${esc(sessTtl(s)).toUpperCase()}</div><h1 style="margin-top:8px">Програму закрито</h1><p class="tag" style="margin-top:10px">Жодного підходу не позначено — зберігати нічого. В історію, статистику й план нічого не записано.</p></div>
 <div class="finch"><button class="neo-btn" data-close>ГОТОВО — НЕ ЗБЕРІГАТИ</button><button class="ghost" data-backsess>↺ Повернутися до програми</button></div></div>`;sh.scrollTo(0,0)}
function closeSheet(){const sh=$('#sheet');sh.hidden=true;sh.innerHTML='';S.open=null;S.detail=null;render()}

/* ---------- біг (пункт 24): як вправа — таймер наживо, «минулого разу», калорії, додаткова вага ----------
   Таймер — лише мітки часу в сесії (gym2.sess): t0 — перший старт, go — початок поточного відрізка (0 — пауза),
   acc — мс до паузи, end — коли натиснуто «Завершити». Час не губиться, якщо застосунок згорнули чи закрили;
   жодних фонових служб і GPS (правила Google Play). Ручне введення (біг без телефона) — як і раніше. */
const RKG=[0,2,4,6,8,10];
function runEl(r){return((+r.acc||0)+(r.go?Math.max(0,Date.now()-r.go):0))/1000}
function runPh(r){return r.end?'after':r.t0?'run':r.m==='man'?'man':'pre'}
function runPrev(){return prevRun({id:null,finished:Date.now()+1})}
// калорії наживо, поки дистанції ще немає: за темпом минулої пробіжки (або 6:00/км)
function runKcLive(r,sec){const p=runPrev(),pc=p&&+p.run.km>0&&+p.run.sec>0?p.run.sec/p.run.km:360;return runKcal(sec/pc,sec,r.kg)||0}
function runKgPick(kg){const oth=!!S.rkgx||!RKG.includes(kg);
 return`<div class="rkg"><div class="tag">Додаткова вага (жилет, рюкзак) — запам’ятовується до наступного бігу</div><div class="seg">${RKG.map(v=>`<button data-rkg="${v}" aria-pressed="${!oth&&kg===v}">${v?v+' кг':'Без ваги'}</button>`).join('')}<button data-rkgo aria-pressed="${oth}">${oth&&!S.rkgx?esc(kg)+' кг':'Інша'}</button></div>${S.rkgx?`<label class="field rkgx">Інша вага, кг (до 50)<input id="rkgx" inputmode="decimal" value="${kg||''}" placeholder="12"></label>`:''}</div>`}
function runLast(p){const h='<div class="glass pad rlast"><div class="tag">Минулого разу';if(!p)return h+'</div><div class="tag" style="margin-top:4px">Це перша пробіжка — порівняння з’явиться з наступної.</div></div>';
 const q=p.run,v=[];if(+q.km>0)v.push(`<span><b class="num">${esc(q.km)}</b> км</span>`);if(+q.sec>0)v.push(`<span><b class="num">${fmtT(q.sec)}</b> час</span>`);
 if(+q.km>0&&+q.sec>0)v.push(`<span><b class="num">${pace(q.km,q.sec)}</b> /км</span>`);if(+q.kg>0)v.push(`<span>+${esc(q.kg)} кг</span>`);
 return`${h} · ${ago(p.finished)}</div><div class="rlv">${v.join('')||'—'}</div></div>`}
function renderRun(s,sh){const r=s.run;if(r.kg==null){r.kg=lastRunKg();if(r.km||r.min)r.m='man'}   // сесія зі старої версії: уже щось введено — ручне
 const ph=runPh(r),kg=runKgV(r.kg),p=runPrev(),bw=bodyKg(),man=ph==='man',noKg=bw?'':'<div class="tag" style="margin-top:8px">Щоб бачити калорії — вкажи вагу тіла в профілі.</div>';let body;
 if(ph==='pre')body=`<p class="sub">Таймер рахує за годинником телефона — застосунок можна згорнути чи вимкнути екран, час не зупиниться.</p>${runLast(p)}${runKgPick(kg)}
  <div style="margin-top:18px"><button class="neo-btn rgo" data-rstart>▶ ПОЧАТИ БІГ</button></div>
  <div class="rman"><button class="ghost" data-rman>✎ Ввести вручну</button><span class="tag">Біг без телефона — перепиши з годинника дистанцію, час і пульс</span></div>${noKg}`;
 else if(ph==='run'){const el=runEl(r);body=`<div class="glass pad rtimer"><div class="tag">${r.go?'Біжиш':'Пауза — час не йде'}${kg?' · +'+esc(kg)+' кг':''}</div><div class="num rclock" id="rclock">${fmtT(el)}</div><div class="tag extime">${bw?`<b class="kc" id="rkc" title="оцінка за темпом минулої пробіжки; точніше — коли введеш дистанцію">≈ ${runKcLive(r,el)} ккал</b>`:''}${p&&+p.run.sec>0?`<span>минулого разу <b>${fmtT(p.run.sec)}</b>${+p.run.km>0?' · '+esc(p.run.km)+' км':''}</span>`:''}</div></div>
  <div class="rbtns">${r.go?'<button class="ghost" data-rpause>❚❚ Пауза</button>':'<button class="ghost" data-rgo>▶ Продовжити</button>'}<button class="neo-btn rgo" data-rstop>■ ЗАВЕРШИТИ</button></div>
  <div class="tag" style="margin-top:10px">Після «Завершити» введеш дистанцію — час підставиться з таймера.</div>${noKg}`}
 else{const km=parseFloat(String(r.km).replace(',','.'))||0,sec=runSecIn(r.min);
  body=`<p class="sub">${man?'Перепиши з годинника дистанцію й час бігу.':'Таймер зупинено. Введи дистанцію — час підставлено з таймера, його можна виправити.'}</p>
  <div class="g2" style="margin-top:14px"><label class="field">Дистанція, км<input id="rkm" inputmode="decimal" value="${esc(r.km)}" placeholder="10"></label><label class="field">${man?'Час, хвилин':'Час (з таймера), хв:с'}<input id="rmin" inputmode="${man?'decimal':'text'}" value="${esc(r.min)}" placeholder="${man?'62':'31:00'}"></label><label class="field">Середній пульс (необов’язково)<input id="rhr" inputmode="numeric" value="${esc(r.hr)}" placeholder="—"></label><div class="glass pad"><div class="tag">Темп, хв/км</div><div class="num" style="font-size:40px;color:var(--neo2)" id="rpace">${pace(km,sec)}</div><div class="tag" id="rpcmp"></div></div></div>
  <div class="tag extime" id="rsum"></div>${noKg}${runKgPick(kg)}${runLast(p)}
  <div class="finch" style="margin-top:18px">${cancBtn('sess')}<button class="neo-btn rgo" data-finish>ЗБЕРЕГТИ ПРОБІЖКУ</button>${cancTag}</div>
  <div class="rman">${man?'<button class="ghost" data-rtimer>‹ Бігти з таймером</button>':'<button class="ghost" data-rgo>↺ Продовжити біг</button><span class="tag">Натиснув «Завершити» випадково — таймер піде далі</span>'}</div>`}
 sh.innerHTML=`<div class="wrap" style="max-width:680px"><div class="bar"><button class="ghost" data-pause>‹ Згорнути</button><div class="grow"></div>${btChip()}${ph==='run'&&bw?`<b class="kc tkc" id="rtkc" title="${KC_T}">≈ ${runKcLive(r,runEl(r))} ккал</b>`:''}<button class="ghost" data-cancel>Скасувати</button></div><div class="eyebrow">ПРОБІЖКА</div><h1>Біг</h1>${ph==='pre'||ph==='man'?wRunOffer(true):''}${body}</div>`;runLive()}
// темп, калорії й порівняння з минулим бігом — поки вводиш дистанцію й час
function runLive(){const s=S.sess;if(!s||s.day!=='R'||!s.run)return;const r=s.run,km=parseFloat(String(r.km).replace(',','.'))||0,sec=runSecIn(r.min),c=runCmp({id:null,finished:Date.now()+1,run:{km,sec}})||{},k=runKcal(km,sec,r.kg);
 const put=(id,h)=>{const e=$('#'+id);if(e)e.innerHTML=h};put('rpace',pace(km,sec));put('rpcmp',c.pc||'');put('rsum',`${k?`<b class="kc">≈ ${k} ккал</b>`:''}${c.t?`<span>${c.t}</span>`:''}`)}
function runTick(){const s=S.sess,e=$('#rclock');if(!e||!s||!s.run)return;const el=runEl(s.run);e.textContent=fmtT(el);const k=$('#rkc'),kv='≈ '+runKcLive(s.run,el)+' ккал';if(k)k.textContent=kv;const t=$('#rtkc');if(t)t.textContent=kv}   // п.82: і вгорі біля «Згорнути»
// калорії й додаткова вага на екрані «Зроблено»
// є калорії з годинника — оцінку за формулою не показуємо (число з годинника — у картці «З годинника»)
function runKcTag(r,wk){const k=+wk>0?0:runKcal(r.km,r.sec,r.kg),g=+r.kg>0;return k||g?`<div class="tag extime">${k?`<b class="kc">≈ ${k} ккал</b>`:''}${g?`<span>з додатковою вагою +${esc(r.kg)} кг</span>`:''}</div>`:''}
// запис пробіжки: з таймера (кінець — мить «Завершити», час — з поля) або вручну — кінець за часом телефона, початок = кінець − час
// (п.52, Daiver 15.12.2026: дату й початок не вводимо; dt/st лишились лише в незавершених записах старих версій)
function runRec(s,fin){const r=s.run,km=parseFloat(String(r.km).replace(',','.'))||0,sec0=runSecIn(r.min),kg=runKgV(r.kg),hr=parseInt(r.hr)||null;
 if(r.end){if(!km){toast('Введи дистанцію');return null}if(!sec0){toast('Введи час');return null}const f2=Math.min(+r.end,fin),st=Math.min(+r.t0||f2,f2-sec0*1000);
  return{id:'a'+f2,title:'Біг',day:'R',started:st,finished:f2,dur:sec0,volume:0,ex:[],run:{km,sec:sec0,hr,kg}}}
 if(!km||!sec0){toast('Введи дистанцію й час');return null}
 const D0=r.dt||dk(fin);let st,f2;
 if(r.st){st=new Date(D0+'T'+r.st).getTime();f2=st+sec0*1000}else{f2=new Date(D0+'T'+new Date(fin).toTimeString().slice(0,8)).getTime();st=f2-sec0*1000}
 if(isNaN(st)||isNaN(f2)){st=fin-sec0*1000;f2=fin}
 if(f2>fin+6e4){toast('Пробіжка ще не закінчилась — перевір дату й початок');return null}
 return{id:'a'+f2,title:'Біг',day:'R',started:st,finished:f2,dur:sec0,volume:0,ex:[],run:{km,sec:sec0,hr,kg}}}

// п.87 (17.12.2026): важкість поточного підходу (вага й повтори); після зміни повторів мітка оновлюється на місці, без перемальовування
const lvlNow=x=>(t=>lvlTag(x.id,+t.w||0,+t.r||0))(x.sets.find(t=>!t.done)||x.sets[0]||{});
function lvlLive(s){const v=$('#sheet .vzrow .vzl'),x=s&&s.ex&&s.ex[s.idx];if(v&&x)v.outerHTML=lvlNow(x)}
