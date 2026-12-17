/* ---------- меню ☰: сторінки налаштувань і «про застосунок» (Daiver, 16.12.2026) ---------- */
// Блок «Налаштування»: Мій профіль · Налаштування тренування (16-profile-view.js) · Загальні · Нагадування.
// Блок «Застосунок»: Резервна копія й оновлення · Поділитися з друзями · Часті питання · Про застосунок. Іконки — власні (08-views.js).
const pgTop=(ey,t)=>`<div class="topbar"><div class="hd">${mbtn()}<div><div class="eyebrow">${ey}</div><h1 style="font-size:26px;margin-top:2px">${t}</h1></div></div></div>`;
const segB=(k,v,l)=>`<button data-pset="${k}|${v}" aria-pressed="${String(PROF[k])===String(v)}">${l}</button>`;
// п.96: керування «Загальних» і доповнень тренування — функціями (ті самі на сторінці й у «Налаштуваннях»)
const cTheme=st=>`<div class="seg"${segS(st)}><button data-pset="theme|auto" aria-pressed="${(PROF.theme||'auto')==='auto'}">Як у телефоні</button><button data-pset="theme|dark" aria-pressed="${(PROF.theme||'auto')==='dark'}">Темна</button><button data-pset="theme|light" aria-pressed="${(PROF.theme||'auto')==='light'}">Світла</button></div>`;
// п.101 (Daiver, 17.12.2026): три розміри тексту в одному рядку
const cFs=st=>`<div class="seg sg3"${segS(st)}>${[['s','Малий'],['n','Звичайний'],['l','Великий']].map(q=>`<button data-pset="fs|${q[0]}" aria-pressed="${(PROF.fs||'n')===q[0]}">${q[1]}</button>`).join('')}</div>`;
// п.101: «На вибір» — будь-який день тижня (кнопки днів у стилі застосунку, не системне меню)
const WKN=['неділя','понеділок','вівторок','середа','четвер','пʼятниця','субота'];
const cWk=st=>`<div class="seg sg3"${segS(st)}>${segB('wk','mon','Понеділок')}${segB('wk','sun','Неділя')}${segB('wk','any','На вибір')}</div>${PROF.wk==='any'?`<div class="seg wkd" role="group" aria-label="День початку тижня">${WD.map(q=>`<button data-pset="wkd|${q[0]}" aria-pressed="${wk0()===q[0]}" aria-label="${WKN[q[0]]}">${q[1]}</button>`).join('')}</div>`:''}`;
const cLang=st=>`<div class="seg"${segS(st)}><button aria-pressed="true">Українська</button></div><div class="tag" style="margin-top:6px">Інших мов у застосунку поки немає — з'являться згодом.</div>`;
const cWu=st=>`<div class="seg"${segS(st)}>${[[0,'Без руханки'],[3,'3 хв'],[5,'5 хв'],[10,'10 хв']].map(([v,l])=>segB('wu',v,l)).join('')}</div>`;
const cQod=st=>`<div class="seg"${segS(st)}>${segB('qod','on','Показувати')}${segB('qod','off','Не показувати')}</div>`;   // п.104
const cTips=st=>`<div class="seg"${segS(st)}>${segB('tips','on','Показувати')}${segB('tips','off','Не показувати')}</div>`;
// «Налаштування тренування»: руханка перед силовою програмою (Daiver: замість відліку — «Руханка» зі своїм часом) і поради тренера — під наявними
function trExtra(){return`<div class="tag" style="margin-top:14px">Руханка перед силовою програмою</div>${cWu('margin:8px 0 14px')}
 <div class="tag">Поради тренера під час вправи (з «Як робити правильно»)</div>${cTips('margin:8px 0 0')}`}
