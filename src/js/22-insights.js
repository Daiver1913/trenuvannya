/* ---------- аналіз тренування: калорії, глікоген, пульс, навантаження на м'язи ---------- */
// Усе тут — оцінки, не вимірювання. Калорії з пульсом — формула Keytel та ін. (2005);
// без пульсу — MET (Compendium of Physical Activities). Глікоген — частка вуглеводів за інтенсивністю.
const TEMPO=3,STEP=5;                        // секунд на повтор; крок підрахунку, с
const MET_WORK=8,MET_REST=2;                 // робота з гирею / відпочинок між підходами
const BWF={decline_pushup:.65};              // частка ваги тіла у вправах з власною вагою
// пункти 37, 39, 40: калорії ОДНОГО ВИКОНАНОГО підходу (оцінка, ккал) — одна формула і під час тренування, і в «Аналізі програми»
// без пульсу: вага тіла × (MET 8 × повтори × 3 с × важкість гирі + MET 2 × відпочинок після підходу) ÷ 3600.
// Важкість = (вага в одній руці ÷ 16 кг)^1,5: 8 кг → 0,35; 16 кг → 1; 24 кг → 1,84; 32 кг → 2,83 (важча гиря — і більше кілограмів,
// і кожен повтор важчий), тож 24 кг × 12 не менше за 16 кг × 20. Дві гирі («2×24», «16+24») — вага на одну руку. Власна вага — 1.
// Відпочинок — той, що був у мить виконання підходу (t.rs): зміна відпочинку вправи на виконані підходи не впливає.
const KB_REF=16;
const kgHeavy=(id,t,kg)=>{const E=EX[id];if(E&&E.eq==='bw')return 1+Math.max(0,+t.w||0)/((BWF[id]||.6)*(+kg||70));   // п.106: додаткова вага — частка від піднятої ваги тіла
 const w=Math.max(0,+t.w||0)/(/[×+]/.test(t.k||'')?2:1);return Math.pow(w/KB_REF,1.5)};
function kcalSet(id,t,rest,kg){if(!kg||!t)return null;return Math.max(1,Math.round((MET_WORK*(parseInt(t.r)||0)*UA(id)*TEMPO*kgHeavy(id,t,kg)+MET_REST*(+rest||0))*kg/3600))}
const insKg=()=>{const b=PROF.bw||[];return b.length?+b[b.length-1].kg||null:null};
const insProf=()=>({sex:PROF.sex==='f'?'f':PROF.sex==='m'?'m':null,age:age(),kg:insKg(),hrmax:hrMax(),rest:+PROF.rest||90});
// ккал/хв за пульсом (Keytel 2005): вага кг, вік роки
const keytel=(hr,p)=>(p.sex==='f'?-20.4022+.4472*hr-.1263*p.kg+.074*p.age:-55.0969+.6309*hr+.1988*p.kg+.2017*p.age)/4.184;
// частка енергії з вуглеводів залежно від % максимального пульсу
const carbFr=pc=>pc==null?.65:pc<50?.35:pc<60?.45:pc<70?.55:pc<80?.7:pc<90?.85:.95;
function hrPairs(w){const a=Array.isArray(w.hr)?w.hr:[],o=[];for(let i=0;i+1<a.length;i+=2)o.push([+a[i],+a[i+1]]);return o.sort((x,y)=>x[0]-y[0])}
function hrAt(P,t){let lo=-1;for(let i=0;i<P.length;i++){if(P[i][0]<=t)lo=i;else break}const a=P[lo],b=P[lo+1];
 if(a&&b&&b[0]-a[0]<=90)return a[1]+(b[1]-a[1])*(t-a[0])/Math.max(1,b[0]-a[0]);if(a&&t-a[0]<=30)return a[1];if(b&&b[0]-t<=30)return b[1];return null}
