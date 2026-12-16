/* ---------- пункт 89 (Daiver, 16.12.2026): «Мої програми» — список у «Бібліотеці», редактор, вибір вправ, «Додати до програми…» ----------
   Дані й перевірка — у 02b-myp.js. Вибір вправ — ті самі фільтри й картки, що в «Бібліотеці» (п.81), без пошуку (рішення Daiver). */
const mypSets=x=>Object.values(x).reduce((a,b)=>a+b,0);
const mypSub=k=>{if(k==='R')return'дистанція, час і пульс';const x=DAYS[k].x,i=Object.keys(x).length,n=mypSets(x);return`${i} ${pl(i,'вправа','вправи','вправ')} · ${n} ${pl(n,'підхід','підходи','підходів')}`};
const mypCard=k=>`<button class="glass mypc" data-mypedit="${k}"><b>${esc(DAYS[k].n)}</b><span class="tag">${mypSub(k)}</span><span class="go">›</span></button>`;
const mypNewBtn=e=>`<button class="glass mypc mypnew" data-mypnew="${e||''}"><b>＋ Створити програму</b><span class="tag">${e?'з цією вправою, ':''}назва й вправи — на твій вибір</span></button>`;
function mypBlock(){return`<h3 style="margin-top:16px">Мої програми</h3><div class="myps">${mypKeys().map(mypCard).join('')}${mypNewBtn()}</div>`}
// редактор: S.myp = {k (null — нова), n, x: [[вправа, підходів], …] по порядку, R — «Біг», dirty — є незбережені зміни}
function mypOpen(k,e){S.mypRet=S.open==='detail'?S.detail:S.open==='mypto'?S.mypToE:null;S.mypArm=0;S.mypLeave=0;
 if(k&&DAYS[k])S.myp={k,n:DAYS[k].n,x:Object.entries(DAYS[k].x),R:k==='R'};else S.myp={k:null,n:'',x:e&&EX[e]&&e!=='run'?[[e,mypDefN(e)]]:[]};
 renderMyp();$('#sheet').scrollTo(0,0)}
function renderMyp(){const M=S.myp,sh=$('#sheet');S.open='myp';sh.hidden=false;const n=M.x.reduce((a,q)=>a+q[1],0);
 const row=(q,i)=>`<div class="mypr"><span class="pri">${i+1}</span><span class="prn"><b>${EX[q[0]].n}</b>${lvlTag(q[0])}</span>
  <span class="mypst"><button class="ghost" data-mypset="${i}|-1" aria-label="Менше підходів"${q[1]<=1?' disabled':''}>−</button><b>${q[1]}<small> підх.</small></b><button class="ghost" data-mypset="${i}|1" aria-label="Більше підходів"${q[1]>=20?' disabled':''}>+</button></span>
  <span class="mypmv"><button class="ghost" data-mypmv="${i}|-1" aria-label="Вище"${i?'':' disabled'}>↑</button><button class="ghost" data-mypmv="${i}|1" aria-label="Нижче"${i<M.x.length-1?'':' disabled'}>↓</button><button class="ghost" data-mypdel="${i}" aria-label="Прибрати з програми">✕</button></span></div>`;
 sh.innerHTML=`<div class="wrap" style="max-width:640px"><div class="bar"><button class="ghost" data-close>‹ Назад</button></div>
 <div class="eyebrow">${M.k?'МОЯ ПРОГРАМА':'НОВА ПРОГРАМА'}</div>
 <label class="field mypname">Назва<input id="mypn" maxlength="40" autocomplete="off" enterkeyhint="done" placeholder="Напр. «Груди вдома»" value="${esc(M.n)}"></label>
 ${M.R?`<div class="tag" style="margin-top:12px">Біг — дистанція, час і пульс з таймера чи годинника. Тут можна змінити лише назву.</div>`
 :`<h3 style="margin-top:18px">Вправи <span class="lgn">${M.x.length} · ${n} ${pl(n,'підхід','підходи','підходів')}</span></h3>
 <div class="glass mypl">${M.x.length?M.x.map(row).join(''):'<div class="tag" style="padding:14px 16px">Ще немає вправ — додай зі списку.</div>'}</div>
 <button class="ghost mypadd" data-myppick>＋ Додати вправи</button>
 <div class="tag" style="margin-top:8px">Вагу й повтори підставимо з минулих разів, змінити можна під час тренування.</div>`}
 <button class="neo-btn" data-mypsave style="width:100%;margin-top:18px">ЗБЕРЕГТИ</button>
 ${M.k&&!M.R?`<div class="mypact"><button class="ghost" data-mypdup>Дублювати</button><button class="ghost mypx${S.mypArm?' armed':''}" data-mypx>${S.mypArm?'Натисни ще раз — видалити':'Видалити'}</button></div>`:''}
 </div>`}
function mypSave(){const M=S.myp,n=(M.n||'').replace(/[\u0000-\u001f\u007f<>]/g,'').replace(/\s+/g,' ').trim();
 if(!n){toast('Вкажи назву програми');$('#mypn')?.focus();return}
 if(!M.R&&!M.x.length){toast('Додай хоча б одну вправу');return}
 const k=M.k||mypNewKey();mypPut({k,n,x:M.R?{}:Object.fromEntries(M.x)});toast(`Програму «${n}» збережено`);S.myp=null;mypClose()}
