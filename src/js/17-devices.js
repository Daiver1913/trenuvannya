/* ---------- devices ---------- */
// Пункт 26 (13.12.2026, попередній показ): годинник через Health Connect (PLAT.health, лише читання) і нагрудний
// пульсометр по Bluetooth (PLAT.hrm). Усе читається й зберігається лише на телефоні, нікуди не передається.
// gym2.watch — налаштування годинника {on, at (остання синхронізація), use: що читати, granted, skip: відхилені пробіжки}
// gym2.wdata — зведення з годинника {sleep, rest, day, week, runs, apps}; gym2.devs — запам'ятований пульсометр {bt:{id,name}}
let BT={con:null,bpm:null,st:'off',name:'',id:''};   // st: off — не під'єднано, conn — під'єдную, on — є пульс, lost — зв'язок зник
const isOP=w=>w.src==='hc'&&/ohealth|oneplus/i.test(w.app||'');
const HEART='<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" stroke="currentColor" stroke-width="2" fill="none" stroke-linejoin="round"/>';
// що читати з годинника: ключ, назва, типи Health Connect, навіщо
const WUSE=[['hr','Пульс і калорії на тренуванні й пробіжці',['HeartRate','ActiveCaloriesBurned'],'точніші калорії, пульсові зони, аналіз програми'],
 ['runs','Пробіжки з годинника',['ExerciseSession','Distance'],'дистанція й час без ручного введення'],
 ['sleep','Сон',['SleepSession'],'скільки спав минулої ночі — для відновлення'],
 ['rest','Пульс у спокої вранці',['RestingHeartRate'],'чи відпочив організм — для відновлення'],
 ['day','Кроки й калорії за день',['Steps','TotalCaloriesBurned'],'активність поза тренуваннями — у Статистиці'],
 ['walk','Ходьба',['ExerciseSession','Distance'],'прогулянки окремо від бігу й силових — на екрані «Тренування» та в Історії']];   // п.99: за замовчуванням вимкнено
const wTypes=k=>(WUSE.find(x=>x[0]===k)||[,,[]])[2];
const wCfg=()=>{const o=LSobj('gym2.watch');return{on:!!o.on,at:+o.at||0,err:o.err||'',granted:Array.isArray(o.granted)?o.granted:[],skip:Array.isArray(o.skip)?o.skip:[],
 use:Object.assign({hr:true,runs:true,sleep:true,rest:true,day:true,walk:false},o.use&&typeof o.use==='object'?o.use:{})}};
const wSet=p=>{const w=Object.assign(wCfg(),p);LS.set('gym2.watch',w);return w};
const wD=()=>{const D=LSobj('gym2.wdata');for(const k of ['runs','week'])if(k in D)D[k]=Array.isArray(D[k])?D[k].filter(x=>x&&typeof x==='object'):[];if('apps' in D&&!Array.isArray(D.apps))D.apps=[];return D};
const DEVS=()=>{const d=LSobj('gym2.devs');if('bt' in d&&!(d.bt&&typeof d.bt==='object'))delete d.bt;return d};
const nUA=v=>Math.round(v).toLocaleString('uk-UA'),kmUA=v=>(+v||0).toLocaleString('uk-UA',{minimumFractionDigits:1,maximumFractionDigits:2});
const wWhen=t=>{if(!t)return'—';const d=ago(t),hm=new Date(t).toLocaleTimeString('uk-UA',{hour:'2-digit',minute:'2-digit'});return(d==='сьогодні'||d==='вчора'?d:fmtD(t))+' о '+hm};
const wName=()=>(wD().apps||[]).some(a=>/ohealth|oneplus/i.test(a))?'OnePlus Watch':'Годинник';
// сума за проміжок [a,b]: запис, що виходить за межі, рахується частково
const sumIn=(R,a,b,f='kcal')=>(R||[]).reduce((s,x)=>{const o=Math.min(x.e,b)-Math.max(x.s,a);return o>0?s+(+x[f]||0)*Math.min(1,o/Math.max(1,x.e-x.s)):s},0);
const hrOk=R=>(R||[]).filter(x=>isFinite(x.t)&&x.bpm>30&&x.bpm<250).sort((a,b)=>a.t-b.t);
const hrStat=H=>H.length<3?null:{avg:Math.round(H.reduce((a,x)=>a+ +x.bpm,0)/H.length),max:Math.round(Math.max(...H.map(x=>+x.bpm)))};
// пробіжка з годинника вже є в історії (той самий день, як і в імпорті з файлу) або від неї відмовились
const wDup=r=>wCfg().skip.includes(r.s)||hist.some(h=>h.id==='h'+r.s||(wKind(h)==='run'&&dk(h.started||h.finished)===dk(r.s)));
const wRunsNew=()=>{const u=wCfg();return u.on&&u.use.runs?(wD().runs||[]).filter(r=>!wDup(r)&&Date.now()-r.e<3*864e5):[]};
const wRedraw=()=>{if(S.open==='add')renderAdd();else if(!S.open)render()};

