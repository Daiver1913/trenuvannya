/* ---------- recovery ---------- */
const ALLM=['chest','shoulders','triceps','biceps','forearms','abs','lats','traps','lowerback','glutes','quads','hamstrings','calves'];
let REC=null;
/* Відновлення м'язів — наш алгоритм (орієнтовно, не медична оцінка; крок 1 — 12.12.2026).
   Кожен зроблений підхід втомлює м'язи вправи: основні — на D_SET (≈10%), допоміжні — наполовину; більше повторів —
   трохи більше втоми; натренованість (силові за 28 днів) зменшує втому. Біг — за ефективними кілометрами (див. runLoad).
   Втома з двох частин (крок 1): ШВИДКА — ≈четверть втоми (закислення, виснаження), минає за 1–3 год (половина — за
   FAST_HL год); ПОВІЛЬНА — решта (мікропошкодження), спадає рівномірно: уся — за recT год (≈88 год верх, ≈132 год ноги
   й поперек; повна програма на м'яз — повністю за ≈2 доби верх / ≈3 доби ноги). Частини розділені так, що одразу після
   тренування відсоток той самий, а за перші години він помітно росте — як і самопочуття.
   Повна програма на верх: одразу ≈35 %, через 2 год ≈44 %, через 6 год ≈52 %, через добу ≈73 %, через 2 доби — 100 %.
   Біг (12.12.2026): втома ніг = 1 − e^(−(км/9,7)^1,5): 3 км ≈16 %, 5 км ≈30 %, 10 км ≈65 %, напівмарафон ≈95 %; ефективні
   км більші, якщо біг швидший за твій звичний темп (медіана попередніх пробіжок, до ±30 %), з додатковою вагою
   (рюкзак/жилет) і якщо бігаєш мало (менше 10 км на тиждень за 4 тижні), менші — якщо бігаєш багато (25+ км).
   Рахуються й підходи поточної програми — відсоток падає після кожної вправи.
   Готовність програми — за найвтомленішим головним м'язом (≥ чверті підходів програми; крок 2). Пороги для всього застосунку: 85 % і вище — можна важко,
   65–84 % — помірно, нижче 65 % — краще інші м'язи.
   Узагальнення під будь-яку людину (16.12.2026, прохання Daiver: «для когось і 3 км багато»). Числа вище — еталон
   (регулярні тренування, звична вага, 20 км бігу на тиждень, вік до 40) — для нього нічого не змінилось (еталонна таблиця та сама). Решта — множники
   з власних даних людини, кожен з межами, без мережі:
   • відносна вага (setInt): підхід проти власного найкращого в цій вправі за пів року — ×0,7…1,15;
   • натренованість (trainF): силові за 28 днів, а поки записів мало — рівень із профілю (PROF.lvl) — ×0,85…1,32;
   • вік (ageF): після 40 років відновлення довше на 0,6 % за рік, щонайбільше ×1,25; вік невідомий — ×1;
   • біг (runLoad): кілометраж за 4 тижні (і пам'ять про попередні 8), без записів — рівень із профілю; незвично довга
     дистанція (понад 2,5 твоєї найдовшої) — ще до ×1,25;
   • стать не враховуємо: дані досліджень суперечливі, а різницю між людьми підхоплює самоналаштування (recCal).
   Сумарний множник часу відновлення (профіль × вік × самоналаштування) — у межах REC_LO…REC_HI. */
