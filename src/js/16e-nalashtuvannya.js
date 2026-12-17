/* ---------- пункт 96 (Daiver, 17.12.2026): «Налаштування» — одна сторінка з групами ---------- */
// За мотивами іншого застосунку («не копіюй, а надихайся»): групи Профіль · Тренування · Вигляд · Пристрої й дані · Допомога.
// Рядок — значок, назва, поточне значення праворуч і ›. Натиснув — рядок розгортається з тим самим керуванням, що й на старих
// сторінках (одна реалізація, п.81), або веде на свою сторінку. Без акаунта й ШІ (рішення Daiver). «Обмеження» не показуємо (п.101).
const NI={
 qod:'<path d="M5 17c0-4 1.5-7 5-9M13 17c0-4 1.5-7 5-9M5 17h4v-4H5zM13 17h4v-4h-4z" stroke="currentColor" stroke-width="2" fill="none" stroke-linejoin="round" stroke-linecap="round"/>',
 user:'<circle cx="12" cy="8" r="3.6" stroke="currentColor" stroke-width="2" fill="none"/><path d="M5 20a7 7 0 0 1 14 0" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/>',
 lvl:'<path d="M5 19v-4M10 19v-8M15 19v-11M20 19V5" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>',
 aim:'<circle cx="12" cy="12" r="8.5" stroke="currentColor" stroke-width="2" fill="none"/><circle cx="12" cy="12" r="4.5" stroke="currentColor" stroke-width="2" fill="none"/><circle cx="12" cy="12" r="1.2" fill="currentColor"/>',
 again:'<path d="M19.5 12a7.5 7.5 0 1 1-2.2-5.3M19.5 4.5v4h-4" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
 plan:'<rect x="4" y="5.5" width="16" height="14.5" rx="2.5" stroke="currentColor" stroke-width="2" fill="none"/><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4M8 14h2M14 14h2" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
 kb:'<path d="M8.6 10.5a4.6 4.6 0 0 1 6.8 0M8 10.2V8.5a4 4 0 0 1 8 0v1.7" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M6 15.5a6 6 0 0 1 12 0c0 2.3-1 3.5-2.4 4.5H8.4C7 19 6 17.8 6 15.5z" stroke="currentColor" stroke-width="2" fill="none" stroke-linejoin="round"/>',
 rest:'<circle cx="12" cy="13" r="7.5" stroke="currentColor" stroke-width="2" fill="none"/><path d="M12 9v4.2l2.6 1.6M9.5 3h5" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/>',
 rec:'<path d="M12 20s-7.5-4.4-7.5-10A4.3 4.3 0 0 1 12 7.3 4.3 4.3 0 0 1 19.5 10c0 5.6-7.5 10-7.5 10z" stroke="currentColor" stroke-width="2" fill="none" stroke-linejoin="round"/><path d="M7.5 12.5h3l1.2-2.2 1.6 4 1.2-1.8h2" stroke="currentColor" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
 wu:'<path d="M12 3.5c1 3 4.5 4.8 4.5 9.2a4.5 4.5 0 0 1-9 0c0-2 1-3.4 2-4.4.3 1.6 1 2.4 2 2.7-.4-2.8.2-5.3.5-7.5z" stroke="currentColor" stroke-width="2" fill="none" stroke-linejoin="round"/>',
 tips:'<path d="M9 17.5h6M10 20.5h4M12 3.5a6 6 0 0 0-3.6 10.8c.6.5 1 1.2 1 2v1.2h5.2v-1.2c0-.8.4-1.5 1-2A6 6 0 0 0 12 3.5z" stroke="currentColor" stroke-width="2" fill="none" stroke-linejoin="round" stroke-linecap="round"/>',
 wake:'<rect x="7" y="3" width="10" height="18" rx="2.5" stroke="currentColor" stroke-width="2" fill="none"/><path d="M10.5 18h3" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
 sig:'<path d="M4.5 9.5h3l4-3.5v12l-4-3.5h-3z" stroke="currentColor" stroke-width="2" fill="none" stroke-linejoin="round"/><path d="M15 9.2a4 4 0 0 1 0 5.6M17.6 6.8a7.5 7.5 0 0 1 0 10.4" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/>',
 theme:'<circle cx="12" cy="12" r="8.5" stroke="currentColor" stroke-width="2" fill="none"/><path d="M12 3.5a8.5 8.5 0 0 1 0 17z" fill="currentColor"/>',
 fs:'<path d="M3.5 18 8 6l4.5 12M5 14h6M14 18l3-7.5 3 7.5M15 16h4" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
 wk:'<rect x="4" y="5.5" width="16" height="14.5" rx="2.5" stroke="currentColor" stroke-width="2" fill="none"/><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><rect x="7" y="13" width="3.5" height="3.5" rx=".8" fill="currentColor"/>',
 lang:'<circle cx="12" cy="12" r="8.5" stroke="currentColor" stroke-width="2" fill="none"/><path d="M3.5 12h17M12 3.5c2.4 2.4 3.5 5.3 3.5 8.5s-1.1 6.1-3.5 8.5c-2.4-2.4-3.5-5.3-3.5-8.5s1.1-6.1 3.5-8.5z" stroke="currentColor" stroke-width="1.8" fill="none"/>',
 walk:'<circle cx="13" cy="4.5" r="2" fill="currentColor"/><path d="M10.5 21l2-6-2.5-2.5 1-5 3 2.5h3M10 9.5 7 11v3M12.5 15l3 6" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
 priv:'<path d="M12 3.5 5 6.3v5.2c0 4.3 3 7.6 7 9 4-1.4 7-4.7 7-9V6.3z" stroke="currentColor" stroke-width="2" fill="none" stroke-linejoin="round"/><path d="m9 12 2.2 2.2L15.3 10" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'};
