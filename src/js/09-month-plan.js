/* ---------- month plan ---------- */
function monthPlan(now){const n=new Date(now),m0=new Date(n.getFullYear(),n.getMonth(),1).getTime(),m1=new Date(n.getFullYear(),n.getMonth()+1,1).getTime(),wk=weekStart(now),pS=+PROF.plan.s||3,pR=+PROF.plan.r||2,seg=[];
 for(let a=m0;a<m1;){const e=new Date(weekStart(a));e.setDate(e.getDate()+7);const b=Math.min(e.getTime(),m1),days=Math.round((b-a)/864e5),ws=hist.filter(w=>w.finished>=a&&w.finished<b);
  seg.push({a,b,days,s:nStr(ws),r:ws.filter(w=>w.run).length,km:ws.reduce((x,w)=>x+(w.run?+w.run.km||0:0),0),st:b<=wk?'past':a<=now?'cur':'fut'});a=b}
 mSplit(seg,pS,'ps');mSplit(seg,pR,'pr');
 const sum=k=>seg.reduce((x,g)=>x+g[k],0),past=seg.filter(g=>g.st==='past'),cur=seg.find(g=>g.st==='cur');
 // графік на сьогодні: минулі тижні повністю + поточний пропорційно прожитим дням (з округленням униз — без поспіху)
 const fr=cur?Math.min(1,(Math.floor((now-cur.a)/864e5)+1)/Math.max(1,Math.round((cur.b-cur.a)/864e5))):0,due=k=>past.reduce((x,g)=>x+g[k],0)+(cur?Math.floor(cur[k]*fr+1e-9):0);
 return{m0,m1,seg,ts:sum('ps'),tr:sum('pr'),s:sum('s'),r:sum('r'),km:Math.round(sum('km')*10)/10,owS:Math.max(0,past.reduce((x,g)=>x+g.ps,0)-sum('s')),owR:Math.max(0,past.reduce((x,g)=>x+g.pr,0)-sum('r')),dueS:due('ps'),dueR:due('pr'),left:Math.round((m1-new Date(n.getFullYear(),n.getMonth(),n.getDate()).getTime())/864e5)}}
// пункт 69 (варіант А, рішення Daiver): план місяця — завжди 4 тижні, тобто 4 × план тижня (3 силових → 12, 2 пробіжки → 8).
// Повний тиждень пн–нд — повний план тижня; що лишається до 4 тижнів — ділиться між неповними тижнями на межах місяця
// пропорційно їхнім дням (округлення — за найбільшим залишком, тож сума рівно 4 × план)
function mSplit(seg,p,k){const full=seg.filter(g=>g.days===7),part=seg.filter(g=>g.days<7),rest=Math.max(0,(4-full.length)*p),dd=part.reduce((x,g)=>x+g.days,0),fr=new Map();
 full.forEach(g=>{g[k]=p});part.forEach(g=>{const v=dd?rest*g.days/dd:0;g[k]=Math.floor(v+1e-9);fr.set(g,v-g[k])});
 let left=rest-part.reduce((x,g)=>x+g[k],0);part.slice().sort((x,y)=>fr.get(y)-fr.get(x)||y.days-x.days).forEach(g=>{if(left>0){g[k]++;left--}})}