// поради тренера в екрані вправи: перші два пункти «Як робити правильно»
const tipsBox=e=>PROF.tips!=='off'&&TECH[e]&&TECH[e].p&&TECH[e].p.length?`<div class="tipb"><b>Порада тренера</b><ul>${TECH[e].p.slice(0,2).map(x=>`<li>${x}</li>`).join('')}</ul></div>`:'';
// «Руханка»: свій таймер перед силовою програмою; прості рухи без ваги; «Пропустити» чи кінець часу — починається тренування (його час — з цієї миті)
const mmss=s=>Math.floor(s/60)+':'+String(s%60).padStart(2,'0');
// п.105 (Daiver, 17.12.2026): 50 простих вправ руханки без ваги на вибір; за замовчуванням — 8 базових
const WUG=[['neck','Шия й плечі'],['arms','Руки'],['core','Корпус'],['hips','Таз і стегна'],['legs','Ноги'],['cardio','Легке кардіо']];
const WUL=[
 ['neck_tilt','neck','Нахили голови в боки','по 5'],['neck_turn','neck','Повороти голови','по 5'],['sh_circ','neck','Кругові рухи плечима','30 с'],['sh_up','neck','Підйоми плечей','10 разів'],
 ['arm_circ','neck','Обертання руками вперед і назад','30 с'],['arm_cross','neck','Махи руками схрещуванням перед грудьми','10 разів'],['arm_open','neck','Розведення рук у боки','10 разів'],['arm_scis','neck','«Ножиці» руками над головою','20 с'],
 ['elb_circ','arms','Обертання ліктями','по 10'],['wr_circ','arms','Обертання зап’ястями','по 10'],['fist','arms','Стискання й розтискання кулаків','20 с'],['arm_back','arms','Відведення прямих рук назад','10 разів'],
 ['punch','arms','Удари руками в повітря','30 с'],['mill','arms','«Млинок» руками','по 10'],
 ['side_tilt','core','Нахили корпусу в боки','по 10'],['torso_turn','core','Повороти корпусу','по 10'],['hinge','core','Нахили вперед з прямою спиною','10 разів'],['cat_cow','core','«Кішка-корова» на четвереньках','10 разів'],
 ['torso_circ','core','Обертання корпусом','по 5'],['plank','core','Планка на прямих руках','20 с'],['dead_bug','core','«Мертвий жук» лежачи','по 8'],['knee_elb','core','Коліно до протилежного ліктя стоячи','по 10'],['superman_l','core','«Супермен» без затримки','10 разів'],
 ['hip_circ','hips','Обертання тазом','по 10'],['leg_swing','hips','Махи ногами вперед-назад','по 10'],['leg_side','hips','Махи ногами в боки','по 10'],['gate_out','hips','«Відкриті ворота»: коліно назовні','по 8'],
 ['gate_in','hips','«Закриті ворота»: коліно всередину','по 8'],['bridge_l','hips','Сідничний міст без ваги','10 разів'],['sq_hold','hips','Глибокий присід з утриманням','30 с'],['lunge_tw','hips','Випад із поворотом корпусу','по 5'],
 ['side_lunge','hips','Випади в бік','по 8'],['spider','hips','Випад з опорою рукою й розворотом','по 5'],
 ['air_sq','legs','Присідання без ваги','10–15 разів'],['calf_up','legs','Підйоми на носки','15 разів'],['ank_circ','legs','Обертання стопами','по 10'],['knee_circ','legs','Обертання колінами','по 10'],
 ['high_knee','legs','Ходьба з високим підніманням колін','30 с'],['butt_kick','legs','Захльости гомілки назад','30 с'],['rev_lunge','legs','Випади назад без ваги','по 8'],['good_morn','legs','Нахили вперед, руки за головою','10 разів'],
 ['jog','cardio','Легкий біг на місці','1 хв'],['jack','cardio','Стрибки «зірочка»','30 с'],['rope','cardio','Стрибки як зі скакалкою','30 с'],['side_step','cardio','Кроки в боки з махами рук','30 с'],
 ['climber','cardio','«Скелелаз» у повільному темпі','20 с'],['skip','cardio','Стрибки з ноги на ногу','30 с'],['march','cardio','Ходьба на місці','1 хв'],['heel_toe','cardio','Перекати з п’ятки на носок','30 с'],['inchworm','cardio','«Гусениця»: руками в упор лежачи й назад','5 разів']];
