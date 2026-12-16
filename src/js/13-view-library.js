/* ---------- views: exercise library ---------- */
// п.76 (16.12.2026, Daiver): зверху — фігури з підсвіченими групами м'язів, нижче — снаряди; натиск — лише вправи цієї групи
// (за головними м'язами) або на цьому снаряді; обидва фільтри разом. Повторний натиск — зняти фільтр.
const LGRP=[['chest','Груди','f',['chest']],['shoulders','Плечі','f',['shoulders']],['arms','Руки','f',['biceps','triceps','forearms']],['abs','Прес','f',['abs']],
 ['back','Спина','b',['lats','traps','lowerback']],['glutes','Сідниці','b',['glutes']],['legs','Ноги','f',['quads','hamstrings','calves']]];
const LEQM=[['bb','Штанга'],['db','Гантелі'],['kb','Гиря'],['mach','Тренажер']],
 LEQO=[['bw','Власна вага'],['run','Біг'],['bar','Турнік'],['dip','Бруси'],['band','Гумова стрічка'],['bench','Лавка'],['mb','Медбол'],['trx','Петлі TRX'],['rope','Скакалка']];
const LEQI={mach:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 21V3M5 5h9M14 5v4M11 9h6v3h-6zM5 21h14M9 21v-5h8v5"/></svg>',
 bar:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M2 5h20M6 5v3M18 5v3M8 8v5c0 2 1.5 3 4 3s4-1 4-3V8"/></svg>',
 dip:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M3 9h7M14 9h7M5 9v12M19 9v12M8 9v12M16 9v12"/></svg>',
 band:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 18c3-9 5-12 8-12s5 3 8 12"/><path d="M2.5 18h3M18.5 18h3"/></svg>',
 bench:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M3 11h18M6 11v8M18 11v8M10 11v4h4v-4"/></svg>',
 mb:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="8"/><path d="M4.5 9.5c5 2 10 2 15 0M4.5 14.5c5-2 10-2 15 0"/></svg>',
 trx:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 2v6M12 8l-5 10M12 8l5 10M4.5 18h5M14.5 18h5"/></svg>',
 rope:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M5 4v6M19 4v6M5 10c0 8 14 8 14 0"/></svg>',
 run:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="14" cy="4" r="2" fill="currentColor" stroke="none"/><path d="m6 21 3.5-5.5L13 17l1-6-4-1-3 3M13 11l3 3h4"/></svg>'};
const libGrp=k=>LGRP.find(g=>g[0]===k),libEqn=k=>(LEQM.find(q=>q[0]===k)||LEQO.find(q=>q[0]===k)||[k,k])[1],
 libEqi=k=>LEQI[k]||(EQN[k]||[])[1]||'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="7"/></svg>';
// п.80 доповнення (16.12.2026, Daiver): ще фільтр за важкістю (можна кілька рівнів); м'яз, снаряд і важкість діють разом
const libLv=e=>TECH[e]?TECH[e].l:0;
const libHit=(e,m,q,v)=>(!m||EX[e].pr.some(x=>libGrp(m)[3].includes(x)))&&(!q||EX[e].eq===q||q==='kb'&&EX[e].eq==='kb2')   // «Гиря» — і вправи з двома гирями
 &&(!v||!v.length||v.includes(libLv(e)));
const libFig=g=>BUILD==='claude'?anatomy(g[3],[],g[2]):holo1(g[3],[],g[2]);
// п.80 (16.12.2026, Daiver): вправ стає більше — без вибору м'яза всі вправи розділами за м'язами (кожна — один раз, за першим головним
// м'язом pr), розділ згортається; пошук за назвою — під фігурами, разом із фільтром за снарядами. Порядок: фігури → пошук → снаряди → вправи.
const libSec=e=>(LGRP.find(g=>g[3].includes(EX[e].pr[0]))||LGRP[LGRP.length-1])[0];
const libNorm=t=>String(t||'').toLowerCase().replace(/[’ʼ`]/g,"'").replace(/ё/g,'е').trim();
const libTxt=(e,q)=>!q||libNorm(EX[e].n).includes(q);
const libCard=e=>`<button class="glass card" data-info="${e}"><div class="thumb">${VID[e]?`<video src="${VID[e]}" autoplay loop muted playsinline preload="metadata"></video>`:IMG[e]?exImg(e,'Відео скоро'):noVid(e,'Відео скоро')}</div><b>${EX[e].n}</b>${lvlTag(e)}${mchips(EX[e].pr,[],3)}</button>`;
const libWord=n=>n%10===1&&n%100!==11?'вправа':n%10>=2&&n%10<=4&&(n%100<12||n%100>14)?'вправи':'вправ';
// список вправ під фільтрами (перемальовується окремо, щоб пошук не губив курсор)
function libOut(){const M=S.libM||null,Q=S.libE||null,V=S.libV||[],q=libNorm(S.libQ),hit=e=>libHit(e,M,Q,V)&&libTxt(e,q),
  cur=Object.keys(EX).filter(e=>!EX[e].old&&hit(e)),old=Object.keys(EX).filter(e=>EX[e].old&&hit(e)),n=cur.length+old.length;
 const flt=M||Q||V.length||q?`<div class="lflt"><span>${[M&&libGrp(M)[1],Q&&libEqn(Q),V.length&&V.slice().sort().map(l=>LVL[l].toLowerCase()).join(', '),q&&`«${esc(S.libQ.trim())}»`].filter(Boolean).join(' · ')}: ${n} ${libWord(n)}</span><button class="ghost" data-libclr>✕ Скинути</button></div>`:'';
 let body;if(!cur.length)body=`<div class="tag">Для цього вибору вправ поки немає.</div>`;
 else if(M)body=`<div class="lib">${cur.map(libCard).join('')}</div>`;
 else body=LGRP.map(g=>{const L=cur.filter(e=>libSec(e)===g[0]);if(!L.length)return'';const shut=!q&&!Q&&!V.length&&S.libShut&&S.libShut[g[0]];
  return`<details class="lsec"${shut?'':' open'} data-libsec="${g[0]}"><summary><b>${g[1]}</b><span class="lgn">${L.length}</span></summary><div class="lib">${L.map(libCard).join('')}</div></details>`}).join('');
 return`${flt}${body}${old.length||!(M||Q||V.length||q)?`<h3 style="margin-top:22px">З історії</h3><div class="lib">${old.map(libCard).join('')}</div>`:''}`}
function vLib(){const all=Object.keys(EX).filter(e=>!EX[e].old),M=S.libM||null,Q=S.libE||null,V=S.libV||[],
  cnt=(m,q,v=V)=>Object.keys(EX).filter(e=>libHit(e,m,q,v)).length;
 const grp=`<h3>М'язи</h3><div class="lgrp">${LGRP.map(g=>{const n=cnt(g[0],Q);return`<button class="glass lg${M===g[0]?' on':''}" data-libm="${g[0]}" aria-pressed="${M===g[0]}"><span class="lgf">${libFig(g)}</span><b>${g[1]}</b><span class="lgn">${n}</span></button>`}).join('')}</div>`;
 const srch=`<label class="lsrch"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/></svg><input id="libq" type="search" enterkeyhint="search" autocomplete="off" placeholder="Пошук вправи за назвою" value="${esc(S.libQ||'')}" aria-label="Пошук вправи за назвою"></label>`;
 // п.86 (16.12.2026, Daiver): снаряди компактні — значок, назва й число в один рядок; головні (штанга, гантелі, гиря, тренажер) — першими
 const eqt=(q,big)=>{const n=cnt(M,q[0]);return`<button class="glass lrow${big?' lmain':''}${Q===q[0]?' on':''}${n?'':' lnone'}" data-libe="${q[0]}" aria-pressed="${Q===q[0]}"><i>${libEqi(q[0])}</i><b>${q[1]}</b><span class="lgn">${n||'—'}</span></button>`};
 // важкість — рисками, як у мітці вправи, з дрібним підписом; можна вибрати кілька рівнів
 const vzt=l=>{const n=cnt(M,Q,[l]),on=V.includes(l);return`<button class="glass lvz${on?' on':''}${n?'':' lnone'}" data-libv="${l}" aria-pressed="${on}" aria-label="Важкість: ${LVL[l].toLowerCase()}"><span class="lvzi"><span class="vzl vz${l}"><i></i><i></i><i></i></span><small>${LVL[l].toLowerCase()}</small></span><span class="lgn">${n||'—'}</span></button>`};
 const eqs=`<h3 style="margin-top:16px">Снаряди</h3><div class="lrows">${LEQM.map(q=>eqt(q,1)).join('')}${LEQO.map(q=>eqt(q)).join('')}</div><div class="lvzs"><span class="tag">Важкість</span>${[1,2,3].map(vzt).join('')}</div>`;
 return`<div class="top"><div><div class="hd">${mbtn()}<div><div class="eyebrow">ВПРАВИ</div><h1>Бібліотека</h1></div></div><div class="sub">${Object.keys(VID).filter(k=>VID[k]).length} з ${all.length} уже з відео. Решту відео додаємо по одному.</div><a class="ghost" href="https://claude.ai/artifact/1hy4dJZp4X2jWJmdgvyzZR" target="_blank" rel="noopener" style="display:inline-flex;margin-top:10px;text-decoration:none;color:var(--neo)">Промпти Gemini ›</a></div></div>${grp}${srch}${eqs}<h3 style="margin-top:22px" id="libres">Мої вправи</h3><div id="libout">${libOut()}</div>`}