const nIc=ic=>`<span class="nic" aria-hidden="true"><svg viewBox="0 0 24 24">${ic}</svg></span>`;
const nOpen=k=>S.nalOpen&&S.nalOpen[k]?' open':'';
const nRow=(k,ic,t,v,body)=>`<details class="nrow" data-nrow="${k}"${nOpen(k)}><summary>${nIc(ic)}<span class="ntv"><span class="nt">${t}</span><span class="nv">${v}</span></span><i class="nch" aria-hidden="true">›</i></summary><div class="nbody">${body}</div></details>`;
const nGo=(attr,ic,t,v='')=>`<button class="nrow ngo" ${attr}>${nIc(ic)}<span class="ntv"><span class="nt">${t}</span><span class="nv">${v}</span></span><i class="nch" aria-hidden="true">›</i></button>`;
const nGrp=(t,rows)=>`<h3 class="ngrp">${t}</h3><div class="glass nlist">${rows.join('')}</div>`;
const nAim=()=>`<div class="seg">${ONB_AIM.map(q=>`<button data-aimt="${q[0]}" aria-pressed="${(PROF.aim||[]).includes(q[0])}">${q[1]}</button>`).join('')}</div><div class="tag" style="margin-top:6px">Можна обрати кілька.</div>`;
function vNal(){const P=PROF,a=age(),bw=bodyKg(),lv=ONB_LV.find(q=>q[0]===P.lvl),am=ONB_AIM.filter(q=>(P.aim||[]).includes(q[0])).map(q=>q[1]),
  on=P.rmds.filter(r=>r.on&&r.d.length),nk=k=>(P[k]||[]).length,eq=[nk('kb')?nk('kb')+' '+pl(nk('kb'),'гиря','гирі','гир'):'',nk('db')?nk('db')+' '+pl(nk('db'),'гантеля','гантелі','гантель'):''].filter(Boolean).join(' · '),
  lab=(L,v,d)=>(L.find(x=>String(x[0])===String(v||d))||[,''])[1];
 return`${pgTop('МЕНЮ','Налаштування')}<div class="setw nal">
 ${nGrp('Профіль',[nGo('data-mprof',NI.user,'Мій профіль',esc([a?a+' р.':'',P.height?P.height+' см':'',bw?bw+' кг':''].filter(Boolean).join(' · ')||'заповнити')),
  nRow('lvl',NI.lvl,'Рівень підготовки',lv?lv[1].toLowerCase():'не вказано',`<div class="seg">${ONB_LV.map(q=>segB('lvl',q[0],q[1])).join('')}</div>`),
  nRow('aim',NI.aim,'Мета',am.length?esc(am.join(', ').toLowerCase()):'не вказано',nAim()),
  nGo('data-onbagain',NI.again,S.onbArm?'Твої дані лишаться. Натисни ще раз — почати':'Пройти знайомство знову')])}
 ${nGrp('Тренування',[nRow('plan',NI.plan,'План на тиждень',`${P.plan.s} ${pl(+P.plan.s,'силове','силові','силових')} · ${P.plan.r} ${pl(+P.plan.r,'пробіжка','пробіжки','пробіжок')}`,cPlan()),
  nRow('eq',NI.kb,'Моє обладнання',eq||'не вказано',`<div class="tag" style="margin-bottom:8px">З цього списку будується вибір ваги в тренуванні. Комбінації з двох гир додаються самі.</div><b>Гирі</b><div style="margin-top:8px">${eqChips('kb')}</div><b style="display:block;margin-top:14px">Гантелі</b><div style="margin-top:8px">${eqChips('db')}</div>`),
  nGo('data-tab="rmd"',ICON.rmd,'Нагадування',on.length?on[0].t+(on.length>1?` · ще ${on.length-1}`:''):'вимкнено'),
  nRow('rest',NI.rest,'Відпочинок між підходами',`${+P.rest||90} с`,cRest()),
  nRow('rec',NI.rec,'Відновлення м\'язів',lab([[.8,'швидко'],[1,'звичайно'],[1.25,'повільно']],+P.recov||1),`<div class="tag" style="margin-bottom:8px">Як швидко відновлюються м'язи (впливає на відсотки готовності)</div>${cRecov()}<details class="how smore"><summary>Як рахується відновлення</summary><div class="tag">${recHow()}</div></details>${calInfo()}`),
  nRow('wu',NI.wu,'Руханка перед програмою',+P.wu?P.wu+' хв':'без руханки',cWu()+(+P.wu?cWux():'')),
  nRow('tips',NI.tips,'Поради тренера',P.tips==='off'?'не показувати':'показувати',`<div class="tag" style="margin-bottom:8px">Під час вправи — з «Як робити правильно»</div>${cTips()}`),
  nRow('wake',NI.wake,'Екран не гасне',(P.wake||'on')==='on'?'увімкнено':'вимкнено',`<div class="tag" style="margin-bottom:8px">Під час силового тренування</div>${cWake()}`),
  nRow('sig',NI.sig,'Сигнал після відпочинку',lab([['both','звук і вібрація'],['snd','звук'],['vib','вібрація'],['off','без сигналу']],P.sig,'both'),`${cSig('margin-bottom:8px')}<button class="ghost" data-sigtest>▶ Перевірити сигнал</button>`)])}
 ${nGrp('Вигляд',[nRow('theme',NI.theme,'Тема',lab([['auto','як у телефоні'],['dark','темна'],['light','світла']],P.theme,'auto'),cTheme()),
  nRow('fs',NI.fs,'Розмір тексту',lab([['s','малий'],['n','звичайний'],['l','великий']],P.fs,'n'),cFs()),
  nRow('wk',NI.wk,'Початок тижня',WKN[wk0()],cWk()),
  nRow('lang',NI.lang,'Мова','українська',cLang()),
  nRow('qod',NI.qod,'Цитата дня',P.qod==='off'?'не показувати':'показувати',`<div class="tag" style="margin-bottom:8px">Коротка цитата вгорі «Головної», нова щодня</div>${cQod()}`)])}
 ${nGrp('Пристрої й дані',[nGo('data-tab="dev"',ICON.dev,'Годинник і пульс','Health Connect'),
  nRow('walk',NI.walk,'Ходьба з годинника',wCfg().use.walk?'рахувати':'не рахувати',`<div class="dvsws">${wSw('walk',wCfg().use.walk,'wuse','прогулянки окремо від бігу й силових — на екрані «Тренування» та в Історії; читаються, коли годинник підключено')}</div>`),   // п.99
  nGo('data-tab="bkp"',ICON.bkp,BUILD==='claude'?'Резервна копія':'Резервна копія й оновлення',P.bk?'остання '+fmtD(P.bk):'ще не було')])}
 ${nGrp('Допомога',[nGo('data-tab="faq"',ICON.faq,'Часті питання'),
  ...(BUILD==='claude'?[]:[`<a class="nrow ngo" href="https://daiver1913.github.io/trenuvannya/privacy.html"${BUILD==='app'?'':' target="_blank" rel="noopener"'}>${nIc(NI.priv)}<span class="ntv"><span class="nt">Політика конфіденційності</span><span class="nv"></span></span><i class="nch" aria-hidden="true">›</i></a>`]),
  nGo('data-tab="about"',ICON.about,'Про застосунок')])}
 </div>`}