function mypDup(){const M=S.myp,k=mypNewKey(),n=((M.n||'Програма').trim()+' (копія)').slice(0,40);
 mypPut({k,n,x:Object.fromEntries(M.x)});toast('Створено копію');S.myp={k,n,x:M.x.map(q=>q.slice())};S.mypArm=0;renderMyp();$('#sheet').scrollTo(0,0)}
function mypDelete(){const M=S.myp,L=mypList().map(q=>q.k===M.k?Object.assign({},q,{del:1}):q);PROF.myp=mypSan(L);saveProf(1);mypApply();
 toast(`Програму «${M.n}» видалено`);S.myp=null;mypClose()}
// вихід з редактора: є незбережені зміни — перше «Назад» лише попереджає
function mypBack(){if(S.myp&&S.myp.dirty&&Date.now()-(S.mypLeave||0)>4000){S.mypLeave=Date.now();toast('Зміни не збережено. Натисни «Назад» ще раз, щоб вийти без збереження',4000);return}
 S.myp=null;mypClose()}
function mypClose(){S.mypArm=0;const e=S.mypRet;S.mypRet=null;if(e&&EX[e]){S.open='detail';S.detail=e;renderDetail()}else closeSheet()}
// вибір вправ: фільтри «Бібліотеки» на цей час свої (після виходу фільтри бібліотеки — як були)
function pickOpen(){S.mypSel=S.myp.x.map(q=>q[0]);S.libSave=[S.libM,S.libE,S.libV];S.libM=S.libE=null;S.libV=[];renderPick();$('#sheet').scrollTo(0,0)}
function renderPick(){const sh=$('#sheet');S.open='mypick';sh.hidden=false;const n=S.mypSel.length;
 sh.innerHTML=`<div class="wrap"><div class="bar"><button class="ghost" data-pickback>‹ Назад</button><div class="grow"></div><button class="neo-btn pkdone" data-pickdone>ГОТОВО · <span class="pkn">${n}</span></button></div>
 <div class="eyebrow">ДОДАТИ ВПРАВИ</div><h1 style="margin:4px 0 6px;font-size:28px">${esc(S.myp.n||'Нова програма')}</h1>
 <div class="tag">Натисни вправу — додасться в програму, ще раз — прибереться. Вибрано: <b class="pkn">${n}</b></div>
 ${libFilters()}<h3 style="margin-top:22px">Вправи</h3><div id="libout">${libOut(true)}</div></div>`}
function pickToggle(b,e){const i=S.mypSel.indexOf(e);if(i<0)S.mypSel.push(e);else S.mypSel.splice(i,1);const on=i<0;
 b.classList.toggle('on',on);b.setAttribute('aria-pressed',on);document.querySelectorAll('#sheet .pkn').forEach(x=>x.textContent=S.mypSel.length)}
function pickEnd(ok){const M=S.myp;[S.libM,S.libE,S.libV]=S.libSave||[null,null,[]];S.libSave=null;
 if(ok){const sel=S.mypSel,keep=M.x.filter(q=>sel.includes(q[0])),add=sel.filter(e=>!keep.some(q=>q[0]===e)).map(e=>[e,mypDefN(e)]),x=keep.concat(add);
  if(JSON.stringify(x)!==JSON.stringify(M.x)){M.x=x;M.dirty=1}}
 S.mypSel=null;renderMyp()}
// «Додати до програми…» з екрана вправи
function renderMypTo(e){const sh=$('#sheet');S.open='mypto';S.mypToE=e;sh.hidden=false;const ks=mypStr(),d=mypDefN(e);
 sh.innerHTML=`<div class="wrap" style="max-width:640px"><div class="bar"><button class="ghost" data-close>‹ Назад</button></div>
 <div class="eyebrow">ДОДАТИ ДО ПРОГРАМИ</div><h1 style="margin:4px 0 6px;font-size:28px">${EX[e].n}</h1>
 <div class="tag">Обери програму — вправа додасться в кінець, ${d} ${pl(d,'підхід','підходи','підходів')} (змінити можна в програмі).</div>
 <div class="myps" style="margin-top:14px">${ks.map(k=>{const has=Object.hasOwn(DAYS[k].x,e);return`<button class="glass mypc" data-myptok="${k}"${has?' disabled':''}><b>${esc(DAYS[k].n)}</b><span class="tag">${has?'ця вправа вже є':mypSub(k)}</span>${has?'':'<span class="go">＋</span>'}</button>`}).join('')}${mypNewBtn(e)}</div></div>`}
function mypToAdd(k){const e=S.mypToE,D=DAYS[k];if(!D||!EX[e]||Object.hasOwn(D.x,e))return;mypPut({k,n:D.n,x:Object.assign({},D.x,{[e]:mypDefN(e)})});
 toast(`Додано до «${D.n}»`);S.open='detail';S.detail=e;renderDetail()}