const WU_DEF=['sh_circ','arm_circ','side_tilt','torso_turn','hip_circ','air_sq','leg_swing','hinge','jog'];
const WU_ID=new Set(WUL.map(x=>x[0]));
const wuSel=()=>{const a=Array.isArray(PROF.wux)?PROF.wux:WU_DEF;return WUL.filter(x=>a.includes(x[0]))};
// вибір вправ руханки в «Налаштуваннях»: групи, галочки; «Як було» — 9 базових
function cWux(){const a=Array.isArray(PROF.wux)?PROF.wux:WU_DEF;
 return`<div class="tag wuxh">Вправи руханки — вибрано ${a.length} з ${WUL.length}. Показуються на екрані руханки в цьому порядку.</div>${WUG.map(([g,t])=>`<div class="tag wuxg">${t}</div><div class="wuxl">${WUL.filter(x=>x[1]===g).map(([id,,n,d])=>`<button class="wuo" data-wux="${id}" aria-pressed="${a.includes(id)}"><i aria-hidden="true">${a.includes(id)?'✓':''}</i><span>${n}</span><small>${d}</small></button>`).join('')}</div>`).join('')}
 <button class="ghost wuxr" data-wuxdef>Як було — 9 базових</button>`}
function wuStart(){const n=+PROF.wu||0,s=S.sess;if(!n||!s||s.day==='R')return;const end=Date.now()+n*6e4,o=document.createElement('div');o.id='wuov';o.setAttribute('role','dialog');o.setAttribute('aria-label','Руханка');document.body.appendChild(o);
 const left=()=>Math.max(0,Math.ceil((end-Date.now())/1000)),fin=()=>{clearInterval(t);o.remove();if(S.sess===s){s.started=Date.now();saveSess();if(S.open==='sess')renderSession()}},
  tick=()=>{const l=left(),el=o.querySelector('.wut');if(el)el.textContent=mmss(l);const b=o.querySelector('.wubar i');if(b)b.style.width=(100-l/(n*60)*100).toFixed(1)+'%';if(!l){try{restSignal()}catch(e){}fin()}};
 o.innerHTML=`<div class="wrap wuw"><div class="eyebrow">РУХАНКА · ${n} ХВ</div><div class="wut">${mmss(n*60)}</div><div class="wubar"><i></i></div><div class="tag">Розігрій суглоби й м'язи перед тренуванням — спокійно, без ваги.</div>
 ${wuSel().length?`<ol class="glass wul">${wuSel().map(([,,a,b])=>`<li><div class="wur"><span>${a}</span><b>${b}</b></div></li>`).join('')}</ol>`:''}<div class="wubt"><button class="ghost" data-wuskip>Пропустити</button><button class="neo-btn" data-wugo>ПОЧАТИ ТРЕНУВАННЯ</button></div></div>`;
 const t=setInterval(tick,1000);o.addEventListener('click',ev=>{if(ev.target.closest('[data-wuskip],[data-wugo]')){ev.stopPropagation();fin()}})}
// «Загальні»: тема й розмір тексту (перенесено), початок тижня (нове), мова, знайомство
function vGen(){return`${pgTop('НАЛАШТУВАННЯ','Загальні')}<div class="setw"><div class="glass pad"><div class="tag">Тема</div>${cTheme('margin:8px 0 14px')}<div class="tag">Розмір тексту</div>${cFs('margin:8px 0 0')}
 <div class="tag" style="margin-top:14px">Початок тижня</div>${cWk('margin:8px 0 0')}
 <div class="tag" style="margin-top:14px">Мова</div>${cLang('margin:8px 0 0')}</div>
 ${onbSet()}</div>`}