/* --- читання Health Connect (без плагіна нічого не робить) --- */
async function wSync(manual){const u=wCfg();if(!u.on||!PLAT.health.can())return false;if(wSync.p)return wSync.p;
 wSync.p=(async()=>{try{const g=await PLAT.health.permissions(),now=Date.now(),t0=day0(now),old=wD(),apps=new Set(old.apps||[]),D={};
   const has=k=>u.use[k]&&wTypes(k).some(t=>g.includes(t)),rd=async(t,a,b)=>{if(!g.includes(t))return[];const r=await PLAT.health.read(t,a,b);r.forEach(x=>{if(x&&typeof x.app==='string'&&x.app)apps.add(x.app.slice(0,40))});return r};
   if(has('sleep')){const r=(await rd('SleepSession',now-36*36e5,now)).filter(x=>x.e>x.s).sort((a,b)=>b.e-a.e)[0];if(r)D.sleep={s:r.s,e:r.e}}
   if(has('rest')){const r=(await rd('RestingHeartRate',t0-30*864e5,now)).filter(x=>x.bpm>25&&x.bpm<150),td=r.filter(x=>x.t>=t0).sort((a,b)=>b.t-a.t)[0],pv=r.filter(x=>x.t<t0).map(x=>+x.bpm).sort((a,b)=>a-b);
    if(td)D.rest={bpm:Math.round(td.bpm),t:td.t,base:pv.length>=5?Math.round(pv[pv.length>>1]):null}}   // звичний — медіана за 30 днів (від 5 ранків)
   if(has('day')){const st=await rd('Steps',t0-6*864e5,now),kc=await rd('TotalCaloriesBurned',t0,now),ak=await rd('ActiveCaloriesBurned',t0,now),by={};
    st.forEach(x=>{const k=dk(x.s);by[k]=(by[k]||0)+(+x.n||0)});
    D.week=[...Array(7)].map((_,i)=>{const d=new Date(t0);d.setDate(d.getDate()-6+i);const k=dk(d.getTime());return{d:k,n:Math.round(by[k]||0)}});
    D.day={d:dk(now),steps:Math.round(by[dk(now)]||0),kcal:Math.round(sumIn(kc,t0,now)),akcal:Math.round(sumIn(ak,t0,now))}}
   if(has('runs')){const ses=(await rd('ExerciseSession',t0-2*864e5,now)).filter(r=>r.e-r.s>=12e4&&hcIsRun(r)),fresh=ses.filter(r=>!wDup(r));D.runs=[];
    if(fresh.length){const dist=await rd('Distance',t0-2*864e5-36e5,now);
     for(const r of fresh){const by={};dist.forEach(d=>{if(d.s>=r.s-6e4&&d.e<=r.e+6e4)by[d.app||'']=(by[d.app||'']||0)+(+d.m||0)});
      const o={s:r.s,e:r.e,t:r.t,title:String(r.title||'').slice(0,60),app:String(r.app||'').slice(0,40),km:Math.round(Math.max(0,...Object.values(by))/10)/100};
      if(u.use.hr){const h=hrStat(hrOk(await rd('HeartRate',r.s,r.e)));if(h){o.hr=h.avg;o.hrmax=h.max}const k=sumIn(await rd('ActiveCaloriesBurned',r.s-6e4,r.e+6e4),r.s,r.e);if(k>0)o.kcal=Math.round(k)}
      if(o.km>0)D.runs.push(o)}}}
   if(has('walk')){const ses=(await rd('ExerciseSession',t0-2*864e5,now)).filter(r=>r.e-r.s>=12e4&&whWalk(r));
    if(ses.length){const dist=await rd('Distance',t0-2*864e5-36e5,now),ak=await rd('ActiveCaloriesBurned',t0-2*864e5-36e5,now);walksAdd(ses.map(r=>walkRec(r,dist,ak)))}}
   D.apps=[...apps];D.at=now;LS.set('gym2.wdata',D);wSet({at:now,granted:g,err:''});
   // пульс для силових за 3 дні, до яких годинник передав його пізніше
   if(has('hr'))for(const x of hist.filter(x=>!x.run&&x.src!=='hc'&&!x.hr&&x.finished<=now&&now-x.finished<3*864e5))await wAttach(x);
   return true}
  catch(e){wSet({err:(e&&e.message)||'помилка'});if(manual)toast('Не вдалося прочитати Health Connect: '+((e&&e.message)||'помилка'),5000);return false}
  finally{wSync.p=null}})();
 const r=await wSync.p;wRedraw();return r}
// пульс і калорії з годинника для записаного тренування (силового чи пробіжки, введеної вручну)
async function wAttach(w){const u=wCfg();if(!u.on||!u.use.hr||!PLAT.health.can())return null;
 try{const g=await PLAT.health.permissions();if(!g.includes('HeartRate'))return null;const a=w.started,b=w.finished,H=hrOk(await PLAT.health.read('HeartRate',a,b)).filter(x=>x.t>=a&&x.t<=b),h=hrStat(H);if(!h)return null;
  const kc=g.includes('ActiveCaloriesBurned')?sumIn(await PLAT.health.read('ActiveCaloriesBurned',a-6e4,b+6e4),a,b):0,x=JSON.parse(JSON.stringify(hist.find(h=>h.id===w.id)||w));   // з історії: там уже може бути відповідь «Наскільки важко?»
  if(x.run){if(!x.run.hr)x.run.hr=h.avg;x.run.hrmax=h.max}
  else{const ser=[];let lt=-1e9;H.forEach(p=>{const t=Math.round((p.t-a)/1000);if(t-lt>=10){ser.push(t,Math.round(p.bpm));lt=t}});x.hr=ser}   // не частіше ніж раз на 10 с
  if(kc>0)x.wkcal=Math.round(kc);return(await saveW(x))?x:null}catch(e){return null}}
const wHas=w=>w.wkcal!=null||!!(w.run&&w.run.hrmax)||(Array.isArray(w.hr)&&w.hr.length>0);
function wHrOf(w){if(w.run)return w.run.hr?{avg:+w.run.hr,max:+w.run.hrmax||null}:null;const P=hrPairs(w);return P.length?{avg:Math.round(P.reduce((a,p)=>a+p[1],0)/P.length),max:Math.max(...P.map(p=>p[1]))}:null}
// екран «Зроблено»: картка з годинника; дані підтягуються після збереження
function wDoneSlot(w){const u=wCfg();return wHas(w)||(u.on&&u.use.hr&&PLAT.health.can())?'<div id="wdone"></div>':''}
async function wDoneFill(w){const el=()=>document.getElementById('wdone');if(!el())return;
 const show=x=>{const e=el();if(!e)return;const h=wHrOf(x),k=x.wkcal;if(x.run&&k!=null){const kc=document.querySelector('#runtime .kc');if(kc)kc.remove()}   // одне число калорій: з годинника
  e.innerHTML=`<div class="glass pad dvdone"><div class="hs"><h3 style="margin:0">З годинника</h3><span class="devchip ok">${esc(x.app&&!/ohealth|oneplus/i.test(x.app)?x.app:wName())}</span></div><div class="kpi" style="margin-top:12px">${h?`<div class="glass"><div class="tag">Пульс</div><div class="num" style="color:var(--neo)">${esc(h.avg)}<small>сер.</small></div>${h.max?`<div class="tag" style="font-size:11px">макс ${esc(h.max)}</div>`:''}</div>`:''}${k!=null?`<div class="glass"><div class="tag">Калорії</div><div class="num" style="color:var(--neo2)">${nUA(k)}<small>ккал</small></div><div class="tag" style="font-size:11px">активні, за годинником</div></div>`:''}</div><div class="tag" style="margin-top:8px">Дані з Health Connect — лише на цьому телефоні.</div></div>`};
 if(wHas(w)){show(w);return}
 el().innerHTML='<div class="tag dvwait">Підтягую пульс з годинника…</div>';const x=await wAttach(w);
 if(x){show(x);const fi=document.getElementById('finins');if(fi&&!x.run){const a=insights(x,null,prevSame(x));fi.innerHTML=insMus(a,true)+insCard(x,a,true)}return}
 const e=el();if(e)e.innerHTML='<div class="glass pad dvdone"><div class="tag">Годинник ще не передав пульс у Health Connect (OHealth синхронізує із затримкою). Підтягну сам, коли дані з’являться.</div></div>'}

