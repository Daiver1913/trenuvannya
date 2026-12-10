/* ---------- recovery ---------- */
const ALLM=['chest','shoulders','triceps','biceps','forearms','abs','lats','traps','lowerback','glutes','quads','hamstrings','calves'];
let REC=null;
function recovery(){const now=Date.now(),r={};ALLM.forEach(m=>r[m]={p:100,left:0});
 hist.filter(w=>now-w.finished<5*864e5).forEach(w=>{const load={};
  if(w.run)['quads','calves','hamstrings','glutes'].forEach(m=>load[m]=(load[m]||0)+6);
  (w.ex||[]).forEach(x=>{const E=EX[x.id];if(!E)return;const n=(x.sets||[]).length;E.pr.forEach(m=>load[m]=(load[m]||0)+n);E.se.forEach(m=>load[m]=(load[m]||0)+n*.5)});
  for(const m in load){if(!r[m])continue;const need=(load[m]>=12?72:load[m]>=6?60:48)*(+PROF.recov||1),h=(now-w.finished)/36e5,p=Math.max(0,Math.min(100,Math.round(h/need*100)));if(p<r[m].p)r[m]={p,left:Math.max(1,Math.round(need-h))}}});
 return r}
const rec=()=>REC||(REC=recovery());
const rcls=p=>p<45?'r0':p<80?'r1':'r2',rcol=p=>p<45?'var(--hot)':p<80?'var(--amb)':'var(--neo2)';
const dayPr=d=>d==='R'?['quads','calves','hamstrings','glutes']:[...new Set(Object.keys(DAYS[d].x).flatMap(e=>EX[e].pr))];
const dayRead=d=>{const R=rec(),a=dayPr(d).map(m=>R[m].p);return Math.round(a.reduce((x,y)=>x+y,0)/Math.max(1,a.length))};
const rchips=ms=>{const R=rec();return`<div class="mchips">${ms.slice().sort((a,b)=>R[a].p-R[b].p).map(m=>`<span class="mc ${rcls(R[m].p)}">${MN[m]} ${R[m].p}%</span>`).join('')}</div>`};
const rbar=p=>`<div class="rd"><span>готовність м'язів</span><div class="t"><i style="width:${p}%;background:${rcol(p)};box-shadow:0 0 8px ${rcol(p)}"></i></div><b style="color:${rcol(p)};font-family:Oswald,sans-serif;font-size:16px">${p}%</b></div>`;
function exWarn(e){const R=rec(),pr=EX[e].pr.filter(m=>R[m]),low=pr.filter(m=>R[m].p<80);if(!low.length)return'';const worst=Math.min(...low.map(m=>R[m].p)),c=rcls(worst);
 return`<div class="warn ${c}">${c==='r0'?'⚠':'◔'} ${low.map(m=>`${MN[m]} — ${R[m].p}%`).join(', ')}. ${c==='r0'?'М’язи ще втомлені: зменш вагу або кількість підходів.':'М’язи ще відновлюються: слухай відчуття.'} Повне відновлення приблизно через ${Math.max(...low.map(m=>R[m].left))} год.</div>`}
function ringSvg(v,max,col){const C=2*Math.PI*26,f=Math.min(1,v/max);return`<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="26" fill="none" stroke="var(--line)" stroke-width="7"/><circle cx="32" cy="32" r="26" fill="none" stroke="${col}" stroke-width="7" stroke-linecap="round" stroke-dasharray="${C}" stroke-dashoffset="${C*(1-f)}" transform="rotate(-90 32 32)" style="filter:drop-shadow(0 0 4px ${col})"/>${max>0&&v>max?`<circle cx="32" cy="32" r="26" fill="none" stroke="#ffd166" stroke-width="7" stroke-linecap="round" stroke-dasharray="${C}" stroke-dashoffset="${C*(1-Math.min(1,(v-max)/max))}" transform="rotate(-90 32 32)" style="filter:drop-shadow(0 0 5px #ffd166)"/>`:''}</svg>`}