// пункт 68: минулий час явно завеликий (понад 3 год або втричі довший за звичний для цієї програми) — не порівнюємо
function durOdd(w,dur){if(dur>3*3600)return true;const typ=typDur(w.day,w.id);return typ>0&&dur>3*typ}
function insights(w,p,prev){if(!w||w.run||!(w.ex||[]).length)return null;p=p||insProf();
 const dur=Math.max(STEP,w.dur||Math.round((w.finished-w.started)/1000)),P=hrPairs(w);
 const sets=[];(w.ex||[]).forEach(x=>(x.sets||[]).forEach(s=>sets.push({id:x.id,w:+s.w||0,r:(+s.r||0)*UA(x.id),at:Number.isFinite(+s.at)&&s.at!==undefined?+s.at:null})));
 const timed=sets.filter(s=>s.at!==null).sort((a,b)=>a.at-b.at),hasT=timed.length>0;
 // покриття пульсом
 let cov=0,n=0;for(let t=0;t<dur;t+=STEP){n++;if(hrAt(P,t)!==null)cov++}
 const canK=!!(p.kg&&p.age&&p.sex),useHr=canK&&P.length>0&&cov/n>=.6;
 const isWork=t=>timed.some(s=>t<=s.at&&t>s.at-s.r*TEMPO);
 const owner=t=>{for(const s of timed)if(t<s.at)return s.id;return null};
 const per={},order=[];timed.forEach(s=>{if(!per[s.id]){per[s.id]={id:s.id,sec:0,kcal:0,hs:0,hn:0,hmax:0};order.push(s.id)}});
 let kcal=0,carb=0,hs=0,hn=0,hmax=0;const zones=[0,0,0,0,0];
 for(let t=0;t<dur;t+=STEP){const dt=Math.min(STEP,dur-t),h=P.length?hrAt(P,t):null,pc=h&&p.hrmax?h/p.hrmax*100:null;
  let k=null;if(p.kg){const met=(hasT?isWork(t):true)?(hasT?MET_WORK:5):MET_REST,base=met*p.kg/60;k=useHr&&h?Math.max(keytel(h,p),1.5*p.kg/60):base}
  const kk=k===null?0:k*dt/60;kcal+=kk;carb+=kk*carbFr(useHr?pc:null)/4;
  if(h){hs+=h*dt;hn+=dt;hmax=Math.max(hmax,h);if(pc>=50){let z=0;ZN.forEach((x,i)=>{if(pc>=x[0])z=i});zones[z]+=dt}}
  const o=hasT?owner(t):null;if(o&&per[o]){const e=per[o];e.sec+=dt;e.kcal+=kk;if(h){e.hs+=h*dt;e.hn+=dt;e.hmax=Math.max(e.hmax,h)}}}
 // без пульсу — та сама оцінка, що й під час тренування: сума калорій виконаних підходів (пункт 40)
 if(p.kg&&!useHr){kcal=0;const by={};(w.ex||[]).forEach(x=>(x.sets||[]).forEach(s=>{const k=kcalSet(x.id,s,+s.rs>0?+s.rs:+w.rest||p.rest,p.kg);kcal+=k;by[x.id]=(by[x.id]||0)+k}));
  carb=kcal*carbFr(null)/4;Object.values(per).forEach(e=>{e.kcal=by[e.id]||0})}
 const T=exTimes(w),perEx=order.map(id=>{const e=per[id];return{id,sec:Math.round(T.per[id]!=null?T.per[id]:e.sec),n:T.n[id]||0,kcal:p.kg?Math.round(e.kcal):null,avgHr:e.hn?Math.round(e.hs/e.hn):null,maxHr:e.hmax?Math.round(e.hmax):null}});
 // навантаження на м'язи: кг×повтори (допоміжні — половина) і час під навантаженням
 const mus={};sets.forEach(s=>{const E=EX[s.id];if(!E)return;const kg=E.eq==='bw'?(+s.w||0)+(p.kg?(BWF[s.id]||.6)*p.kg:0):s.w||0,L=kg*s.r,T=s.r*TEMPO;
  E.pr.forEach(m=>{const o=mus[m]||(mus[m]={m,load:0,tut:0});o.load+=L;o.tut+=T});E.se.forEach(m=>{const o=mus[m]||(mus[m]={m,load:0,tut:0});o.load+=L/2;o.tut+=T/2})});
 const muscles=Object.values(mus).map(o=>({m:o.m,load:Math.round(o.load),tut:Math.round(o.tut)})).sort((a,b)=>b.load-a.load||b.tut-a.tut);
 // відновлення пульсу за хвилину після підходу (якщо відпочинок довший за 70 с)
 const drops=[];if(P.length)timed.forEach((s,i)=>{const nx=timed[i+1];if(!nx||nx.at-nx.r*TEMPO<s.at+60)return;
  const pk=Math.max(...P.filter(q=>q[0]>=s.at-20&&q[0]<=s.at+10).map(q=>q[1]),0),h60=hrAt(P,s.at+60);if(pk&&h60)drops.push(pk-h60)});
 // фактичний відпочинок між підходами однієї вправи
 const rests=[];timed.forEach((s,i)=>{const nx=timed[i+1];if(nx&&nx.id===s.id){const r=nx.at-nx.r*TEMPO-s.at;if(r>0&&r<900)rests.push(r)}});
 const vol=w.volume||0,wk=+w.wkcal>0?Math.round(+w.wkcal):null,o={dur,kcal:wk??(p.kg?Math.round(kcal):null),src:wk?'watch':useHr?'hr':p.kg?'met':null,carbs:p.kg?Math.round(carb):null,
  avgHr:hn?Math.round(hs/hn):null,maxHr:hmax?Math.round(hmax):null,zones:zones.map(Math.round),perEx,muscles,
  hrRec:drops.length?Math.round(drops.reduce((a,b)=>a+b,0)/drops.length):null,restAvg:rests.length?Math.round(rests.reduce((a,b)=>a+b,0)/rests.length):null,
  restPlan:+w.rest||p.rest,density:Math.round(vol/(dur/60)),missing:[!p.kg&&'вагу',!p.age&&'рік народження',!p.sex&&'стать'].filter(Boolean)};
 if(prev){const q=insights(prev,p,null);if(q)o.cmp={title:prev.title,t:prev.finished,pv:prev.volume||0,dVol:vol-(prev.volume||0),dDur:durOdd(prev,q.dur)?null:dur-q.dur,dDensity:o.density-q.density,dKcal:(o.src==='hr'||o.src==='watch')&&o.src===q.src?o.kcal-q.kcal:null}}
 return o}
