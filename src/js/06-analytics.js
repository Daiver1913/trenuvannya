/* ---------- analytics ---------- */
const strength=w=>!w.run;
function lastSets(e){for(const w of hist){const x=(w.ex||[]).find(z=>z.id===e);if(x&&x.sets&&x.sets.length)return x.sets.filter(s=>!s.bad)}return null}
function best(e){let b=null;const lim=Date.now()-183*864e5;for(const w of hist)if(w.finished>=lim)for(const x of w.ex||[])if(x.id===e)for(const s of x.sets||[]){if(s.bad)continue;const k=s.w*1000+s.r;if(!b||k>b.k)b={k,w:s.w,r:s.r,lbl:wlabel(s),t:w.finished}}return b}
function lastDay(d){const w=hist.find(x=>x.day===d);return w?w.finished:0}
function nextDay(){return['A','B','C'].sort((a,b)=>lastDay(a)-lastDay(b))[0]}
function exVol(x){return(x.sets||[]).reduce((a,s)=>a+(s.bad?0:s.w*s.r),0)}
const dayVid=d=>Object.keys(DAYS[d].x).find(e=>VID[e]);