// «Нагадування»: список (час, дні тижня, вмикач, тренування/біг), «+». Неточні (без SCHEDULE_EXACT_ALARM): телефон може трохи зсунути час
const WD=[[1,'Пн'],[2,'Вт'],[3,'Ср'],[4,'Чт'],[5,'Пт'],[6,'Сб'],[0,'Нд']];
const rmdTr=()=>PROF.rmds.find(r=>r.k==='tr'),rmdOn=()=>PROF.rmds.some(r=>r.on&&r.d.length),rmdGet=id=>PROF.rmds.find(r=>r.id===id);
const rmdNew=()=>{let i=1;while(PROF.rmds.some(r=>r.id==='r'+i))i++;return'r'+i};
function rmdPut(){PROF=profFix(PROF);saveProf(1);rmdSync();render()}
// п.102 (Daiver, 17.12.2026): картка нагадування в два рядки — зверху час і вмикач, нижче «Тренування / Пробіжка» на всю ширину (без накладання)
function vRmd(){const L=PROF.rmds,can=PLAT.notify.can(),wd=S.view==='rmd'?WD.slice().sort((a,b)=>(a[0]-wk0()+7)%7-(b[0]-wk0()+7)%7):WD;
 return`${pgTop('НАЛАШТУВАННЯ','Нагадування')}<div class="setw">
 <div class="glass pad tag" style="line-height:1.45">Нагадаю про тренування чи пробіжку у вибрані дні. Якщо сьогодні вже тренувався — нагадування не прийде. Час приблизний: телефон може трохи зсунути, щоб берегти батарею.${can?' Щоб нагадування приходили, телефон один раз попросить дозвіл на сповіщення.':' Нагадування працюють у застосунку на телефоні; тут вони лише запам\'ятовуються.'}</div>
 ${L.map(r=>`<div class="glass pad rmr${r.on?'':' off'}"><div class="rmh"><button class="ghost rmt" data-rmt="${r.id}" aria-label="Змінити час">${r.t}</button>
  <button class="rmsw" data-rmon="${r.id}" role="switch" aria-checked="${r.on}" aria-label="Увімкнено"><i></i></button></div>
  <div class="seg rmk">${[['tr','Тренування'],['run','Пробіжка']].map(([k,l])=>`<button data-rmk="${r.id}|${k}" aria-pressed="${r.k===k}">${l}</button>`).join('')}</div>
  <div class="rmd">${wd.map(([d,l])=>`<button data-rmday="${r.id}|${d}" aria-pressed="${r.d.includes(d)}">${l}</button>`).join('')}</div>
  <button class="ghost rmx" data-rmdel="${r.id}">${S.rmDel===r.id?'Натисни ще раз — видалити':'Видалити'}</button></div>`).join('')}
 ${L.length<10?'<button class="ghost rmadd" data-rmadd>＋ Додати нагадування</button>':''}</div>`}
function rmdAdd(){const k=PROF.rmds.some(r=>r.k==='tr')?'run':'tr';PROF.rmds=[...PROF.rmds,{id:rmdNew(),t:k==='run'?'07:00':'18:00',d:[0,1,2,3,4,5,6],on:true,k}];
 if(PLAT.notify.can()&&!LS.get('gym2.ntfAsk',0)){LS.set('gym2.ntfAsk',1);PLAT.notify.ask().then(()=>rmdSync())}rmdPut()}