const LOWER=new Set(['quads','hamstrings','glutes','calves','lowerback']),D_SET=.1;
/* Крок 4 (12.12.2026): самоналаштування під тебе — окремо для верху тіла (u) і ніг з попереком (l). Відтворюється з
   журналу відповідей «Як м'язи?» (gym2.feelLog: твоя оцінка ×10 і що показував застосунок у ту мить), тож однаковий
   журнал — однаковий результат. Правила: різниця до 10 пунктів — шум; перші 2 відповіді лише збираються; далі кожна
   відповідь змінює швидкість на пів різниці у відсотках, але не більше за крок calStep: 3-тя відповідь — до ±15 %,
   далі крок щоразу менший (12 · 9,6 · 7,7 · 6,1 %), з 8-ї — ±5 %, як раніше (16.12.2026: швидше підлаштовується на
   початку — людям, далеким від еталона, не треба чекати десятки відповідей); межі — від 0,6 до 1,7 від типової
   (було 0,7–1,4). Почуваєшся гірше, ніж показував застосунок, — відновлення повільніше (час більший), і навпаки.
   Старі журнали читаються без змін: формат запису той самий, налаштування перераховується з журналу за новими кроками. */
const CAL_MIN=3,CAL_DZ=10,CAL_STEP=.05,CAL_STEP0=.15,CAL_DEC=.8,CAL_LO=.6,CAL_HI=1.7,REC_LO=.5,REC_HI=2.2;
const calStep=n=>Math.max(CAL_STEP,CAL_STEP0*Math.pow(CAL_DEC,Math.max(0,n-CAL_MIN)));  // n — номер відповіді для цієї частини тіла
let CAL=null;
// Кеш у пам'яті: скидається лише коли журнал змінюється (feelSet, скидання, відновлення з копії), щоб recT не
// розбирав журнал на кожну подію. Кожен запис зберігає стан налаштування перед ним (x.c = [u,l,nu,nl]), тож коли
// найстаріші записи відрізаються (ліміт 300), повтор починається з їхнього підсумку, а не з нуля.
function recCal(){if(CAL)return CAL;const L=LSlist('gym2.feelLog').filter(x=>isFinite(x.t)&&isFinite(x.v)&&x.m&&typeof x.m==='object').sort((a,b)=>a.t-b.t),s0=L.length&&Array.isArray(L[0].c)?L[0].c:[1,1,0,0];
 const c={u:+s0[0]||1,l:+s0[1]||1,nu:+s0[2]||0,nl:+s0[3]||0};L.forEach(x=>{const g={u:[],l:[]};
  Object.entries(x.m||{}).forEach(([m,p])=>g[LOWER.has(m)?'l':'u'].push(x.v*10-p));
  ['u','l'].forEach(r=>{if(!g[r].length)return;c['n'+r]++;if(c['n'+r]<CAL_MIN)return;const e=g[r].reduce((a,b)=>a+b,0)/g[r].length;
   if(Math.abs(e)<CAL_DZ)return;c[r]=Math.min(CAL_HI,Math.max(CAL_LO,c[r]*(1+Math.max(-calStep(c['n'+r]),Math.min(calStep(c['n'+r]),-e/200)))))})});
 return CAL=c}
const calReset=()=>{CAL=null;REC=null};
const calSnap=()=>{const c=recCal();return[c.u,c.l,c.nu,c.nl]};
// журнал із файлу копії — лише перевірені поля (файл може бути чужим чи пошкодженим)
function feelSan(a){if(!Array.isArray(a))return[];mypApply();const K=new Set(Object.keys(DAYS)),M=new Set(ALLM),num=(x,lo,hi)=>typeof x==='number'&&isFinite(x)&&x>=lo&&x<=hi;   // п.89: K — і свої програми (зокрема видалені), бо профіль міг щойно змінитись
 return a.slice(-300).filter(x=>x&&num(x.t,0,9e15)&&K.has(x.k)&&(Number.isInteger(x.v)||x.v===2.5||x.v===7.5)&&num(x.v,0,10)&&x.m&&typeof x.m==='object').map(x=>{
  const m=Object.fromEntries(Object.entries(x.m).filter(([k,p])=>M.has(k)&&num(p,0,100))),e={t:x.t,k:x.k,v:x.v,m};
  if(Array.isArray(x.c)&&x.c.length===4&&num(x.c[0],CAL_LO,CAL_HI)&&num(x.c[1],CAL_LO,CAL_HI)&&num(x.c[2],0,1e6)&&num(x.c[3],0,1e6))e.c=x.c;return e}).filter(x=>Object.keys(x.m).length)}