// відставання / випередження графіка на сьогодні
// пункт 20: відставання / випередження графіка — числом усередині кільця (повний текст — у підказці для читалки екрана)
// пункт 51: ✓ — лише коли виконано весь план (3 з 3); за графіком, але план ще не виконано — нічого не показуємо
const pmark=(v,p,due)=>v>=p?{t:'✓',c:'ah',w:'План виконано'}:v<due?{t:'−'+(due-v),c:'bh',w:'Відстаєш від графіка на '+(due-v)}:v>due?{t:'+'+(v-due),c:'ah',w:'Випереджаєш графік на '+(v-due)}:null;
// Daiver 17.12.2026 (змінює п.51 для кілець): «якщо все за планом — усередині кільця зелена галочка» — ✓ і тоді, коли рівно за графіком (графік на сьогодні > 0)
// Daiver 17.12.2026: «коли весь план виконано — подвійна зелена галочка» (у кільці; ✓ — за графіком)
// ✓✓ — як у месенджері: друга галочка трохи правіше й «наїжджає» на першу (Daiver 17.12: «одна галочка находить на іншу»)
const DCHK=w=>`<g class="rmid ah dchk" data-t="✓✓"><title>${w}</title><path d="M18 33l5.5 5.5L35 27"/><path d="M27.5 37.5l1.5 1.5L41 27"/></g>`;
const sched=(v,p,due)=>{if(v>=p&&p>0)return DCHK('План виконано');const m=pmark(v,p,due)||(due>0&&v===due?{t:'✓',c:'ah',w:'Йдеш за графіком'}:null);return m?`<text class="rmid ${m.c}" x="32" y="33" text-anchor="middle" dominant-baseline="central"><title>${m.w}</title>${m.t}</text>`:''};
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
 <div class="mrings"><div class="ring">${ringSvg(M.s,M.ts,'var(--neo)',M.s>M.ts?'':sched(M.s,M.ts,M.dueS))}<div><div class="tag">Силові за місяць</div><div class="num">${M.s}<small class="tag"> / ${M.ts}</small></div>${M.s>M.ts?`<div class="overb">+${M.s-M.ts} понад план</div>`:''}</div></div><div class="ring">${ringSvg(M.r,M.tr,'var(--neo2)',M.r>M.tr?'':sched(M.r,M.tr,M.dueR))}<div><div class="tag">Пробіжки${M.km?' · '+M.km.toLocaleString('uk-UA')+' км':''}</div><div class="num">${M.r}<small class="tag"> / ${M.tr}</small></div>${M.r>M.tr?`<div class="overb">+${M.r-M.tr} понад план</div>`:''}</div></div></div>
 ${msg}<div class="mweeks">${M.seg.map(wch).join('')}</div></div>`}
// пункт 19: «Статистика» — зроблено з запланованого за тиждень і місяць, по типах, з відставанням від графіка
function planCards(now=Date.now()){const M=monthPlan(now),pS=+PROF.plan.s||3,pR=+PROF.plan.r||2,a=weekStart(now),ws=hist.filter(w=>w.finished>=a),
  fr=Math.min(1,(Math.floor((now-a)/864e5)+1)/7),wS=nStr(ws),wR=ws.filter(w=>w.run).length;
 const em=(v,p,due)=>{const m=pmark(v,p,due);return m?`<em class="${m.c}" title="${m.w}">${m.t}</em>`:'<i></i>'};
 const row=(k,c,v,p,due)=>`<div class="prow"><span style="color:${c}">${k}</span><b class="num" style="color:${c}">${v}</b><small>з ${p}</small>${due==null?'<i></i>':em(v,p,due)}</div>`;
 const card=(t,s,ps,dS,r,pr,dR)=>`<div class="glass pad kplan"><div class="tag">${t} · зроблено з запланованого</div>${row('Силові','var(--neo)',s,ps,dS)}${row('Біг','var(--neo2)',r,pr,dR)}${row('Разом','var(--ink)',s+r,ps+pr,null)}</div>`;
 return`<div class="kplans">${card('Цього тижня',wS,pS,Math.floor(pS*fr+1e-9),wR,pR,Math.floor(pR*fr+1e-9))}${card('Цього місяця',M.s,M.ts,M.dueS,M.r,M.tr,M.dueR)}</div><div class="tag" style="margin:-4px 2px 12px">Справа — графік на сьогодні: <b style="color:var(--hot)">−2</b> відстаєш, <b style="color:var(--neo2)">+1</b> попереду, <b style="color:var(--neo2)">✓</b> план виконано.</div>`}
