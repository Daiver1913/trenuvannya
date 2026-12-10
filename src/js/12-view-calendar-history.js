/* ---------- views: calendar & history ---------- */
const pl=(n,a,b,c)=>{const x=n%10,y=n%100;return x===1&&y!==11?a:x>=2&&x<=4&&(y<12||y>14)?b:c};
const IC={s:'<svg viewBox="0 0 12 12" fill="currentColor"><path d="M3.6 4.2a2.4 2.4 0 1 1 4.8 0h-1.1a1.3 1.3 0 1 0-2.6 0z"/><circle cx="6" cy="7.6" r="3.3"/></svg>',r:'<svg viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M1.5 8.5c1.5-3 3-3 4.5 0s3 3 4.5 0"/></svg>'};
const dk=t=>{const d=new Date(t);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
function calMap(){const map={};hist.forEach(w=>{const k=dk(w.finished),o=map[k]||(map[k]={s:0,r:0,km:0});if(w.run){o.r++;o.km+=+w.run.km||0}else o.s++});return map}
function calMonth(y,m,map,tk){const b=new Date(y,m,1),nd=new Date(y,m+1,0).getDate(),lead=(b.getDay()+6)%7;
 let ns=0,nr=0,km=0,cells='';for(let i=0;i<lead;i++)cells+='<span></span>';
 for(let d=1;d<=nd;d++){const k=y+'-'+String(m+1).padStart(2,'0')+'-'+String(d).padStart(2,'0'),o=map[k];if(o){ns+=o.s;nr+=o.r;km+=o.km}
  const c=o?(o.s&&o.r?'sr':o.s?'s':'r'):'',t=o?o.s+o.r:0,lbl=o?`${d}: ${o.s?'силових '+o.s:''}${o.s&&o.r?', ':''}${o.r?'біг '+o.r:''}`:'';
  cells+=`<button class="cd ${c} ${k>tk?'fu':''} ${k===tk?'td':''}" ${o?`data-cday="${k}" aria-label="${lbl}"`:'disabled'}><span>${d}</span>${o?`<span class="ic ${o.s&&o.r?'two':''}">${o.s?`<span style="color:var(--neo)">${IC.s}</span>`:''}${o.r?`<span style="color:var(--neo2)">${IC.r}</span>`:''}</span>`:''}${t>1?`<em>×${t}</em>`:''}</button>`}
 return`<div class="cslide"><div class="calh" style="justify-content:center"><h2>${b.toLocaleDateString('uk-UA',{month:'long'})} ${y}</h2></div>
 <div class="calsum" style="justify-content:center"><span><b style="color:var(--neo)">${ns}</b>${pl(ns,'силове','силові','силових')}</span><span><b style="color:var(--neo2)">${nr}</b>${pl(nr,'пробіжка','пробіжки','пробіжок')}</span>${km?`<span><b style="color:var(--neo2)">${Math.round(km).toLocaleString('uk-UA')}</b>км</span>`:''}</div>
 <div class="cg">${['Пн','Вт','Ср','Чт','Пт','Сб','Нд'].map(x=>`<span class="wd">${x}</span>`).join('')}${cells}</div></div>`}
function calendar(){const n=new Date(),map=calMap(),tk=dk(Date.now()),first=hist.length?new Date(hist[hist.length-1].finished):n;
 const months=[];let y=first.getFullYear(),m=first.getMonth();while(y<n.getFullYear()||(y===n.getFullYear()&&m<=n.getMonth())){months.push([y,m]);m++;if(m>11){m=0;y++}}
 if(S.calIdx==null||S.calN!==months.length){S.calIdx=months.length-1;S.calN=months.length}
 const sm=i=>`<span style="color:${i?'var(--neo2)':'var(--neo)'}">${IC[i?'r':'s'].replace('<svg','<svg style="width:16px;height:16px;vertical-align:-3px;margin-right:5px"')}</span>`;
 return`<div class="glass cal"><div class="cstrip" id="cstrip">${months.map(([y,m])=>calMonth(y,m,map,tk)).join('')}</div>
 <div class="cdots">${months.slice(-8).map((_,i)=>`<i class="${months.length-8+i===S.calIdx||(months.length<8&&i===S.calIdx)?'on':''}"></i>`).join('')}</div>
 <div class="leg" style="justify-content:center"><span>${sm(0)}силове</span><span>${sm(1)}біг</span><span><i style="background:linear-gradient(135deg,var(--neo) 50%,var(--neo2) 50%)"></i>обидва</span><span><i style="border:2px solid var(--ink)"></i>сьогодні</span></div>
 <div class="tag" style="text-align:center;margin-top:6px">Гортай пальцем вбік — попередні місяці</div></div>`}
function calSync(){const el=$('#cstrip');if(!el)return;el.scrollLeft=S.calIdx*el.clientWidth;
 el.onscroll=()=>{clearTimeout(el._t);el._t=setTimeout(()=>{if(!el.clientWidth||!el.isConnected)return;const i=Math.round(el.scrollLeft/el.clientWidth);if(i>=0&&i!==S.calIdx){S.calIdx=i;const dots=el.parentNode.querySelectorAll('.cdots i'),tot=el.children.length,off=Math.max(0,tot-dots.length);dots.forEach((d,j)=>d.classList.toggle('on',j+off===i))}},90)}}
function renderCal(keep){const sh=$('#sheet');S.open='cal';sh.hidden=false;const n=new Date(),map=calMap(),tk=dk(Date.now()),first=hist.length?new Date(hist[hist.length-1].finished):n,ms=[];
 let yy=first.getFullYear(),mm=first.getMonth();while(yy<n.getFullYear()||(yy===n.getFullYear()&&mm<=n.getMonth())){ms.push([yy,mm]);mm++;if(mm>11){mm=0;yy++}}
 const sm=i=>`<span style="color:${i?'var(--neo2)':'var(--neo)'}">${IC[i?'r':'s'].replace('<svg','<svg style="width:18px;height:18px;vertical-align:-4px;margin-right:5px"')}</span>`;
 sh.innerHTML=`<div class="wrap" style="max-width:600px"><div class="bar calbar"><button class="ghost" data-close>‹ Назад</button><div><div class="eyebrow">КАЛЕНДАР</div><div class="tag">Гортай угору — попередні місяці</div></div></div>
 <div class="cvert">${ms.map(([a,b])=>calMonth(a,b,map,tk).replace('class="cslide"','class="cslide glass"')).join('')}</div>
 <div class="leg" style="margin:14px 0 0;font-size:13px;justify-content:center"><span>${sm(0)}силове</span><span>${sm(1)}біг</span><span><i style="background:linear-gradient(135deg,var(--neo) 50%,var(--neo2) 50%)"></i>обидва</span><span><i style="border:2px solid var(--ink)"></i>сьогодні</span></div></div>`;
 sh.scrollTop=keep?S.calY||0:sh.scrollHeight}
function renderDay(k){const ws=hist.filter(w=>dk(w.finished)===k),sh=$('#sheet');S.dayBack=S.open==='cal';if(S.dayBack)S.calY=sh.scrollTop;S.open='day';sh.hidden=false;
 sh.innerHTML=`<div class="wrap" style="max-width:720px"><div class="bar"><button class="ghost" data-close>‹ Назад</button></div><div class="eyebrow">${pl(ws.length,'ТРЕНУВАННЯ','ТРЕНУВАННЯ','ТРЕНУВАНЬ')}: ${ws.length}</div><h1 style="margin:4px 0 14px">${new Date(k+'T12:00').toLocaleDateString('uk-UA',{weekday:'long',day:'numeric',month:'long',year:k.slice(0,4)==String(new Date().getFullYear())?undefined:'numeric'})}</h1><div class="glass">${ws.map(w=>hrow(w,true)).join('')}</div></div>`;sh.scrollTo(0,0)}
const hrow=(w,op)=>`<details class="hrow" ${op?'open':''}><summary><div class="hs"><div><b>${esc(w.run?'Біг':DAYS[w.day]?DAYS[w.day].n:w.title||'Тренування')}</b><div class="tag">${fmtD(w.finished)} · ${fmtDur(w.dur||0)}${w.src==='lyfta'?' · з Lyfta':w.src==='hc'?' · з '+esc(w.app||'Health Connect'):''}</div></div><div class="vol ${w.run?'run':''}">${w.run?(w.run.km?w.run.km+' км':fmtDur(w.run.sec)):w.volume?tns(w.volume):'—'}</div></div></summary>
 ${w.run?`<div class="tag" style="margin-top:6px">Час ${fmtT(w.run.sec)} · темп ${pace(w.run.km,w.run.sec)} /км${w.run.hr?' · пульс '+esc(w.run.hr):''}</div>`:(w.ex||[]).map(x=>`<div class="tag" style="margin-top:6px"><b style="color:var(--ink)">${esc(EX[x.id]?EX[x.id].n:x.id)}</b>: ${(x.sets||[]).map(s=>`${s.w?esc(wlabel(s))+'×':''}${esc(s.r)}`).join(', ')}</div>`).join('')}
 ${w.src==='lyfta'?'':`<div style="margin-top:10px"><button class="ghost" data-del="${esc(w.id)}">Видалити</button></div>`}</details>`;
function vHist(){if(!hist.length)return`<div class="top"><div><div class="eyebrow">ІСТОРІЯ</div><h1>Поки порожньо</h1><div class="sub">${loadNote}</div></div></div>`;
 return`<div class="top"><div><div class="eyebrow">ІСТОРІЯ</div><h1>${hist.length} тренувань</h1><div class="sub">Календар — на головній, у вкладці «Тренування».</div></div></div>${cleanCard()}<div class="glass">${hist.slice(0,S.hn||120).map(w=>hrow(w,false)).join('')}</div>${hist.length>(S.hn||120)?`<div style="margin-top:12px"><button class="ghost" data-hmore>Показати старіші (ще ${hist.length-(S.hn||120)})</button></div>`:''}`}