function feelMerge(a){const L=LSlist('gym2.feelLog'),have=new Set(L.map(x=>x.t+'|'+x.k));
 const out=L.concat(feelSan(a).filter(x=>!have.has(x.t+'|'+x.k))).sort((x,y)=>x.t-y.t).slice(-300);LS.set('gym2.feelLog',out);CAL=null;REC=null;return out.length-L.length}
// профіль: що дізнався застосунок з твоїх відповідей
function calInfo(){const c=recCal(),row=(r,n)=>{const k=c[r],N=c['n'+r],d=Math.round((k-1)*100);
  return`<div class="calr"><span>${n}</span><b>${N<CAL_MIN?'—':Math.abs(d)<1?'як типове':`на ${Math.abs(d)} % ${d>0?'повільніше':'швидше'} за типове`}</b></div>`};
 return`<div class="calib"><div class="tag">Самоналаштування за твоїми відповідями «Як почуваються м'язи?»:</div>${row('u','Верх тіла')}${row('l','Низ тіла')}${c.nu+c.nl?'<button class="ghost" data-calreset>Скинути самоналаштування</button>':''}</div>`}
const clamp=(x,lo,hi)=>Math.min(hi,Math.max(lo,x));
// вік: рік народження з профілю (вільний текст); невідомий чи неправдоподібний (до 10 чи понад 100 років) — null, тобто без впливу
const recAge=now=>{const b=parseInt(PROF.born),a=new Date(now||Date.now()).getFullYear()-b;return b>1900&&a>=10&&a<=100?a:null};
const ageF=now=>{const a=recAge(now);return a==null?1:clamp(1+.006*(a-40),1,1.25)};  // до 40 — ×1; 50 — ×1,06; 60 — ×1,12; 82+ — ×1,25
const recT=(m,now)=>(LOWER.has(m)?132:88)*clamp((+PROF.recov||1)*ageF(now)*recCal()[LOWER.has(m)?'l':'u'],REC_LO,REC_HI),FAST=.25,FAST_HL=1.5;  // частка швидкої втоми (у лог-шкалі) і її період напіврозпаду, год
// біг: ефективні км з урахуванням темпу, додаткової ваги й натренованості (кілометраж за 4 тижні до пробіжки)
const runKm=r=>+r.km>0?+r.km:+r.sec>0?r.sec/360:6;  // без дистанції (імпорт без км) — за часом, ≈6 хв/км
// Звичне навантаження (16.12.2026): we — «звичні км на тиждень» = найбільше з трьох: середнє за 4 тижні; половина середнього за
// попередні 8 тижнів, але не більше 9 км (після перерви форма не зникає одразу, проте біг після перерви завжди трохи важчий); припущення з рівня в профілі, коли записів немає
// (початківець — 0, не вказано чи середній — 4, досвідчений — 7 км). Від 10 км на тиждень — як раніше (×1 / 0,9 / 0,8),
// нижче — плавно від ×1,15 (10 км) до ×2 (зовсім не бігає): для новачка 3 км — як 6 км для звичного бігуна.
// Дистанція, довша за 2,5 твоєї найдовшої пробіжки за 12 тижнів, — ще до ×1,25 (корінь з відношення).
const RUN_VIRT={'0':0,'1':4,'2':7};
const runTf=we=>we<10?1.15+.85*Math.pow(1-Math.max(0,we)/10,2):we<25?1:we<40?.9:.8;
function runLoad(w){const r=w.run,km0=+r.km||0,km=runKm(r),t=w.finished,
  old=hist.filter(h=>h.run&&h.id!==w.id&&h.finished<t&&t-h.finished<84*864e5),prev=old.filter(h=>t-h.finished<28*864e5),wk=prev.reduce((a,h)=>a+runKm(h.run),0)/4,
  wo=old.reduce((a,h)=>a+runKm(h.run),0)/8-wk/2,vr=RUN_VIRT[PROF.lvl],we=Math.max(wk,Math.min(9,.5*wo),vr==null?4:vr),lmax=old.reduce((a,h)=>Math.max(a,runKm(h.run)),0),
  tf=runTf(we)*(lmax>0?clamp(Math.sqrt(km/(2.5*lmax)),1,1.25):1),pc=prev.filter(h=>+h.run.km>0&&+h.run.sec>0).map(h=>h.run.sec/h.run.km).sort((a,b)=>a-b),
  base=pc.length?pc[pc.length>>1]:0,pace=km0>0&&+r.sec>0?r.sec/km0:0,pf=base&&pace?Math.min(1.3,Math.max(.8,(base/pace)**2)):1,
  bw=+((PROF.bw||[]).slice(-1)[0]||{}).kg||0,kg=+r.kg||0,wf=kg>0?1+1.5*kg/(bw||80):1;return km*tf*pf*wf}
