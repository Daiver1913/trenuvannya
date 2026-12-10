/* ---------- month plan ---------- */
function monthPlan(now){const n=new Date(now),m0=new Date(n.getFullYear(),n.getMonth(),1).getTime(),m1=new Date(n.getFullYear(),n.getMonth()+1,1).getTime(),wk=weekStart(now),pS=+PROF.plan.s||3,pR=+PROF.plan.r||2,seg=[];
 for(let a=m0;a<m1;){const e=new Date(weekStart(a));e.setDate(e.getDate()+7);const b=Math.min(e.getTime(),m1),days=Math.round((b-a)/864e5),ws=hist.filter(w=>w.finished>=a&&w.finished<b);
  seg.push({a,b,ps:Math.round(pS*days/7),pr:Math.round(pR*days/7),s:ws.filter(strength).length,r:ws.filter(w=>w.run).length,km:ws.reduce((x,w)=>x+(w.run?+w.run.km||0:0),0),st:b<=wk?'past':a<=now?'cur':'fut'});a=b}
 const sum=k=>seg.reduce((x,g)=>x+g[k],0),past=seg.filter(g=>g.st==='past');
 return{m0,m1,seg,ts:sum('ps'),tr:sum('pr'),s:sum('s'),r:sum('r'),km:Math.round(sum('km')*10)/10,owS:Math.max(0,past.reduce((x,g)=>x+g.ps,0)-sum('s')),owR:Math.max(0,past.reduce((x,g)=>x+g.pr,0)-sum('r')),left:Math.round((m1-new Date(n.getFullYear(),n.getMonth(),n.getDate()).getTime())/864e5)}}
function monthCard(){const M=monthPlan(Date.now()),mn=new Date(M.m0).toLocaleDateString('uk-UA',{month:'long'}),last=new Date(M.m1-864e5).toLocaleDateString('uk-UA',{day:'numeric',month:'long'});
 const dS=Math.max(0,M.ts-M.s),dR=Math.max(0,M.tr-M.r),closed=!dS&&!dR;
 const nS=(n)=>n+' '+pl(n,'силове','силові','силових'),nR=(n)=>n+' '+pl(n,'пробіжку','пробіжки','пробіжок');
 const owe=[M.owS?nS(M.owS):'',M.owR?nR(M.owR):''].filter(Boolean).join(' і ');
 const oS=Math.max(0,M.s-M.ts),oR=Math.max(0,M.r-M.tr),ov=[oS?'+'+nS(oS):'',oR?'+'+nR(oR):''].filter(Boolean).join(' і ');
 const msg=closed?`<div class="warn mok">✓ Місяць закрито! Усе заплановане на ${mn} виконано.${ov?` <b class="overt">Понад план: ${ov}.</b>`:''}</div>`
  :owe?`<div class="warn r1">Не встиг з минулих тижнів: <b>${owe}</b>. Надолуж до ${last}, щоб закрити місяць.</div>`
  :`<div class="tag" style="margin-top:10px">Йдеш за планом. До кінця місяця ще ${[dS?nS(dS):'',dR?nR(dR):''].filter(Boolean).join(' і ')}.</div>`;
 const d=t=>new Date(t).getDate(),wch=g=>{const miss=g.st==='past'&&(g.s<g.ps||g.r<g.pr),ex=Math.max(0,g.s-g.ps)+Math.max(0,g.r-g.pr),over=!miss&&ex>0&&g.s>=g.ps&&g.r>=g.pr,cls=(g.st==='past'?(miss?'miss':'ok'):g.st)+(over?' over':'');
  return`<div class="mw ${cls}"><b>${d(g.a)}–${d(g.b-864e5)}</b><span class="${g.s>g.ps?'ov':''}"><i>${IC.s}</i>${g.s}/${g.ps}</span><span class="${g.r>g.pr?'ov':''}"><i>${IC.r}</i>${g.r}/${g.pr}</span>${over?`<em class="ovm">+${ex}</em>`:''}${g.st==='past'?(miss?`<em>−${Math.max(0,g.ps-g.s)+Math.max(0,g.pr-g.r)}</em>`:over?'':'<em>✓</em>'):g.st==='cur'?'<em>зараз</em>':''}</div>`};
 return`<div class="glass pad mon"><div class="hs"><h3 style="margin:0;text-transform:capitalize">${mn}</h3><span class="tag">${M.left>1?'ще '+M.left+' '+pl(M.left,'день','дні','днів'):'останній день'}</span></div>
 <div class="mrings"><div class="ring">${ringSvg(M.s,M.ts,'var(--neo)')}<div><div class="tag">Силові за місяць</div><div class="num">${M.s}<small class="tag"> / ${M.ts}</small></div>${M.s>M.ts?`<div class="overb">+${M.s-M.ts} понад план</div>`:''}</div></div><div class="ring">${ringSvg(M.r,M.tr,'var(--neo2)')}<div><div class="tag">Пробіжки${M.km?' · '+M.km.toLocaleString('uk-UA')+' км':''}</div><div class="num">${M.r}<small class="tag"> / ${M.tr}</small></div>${M.r>M.tr?`<div class="overb">+${M.r-M.tr} понад план</div>`:''}</div></div></div>
 ${msg}<div class="mweeks">${M.seg.map(wch).join('')}</div></div>`}
