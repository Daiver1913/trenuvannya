/* ---------- головна, нові блоки (пункт 50, МАКЕТ на погодження Daiver — у застосунок лише після «так") ---------- */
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
 ${t('Калорії',kc?Math.round(kc).toLocaleString('uk-UA'):'—','ккал','var(--hot)',kc?'орієнтовна оцінка':'вкажи вагу тіла в профілі')}
 </div></div>`}
function homeCal(){const n=new Date();return`<div class="glass hcal" style="margin-top:16px;padding:14px 0 16px">${calMonth(n.getFullYear(),n.getMonth(),calMap(),dk(Date.now()))}<div style="text-align:center;margin-top:10px"><button class="ghost" data-calall>Увесь календар ›</button></div></div>`}
// готові програми: обладнання × рівень. МАКЕТ — назви й склад підберемо з Daiver; рівні «орієнтовно», без медичних обіцянок.
const PRESET=[['kb','Гиря'],['db','Гантелі'],['bb','Штанга'],['bw','Власна вага']];
function homePresets(){return`<div class="glass pad hpre" style="margin-top:16px"><h3 style="margin-top:0">Готові програми</h3><div class="tag" style="margin:-4px 0 10px">Рівень — орієнтовно, за твоєю підготовкою. Склад програм підберемо пізніше.</div>
 ${PRESET.map(([k,n])=>`<div class="prow"><b>${n}</b><div class="seg">${['Легкий','Середній','Важкий'].map(l=>`<button disabled aria-disabled="true">${l}</button>`).join('')}</div></div>`).join('')}</div>`}
const homeMore=()=>homeAll()+homeCal()+homePresets();
