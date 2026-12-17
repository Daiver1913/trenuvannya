/* ---------- analytics ---------- */
const strength=w=>!w.run;
// скільки силових програм: та сама програма двічі за день (напр. випадково завершена й продовжена) — одна
const nStr=a=>{const s=new Set();a.forEach(w=>{if(strength(w))s.add(dk(w.finished)+'|'+(w.day&&w.day!=='H'&&w.day!=='X'&&w.day!=='F'?w.day:w.id))});return s.size};
// п.110: skip — запис, який зараз продовжують («Продовжити» після «Завершити»): «було» — з попереднього тренування, а не з самого себе
function lastSets(e,skip){for(const w of hist){if(skip&&w.id===skip)continue;const x=(w.ex||[]).find(z=>z.id===e);if(x&&x.sets&&x.sets.length)return x.sets.filter(s=>!s.bad)}return null}
// Час по вправах. Відрізок між двома сусідніми позначками «підхід виконано» (перший — від старту тренування)
// належить вправі, чий підхід його закрив: виконання + відпочинок перед ним. Сума = час до останнього підходу.
function exTimes(w){const t=[];(w.ex||[]).forEach(x=>(x.sets||[]).forEach(s=>{const a=+s.at;if(s.at!=null&&s.at!==''&&Number.isFinite(a))t.push([a,x.id])}));t.sort((a,b)=>a[0]-b[0]);
 const per={},n={};let p=0;t.forEach(([a,id])=>{per[id]=(per[id]||0)+Math.max(0,a-p);n[id]=(n[id]||0)+1;p=a});return{per,n}}
// попереднє виконання вправи (до моменту before), де записано час підходів
function prevExTime(id,before){for(const w of hist){if(w.run||!(w.finished<before))continue;const x=(w.ex||[]).find(z=>z.id===id);if(!x||!(x.sets||[]).some(s=>s.at!=null))continue;
 const T=exTimes(w);if(T.per[id]>0)return{sec:T.per[id],n:T.n[id],t:w.finished}}return null}