const runFat=ekm=>1-Math.exp(-Math.pow(Math.max(0,ekm)/9.7,1.5));
/* Опитування після тренування (пункт 31, 13.12.2026): «Наскільки важко було?» 1–10 — сесійна RPE (Foster, шкала CR-10)
   одним балом на все тренування; зберігається в самому записі (w.rpe), тож є в Історії й резервній копії. Застосунок уже
   знає обсяг (підходи, повтори, км, темп), але не знає, наскільки близько до відмови ти працював — це й додає бал.
   Він лише масштабує втому ЦЬОГО тренування, ніби підходів (чи км) було на стільки ж % більше чи менше (у лог-шкалі,
   тож втома ніколи не перевищує 100 %): 1–4 (легко) — ×0,85; 5–7 (звично важко) — ×1, як без відповіді; 8–10 (дуже
   важко, майже до відмови) — ×1,15. Межі навмисно м'які: один суб'єктивний бал зсуває відсоток на кілька пунктів, а не
   перекреслює розрахунок. Без відповіді — як раніше (еталон не змінюється). Самоналаштування (recCal) бал не чіпає. */
const RPE_K=v=>!Number.isInteger(v)||v<1||v>10?1:v<=4?.85:v<=7?1:1.15;
const rpeD=(d,k)=>k===1?d:1-Math.pow(1-Math.min(Math.max(d,0),.999),k);  // k=1 — рівно те саме число, що й без бала
const RPE_W=['','дуже легко','легко','помірно','трохи важко','важко','важко','дуже важко','дуже важко','майже максимально','максимально'];
// блок на екрані «Зроблено»: один дотик, можна змінити; повторний дотик на тому ж балі — прибрати відповідь
// шкала у відсотках 20·40·60·80·100 % (рішення Daiver 14.12.2026, як «Як почуваються м'язи»); у записі — як раніше 1–10
// (кнопка 20 % → 2 … 100 % → 10); текст-пояснення під шкалою прибрано (Daiver 14.12.2026); старий запис з непарним балом (напр. 7) показується як 70 %, підсвічено найближчу кнопку
function rpeRow(w){const v=Number.isInteger(w.rpe)?w.rpe:null,near=v?Math.min(10,Math.max(2,Math.round(v/2)*2)):null;
 return`<div class="glass pad feel rpeq" id="rpeq"><div class="tag">${w.run?'Наскільки важко було бігти?':'Наскільки важко було загалом?'}${v?` <span class="fv">${v*10}% — ${RPE_W[v]} · враховано</span>`:' <span class="fo">(необов’язково)</span>'}</div><div class="fsc f5">${[2,4,6,8,10].map(i=>`<button data-rpe="${i}" aria-pressed="${near===i}" aria-label="${i*10} відсотків — ${RPE_W[i]}">${i*10}%</button>`).join('')}</div><div class="fends"><span>20% — легко</span><span>100% — максимально важко</span></div></div>`}