const prevSame=w=>hist.filter(x=>x.id!==w.id&&x.day===w.day&&!x.run&&x.finished<w.finished).sort((a,b)=>b.finished-a.finished)[0]||null;
/* --- вигляд --- */
const sgn=v=>(v>0?'+':v<0?'−':'')+Math.abs(v).toLocaleString('uk-UA');
// навантаження на м'язи: card — окрема помітна картка (екран «Зроблено»), інакше — розділ усередині «Аналізу»
function insMus(a,card){if(!a)return'';const mx=a.muscles.slice(0,6);if(!mx.length)return'';const ml=Math.max(1,...mx.map(m=>m.load)),top=mx.slice(0,3).map(m=>m.m),rest=mx.slice(3).map(m=>m.m);
 const b=`<div class="insm${BUILD==='claude'?'':' insm2'}"><div class="insf">${muscFig(top,rest)}</div><div>${mx.map(m=>`<div class="mrow"><span>${MN[m.m]}</span><small>${m.load?tns(m.load):''}${m.tut?' · '+Math.round(m.tut)+' с':''}</small><div class="t"><i style="width:${m.load/ml*100}%"></i></div></div>`).join('')}<div class="tag" style="margin-top:6px">кг × повтори (допоміжні м'язи — половина) · час під навантаженням. Датчика напруги м'язів немає, тому це розрахунок.</div></div></div>`;
 return card?`<div class="glass pad ins mus" style="margin-bottom:14px"><h3 style="margin:0 0 10px">Навантаження на м'язи</h3>${b}</div>`:`<h4 class="insh">Навантаження на м'язи</h4>${b}`}