const sgnT=d=>(d>0?'+':d<0?'−':'±')+fmtT(Math.abs(d));
// «було 6:40 · −0:35»: швидше — зеленим; кількість підходів, якщо відрізнялась
// пункт 68: різниця часу словами — «на 12 хв 23 с швидше» (зеленим) / «на 5 хв 10 с довше» (спокійним кольором)
const durTxt=s=>{s=Math.round(Math.abs(s));const h=Math.floor(s/3600),m=Math.floor(s%3600/60),c=s%60;const p=[h?h+' год':'',m?m+' хв':'',c&&!h?c+' с':''].filter(Boolean);return p.length>1?p.slice(0,-1).join(' ')+' і '+p[p.length-1]:p[0]||'0 с'};
const dWords=d=>Math.abs(d)<1?'так само':`на ${durTxt(d)} ${d<0?'швидше':'довше'}`;
const dCol2=d=>d<0?'var(--neo2)':'var(--mute)';
const cmpT=(sec,n,p)=>p?` · було ${fmtT(p.sec)}${p.n!==n?` (${p.n} ${pl(p.n,'підхід','підходи','підходів')})`:''} <b style="color:${dCol2(sec-p.sec)}">${dWords(Math.round(sec-p.sec))}</b>`:'';
function best(e){let b=null;const lim=Date.now()-183*864e5;for(const w of hist)if(w.finished>=lim)for(const x of w.ex||[])if(x.id===e)for(const s of x.sets||[]){if(s.bad)continue;const k=s.w*1000+s.r;if(!b||k>b.k)b={k,w:s.w,r:s.r,lbl:wlabel(s),t:w.finished}}return b}
function lastDay(d){const w=hist.find(x=>x.day===d);return w?w.finished:0}
function nextDay(){return mypStr().sort((a,b)=>lastDay(a)-lastDay(b))[0]}   // п.89: черга — силові з «Моїх програм»
function exVol(x){return(x.sets||[]).reduce((a,s)=>a+(s.bad?0:s.w*s.r),0)*UA(x.id)}
const dayVid=d=>Object.keys(DAYS[d].x).find(e=>VID[e]);
// біг (пункт 23): попередня пробіжка й різниця з нею — загальний час і темп (зелене — швидше).
// Оголошення функцій, а не const: Історія малюється ще до того, як виконаються пізніші модулі
function prevRun(w){return hist.filter(x=>x.id!==w.id&&x.run&&x.finished<w.finished).sort((a,b)=>b.finished-a.finished)[0]||null}
function dCol(d){return d<0?'var(--neo2)':'var(--mute)'}
// п.103 (Daiver, 17.12.2026): порівняння з минулим разом — краще зеленим, гірше червоним (стриманий --hot), різниця менше 1 % — сірим.
// up — більше краще (дистанція, піднята вага), інакше менше краще (час на ту саму дистанцію, темп)
function cmpCol(d,base,up){if(!d||Math.abs(d)<.01*Math.abs(+base||0))return'var(--mute)';return(up?d>0:d<0)?'var(--neo2)':'var(--hot)'}
const cmpB=(d,base,up,txt)=>`<b style="color:${cmpCol(d,base,up)}">${txt}</b>`;
const moreW=(d,u)=>d?`на ${u(Math.abs(d))} ${d>0?'більше':'менше'}`:'так само';
const kmTxt=k=>(Math.round(k*100)/100).toLocaleString('uk-UA')+' км';
function runCmp(w){const p=prevRun(w);if(!p)return null;const r=w.run,q=p.run,o={p};
 // час порівнюємо лише при схожій дистанції (±10 %): 5 км проти 10 км — не «рекорд»; тоді порівнюємо темп і дистанцію
 if(+q.sec>0&&+r.sec>0){const same=!(+q.km>0&&+r.km>0)||Math.abs(r.km-q.km)<=.1*q.km,d=r.sec-q.sec;o.t=`минулого разу ${fmtT(q.sec)}${+q.km>0?` (${esc(q.km)} км)`:''}${same?` · ${cmpB(d,q.sec,0,Math.abs(d)<1?'так само':`на ${durTxt(d)} ${d<0?'швидше':'повільніше'}`)}`:''}`}
 if(+q.km>0&&+r.km>0&&+q.sec>0&&+r.sec>0){const a=Math.round(q.sec/q.km),d=Math.round(r.sec/r.km)-a;o.pc=`минулого разу ${pace(q.km,q.sec)} · ${cmpB(d,a,0,d?`на ${durTxt(d)}/км ${d<0?'швидше':'повільніше'}`:'так само')}`}
 if(+q.km>0&&+r.km>0&&Math.abs(r.km-q.km)>=.01){const d=r.km-q.km;o.km=`минулого разу ${kmTxt(+q.km)} · ${cmpB(d,q.km,1,moreW(d,kmTxt))}`}
 return o}
// біг (пункт 24): калорії — формула ACSM для бігу (кисень 0,2 мл/кг на метр + 3,5 мл/кг/хв спокою, 5 ккал на літр),
// маса — тіло + додаткова вага (жилет, рюкзак). Без дистанції (імпорт без км) чи ваги тіла — не рахуємо, як і раніше
function bodyKg(){const b=PROF.bw||[];return b.length?+b[b.length-1].kg||null:null}
function runKcal(km,sec,kg){const bw=bodyKg();km=+km;sec=+sec;if(!bw||!(km>0)||!(sec>0))return null;return Math.round(5*(bw+(+kg>0?+kg:0))*(.2*km*1000+3.5*sec/60)/1000)}
// додаткова вага: остання з власних пробіжок (у старих та імпортованих записів поля kg немає — їх пропускаємо); ще не було — 0
function lastRunKg(){const w=hist.find(x=>x.run&&x.run.kg!=null&&x.run.kg!==''&&isFinite(+x.run.kg));return w?Math.max(0,Math.min(50,+w.run.kg)):0}
function runKgV(v){v=parseFloat(String(v??'').replace(',','.'));return v>0?Math.min(50,Math.round(v*10)/10):0}
// час бігу з поля: «62» чи «62,5» — хвилини; «31:24» — хв:с; «1:02:30» — год:хв:с
function runSecIn(v){v=String(v??'').trim().replace(',','.');if(!v)return 0;if(v.includes(':')){const p=v.split(':');if(p.length>3||p.some(x=>!/^\d+(\.\d+)?$/.test(x.trim())))return 0;return Math.round(p.reduce((a,x)=>a*60+ +x,0))}const m=parseFloat(v);return m>0?Math.round(m*60):0}