// Натренованість: силові за 28 днів (8+ — ×0,85; 4–7 — ×1; менше — ×1,2). Рівень із профілю (16.12.2026) — лише припущення,
// поки записів мало: початківець — втома на 10 % більша, досвідчений — на 8 % менша; вплив рівномірно зникає до 24-го
// записаного силового тренування (далі все каже сама історія). Рівень не вказано — як раніше.
const LVL_ADJ={'0':.1,'2':-.08},LVL_N=24;
const trainF=now=>{let n=0,all=0;for(const w of hist)if(!w.run&&w.finished<=now){all++;if(now-w.finished<28*864e5)n++}
 return(n>=8?.85:n>=4?1:1.2)*(1+(LVL_ADJ[PROF.lvl]||0)*Math.max(0,1-all/LVL_N))};
// Відносна вага підходу (16.12.2026): оцінка «на один раз» (Еплі: вага × (1 + повтори/30)) проти власного найкращого в цій
// вправі за пів року ДО цього тренування (вперше робиш вправу — проти найкращого підходу цього ж тренування).
// Вправи з власною вагою: навантаження — частка ваги тіла (60 %; вага невідома — 75 кг) + додаткова вага, тож порівнюються
// повтори з власними найкращими. Як найкраще — ×1 (еталон), удвічі легше — ×0,7 (межа), новий рекорд — до ×1,15.
const setE1=(E,s,bw)=>(((+s.w>0?+s.w:0)+(E.eq==='bw'?.6*bw:0))||1)*(1+clamp(+s.r||0,0,30)/30);
function setRef(w,bw){const ref={},own={},lim=w.finished-183*864e5;
 for(const h of hist)if(!h.run&&h.finished<w.finished&&h.finished>=lim)for(const x of h.ex||[]){const E=EX[x.id];if(E)for(const s of x.sets||[])if(!s.bad)ref[x.id]=Math.max(ref[x.id]||0,setE1(E,s,bw))}
 for(const x of w.ex||[]){const E=EX[x.id];if(E)for(const s of x.sets||[])own[x.id]=Math.max(own[x.id]||0,setE1(E,s,bw))}
 return id=>ref[id]||own[id]||0}
const setInt=(e,ref)=>ref>0?clamp(.4+.6*e/ref,.7,1.15):1;
function recovery(now){now=now||Date.now();const ev=[],tf=trainF(now),bw=bodyKg()||75,RT={},rT=m=>RT[m]||(RT[m]=recT(m,now)),setEv=(t,E,r,k,q)=>{const d=rpeD(D_SET*(.7+.03*Math.min(Math.max(+r||0,0),20))*tf*(q||1),k||1);E.pr.forEach(m=>ev.push([t,m,d]));E.se.forEach(m=>ev.push([t,m,d/2]))};
 // пункт 41 (рішення Daiver 13.12.2026): програма враховується лише після «Завершити» — підходи поточної програми (і її
 // попередня частина, якщо продовжив випадково завершену) у відсоток не входять, тож попередження в середині програми не з'являється
 const cur=S.sess&&S.sess.cont;
 hist.filter(w=>w.finished<=now&&now-w.finished<7*864e5&&w.id!==cur).forEach(w=>{
  const k=RPE_K(w.rpe);if(w.run){const d=rpeD(runFat(runLoad(w)),k),E=EX.run;E.pr.forEach(m=>ev.push([w.finished,m,d]));E.se.forEach(m=>ev.push([w.finished,m,1-Math.sqrt(1-d)]));return}  // біг: основні — квадрицепс і литки, сідниці й задня поверхня — наполовину
  const ref=setRef(w,bw);
  (w.ex||[]).forEach(x=>{const E=EX[x.id];if(!E)return;const rf=ref(x.id);(x.sets||[]).forEach(t=>{const a=+t.at,tt=t.at!=null&&t.at!==''&&isFinite(a)&&w.started?Math.min(w.finished,w.started+a*1000):w.finished;setEv(tt,E,t.r,k,setInt(setE1(E,t,bw),rf))})})});
 ev.sort((a,b)=>a[0]-b[0]);const Fs={},Ff={},L={};
 // стан м'яза на момент t: повільна частина спадає рівномірно, швидка — експоненційно
 const at=(m,t)=>{const h=(t-L[m])/36e5;return[Math.max(0,Fs[m]-h/rT(m)),Ff[m]*Math.pow(.5,h/FAST_HL)]};
 ev.forEach(([t,m,d])=>{if(!(m in Fs)){Fs[m]=0;Ff[m]=0;L[m]=t}[Fs[m],Ff[m]]=at(m,t);L[m]=t;const k=1-Math.min(Math.max(d,0),.999);
  Fs[m]=1-(1-Fs[m])*Math.pow(k,1-FAST);Ff[m]=1-(1-Ff[m])*Math.pow(k,FAST)});
 const r={};ALLM.forEach(m=>{const[s,f]=m in Fs?at(m,now):[0,0],tot=1-(1-s)*(1-f);
  r[m]={p:Math.max(0,Math.min(100,Math.round((1-tot)*100))),left:tot>.005?Math.max(1,Math.ceil(Math.max(s*rT(m),f>.005?FAST_HL*Math.log2(f/.005):0))):0}});
 return r}