// наступні 7 днів для кожного ввімкненого нагадування; ids 9301… (10 нагадувань × 8 днів); у день, коли вже було тренування (пробіжка), — не нагадуємо
const RMD_ID=Array.from({length:10},(_,i)=>Array.from({length:8},(_,j)=>9301+i*10+j)).flat();
function rmdSync(){if(!PLAT.notify.can())return;PLAT.notify.off(RMD_ID).then(()=>{const n=new Date(),today=dk(Date.now()),did=k=>hist.some(w=>dk(w.finished)===today&&(k==='run'?!!w.run:!w.run));
 PROF.rmds.forEach((r,i)=>{if(!r.on||i>9)return;const[h,m]=r.t.split(':').map(Number);let j=0;
  for(let d=0;d<8&&j<7;d++){const x=new Date(n.getFullYear(),n.getMonth(),n.getDate()+d,h,m),t=x.getTime();if(!r.d.includes(x.getDay())||t<Date.now()+6e4||(d===0&&did(r.k)))continue;
   PLAT.notify.at(9301+i*10+j++,t,r.k==='run'?'Час пробіжки':'Час тренування',r.k==='run'?'Пробіжка в планах — коли будеш готовий, відкрий «Тренування».':'Програма на сьогодні — у вкладці «Тренування».')}})})}
// «Резервна копія й оновлення» (перенесено)
function vBkp(){return`${pgTop('ЗАСТОСУНОК','Резервна копія й оновлення')}<div class="setw"><div class="glass pad"><h3>Резервна копія</h3><div class="tag" style="margin:0 0 10px">${storeNote().replace(/ Раз на місяць.*$/,'')} Уся історія (${hist.length} тренувань) і профіль в одному файлі. Зберігай його раз на місяць.<br>Остання копія: <b>${PROF.bk?fmtD(PROF.bk):'ще не було'}</b></div>
 <div style="display:flex;gap:8px;flex-wrap:wrap">${PLAT.files.can()?'<button class="ghost" data-backup>⤓ Зберегти копію</button>':'<span class="tag">Збереження файлу тут недоступне.</span>'}<label class="ghost" style="cursor:pointer">⤒ Відновити з файлу<input type="file" id="restore" accept=".json,application/json" hidden></label></div>
 <div class="tag" style="margin-top:14px">Нагадувати зробити копію раз на 30 днів</div><div class="seg" style="margin:8px 0 0"><button data-pset="bkr|on" aria-pressed="${(PROF.bkr||'on')==='on'}">Увімкнено</button><button data-pset="bkr|off" aria-pressed="${(PROF.bkr||'on')==='off'}">Вимкнено</button></div>
 ${S.restore?`<div class="warn r1" style="margin-top:12px">У файлі ${S.restore.workouts.length} тренувань${S.restore.profile?' і профіль':''}.${S.restore.dropped?` <br>Пропущено ${S.restore.dropped} пошкоджених або підозрілих записів.`:''} <br><b>Додати</b> — записи з файлу додаються, ті самі оновлюються, решта історії лишається.<br><b>Замінити все</b> — історія стане точно такою, як у файлі; записів, яких у файлі немає, не буде (зараз це ${hist.filter(w=>!S.restore.workouts.some(x=>x.id===w.id)).length}).<div style="margin-top:10px;display:flex;gap:8px;flex-wrap:wrap"><button class="ghost" data-restorego>Додати</button><button class="ghost" data-restorerep style="border-color:var(--amb);color:var(--amb)">Замінити все</button><button class="ghost" data-restorecancel>Скасувати</button></div></div>`:''}</div>
 ${updCard()}</div>`}
// «Поділитися з друзями»: системне вікно з посиланням (Play — після публікації; сайт — для вебверсії)
const PLAY_URL='https://play.google.com/store/apps/details?id=com.trenuvannya.app';   // «Оцінити нас»: Google радить кнопкою відкривати сторінку в Play, не вікно відгуку (ліміт показів)
const SHARE_URL=()=>BUILD==='app'?PLAY_URL:'https://daiver1913.github.io/trenuvannya/';
async function shareApp(){const r=await PLAT.share('Kresavo — застосунок для тренувань з гирею, власною вагою і бігу. Дані лишаються на телефоні.',SHARE_URL());
 if(r==='copy')toast('Посилання скопійовано — встав його в повідомлення');else if(r==='no')toast('Не вдалося відкрити «Поділитися»')}