/* --- як дані видно в застосунку --- */
// головний екран: сон і пульс у спокої (у відсоток відновлення поки не входять — це крок 6 алгоритму)
function wNight(){const u=wCfg();if(!u.on)return'';const D=wD(),t0=day0(Date.now()),sl=u.use.sleep&&D.sleep&&D.sleep.e>=t0-6*36e5?D.sleep:null,rs=u.use.rest&&D.rest&&D.rest.t>=t0?D.rest:null;if(!sl&&!rs)return'';
 const d=rs&&rs.base?rs.bpm-rs.base:null,dc=d==null?'':d>=3?'var(--amb)':d<=-2?'var(--neo2)':'var(--mute)';
 return`<div class="glass dvnight"><span class="dvmoon" aria-hidden="true">☾</span><div><div>${sl?`Сон <b>${fmtDur((sl.e-sl.s)/1000)}</b>`:''}${sl&&rs?' · ':''}${rs?`Пульс у спокої <b>${esc(rs.bpm)}</b>${d!=null?` <span style="color:${dc}">(${d>0?'+':d<0?'−':'±'}${Math.abs(d)} від звичного)</span>`:''}`:''}</div><div class="tag">з годинника · у відсоток відновлення поки не входить</div></div></div>`}
// пропозиція додати пробіжку з годинника одним дотиком
function wRunOffer(sess){const r=wRunsNew()[0];if(!r)return'';
 return`<div class="glass pad dvrun"><div class="devh"><i class="devi" style="color:var(--neo2);background:color-mix(in srgb,var(--neo2) 12%,transparent)"><svg viewBox="0 0 24 24">${ICON.dev}</svg></i><div><b>Пробіжка з годинника: ${kmUA(r.km)} км · ${fmtT((r.e-r.s)/1000)} — додати?</b><div class="tag">${wWhen(r.s)}${r.hr?' · пульс '+esc(r.hr):''}${r.kcal?' · '+nUA(r.kcal)+' ккал':''}${sess?' · без ручного введення':''}</div></div></div>
 <div class="dvrb"><button class="neo-btn" data-wrun="${esc(r.s)}" style="background:linear-gradient(135deg,var(--neo2),#18c6a0)">+ ДОДАТИ</button><button class="ghost" data-wrunno="${esc(r.s)}">Ні</button></div></div>`}
async function wAddRun(s){const r=(wD().runs||[]).find(x=>x.s===+s);if(!r||wDup(r))return;const w0=hcWork(r);if(r.hrmax)w0.run.hrmax=r.hrmax;if(r.kcal)w0.wkcal=r.kcal;const w=SAN([w0]).workouts[0];if(!w)return;   // чистка, як для копії
 if(!(await saveW(w)))return;if(S.sess&&S.sess.day==='R'){S.sess=null;saveSess()}S.saved={id:w.id,orig:null};S.open=null;wakeSync();doneScreen(w,[])}