/* Приклад для Налаштувань (16.12.2026): ті самі формули, що й у recovery, але для ТЕБЕ зараз — твоя натренованість, вік,
   режим відновлення, самоналаштування, твій біг. Силове: 10 підходів по 10 повторів зі звичною вагою на один м'яз.
   s — [верх, ноги]: p0 — одразу, p24 — через добу, h — годин до повного відновлення; r — готовність ніг одразу після 3/5/10 км
   у звичному темпі. Нічого не зберігає й нічого не змінює. */
function recExample(now){now=now||Date.now();const tf=trainF(now),sim=(d,m)=>{const k=1-clamp(d,0,.999),s=1-Math.pow(k,1-FAST),f=1-Math.pow(k,FAST),T=recT(m,now),
   p=h=>Math.round((1-Math.max(0,s-h/T))*(1-f*Math.pow(.5,h/FAST_HL))*100);return{p0:p(0),p24:p(24),h:Math.ceil(Math.max(s*T,FAST_HL*Math.log2(f/.005)))}};
 return{s:['chest','quads'].map(m=>sim(1-Math.pow(1-D_SET*tf,10),m)),r:[3,5,10].map(km=>[km,sim(runFat(runLoad({id:'~',finished:now,run:{km}})),'quads').p0])}}
/* Крок 3 (12.12.2026): «Як м'язи?» — твоя оцінка 0–10 перед програмою (шкала відновлення PRS: 0 — втомлені,
   10 — відновлені; формулювання — Daiver 16.12.2026) для головних м'язів програми. Діє сьогодні, доки не збережеш тренування (п.108: і під час програми — підсвічена).
   Відсоток м'яза = половина оцінки застосунку + половина твоєї (оцінка × 10). Відповіді зберігаються лише на телефоні
   (gym2.feelLog) — для самоналаштування (крок 4). */
function feelGet(){const f=LSobj('gym2.feel');if(f.d!==dk(Date.now())||!f.m||typeof f.m!=='object'||Array.isArray(f.m))return null;if(!f.ks||typeof f.ks!=='object')f.ks={};
 if(hist.some(w=>w.finished>f.t))return null;return f}   // п.108 (Daiver 17.12.2026): оцінка тримається до завершення програми, а не до її початку
function feelSet(k,v){const now=Date.now(),M=dayMain(k),R0=recovery(now),f=feelGet()||{d:dk(now),m:{},ks:{},t0:now};
 M.forEach(m=>f.m[m]=v);f.ks[k]=v;f.t=now;LS.set('gym2.feel',f);
 const L=LSlist('gym2.feelLog'),e={t:now,k,v,m:Object.fromEntries(M.map(m=>[m,R0[m].p])),c:calSnap()};
 // передумав (та сама програма, ще до тренування) — виправляємо ту відповідь, а не додаємо нову; час, оцінку застосунку
 // й стан налаштування лишаємо першими. Шукаємо серед усіх відповідей цього ранку (A→3, B→5, A→6 — один запис A).
 const i=L.findIndex(x=>x.k===k&&x.t>=(f.t0||now)&&dk(x.t)===dk(now));
 if(i>=0)L[i]=Object.assign({},L[i],{v});else L.push(e);
 LS.set('gym2.feelLog',L.slice(-300));CAL=null;REC=null}
