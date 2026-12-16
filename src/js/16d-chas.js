/* ---------- вибір часу (нагадування; Daiver, 16.12.2026: не список кожні 30 хв із прокручуванням) ---------- */
// Два варіанти на вибір Daiver: «dial» — циферблат як у годиннику (спершу година, потім хвилини, 24 год: зовнішнє коло 1–12, внутрішнє 13–00);
// «step» — дві великі цифри: торкнись і впиши або стрілки ▲▼ (хвилини кроком 5), і швидкий вибір. Системного поля часу немає (п.52).
const p2=n=>String(n).padStart(2,'0');
function tmOpen(k){const D=SEL_DEF[k],m=/^(\d\d):(\d\d)$/.exec(D.v()||'')||[0,'18','00'];S.sel=k;S.tm={h:+m[1],m:+m[2],mode:'h'};tmDraw()}
function tmDial(){const t=S.tm,R=[],C=130,pos=(i,r)=>{const a=(i/12)*2*Math.PI-Math.PI/2;return[C+r*Math.cos(a),C+r*Math.sin(a)]};
 let sel;if(t.mode==='h'){for(let i=0;i<12;i++){const ho=i||12,hi=i?i+12:0;R.push([ho,...pos(i,108),'o'],[hi,...pos(i,70),'i'])}sel=R.find(x=>x[0]===t.h)}
 else{for(let i=0;i<12;i++)R.push([i*5,...pos(i,108),'o']);sel=R.find(x=>x[0]===t.m)||[t.m,...pos(t.m/5,108),'o']}
 return`<div class="tmd"><svg viewBox="0 0 260 260" aria-hidden="true"><circle cx="130" cy="130" r="128" class="tmbg"/>${sel?`<line x1="130" y1="130" x2="${sel[1].toFixed(1)}" y2="${sel[2].toFixed(1)}" class="tmhand"/><circle cx="${sel[1].toFixed(1)}" cy="${sel[2].toFixed(1)}" r="19" class="tmsel"/>`:''}<circle cx="130" cy="130" r="4" class="tmc"/></svg>
 ${R.map(([v,x,y,c])=>`<button class="tmn ${c}${sel&&sel[0]===v&&sel[3]===c?' on':''}" style="left:${(x/2.6).toFixed(2)}%;top:${(y/2.6).toFixed(2)}%" data-${t.mode==='h'?'tmh':'tmm'}="${v}">${t.mode==='h'?p2(v):p2(v)}</button>`).join('')}</div>`}
function tmStep(){const t=S.tm;return`<div class="tms"><div class="tmcol"><button class="wt" data-tmst="h|1" aria-label="Година більше">▲</button><input id="tmh" class="tmi" inputmode="numeric" maxlength="2" value="${p2(t.h)}" aria-label="Година"><button class="wt" data-tmst="h|-1" aria-label="Година менше">▼</button></div>
 <b class="tmcolon">:</b><div class="tmcol"><button class="wt" data-tmst="m|5" aria-label="Хвилини більше">▲</button><input id="tmm" class="tmi" inputmode="numeric" maxlength="2" value="${p2(t.m)}" aria-label="Хвилини"><button class="wt" data-tmst="m|-5" aria-label="Хвилини менше">▼</button></div></div>
 <div class="tag" style="text-align:center">Торкнись цифр, щоб вписати, або стрілки</div><div class="seg tmq">${['07:00','12:00','18:00','20:00'].map(q=>`<button data-tmq="${q}" aria-pressed="${q===p2(t.h)+':'+p2(t.m)}">${q}</button>`).join('')}</div>`}
function tmDraw(){const t=S.tm,D=SEL_DEF[S.sel];if(!t||!D)return;let p=$('#selp');if(!p){p=document.createElement('div');p.id='selp';document.body.appendChild(p)}const V=S.tmV||'dial';
 p.innerHTML=`<button class="wpbg" data-selclose aria-label="Закрити вибір"></button><div class="wpanel glass selpan tmp" role="dialog" aria-label="${esc(D.t)}"><div class="hs"><h3 style="margin:0">${esc(D.t)}</h3><button class="ghost" data-selclose>Закрити</button></div>
 ${V==='dial'?`<div class="tmhd"><button data-tmmode="h" aria-pressed="${t.mode==='h'}">${p2(t.h)}</button><b>:</b><button data-tmmode="m" aria-pressed="${t.mode==='m'}">${p2(t.m)}</button></div><div class="tag" style="text-align:center">${t.mode==='h'?'Обери годину':'Обери хвилини'}</div>${tmDial()}`:tmStep()}
 <button class="neo-btn" data-tmok style="margin-top:14px">ГОТОВО</button></div>`;p.hidden=false}
function tmRead(){const h=$('#tmh'),m=$('#tmm'),t=S.tm;if(h){const v=parseInt(h.value,10);if(v>=0&&v<=23)t.h=v}if(m){const v=parseInt(m.value,10);if(v>=0&&v<=59)t.m=v}}
function tmOk(){tmRead();const t=S.tm,D=SEL_DEF[S.sel],v=p2(t.h)+':'+p2(t.m);selClose();S.tm=null;if(D)D.set(v)}