// п.53: перенести всю історію з годинника — лише біг і силові, без ходьби; дубль — тренування, що перетинається за часом
// з уже записаним (своїм чи імпортованим). Читає Health Connect вікнами по 30 днів від сьогодні назад; усе лишається на телефоні.
const WH_GYM=[70,81,13],WH_RE=/силов|strength|weight|гантел|гир|kettlebell/i,WH_TYPES=['History','ExerciseSession','Distance','HeartRate','ActiveCaloriesBurned'];
const whWalk=r=>HC_WALK.includes(r.t)||/ходьб|walk|прогулян|пішк|похід/i.test(r.title||''),whKeep=r=>!whWalk(r)&&(hcIsRun(r)||WH_GYM.includes(r.t)||WH_RE.test(r.title||''));
const whOv=(a,b)=>Math.min(a.e,b.e)>Math.max(a.s,b.s);
// п.99 (Daiver, 17.12.2026): ходьба з годинника — окремий показник, вмикається в «Пристроях», «Налаштуваннях» і на знайомстві
// (за замовчуванням вимкнено). Зберігається окремим списком gym2.walks [{s,e,km,kcal,app}], не в історії тренувань — тож не
// впливає на план «силові / біг», лічильники тижня, серії й відновлення. Вимкнено — не читається й не показується.
const walkOn=()=>{const u=wCfg();return u.on&&!!u.use.walk};
const walkSan=a=>(Array.isArray(a)?a:[]).filter(x=>x&&typeof x==='object'&&+x.s>946684800000&&+x.e>+x.s&&+x.e-+x.s<864e5).map(x=>{const o={s:+x.s,e:+x.e},km=+x.km,k=+x.kcal;
 if(km>0&&km<300)o.km=Math.round(km*100)/100;if(k>0&&k<10000)o.kcal=Math.round(k);if(typeof x.app==='string'&&x.app)o.app=x.app.replace(/[<>`\u0000-\u001f]/g,'').slice(0,40);return o});
const walksAll=()=>walkSan(LSlist('gym2.walks'));
function walksAdd(a){const m=new Map(walksAll().map(x=>[x.s,x]));let n=0;walkSan(a).forEach(x=>{if(!m.has(x.s))n++;m.set(x.s,x)});LS.set('gym2.walks',[...m.values()].sort((x,y)=>x.s-y.s).slice(-3000));return n}
// одна прогулянка з Health Connect: дистанція — найбільша з програм-джерел (як у бігу), калорії — активні за час прогулянки
const walkRec=(r,dist,ak)=>{const by={};(dist||[]).forEach(d=>{if(d.s>=r.s-6e4&&d.e<=r.e+6e4)by[d.app||'']=(by[d.app||'']||0)+(+d.m||0)});
 return{s:r.s,e:r.e,app:String(r.app||'').slice(0,40),km:Math.round(Math.max(0,...Object.values(by))/10)/100,kcal:Math.round(sumIn(ak,r.s,r.e))}};
const walkMin=x=>Math.round((x.e-x.s)/6e4);
const walkSum=(a,b)=>{const L=walksAll().filter(x=>x.s>=a&&x.s<b);return{n:L.length,km:L.reduce((t,x)=>t+(x.km||0),0),min:L.reduce((t,x)=>t+walkMin(x),0),kcal:L.reduce((t,x)=>t+(x.kcal||0),0)}};
// Статистика: ходьба за тиждень і місяць
function walkCard(now=Date.now()){if(!walkOn())return'';const d=new Date(now),m0=new Date(d.getFullYear(),d.getMonth(),1).getTime(),W=walkSum(weekStart(now),Infinity),M=walkSum(m0,Infinity);
 const col=(t,x)=>`<div><div class="tag">${t}</div><div class="num" style="color:var(--neo2)">${kmUA(x.km)}<small>км</small></div><div class="tag">${x.n} ${pl(x.n,'прогулянка','прогулянки','прогулянок')} · ${x.min} хв${x.kcal?' · '+nUA(x.kcal)+' ккал':''}</div></div>`;
 return`<div class="glass pad wlk"><div class="hs"><h3 style="margin:0">Ходьба</h3><span class="tag">з годинника</span></div><div class="dvdg">${col('Цей тиждень',W)}${col('Цей місяць',M)}</div>${!walksAll().length?'<div class="tag" style="margin-top:8px">Прогулянок поки немає: вони з’являться після оновлення з годинника.</div>':''}</div>`}
// Історія: останні прогулянки окремим блоком
function walkHist(){if(!walkOn())return'';const L=walksAll().slice(-20).reverse();if(!L.length)return'';
 return`<h3 style="margin-top:22px">Ходьба</h3><div class="glass wlkl">${L.map(x=>`<div class="wlkr"><span>${fmtD(x.s)}</span><b>${x.km?kmUA(x.km)+' км':'—'}</b><span class="tag">${walkMin(x)} хв${x.kcal?' · '+nUA(x.kcal)+' ккал':''}</span></div>`).join('')}</div>`}
async function wHistImport(){if(S.wh&&S.wh.st==='run')return;const u=wCfg();if(!u.on||!PLAT.health.can())return;
 const W=S.wh={st:'run',msg:'Питаю дозвіл Health Connect…'};wRedraw();const step=m=>{W.msg=m;if(S.wh===W)wRedraw()};
 try{let g=await PLAT.health.permissions();const need=WH_TYPES.filter(t=>!g.includes(t));
  if(need.length){try{await PLAT.health.request(need)}catch(e){}g=await PLAT.health.permissions()}
  if(!g.includes('ExerciseSession'))throw Error('Немає дозволу читати тренування. Дозволь «Kresavo» в Health Connect і спробуй ще.');
  const all=g.includes('History'),now=Date.now(),M=30*864e5,rd=(t,a,b)=>g.includes(t)?PLAT.health.read(t,a,b):Promise.resolve([]);
  const mine=hist.map(h=>({s:+h.started||+h.finished,e:+h.finished||+h.started})).filter(x=>x.e>=x.s),skip=new Set(u.skip),got=[],walks=[];let dup=0,empty=0,old=now;
  for(let i=0;i<(all?120:1);i++){const b=now-i*M,a=b-M;step('Читаю '+fmtD(a)+' — '+fmtD(b)+'… знайдено '+got.length);
   const ses=(await rd('ExerciseSession',a,b)).filter(r=>r.s>=a&&r.s<b);if(!ses.length){if(++empty>=12)break;continue}empty=0;
   const keep=ses.filter(r=>r.e-r.s>=12e4&&whKeep(r)),wk=u.use.walk?ses.filter(r=>r.e-r.s>=12e4&&whWalk(r)):[];if(!keep.length&&!wk.length)continue;
   const dist=keep.some(hcIsRun)||wk.length?await rd('Distance',a-36e5,b+36e5):[],ak=await rd('ActiveCaloriesBurned',a-36e5,b+36e5);
   wk.forEach(r=>walks.push(walkRec(r,dist,ak)));   // п.99: ходьба — окремим списком
   for(const r of keep){const o={s:r.s,e:r.e,t:r.t,title:String(r.title||'').slice(0,60),app:String(r.app||'').slice(0,40)};
    if(skip.has(r.s)||hist.some(h=>h.id==='h'+r.s)||mine.some(m=>whOv(m,o))){dup++;continue}
    if(hcIsRun(r)){const by={};dist.forEach(d=>{if(d.s>=r.s-6e4&&d.e<=r.e+6e4)by[d.app||'']=(by[d.app||'']||0)+(+d.m||0)});o.km=Math.round(Math.max(0,...Object.values(by))/10)/100}
    const H=hrOk(await rd('HeartRate',r.s,r.e)).filter(x=>x.t>=r.s&&x.t<=r.e),h=hrStat(H);if(h){o.hr=h.avg;o.hrmax=h.max;if(!hcIsRun(r)){const ser=[];let lt=-1e9;H.forEach(p=>{const t=Math.round((p.t-r.s)/1000);if(t-lt>=60){ser.push(t,Math.round(p.bpm));lt=t}});o.ser=ser}}   // силові: пульс раз на хвилину — щоб не роздувати сховище
    const k=sumIn(ak,r.s,r.e);if(k>0)o.kcal=Math.round(k);
    const j=got.findIndex(x=>whOv(x,o));if(j<0){got.push(o);old=Math.min(old,o.s);continue}dup++;   // той самий запис з двох програм — лишаю довший (біг — з більшою дистанцією)
    const x=got[j],better=hcIsRun(o)?(o.km||0)>(x.km||0):(o.e-o.s)>(x.e-x.s);if(better)got[j]=o}}
  const ws=SAN(got.sort((a,b)=>a.s-b.s).map(r=>{const w=hcWork(r);if(w.run){if(r.hrmax)w.run.hrmax=r.hrmax}else if(r.ser)w.hr=r.ser;if(r.kcal)w.wkcal=r.kcal;return w})).workouts;   // чистка, як для копії
  step('Додаю '+ws.length+' тренувань…');const ok=ws.length?await addMany(ws,n=>step('Додаю… '+n+' з '+ws.length)):0;if(ok===null)throw Error(FULL);
  const nw=walks.length?walksAdd(walks):0;
  if(S.wh===W)S.wh={st:'done',n:ok,runs:ws.filter(w=>w.run).length,gym:ws.filter(w=>!w.run).length,nw,dup,all,from:ws.length?old:0}}
 catch(e){if(S.wh===W)S.wh={st:'err',msg:(e&&e.message)||'помилка'}}wRedraw()}
function whCard(){const W=S.wh;let b;
 if(!W)b=`<button class="ghost" data-whist>⤓ Перенести історію з годинника</button><div class="tag" style="margin-top:6px">Біг і силові за весь час, що є в Health Connect. ${walkOn()?'Ходьба — окремо від тренувань (на екрані «Тренування» та в Історії)':'Ходьба не переноситься (увімкнути — «Ходьба» вище)'}; тренування, яке перетинається за часом із уже записаним, рахується один раз.</div>`;
 else if(W.st==='run')b=`<div class="tag dvwait"><b style="color:var(--neo)">${esc(W.msg)}</b> Довга історія може читатися кілька хвилин.</div>`;
 else if(W.st==='err')b=`<div class="warn r0">Не вдалося перенести історію: ${esc(W.msg)}</div><div class="dvbtns"><button class="ghost" data-whist>Спробувати ще</button><button class="ghost" data-whx>Закрити</button></div>`;
 else b=`<div class="tag"><b style="color:var(--neo2)">${W.n?`Додано тренувань: ${W.n}`:'Нових тренувань не знайдено'}</b>${W.n?` (біг — ${W.runs}, силові — ${W.gym}${W.from?'; найдавніше — '+fmtD(W.from):''})`:''}.${W.nw?` Прогулянок додано: ${W.nw}.`:''}${W.dup?` Пропущено дублів: ${W.dup}.`:''} ${W.n?'Вони вже в Історії, календарі й статистиці.':''}</div>
  ${W.all?'':'<div class="warn r1" style="margin-top:8px">Health Connect дав лише останні 30 днів: дозвіл на історію не надано. Дозволити можна в Health Connect → Дозволи застосунків → «Kresavo» → доступ до минулих даних, а тоді натиснути ще раз.</div>'}
  <div class="dvbtns"><button class="ghost" data-whx>Готово</button></div>`;
 return`<div class="dvhist"><div class="tag" style="margin:14px 0 6px"><b style="color:var(--ink)">Історія з годинника</b></div>${b}</div>`}
// Статистика: кроки й калорії за день
function wDayCard(){const u=wCfg();if(!u.on||!u.use.day)return'';const D=wD(),d=D.day;if(!d||d.d!==dk(Date.now()))return'';
 const wk=D.week||[],past=wk.filter(x=>x.d!==d.d&&x.n>0),avg=past.length?past.reduce((a,x)=>a+x.n,0)/past.length:0,mx=Math.max(1,...wk.map(x=>x.n));
 return`<div class="glass pad dvday"><div class="hs"><h3 style="margin:0">Активність за день</h3><span class="tag">з годинника</span></div>
 <div class="dvdg"><div><div class="num" style="color:var(--neo2)">${nUA(d.steps)}<small>кроків</small></div><div class="tag">сьогодні${avg?'<br>звичайно '+nUA(avg):''}</div></div><div><div class="num" style="color:var(--neo2)">${nUA(d.kcal)}<small>ккал</small></div><div class="tag">за день${d.akcal?'<br>з них активні '+nUA(d.akcal):''}</div></div>
 <div class="dvsp" aria-label="Кроки за 7 днів">${wk.map(x=>`<i style="height:${Math.max(4,x.n/mx*100)}%${x.d===d.d?';background:var(--neo2)':''}" title="${esc(x.d)}: ${nUA(x.n)}"></i>`).join('')}</div></div></div>`}

/* --- пульсометр по Bluetooth --- */
const btBpm=v=>document.querySelectorAll('.btbpm').forEach(el=>el.textContent=v);
function btRedraw(){if(S.open==='add')renderAdd();else if(!S.open)render();else document.querySelectorAll('.btchip').forEach(el=>el.outerHTML=btChip())}
const btChip=()=>BT.st==='on'?`<span class="btchip on" title="${esc(BT.name)}">♥ <b class="btbpm">${BT.bpm??'—'}</b></span>`:BT.st==='conn'?'<span class="btchip">♥ …</span>':BT.st==='lost'?'<span class="btchip lost">♥ немає зв’язку</span>':'';
// пульс наживо під час силової програми — у ряд [секунда від початку, пульс], не частіше ніж раз на 5 с
function btRec(v){const s=S.sess;if(!s||!s.ex)return;const t=Math.round((Date.now()-s.started)/1000),h=s.hr||(s.hr=[]);if(h.length&&t-h[h.length-2]<5)return;h.push(t,v);saveSess()}
async function btConnect(dv,quiet){if(!PLAT.hrm.can()){if(!quiet)toast(PLAT.native?'Bluetooth-пульсометр у цій збірці застосунку недоступний. Пульс з годинника можна отримати через Health Connect.':'Bluetooth тут недоступний. Відкрий сайт у Chrome на телефоні.',6000);return false}
 if(BT.st==='on'||BT.st==='conn')return BT.st==='on';BT.st='conn';BT.name=dv&&dv.name||'';BT.id=dv&&dv.id||'';btRedraw();
 try{BT.con=await PLAT.hrm.connect({id:BT.id,picked:(n,id)=>{BT.name=n||'Пульсометр';BT.id=id||BT.name;btRedraw()},
   gone:()=>{BT.st='lost';BT.bpm=null;BT.con=null;btRedraw()},bpm:v=>{const first=BT.bpm==null;BT.bpm=v;btBpm(v);btRec(v);if(first&&S.open==='add')renderAdd()}});
  BT.st='on';LS.set('gym2.devs',Object.assign(DEVS(),{bt:{id:BT.id,name:BT.name||'Пульсометр',at:Date.now()}}));btRedraw();return true}
 catch(e){BT.st=dv?'lost':'off';BT.con=null;btRedraw();if(e&&e.name==='NotFoundError')return false;if(!quiet)toast('Не вдалося під’єднати: '+((e&&e.message)||'помилка'),6000);return false}}
function btOff(){if(BT.con)BT.con.off();BT.con=null;BT.st='off';BT.bpm=null;btRedraw()}
function btForget(){if(BT.con)BT.con.off();BT={con:null,bpm:null,st:'off',name:'',id:''};const d=DEVS();delete d.bt;LS.set('gym2.devs',d);btRedraw()}
// на початку тренування — сам під'єднує запам'ятований пульсометр (у застосунку; на сайті браузер щоразу питає)
function btAuto(){const d=DEVS().bt;if(d&&PLAT.native&&PLAT.hrm.can()&&BT.st!=='on'&&BT.st!=='conn'){BT.st='off';btConnect(d,true)}}

/* --- екран «Пристрої» --- */
const devChip=(t,c)=>`<span class="devchip ${c}">${t}</span>`;
const wSw=(k,on,attr,sub)=>`<button class="dvsw" data-${attr}="${k}" aria-pressed="${!!on}"><span><b>${esc((WUSE.find(x=>x[0]===k)||[])[1])}</b><small>${esc(sub)}</small></span><i aria-hidden="true"></i></button>`;
function vDev(){const u=wCfg(),D=wD(),can=PLAT.health.can(),bt=DEVS().bt,op=hist.filter(isOP),last=op.length?Math.max(...op.map(w=>w.finished)):0,runs=op.filter(w=>w.run||/бег|біг|run/i.test(w.title||'')).length;
 const stale=u.on&&(u.err||Date.now()-u.at>24*36e5),rows=[];
 if(u.on)rows.push(`<div class="dvrow"><i class="devi"><svg viewBox="0 0 24 24">${ICON.dev}</svg></i><div><b>${esc(wName())}</b><div class="tag">Health Connect · синхронізовано ${wWhen(u.at)}</div></div>${stale?devChip('Немає зв’язку','wait'):devChip('Підключено','ok')}</div>`);
 else if(!can&&op.length)rows.push(`<div class="dvrow"><i class="devi"><svg viewBox="0 0 24 24">${ICON.dev}</svg></i><div><b>OnePlus Watch</b><div class="tag">з файлу експорту · останнє ${fmtD(last)}</div></div>${devChip('Дані є','ok')}</div>`);
 if(bt||BT.st!=='off')rows.push(`<div class="dvrow"><i class="devi"><svg viewBox="0 0 24 24">${HEART}</svg></i><div><b>${esc(BT.name||(bt&&bt.name)||'Пульсометр')}</b><div class="tag">пульсометр Bluetooth · ${BT.st==='on'?`пульс <b class="btbpm">${BT.bpm??'—'}</b>`:BT.st==='conn'?'під’єдную…':BT.st==='lost'?'зв’язок зник':'підключиться на початку тренування'}</div></div>${BT.st==='on'?devChip('Підключено','ok'):BT.st==='lost'?devChip('Немає зв’язку','wait'):BT.st==='conn'?devChip('Під’єдную…','wait'):devChip('Чекає тренування','off')}</div>`);
 const list=`<div class="glass pad"><div class="hs"><h3 style="margin:0">Мої пристрої</h3><span class="tag">${rows.length||'немає'}</span></div><div class="dvlist">${rows.join('')||'<div class="tag" style="padding:6px 0">Ще немає підключених пристроїв.</div>'}</div><button class="neo-btn dvadd" data-addev>＋ ДОДАТИ ПРИСТРІЙ</button></div>`;
 const toggles=`<div class="tag" style="margin:12px 0 4px">Що читати з годинника:</div><div class="dvsws">${WUSE.map(([k,,ts,why])=>wSw(k,u.use[k],'wuse',u.on&&u.use[k]&&!ts.some(t=>u.granted.includes(t))?'немає дозволу — натисни, щоб дозволити':why)).join('')}</div>`;
 const watch=`<div class="glass pad"><div class="devh"><i class="devi"><svg viewBox="0 0 24 24">${ICON.dev}</svg></i><div><h3 style="margin:0">Годинник (Health Connect)</h3><div class="tag">${u.on?esc(wName())+' · ':''}через OHealth → Health Connect</div></div>${u.on?(stale?devChip('Немає зв’язку','wait'):devChip('Підключено','ok')):!can&&op.length?devChip('Дані є','ok'):devChip('Не підключено','off')}</div>
  ${u.on?`<div class="tag" style="margin-top:10px">Остання синхронізація: <b style="color:var(--ink)">${wWhen(u.at)}</b>${u.err?` · <span style="color:var(--amb)">${esc(u.err)}</span>`:''}</div>`:can?'<div class="tag" style="margin-top:10px">Не підключено. Застосунок сам читатиме дані з Health Connect — без файлу експорту.</div>':'<div class="tag" style="margin-top:10px">Пряме підключення працює в Android-застосунку. Тут — запасний спосіб, файл експорту (нижче).</div>'}
  ${u.on?'':can?'<div style="margin-top:12px"><button class="neo-btn" data-addk="hc">ПІДКЛЮЧИТИ</button></div>':''}${toggles}
  ${u.on?`<div class="dvbtns"><button class="ghost" data-wsync>⟳ Оновити зараз</button><button class="ghost" data-wperm>Дозволи в Health Connect</button><button class="ghost" data-woff>Відключити</button></div>${whCard()}`:''}</div>`;
 const btc=bt||BT.st!=='off'?`<div class="glass pad"><div class="devh"><i class="devi"><svg viewBox="0 0 24 24">${HEART}</svg></i><div><h3 style="margin:0">Пульс наживо</h3><div class="tag">${esc(BT.name||(bt&&bt.name)||'Пульсометр')} · Bluetooth</div></div>${BT.st==='on'?devChip('Під’єднано','ok'):BT.st==='conn'?devChip('Під’єдную…','wait'):BT.st==='lost'?devChip('Немає зв’язку','wait'):devChip('Вимкнено','off')}</div>
  ${BT.st==='on'?`<div class="bpm"><b class="btbpm">${BT.bpm??'—'}</b><span>уд/хв</span></div>`:'<div class="tag" style="margin:10px 0">Застосунок запам’ятав пульсометр і сам під’єднує його на початку тренування.</div>'}
  <div class="dvbtns">${BT.st==='on'?'<button class="ghost" data-btoff>Від’єднати</button>':`<button class="ghost" data-bton ${BT.st==='conn'?'disabled':''}>Під’єднати зараз</button>`}<button class="ghost" data-btforget>Забути пристрій</button></div></div>`:'';
 const file=`<details class="glass pad dvfile"${!can||S.hc?' open':''}><summary><b>Запасний спосіб: файл експорту Health Connect</b></summary>
  <div class="devstat"><div><b>${op.length}</b><span>тренувань OnePlus Watch</span></div><div><b>${runs}</b><span>з них біг</span></div><div><b style="font-size:17px">${last?fmtD(last):'—'}</b><span>останнє</span></div></div>
  <div class="tag" style="margin-top:8px">Пробіжки, які ти записав і сам, і годинником, рахуються один раз, тому тут лише ті, яких немає в твоїх записах.</div>
  <div class="tag" style="margin-top:8px">Як оновити: у Health Connect зроби експорт даних, потім натисни нижче й обери файл. Файл читається лише на цьому телефоні.</div>
  <div style="margin-top:12px">${hcCard(1)}</div></details>`;
 return`<div class="topbar"><div class="hd">${mbtn()}<div><div class="eyebrow">ПРИСТРОЇ</div><h1 style="font-size:26px;margin-top:2px">Підключені пристрої</h1></div></div></div><div class="setw">${list}${watch}${btc}${file}</div>`}

/* --- майстер «Додати пристрій» (у #sheet) --- */
// S.add = {k:'type'|'hc'|'bt', st: крок, use: що дозволити (hc), found: знайдені (bt)}
function addOpen(k){if(S.scan){S.scan.stop();S.scan=null}S.add={k:k||'type'};S.open='add';if(k==='hc')hcStart();else if(k==='bt')btStart();else renderAdd();$('#sheet').scrollTo(0,0)}
function addBack(){const A=S.add;if(S.scan){S.scan.stop();S.scan=null}if(!A||A.k==='type'||A.st==='done'||A.st==='ok')return addClose();S.add={k:'type'};renderAdd()}
function addClose(){if(S.scan){S.scan.stop();S.scan=null}S.add=null;closeSheet()}
function renderAdd(){const A=S.add;if(!A)return;const sh=$('#sheet');sh.hidden=false;S.open='add';
 sh.innerHTML=`<div class="wrap" style="max-width:680px"><div class="bar"><button class="ghost" data-addback>‹ ${A.k==='type'?'Закрити':'Назад'}</button><div class="grow"></div></div><div class="eyebrow">ДОДАТИ ПРИСТРІЙ</div>${A.k==='hc'?addHc(A):A.k==='bt'?addBt(A):addType()}</div>`}
function addType(){const opt=(k,ic,t,s)=>`<button class="glass dvtype" data-addk="${k}"><i class="devi"><svg viewBox="0 0 24 24">${ic}</svg></i><span><b>${t}</b><small>${s}</small></span><span class="go">›</span></button>`;
 return`<h1 style="margin:4px 0 6px">Що підключаємо?</h1><div class="tag">Обери тип — далі підкажу кожен крок.</div><div class="dvtypes">
 ${opt('hc',ICON.dev,'Годинник або браслет','через Health Connect: OnePlus Watch (OHealth), Samsung, Garmin, Xiaomi та інші, що передають дані в Health Connect')}
 ${opt('bt',HEART,'Нагрудний пульсометр','по Bluetooth: Polar H10, Garmin HRM та інші зі стандартним пульсом (Heart Rate)')}</div>
 <div class="warn r1" style="margin-top:14px">Годинник OnePlus напряму по Bluetooth сторонні застосунки не підключають — лише через OHealth → Health Connect. Так працюють і інші застосунки для тренувань.</div>`}
// Health Connect: 1 — встановлено? 2 — наше пояснення й згода; 3 — системний дозвіл; 4 — готово
const HC_STEPS=['Health Connect на телефоні','Пояснення й твоя згода','Системний дозвіл','Готово'];
function hcSteps(st){const cur={check:0,none:0,why:1,sys:2,denied:2,done:4}[st]??0,bad=st==='none'||st==='denied';
 return`<ol class="dvsteps">${HC_STEPS.map((t,i)=>`<li class="${i<cur?'done':i===cur?(bad?'err':'cur'):''}"><i>${i<cur?'✓':bad&&i===cur?'!':i+1}</i><span>${t}</span></li>`).join('')}</ol>`}
async function hcStart(){const A=S.add;A.use=Object.assign({},wCfg().use);if(!PLAT.health.can()){A.st='na';renderAdd();return}A.st='check';renderAdd();
 let s='none';try{s=await PLAT.health.status()}catch(e){}if(S.add!==A)return;A.st=s==='ok'?'why':'none';A.upd=s==='update';renderAdd()}
async function hcAllow(){const A=S.add,types=[...new Set(WUSE.filter(x=>A.use[x[0]]).flatMap(x=>x[2]))];if(!types.length){toast('Обери хоча б один вид даних');return}
 A.st='sys';renderAdd();let g=[];try{g=await PLAT.health.request(types)}catch(e){}if(S.add!==A)return;
 if(!g.length){A.st='denied';renderAdd();return}wSet({on:true,use:A.use,granted:g,err:''});await wSync();if(S.add!==A)return;A.st='done';A.got=g;renderAdd()}
function addHc(A){const st=A.st;let b='';
 if(st==='na')b=`<div class="glass pad"><h3>${PLAT.native?'Health Connect недоступний':'Пряме підключення — у застосунку Android'}</h3><div class="tag">${PLAT.native?'Модуль Health Connect у цій збірці застосунку недоступний. Дані годинника можна додати з файлу експорту: «Пристрої» → «Запасний спосіб».':'На сайті Health Connect недоступний (він є лише в Android). Тут дані годинника можна додати з файлу експорту: «Пристрої» → «Запасний спосіб».'}</div><div style="margin-top:12px"><button class="ghost" data-addclose>Зрозуміло</button></div></div>`;
 else if(st==='check')b='<div class="glass pad"><div class="tag dvwait">Перевіряю, чи встановлено Health Connect…</div></div>';
 else if(st==='none')b=`<div class="glass pad"><h3>${A.upd?'Health Connect треба оновити':'Health Connect не встановлено'}</h3><div class="tag">Health Connect — безкоштовний застосунок Google: через нього OHealth передає дані годинника іншим застосункам.</div>
  <div class="dvbtns"><button class="neo-btn" data-hcinst>${A.upd?'ОНОВИТИ':'ВСТАНОВИТИ'} З GOOGLE PLAY</button><button class="ghost" data-addk="hc">Я встановив — перевірити ще раз</button></div><div class="tag" style="margin-top:8px">Відкриється сторінка в Google Play; сам застосунок нічого не завантажує.</div></div>`;
 else if(st==='why')b=`<div class="glass pad dvwhy"><h3>Дані з годинника</h3><div class="tag">Твій годинник передає дані в OHealth, а OHealth — у Health Connect на телефоні. Застосунок «Kresavo» читатиме з Health Connect лише те, що ти увімкнеш нижче.</div>
  <div class="dvsafe"><b>Дані лишаються лише на цьому телефоні.</b> Застосунок нічого не передає в інтернет, не записує в Health Connect і ні з ким не ділиться. Відкликати дозвіл можна будь-коли: Health Connect → Дозволи застосунків.</div>
  <h4 class="insh">Навіщо</h4><ul class="dvul"><li><b>Відновлення</b> — сон і пульс у спокої показують, як відпочив організм.</li><li><b>Калорії</b> — точніший підрахунок за пульсом під час тренування.</li><li><b>Пробіжки</b> — дистанція, час і пульс без ручного введення.</li></ul>
  <h4 class="insh">Що читати</h4><div class="dvsws">${WUSE.map(([k,,,why])=>wSw(k,A.use[k],'auuse',why)).join('')}</div>
  <div class="tag" style="margin-top:10px">Після «Дозволити» Android покаже вікно Health Connect — там можна ще раз вибрати, що саме дозволити. Цифри орієнтовні; застосунок не є медичним виробом.</div>
  <div class="finch"><button class="neo-btn" data-hcallow>ДОЗВОЛИТИ</button><button class="ghost" data-addclose>Не зараз</button></div></div>`;
 else if(st==='sys')b='<div class="glass pad"><div class="tag dvwait">Android показує вікно Health Connect: увімкни потрібні дані й натисни «Дозволити».</div></div>';
 else if(st==='denied')b=`<div class="glass pad"><h3>Дозволу не надано</h3><div class="tag">Нічого не читаю. Дозволити можна пізніше — тут або в Health Connect → Дозволи застосунків.</div><div class="dvbtns"><button class="ghost" data-hcallow>Спробувати ще</button><button class="ghost" data-wperm>Відкрити Health Connect</button><button class="ghost" data-addclose>Не зараз</button></div></div>`;
 else if(st==='done'){const D=wD(),f=[D.sleep&&'сон',D.rest&&'пульс у спокої',D.day&&'кроки за день',(D.runs||[]).length&&pl2((D.runs||[]).length)].filter(Boolean);
  b=`<div class="glass pad dvok"><div class="dvbig">✓</div><h2>${esc(wName())} підключено</h2><div class="tag">через OHealth → Health Connect · остання синхронізація ${wWhen(wCfg().at)}</div>${f.length?`<div class="tag" style="margin-top:8px">Вже є: ${f.join(', ')}.</div>`:''}
  <div class="warn r1" style="margin-top:12px;text-align:left">Перевір, що в OHealth увімкнено синхронізацію з Health Connect — інакше нових даних не буде.</div><div class="finch"><button class="neo-btn" data-addclose>ГОТОВО</button></div></div>`}
 return`<h1 style="margin:4px 0 10px">Годинник або браслет</h1>${hcSteps(st)}${b}`}
const pl2=n=>n+' '+pl(n,'пробіжка','пробіжки','пробіжок');
// Bluetooth: пояснення й згода → пошук → підключаю → підключено
function btStart(){const A=S.add;A.st=PLAT.hrm.can()?'why':'na';A.found=[];renderAdd()}
async function btAllow(){const A=S.add;try{await PLAT.hrm.allow()}catch(e){A.st='err';A.msg=/LOCATION/.test((e&&e.message)||'')?'На Android 11 і старіших пошук Bluetooth-пульсометра потребує доступу до геолокації, а застосунок його не запитує. Пульсометр працює на Android 12 і новіших; пульс з годинника — через Health Connect.':'Без дозволу «Пристрої поблизу» пульсометр не знайти.';renderAdd();return}
 if(PLAT.hrm.mode()==='pick'){A.st='conn';renderAdd();const ok=await btConnect(null);if(S.add!==A)return;A.st=ok?'ok':'why';renderAdd();return}btScan()}
async function btScan(){const A=S.add;A.st='scan';A.found=[];A.busy=true;renderAdd();
 try{S.scan=await PLAT.hrm.scan(d=>{if(S.add!==A||A.st!=='scan'||A.found.some(x=>x.id===d.id))return;A.found.push(d);renderAdd()})}catch(e){A.st='err';A.msg='Не вдалося почати пошук: '+((e&&e.message)||'помилка');renderAdd();return}
 clearTimeout(btScan.t);btScan.t=setTimeout(()=>{if(S.scan){S.scan.stop();S.scan=null}if(S.add===A&&A.st==='scan'){A.busy=false;renderAdd()}},20000)}
async function btPick(id){const A=S.add,d=(A.found||[]).find(x=>x.id===id);if(!d)return;if(S.scan){S.scan.stop();S.scan=null}A.st='conn';A.dev=d;renderAdd();
 if(BT.con)btOff();const ok=await btConnect(d,true);if(S.add!==A)return;A.st=ok?'ok':'err';A.msg=ok?'':'Не вдалося під’єднатися до «'+d.name+'». Перевір, що пульсометр на тобі й поруч.';renderAdd()}
function addBt(A){const st=A.st,sig=r=>{const n=r==null?2:r>-60?3:r>-75?2:1;return`<span class="dvsig" aria-label="сигнал ${n} з 3">${[1,2,3].map(i=>`<i class="${i<=n?'on':''}"></i>`).join('')}</span>`};let b='';
 if(st==='na')b=`<div class="glass pad"><div class="tag">${PLAT.native?'Bluetooth-пульсометр у цій збірці застосунку недоступний. Пульс з годинника можна отримати через Health Connect.':'Bluetooth тут недоступний. Відкрий сайт у Chrome на телефоні.'}</div><div style="margin-top:12px"><button class="ghost" data-addclose>Зрозуміло</button></div></div>`;
 else if(st==='why')b=`<div class="glass pad dvwhy"><h3>Пульс наживо по Bluetooth</h3><div class="tag">Нагрудний пульсометр передає пульс щосекунди — для точніших калорій і пульсових зон під час тренування й бігу.</div>
  <div class="dvsafe" style="margin-top:12px">${PLAT.native?'Android попросить дозвіл <b>«Пристрої поблизу»</b> — лише щоб знайти пульсометр і під’єднатися до нього. <b>Геолокацію застосунок не запитує й не визначає.</b>':'Браузер покаже вікно вибору пристрою — обери в ньому пульсометр.'} Пульс лишається на цьому телефоні й нікуди не передається.</div>
  <div class="tag" style="margin-top:8px">Надягни пульсометр (зволож ремінь — він прокидається від дотику до шкіри) і тримай телефон поруч.</div>
  <div class="finch"><button class="neo-btn" data-btallow>ДОЗВОЛИТИ Й ШУКАТИ</button><button class="ghost" data-addclose>Не зараз</button></div></div>`;
 else if(st==='scan')b=`<div class="glass pad"><div class="dvscan${A.busy?' on':''}"><i></i><i></i><i></i><b><svg viewBox="0 0 24 24">${HEART}</svg></b></div><div class="tag" style="text-align:center">${A.busy?'Шукаю пристрої…':A.found.length?'Пошук завершено.':'Нічого не знайдено. Перевір, що пульсометр на тобі.'}</div>
  ${A.found.length?`<div class="tag" style="margin:12px 0 6px">Знайдено (натисни, щоб під’єднати):</div><div class="dvfound">${A.found.map(d=>`<button class="dvrow dvpick" data-btpick="${esc(d.id)}"><i class="devi"><svg viewBox="0 0 24 24">${HEART}</svg></i><div><b>${esc(d.name)}</b><div class="tag">пульсометр</div></div>${sig(d.rssi)}</button>`).join('')}</div>`:''}
  ${A.busy?'':'<div class="dvbtns"><button class="ghost" data-btrescan>⟳ Шукати знову</button></div>'}</div>`;
 else if(st==='conn')b=`<div class="glass pad"><div class="dvscan on"><i></i><i></i><i></i><b><svg viewBox="0 0 24 24">${HEART}</svg></b></div><div class="tag dvwait" style="text-align:center">Підключаю${A.dev?' «'+esc(A.dev.name)+'»':''}…</div></div>`;
 else if(st==='ok')b=`<div class="glass pad dvok"><div class="dvbig">✓</div><h2>Підключено · пульс <span class="btbpm" style="color:var(--neo)">${BT.bpm??'—'}</span></h2><div class="tag">${esc(BT.name)}</div>
  <div class="tag" style="margin-top:10px">Запам’ятав пристрій: на початку тренування під’єднаю його сам.</div><div class="finch"><button class="neo-btn" data-addclose>ГОТОВО</button><button class="ghost" data-btforget>Забути пристрій</button></div></div>`;
 else b=`<div class="glass pad"><div class="warn r0">${esc(A.msg||'Не вдалося під’єднатися.')}</div><div class="dvbtns"><button class="ghost" data-btrescan>Спробувати ще</button><button class="ghost" data-addclose>Закрити</button></div></div>`;
 return`<h1 style="margin:4px 0 10px">Нагрудний пульсометр</h1>${b}`}