const rec=()=>{const f=feelGet(),fk=f?f.t:0;if(!REC||Date.now()-REC.t>6e4||REC.fk!==fk){const r=recovery();
  if(f)Object.entries(f.m).forEach(([m,v])=>{if(r[m])r[m]=Object.assign({},r[m],{model:r[m].p,p:Math.round((r[m].p+v*10)/2),felt:v})});REC={t:Date.now(),r,fk}}return REC.r};  // fk: оцінка змінилась чи перестала діяти — перерахувати одразу
// шкала з відсотками 0·25·50·75·100 % (рішення Daiver 14.12.2026: п'ять кнопок, без цифр 0–10; як «груди 88 %»);
// усередині — як раніше 0–10: кнопка i (1–5) → (i−1)·2,5
const F5V=i=>(i-1)*2.5,F5=v=>Math.min(5,Math.max(1,Math.round(v/2.5)+1)),F5P=i=>(i-1)*25;
function feelRow(k){if(!DAYS[k])return'';const M=dayMain(k),f=feelGet(),v=f&&f.ks&&f.ks[k]!=null?F5(f.ks[k]):null;
 return`<div class="feel"><div class="tag">Як почуваються м’язи — <b>${M.map(m=>esc(MN[m])).join(', ')}</b>?${v!=null?` <span class="fv">Твоя оцінка ${F5P(v)}% — враховано</span>`:' <span class="fo">(необов’язково)</span>'}</div><div class="fsc f5">${[1,2,3,4,5].map(i=>`<button data-feel="${k}|${i}" aria-pressed="${v===i}" aria-label="${F5P(i)} відсотків">${F5P(i)}%</button>`).join('')}</div><div class="fends"><span>0% — втомлені</span><span>100% — відновлені</span></div></div>`}
const RD_HEAVY=85,RD_MOD=65;  // пороги: 85+ — можна важко, 65–84 — помірно, нижче 65 — краще інші м'язи
const rcls=p=>p<RD_MOD?'r0':p<RD_HEAVY?'r1':'r2',rcol=p=>p<RD_MOD?'var(--hot)':p<RD_HEAVY?'var(--amb)':'var(--neo2)';
const dayPr=d=>d==='R'?['quads','calves','hamstrings','glutes']:[...new Set(Object.keys(DAYS[d].x).flatMap(e=>EX[e].pr))];
// головні м'язи програми — ті, на які припадає хоча б чверть підходів (крок 2, 12.12.2026); для бігу — квадрицепс і литки.
const dayMain=d=>{if(d==='R')return EX.run.pr;const c={},x=DAYS[d].x,n=Object.values(x).reduce((a,b)=>a+b,0);
 Object.entries(x).forEach(([e,k])=>EX[e].pr.forEach(m=>c[m]=(c[m]||0)+k));const M=Object.keys(c).filter(m=>c[m]>=n/4);return M.length?M:dayPr(d)};
