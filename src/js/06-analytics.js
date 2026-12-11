/* ---------- analytics ---------- */
const strength=w=>!w.run;
// скільки силових програм: та сама програма двічі за день (напр. випадково завершена й продовжена) — одна
const nStr=a=>{const s=new Set();a.forEach(w=>{if(strength(w))s.add(dk(w.finished)+'|'+(w.day&&w.day!=='H'&&w.day!=='X'&&w.day!=='F'?w.day:w.id))});return s.size};
function lastSets(e){for(const w of hist){const x=(w.ex||[]).find(z=>z.id===e);if(x&&x.sets&&x.sets.length)return x.sets.filter(s=>!s.bad)}return null}
// Час по вправах. Відрізок між двома сусідніми позначками «підхід виконано» (перший — від старту тренування)
// належить вправі, чий підхід його закрив: виконання + відпочинок перед ним. Сума = час до останнього підходу.
function exTimes(w){const t=[];(w.ex||[]).forEach(x=>(x.sets||[]).forEach(s=>{const a=+s.at;if(s.at!=null&&s.at!==''&&Number.isFinite(a))t.push([a,x.id])}));t.sort((a,b)=>a[0]-b[0]);
 const per={},n={};let p=0;t.forEach(([a,id])=>{per[id]=(per[id]||0)+Math.max(0,a-p);n[id]=(n[id]||0)+1;p=a});return{per,n}}
// попереднє виконання вправи (до моменту before), де записано час підходів
function prevExTime(id,before){for(const w of hist){if(w.run||!(w.finished<before))continue;const x=(w.ex||[]).find(z=>z.id===id);if(!x||!(x.sets||[]).some(s=>s.at!=null))continue;
 const T=exTimes(w);if(T.per[id]>0)return{sec:T.per[id],n:T.n[id],t:w.finished}}return null}
const sgnT=d=>(d>0?'+':d<0?'−':'±')+fmtT(Math.abs(d));
// «було 6:40 · −0:35»: швидше — зеленим; кількість підходів, якщо відрізнялась
const cmpT=(sec,n,p)=>p?` · було ${fmtT(p.sec)}${p.n!==n?` (${p.n} ${pl(p.n,'підхід','підходи','підходів')})`:''} <b style="color:${sec<p.sec?'var(--neo2)':'var(--mute)'}">${sgnT(Math.round(sec-p.sec))}</b>`:'';
function best(e){let b=null;const lim=Date.now()-183*864e5;for(const w of hist)if(w.finished>=lim)for(const x of w.ex||[])if(x.id===e)for(const s of x.sets||[]){if(s.bad)continue;const k=s.w*1000+s.r;if(!b||k>b.k)b={k,w:s.w,r:s.r,lbl:wlabel(s),t:w.finished}}return b}
function lastDay(d){const w=hist.find(x=>x.day===d);return w?w.finished:0}
function nextDay(){return['A','B','C'].sort((a,b)=>lastDay(a)-lastDay(b))[0]}
function exVol(x){return(x.sets||[]).reduce((a,s)=>a+(s.bad?0:s.w*s.r),0)}
const dayVid=d=>Object.keys(DAYS[d].x).find(e=>VID[e]);
