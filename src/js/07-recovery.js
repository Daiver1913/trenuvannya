/* ---------- recovery ---------- */
const ALLM=['chest','shoulders','triceps','biceps','forearms','abs','lats','traps','lowerback','glutes','quads','hamstrings','calves'];
let REC=null;
/* Відновлення м'язів (орієнтовно, не медична оцінка). Кожен зроблений підхід втомлює м'язи вправи поступово:
   основні — на D_SET (≈10%), допоміжні — наполовину; більше повторів — трохи більше втоми; натренованість
   (силові за 28 днів) зменшує втому. Втома спадає рівномірно: повна (100%) — за ≈72 год для верху тіла,
   ≈108 год для ніг і попереку. Тож повна програма на м'яз (8–10 підходів, втома ≈65%) — одразу ≈35%,
   через добу ≈65–70%, повністю — через ≈2 доби (верх) / ≈3 доби (ноги): огляди — верх 48 год, низ 48–72 год.
   Біг — за кілометрами на м'язи ніг. Рахуються й підходи поточної програми — відсоток падає після кожної вправи.
   Готовність програми — за найвтомленішим основним м'язом (а не середнє: середнє ховало втомлені груди за литками). */
const LOWER=new Set(['quads','hamstrings','glutes','calves','lowerback']),RUNM=['quads','calves','hamstrings','glutes'],D_SET=.1;
const recT=m=>(LOWER.has(m)?108:72)*(+PROF.recov||1);
const trainF=now=>{const n=hist.filter(w=>!w.run&&w.finished<=now&&now-w.finished<28*864e5).length;return n>=8?.85:n>=4?1:1.2};
function recovery(now){now=now||Date.now();const ev=[],tf=trainF(now),setEv=(t,E,r)=>{const d=D_SET*(.7+.03*Math.min(Math.max(+r||0,0),20))*tf;E.pr.forEach(m=>ev.push([t,m,d]));E.se.forEach(m=>ev.push([t,m,d/2]))};
 hist.filter(w=>w.finished<=now&&now-w.finished<7*864e5).forEach(w=>{
  if(w.run){const km=+w.run.km||0,d=1-Math.pow(.97,km>0?km:6);RUNM.forEach(m=>ev.push([w.finished,m,d]));return}
  (w.ex||[]).forEach(x=>{const E=EX[x.id];if(!E)return;(x.sets||[]).forEach(t=>{const a=+t.at,tt=t.at!=null&&t.at!==''&&isFinite(a)&&w.started?Math.min(w.finished,w.started+a*1000):w.finished;setEv(tt,E,t.r)})})});
 const s=S.sess;if(s&&s.ex)s.ex.forEach(x=>{const E=EX[x.id];if(E)x.sets.forEach(t=>{if(t.done&&t.at&&t.at<=now)setEv(t.at,E,t.r)})});
 ev.sort((a,b)=>a[0]-b[0]);const F={},L={};
 ev.forEach(([t,m,d])=>{if(!(m in F)){F[m]=0;L[m]=t}F[m]=Math.max(0,F[m]-(t-L[m])/36e5/recT(m));L[m]=t;F[m]=1-(1-F[m])*(1-d)});
 const r={};ALLM.forEach(m=>{const f=m in F?Math.max(0,F[m]-(now-L[m])/36e5/recT(m)):0;r[m]={p:Math.max(0,Math.min(100,Math.round((1-f)*100))),left:f>0?Math.max(1,Math.ceil(f*recT(m))):0}});
 return r}
const rec=()=>{if(!REC||Date.now()-REC.t>6e4)REC={t:Date.now(),r:recovery()};return REC.r};
const rcls=p=>p<45?'r0':p<80?'r1':'r2',rcol=p=>p<45?'var(--hot)':p<80?'var(--amb)':'var(--neo2)';
const dayPr=d=>d==='R'?['quads','calves','hamstrings','glutes']:[...new Set(Object.keys(DAYS[d].x).flatMap(e=>EX[e].pr))];
// найвтомленіший основний м'яз програми: його відсоток — готовність програми
const dayWeak=d=>{const R=rec();return dayPr(d).reduce((a,m)=>R[m].p<R[a].p?m:a)};
const dayRead=d=>rec()[dayWeak(d)].p;
const rchips=ms=>{const R=rec();return`<div class="mchips">${ms.slice().sort((a,b)=>R[a].p-R[b].p).map(m=>`<span class="mc ${rcls(R[m].p)}">${MN[m]} ${R[m].p}%</span>`).join('')}</div>`};
const rbar=(p,m)=>`<div class="rd"><span>готовність м'язів${m&&p<100?` · <b>${MN[m]}</b>`:''}</span><div class="t"><i style="width:${p}%;background:${rcol(p)};box-shadow:0 0 8px ${rcol(p)}"></i></div><b style="color:${rcol(p)};font-family:Oswald,sans-serif;font-size:16px">${p}%</b></div>`;
function exWarn(e){const R=rec(),pr=EX[e].pr.filter(m=>R[m]),low=pr.filter(m=>R[m].p<80);if(!low.length)return'';const worst=Math.min(...low.map(m=>R[m].p)),c=rcls(worst);
 return`<div class="warn ${c}">${c==='r0'?'⚠':'◔'} ${low.map(m=>`${MN[m]} — ${R[m].p}%`).join(', ')}. ${c==='r0'?'М’язи ще втомлені: зменш вагу або кількість підходів.':'М’язи ще відновлюються: слухай відчуття.'} Повне відновлення приблизно через ${Math.max(...low.map(m=>R[m].left))} год.</div>`}
function ringSvg(v,max,col,mid=''){const C=2*Math.PI*26,f=Math.min(1,v/max);return`<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="26" fill="none" stroke="var(--line)" stroke-width="7"/><circle cx="32" cy="32" r="26" fill="none" stroke="${col}" stroke-width="7" stroke-linecap="round" stroke-dasharray="${C}" stroke-dashoffset="${C*(1-f)}" transform="rotate(-90 32 32)" style="filter:drop-shadow(0 0 4px ${col})"/>${max>0&&v>max?`<circle cx="32" cy="32" r="26" fill="none" stroke="#ffd166" stroke-width="7" stroke-linecap="round" stroke-dasharray="${C}" stroke-dashoffset="${C*(1-Math.min(1,(v-max)/max))}" transform="rotate(-90 32 32)" style="filter:drop-shadow(0 0 5px #ffd166)"/>`:''}${mid}</svg>`}