// пункт 57 (рішення Daiver 15.12.2026): готовність програми — за найвтомленішим з УСІХ м'язів, що показані в її картці:
// головні — як є, другорядні (основні м'язи окремих вправ, напр. литки чи сідниці в «Груди, руки») — з поблажкою:
// їхня втома рахується наполовину (литки 35 % → 68 %). Тож дуже втомлений другорядний м'яз не дає «100 %», а м'язи,
// що є в кожній програмі, не роблять усі програми однаково «червоними».
const SEC_K=.5;
const dayEff=d=>{const R=rec(),M=new Set(dayMain(d));return[...new Set([...M,...dayPr(d)])].filter(m=>R[m]).map(m=>({m,p:M.has(m)?R[m].p:Math.round(100-(100-R[m].p)*SEC_K)}))};
// м'яз, що «стримує» програму (показується в картці), і готовність програми
const dayWeak=d=>dayEff(d).reduce((a,b)=>b.p<a.p?b:a).m;
const dayRead=d=>Math.min(...dayEff(d).map(x=>x.p));
// Крок 2 (12.12.2026): порада програми — за чергою (що давно не робив), але лише якщо м'язи готові. Перша за чергою
// з 85 %+ («можна важко»); якщо такої немає — перша з 65 %+ («помірно»); якщо всі нижче 65 % — найготовіша й порада
// відпочити. why: 'order' — як за чергою; 'skip' — пропущено неготові; 'rest' — усі ще відновлюються.
function recDay(){const q=mypStr().sort((a,b)=>lastDay(a)-lastDay(b)),p=Object.fromEntries(q.map(k=>[k,dayRead(k)]));   // п.89: силові з «Моїх програм»
 if(!q.length)return{k:'F',why:'order',first:null,p};   // жодної силової програми — лише «Вільна»
 const k=q.find(k=>p[k]>=RD_HEAVY)||q.find(k=>p[k]>=RD_MOD);
 if(k)return{k,why:k===q[0]?'order':'skip',first:q[0],p};
 return{k:q.slice().sort((a,b)=>p[b]-p[a])[0],why:'rest',first:q[0],p}}
function recNote(r){if(!r||r.why==='order'||!r.first)return'';const f=r.first,m=dayWeak(f);
 return r.why==='skip'?`<div class="tag recwhy">За чергою — «${esc(DAYS[f].n)}», але м’язи ще не готові: ${esc(MN[m])} — ${r.p[f]} %. Тому радимо «${esc(DAYS[r.k].n)}» — ${r.p[r.k]} %.</div>`
  :`<div class="tag recwhy r0">Усі програми ще відновлюються (нижче 65 %). Краще відпочити або зробити легше: менше підходів чи легша гиря. Найготовіша — «${esc(DAYS[r.k].n)}», ${r.p[r.k]} %.</div>`}
const rchips=ms=>{const R=rec();return`<div class="mchips">${ms.slice().sort((a,b)=>R[a].p-R[b].p).map(m=>`<span class="mc ${rcls(R[m].p)}">${MN[m]} ${R[m].p}%</span>`).join('')}</div>`};
const rbar=(p,m)=>`<div class="rd"><span>готовність м'язів${m&&p<100?` · <b>${MN[m]}</b>`:''}${m&&rec()[m]&&rec()[m].felt!=null?' · з твоєю оцінкою':''}</span><div class="t"><i style="width:${p}%;background:${rcol(p)};box-shadow:0 0 8px ${rcol(p)}"></i></div><b style="color:${rcol(p)};font-family:Oswald,sans-serif;font-size:16px">${p}%</b></div>`;
// пункт 67 (рішення Daiver): під час програми попередження про втому не показується — втому видно на головній перед вибором програми
function ringSvg(v,max,col,mid=''){const C=2*Math.PI*26,f=Math.min(1,v/max);return`<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="26" fill="none" stroke="var(--line)" stroke-width="7"/><circle cx="32" cy="32" r="26" fill="none" stroke="${col}" stroke-width="7" stroke-linecap="round" stroke-dasharray="${C}" stroke-dashoffset="${C*(1-f)}" transform="rotate(-90 32 32)" style="filter:drop-shadow(0 0 4px ${col})"/>${max>0&&v>max?`<circle cx="32" cy="32" r="26" fill="none" stroke="#ffd166" stroke-width="7" stroke-linecap="round" stroke-dasharray="${C}" stroke-dashoffset="${C*(1-Math.min(1,(v-max)/max))}" transform="rotate(-90 32 32)" style="filter:drop-shadow(0 0 5px #ffd166)"/>`:''}${mid}</svg>`}