function insCard(w,a,noMus){if(!a)return'';const zt=a.zones.reduce((x,y)=>x+y,0),ex=a.perEx.filter(e=>e.sec>0),tsp=a.carbs!=null?Math.round(a.carbs/4):null;
 const kpi=(t,v,u,c,sub)=>`<div class="glass"><div class="tag">${t}</div><div class="num" style="${c?'color:'+c:''}">${v}<small>${u}</small></div>${sub?`<div class="tag" style="font-size:11px">${sub}</div>`:''}</div>`;
 return`<div class="glass pad ins"><h3 style="margin:0 0 10px">Аналіз програми</h3>
 <div class="kpi">${a.kcal!=null?kpi('Спалено',a.kcal,'ккал','var(--neo2)',a.src==='watch'?'з годинника':a.src==='hr'?'за пульсом':'за вагою, повторами й відпочинком'):''}${a.carbs!=null?kpi('Глікоген («цукор»)',a.carbs,'г','var(--amb)','≈ '+tsp+' '+pl(tsp,'ложка','ложки','ложок')+' цукру'):''}${a.avgHr?kpi('Пульс',a.avgHr,'сер.','var(--neo)','макс '+a.maxHr):''}${kpi('Щільність',a.density.toLocaleString('uk-UA'),'кг/хв','','обсяг за хвилину')}</div>
 ${a.missing.length?`<div class="tag" style="margin-top:8px">Для калорій вкажи в профілі: ${a.missing.join(', ')}.</div>`:''}
 ${zt?`<h4 class="insh">Пульсові зони</h4><div class="zbar">${a.zones.map((s,i)=>s?`<i style="flex:${s};background:${ZN[i][2]}" title="${ZN[i][3]}"></i>`:'').join('')}</div><div class="zleg">${a.zones.map((s,i)=>s?`<span><b style="background:${ZN[i][2]}"></b>${ZN[i][3]} · ${Math.round(s/60)} хв</span>`:'').join('')}</div>`:''}
 ${ex.length?`<h4 class="insh">Час по вправах</h4><div class="insx">${ex.map(e=>`<div><b>${esc(EX[e.id]?EX[e.id].n:e.id)}<small class="tag">${e.n} ${pl(e.n,'підхід','підходи','підходів')}${cmpT(e.sec,e.n,prevExTime(e.id,w.finished))}</small></b><span class="tv">${fmtT(e.sec)}</span><span style="color:var(--neo2)">${e.kcal!=null?e.kcal+' ккал':''}</span><span style="color:var(--neo)">${e.avgHr?'♥ '+e.avgHr+(e.maxHr?' / '+e.maxHr:''):''}</span></div>`).join('')}</div>`:''}
 ${noMus?'':insMus(a)}
 ${a.hrRec!=null||a.restAvg!=null?`<h4 class="insh">Відновлення</h4><div class="tag">${a.hrRec!=null?`Пульс за хвилину після підходу падає на <b style="color:var(--neo2)">${a.hrRec}</b> уд/хв — ${a.hrRec>=20?'дуже добре':a.hrRec>=12?'нормально':'повільно, можна відпочивати довше'}. `:''}${a.restAvg!=null?`Відпочинок між підходами: <b>${fmtT(a.restAvg)}</b> (план ${fmtT(a.restPlan)}).`:''}</div>`:''}
 ${a.cmp?`<h4 class="insh">Порівняно з ${fmtD(a.cmp.t)}</h4><div class="cmp"><span>Піднято ${cmpB(a.cmp.dVol,a.cmp.pv,1,moreW(a.cmp.dVol,v=>v.toLocaleString('uk-UA')+' кг'))}</span>${a.cmp.dDur==null?`<span class="cmpt">Час — <b style="color:var(--mute)">минулого разу неточний</b> <small class="tag">(програма, мабуть, довго лишалась відкритою)</small></span>`:`<span class="cmpt">Час <b style="color:${dCol2(a.cmp.dDur)}">${dWords(a.cmp.dDur)}, ніж минулого разу</b></span>`}<span>Щільність ${cmpB(a.cmp.dDensity,a.density-a.cmp.dDensity,1,moreW(a.cmp.dDensity,v=>v.toLocaleString('uk-UA')+' кг/хв'))}</span>${a.cmp.dKcal!=null?`<span>Калорії <b>${sgn(a.cmp.dKcal)}</b></span>`:''}</div>`:''}
 ${a.src!=='hr'&&a.src!=='watch'?`<div class="tag" style="margin-top:10px;opacity:.85">Точніше — за пульсом: запускай на годиннику «Силове тренування», і після тренування застосунок підтягне пульс з Health Connect.</div>`:''}
 <div class="tag" style="margin-top:8px;opacity:.7">Усі цифри — оцінки за формулами, не медичні вимірювання.</div></div>`}