// «Часті питання» — вбудовані, без мережі
const FAQ=[['Тренування',[
 ['Як часто тренуватись?','Орієнтир — 2–4 силових тренування на тиждень і 1–3 пробіжки, з відпочинком для тих самих м\'язів. Застосунок показує готовність м\'язів у відсотках і радить програму, коли головні м\'язи вже відновились. Скільки тренувань на тиждень плануєш — у «Мій профіль» → «План на тиждень».'],
 ['Що означають відсотки готовності м\'язів?','Це орієнтовна оцінка, наскільки м\'язи відпочили після минулих тренувань і пробіжок: 85 % і вище — можна важко, 65–84 % — помірно, нижче 65 % — краще потренувати інші м\'язи. Як саме рахується — «Налаштування тренування» → «Як рахується відновлення».'],
 ['Легко чи важко — як застосунок підбирає вагу?','Вагу й повтори застосунок підставляє з твого минулого разу для цієї вправи; змінити можна прямо під час тренування. Якщо всі підходи даються легко — наступного разу додай вагу чи повтори; якщо важко втримати техніку — зменш.'],
 ['Навіщо питання «Як почуваються м\'язи?» і «Наскільки важко було?»','Перше — перед програмою: твоя оцінка уточнює відсоток готовності на сьогодні, а з часом застосунок підлаштовує швидкість відновлення під тебе. Друге — після тренування: важке тренування втомлює трохи більше, легке — менше. Обидва питання необов\'язкові.'],
 ['Пропустив тренування — що робити?','Нічого особливого: просто почни наступне, коли будеш готовий. Застосунок радить програми за чергою, але лише ті, для яких м\'язи вже відпочили.'],
 ['Немає результату — що робити?','Результат приходить поступово: порівнюй себе із собою за 4–8 тижнів у «Статистиці» (обсяг, рекорди). Допомагають регулярність, поступово більша вага чи більше повторів, сон і відпочинок.'],
 ['Болить або є травма — чи можна тренуватись?','Застосунок не оцінює здоров\'я й не дає медичних порад. Якщо щось болить або є травма — спершу порадься з лікарем. У «Знайомстві» можна обрати «Низьке навантаження» — тоді в готових програмах не буде стрибків і ривкових вправ.']]],
 ['Програми й вправи',[
 ['З чого почати?','На «Головній» обери снаряд (гиря, власна вага…) — побачиш готові програми трьох рівнів. Почни з легкого або з того, що позначено «твій рівень». Пройти короткі запитання ще раз — меню ☰ → «Загальні» → «Знайомство».'],
 ['Немає гирі — що робити?','Обери на «Головній» «Власна вага» — там програми без снарядів. Вправи з власною вагою є й у «Бібліотеці».'],
 ['Як створити свою програму?','«Бібліотека» → «Мої програми» → «＋ Нова програма»: назва, вправи зі списку з фільтрами, кількість підходів. Або на екрані вправи — «Додати до програми…». Свої програми можна змінювати, дублювати й видаляти.'],
 ['Як записати пробіжку?','«Тренування» → «Біг»: впиши дистанцію й час (пульс — за бажанням). Якщо є годинник із Health Connect, пробіжки можна підтягнути з нього у вкладці «Пристрої».'],
 ['Як змінити ваги гир і гантель?','«Мій профіль» → «Моє обладнання»: додай або прибери ваги, які в тебе є. З цього списку будується вибір ваги під час тренування.']]],
 ['Дані й пристрої',[
 ['Як зберегти мої дані?','Усі дані — лише на цьому телефоні, застосунок нікуди їх не надсилає. Раз на місяць зберігай резервну копію: меню ☰ → «Резервна копія й оновлення» → «Зберегти копію». На новому телефоні — «Відновити з файлу». Якщо видалити застосунок без копії, дані зникнуть.'],
 ['Чи потрібен інтернет?','Ні, застосунок працює без інтернету. Він потрібен лише, щоб відкрити посилання (наприклад, політику конфіденційності) чи поділитися застосунком.'],
 ['Як рахуються калорії?','Орієнтовно — за вагою тіла, вправами, підходами й часом (для бігу — за дистанцією й темпом). Щоб калорії рахувались, вкажи вагу тіла в «Мій профіль». Якщо є дані з годинника, береться його оцінка.'],
 ['Як підключити годинник чи пульсометр?','Вкладка «Пристрої»: годинник — через Health Connect (лише читання: пробіжки, сон, пульс), нагрудний пульсометр — через Bluetooth. Усе лишається на телефоні.'],
 ['Не приходять нагадування — чому?','Перевір, що в налаштуваннях телефону для «Kresavo» дозволені сповіщення і застосунок не обмежено в економії батареї. Час нагадування приблизний — телефон може зсунути його на кілька хвилин. Якщо того дня вже було тренування, нагадування не приходить.']]]];
function vFaq(){let n=0;return`${pgTop('ЗАСТОСУНОК','Часті питання')}<div class="setw">${FAQ.map(([g,L])=>`<h3 class="faqg">${g}</h3>${L.map(([q,a])=>`<details class="glass pad how faq"${n++?'':' open'}><summary>${q}</summary><div class="tag">${a}</div></details>`).join('')}`).join('')}</div>`}
// «Про застосунок»: версія, не медичний виріб, порада лікаря, політика конфіденційності
// п.100 (Daiver, 17.12.2026): угорі — опис застосунку в офіційно-діловому стилі (дім і зал, багато видів вправ; без переліку снарядів, без медичних обіцянок), далі — історія,
// політика, медичне застереження й версія. Той самий текст (коротший) — для сторінки в Google Play (п.55).
const ABOUT_F=()=>[[NI.plan,'Програми тренувань','готові програми та можливість створювати власні з бібліотеки вправ'],
 [NI.kb,'Облік підходів','вага, кількість повторень, відпочинок, тривалість і калорії (орієнтовно)'],
 [NI.rec,'Відновлення та статистика','стан готовності м’язів і динаміка результатів за тижнями'],
 [ICON.dev,'Годинник і пульсометр','підключення за бажанням через Health Connect і Bluetooth'],
 [NI.priv,'Конфіденційність','без реєстрації та реклами; усі дані зберігаються лише на телефоні']];
function vAbout(){if(S.ver===undefined){S.ver=null;PLAT.appInfo().then(i=>{S.ver=i&&i.version?String(i.version):'';if(S.view==='about')render()})}
 return`${pgTop('ЗАСТОСУНОК','Про застосунок')}<div class="setw"><div class="glass pad abt"><h3>Kresavo</h3><p class="abl">Застосунок для тренувань, який підходить як для занять удома, так і в тренажерному залі. Бібліотека містить широкий вибір вправ різних видів, тож кожен користувач може дібрати те, що корисно саме для нього.</p>
 <div class="abf">${ABOUT_F().map(f=>`<div class="abr">${nIc(f[0])}<span><b>${f[1]}</b><small>${f[2]}</small></span></div>`).join('')}</div></div>
 <div class="glass pad"><h3>Твоя історія</h3><div class="tag">${storeNote()} Записано тренувань: <b>${hist.length}</b>.</div></div>
 <div class="glass pad">${BUILD==='claude'?'':'<a class="plink" href="https://daiver1913.github.io/trenuvannya/privacy.html" style="color:var(--neo)">Політика конфіденційності</a>'}${BUILD==='claude'?'':'<div class="tag" id="medinfo" style="margin-top:8px">Застосунок не є медичним виробом і не діагностує, не лікує й не запобігає жодним захворюванням. Калорії, пульсові зони й навантаження — орієнтовні оцінки. Перед початком тренувань і з будь-яких питань здоров’я порадься з лікарем.</div>'}
 <div class="tag" id="appver" style="margin-top:10px">${S.ver?'Версія '+esc(S.ver):BUILD==='app'?'':'Вебверсія'}</div></div></div>`}
