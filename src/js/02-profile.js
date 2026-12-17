/* ---------- profile ---------- */
const PDEF={name:'',born:'',height:'',hrmax:'',sex:'',kb:[16,24,32],db:[10],plan:{s:3,r:2,km:10},rest:90,recov:1,bw:[],meas:[],goals:[],wake:'on',sig:'both',theme:'auto',fs:'n',bkr:'on',upd:'on',bk:0,bkNext:0,heq:'',lvl:'',aim:[],rmds:[],wu:5,tips:'on',wk:'mon',qod:'on'};
// профіль з пам'яті: поле не того типу (напр. {} замість списку) — типове значення, а не падіння екрана
function profFix(p){const o=Object.assign({},PDEF,p&&typeof p==='object'&&!Array.isArray(p)?p:{}),obj=v=>!!v&&typeof v==='object'&&!Array.isArray(v);
 for(const k of ['kb','db','clOk'])if(k in o&&!Array.isArray(o[k]))o[k]=Array.isArray(PDEF[k])?PDEF[k].slice():[];
 if(!['','bb','db','kb','bw','mach','band'].includes(o.heq))o.heq='';
 // п.92 знайомство: рівень, мети, обмеження, час нагадування
 if(!['','0','1','2'].includes(o.lvl))o.lvl='';delete o.lim;o.wu=[0,3,5,10].includes(+o.wu)?+o.wu:5;if(o.wuv!==1){if(!+o.wu)o.wu=5;o.wuv=1}if(Array.isArray(o.wux))o.wux=[...new Set(o.wux.filter(x=>typeof x==='string'&&/^[a-z_]{2,20}$/.test(x)))].slice(0,60);else delete o.wux;   // п.105: руханка за замовчуванням 5 хв (один раз і для наявних); свій вибір вправdelete o.cd;if(o.tips!=='off')o.tips='on';if(o.qod!=='off')o.qod='on';if(!['sun','any'].includes(o.wk))o.wk='mon';o.wkd=[0,1,2,3,4,5,6].includes(+o.wkd)?+o.wkd:1;if(!['s','l'].includes(o.fs))o.fs='n';
 {const D=[0,1,2,3,4,5,6],T=/^([01]\d|2[0-3]):[0-5]\d$/,seen=new Set();let a=Array.isArray(o.rmds)?o.rmds:[];   // нагадування (меню ☰): час, дні тижня (getDay), вмикач, тренування/біг; старе rmd (знайомство) → перше нагадування
  if(!a.length&&typeof o.rmd==='string'&&T.test(o.rmd))a=[{id:'r1',t:o.rmd,d:D.slice(),on:true,k:'tr'}];
  o.rmds=a.filter(r=>r&&typeof r==='object'&&T.test(r.t)).slice(0,10).map((r,i)=>{let id=/^[a-z0-9]{1,12}$/.test(r.id)&&!seen.has(r.id)?r.id:'r'+i+'x';seen.add(id);return{id,t:r.t,d:Array.isArray(r.d)?[...new Set(r.d.filter(x=>D.includes(x)))].sort():D.slice(),on:r.on!==false,k:r.k==='run'?'run':'tr'}});delete o.rmd}
 o.aim=Array.isArray(o.aim)?[...new Set(o.aim.filter(a=>['lose','gain','keep','str','end'].includes(a)))]:[];
 if('myp' in o){const m=mypSan(o.myp);if(m)o.myp=m;else delete o.myp}   // п.89: «Мої програми» (02b-myp.js)   // снаряд, вибраний на «Головній»
 for(const k of ['bw','meas','goals'])o[k]=Array.isArray(o[k])?o[k].filter(obj):[];
 if(!obj(o.plan))o.plan=Object.assign({},PDEF.plan);if('restEx' in o&&!obj(o.restEx))o.restEx={};
 for(const g of o.goals)if(g.t==='ex')g.e=exA(g.e);if(o.restEx)for(const k in EXA)if(Object.hasOwn(o.restEx,k)){if(!Object.hasOwn(o.restEx,EXA[k]))o.restEx[EXA[k]]=o.restEx[k];delete o.restEx[k]}
 return o}
let PROF=profFix(LSget('gym2.prof',{}));
const HOST_THEME=document.documentElement.getAttribute('data-theme');
// збільшений системний шрифт Android: WebView збільшує лише текст (textZoom), не розміри блоків. Міряємо множник,
// щоб вузькі місця (підписи вкладок) могли його компенсувати: font-size: calc(… / var(--tz))
let TZ=0;function textZoom(){if(TZ||!document.body)return;try{const t=document.createElement('span');t.textContent='0';t.style.cssText='position:absolute;left:-99px;top:0;font-size:20px';document.body.append(t);const z=parseFloat(getComputedStyle(t).fontSize)/20;t.remove();TZ=z>1.02&&z<4?z:1;document.documentElement.style.setProperty('--tz',TZ.toFixed(3))}catch(e){TZ=1}}
function applyLook(){textZoom();const r=document.documentElement,t=PROF.theme;if(t==='dark'||t==='light')r.setAttribute('data-theme',t);else if(HOST_THEME)r.setAttribute('data-theme',HOST_THEME);else r.removeAttribute('data-theme');r.classList.toggle('big',PROF.fs==='l');r.classList.toggle('small',PROF.fs==='s')}
function wakeSync(){PLAT.keepAwake(PROF.wake!=='off'&&!!S.sess&&S.sess.day!=='R'&&document.visibilityState==='visible')}
document.addEventListener('visibilitychange',()=>wakeSync());
let AC=null,AU=null,AUok=false;
function beepWav(){const R=22050,seg=[[0,.2,880],[.28,.2,880],[.56,.45,1320]],N=Math.round(R*1.05),b=new ArrayBuffer(44+N*2),v=new DataView(b),w=(o,t)=>{for(let i=0;i<t.length;i++)v.setUint8(o+i,t.charCodeAt(i))};
 w(0,'RIFF');v.setUint32(4,36+N*2,true);w(8,'WAVE');w(12,'fmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,R,true);v.setUint32(28,R*2,true);v.setUint16(32,2,true);v.setUint16(34,16,true);w(36,'data');v.setUint32(40,N*2,true);
 for(let n=0;n<N;n++){const t=n/R;let x=0;for(const[a,d,f]of seg){if(t>=a&&t<a+d){const u=t-a,env=Math.min(1,u/.01,(d-u)/.03);x+=Math.sin(2*Math.PI*f*u)*env*.8}}v.setInt16(44+n*2,Math.max(-1,Math.min(1,x))*32767,true)}
 return URL.createObjectURL(new Blob([b],{type:'audio/wav'}))}
function audioOn(){try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume()}catch(e){}
 try{if(!AU){AU=new Audio(beepWav());AU.preload='auto'}if(!AUok){AU.muted=true;const p=AU.play();if(p)p.then(()=>{AU.pause();AU.currentTime=0;AU.muted=false;AUok=true}).catch(()=>{AU.muted=false})}}catch(e){}}
function beep(){if(!AC)return false;try{const t=AC.currentTime;[0,.28,.56].forEach((d,i)=>{const o=AC.createOscillator(),g=AC.createGain();o.type='sine';o.frequency.value=i===2?1320:880;g.gain.setValueAtTime(.0001,t+d);g.gain.exponentialRampToValueAtTime(.5,t+d+.02);g.gain.exponentialRampToValueAtTime(.0001,t+d+(i===2?.45:.2));o.connect(g).connect(AC.destination);o.start(t+d);o.stop(t+d+.5)});return AC.state==='running'}catch(e){return false}}
async function playSound(){if(AU){try{AU.muted=false;AU.currentTime=0;await AU.play();return true}catch(e){}}return beep()}
async function restSignal(test){const v=PROF.sig||'both',out=[];
 if(v==='vib'||v==='both'){const r=PLAT.vibrate([250,120,250,120,400]);out.push(r===null?'вібрація не підтримується браузером':r?'вібрація ✓':'вібрацію заблоковано')}
 if(v==='snd'||v==='both'){const r=await playSound();out.push(r?'звук ✓':'звук заблоковано')}
 if(test)toast(v==='off'?'Сигнал вимкнено — обери «Звук» або «Вібрація»':'Перевірка: '+out.join(' · ')+'. Не чути? Додай гучність мультимедіа (не дзвінка). Немає вібрації? Вимкни «Не турбувати» та економію енергії.',7000)}
function LSget(k,d){return PLAT.kv.get(k,d)}
function wopt(){const kb=[...new Set((PROF.kb||[]).map(Number))].filter(x=>x>0).sort((a,b)=>a-b),dbl=[...new Set((PROF.db||[]).map(Number))].filter(x=>x>0).sort((a,b)=>a-b),pairs=[];
 kb.forEach((a,i)=>kb.slice(i).forEach(b=>pairs.push({w:a+b,k:a===b?'2×'+a:a+'+'+b,eq:a===b})));pairs.sort((x,y)=>x.w-y.w||y.eq-x.eq);
 const one=kb.map(w=>({w,k:String(w)}));
 return{bw:[{w:0,k:'власна вага'}],db:dbl.length?dbl.map(w=>({w,k:w+' гантеля'})):[{w:10,k:'10 гантеля'}],kb:one.length?one:[{w:16,k:'16'}],kb2:[...pairs,...one]}}
const KBI='<path d="M8.2 8.4a3.8 3.8 0 1 1 7.6 0h-1.8a2 2 0 1 0-4 0z"/><circle cx="12" cy="14.6" r="5.6"/>';
const EQN={bw:['Власна вага','<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="4.5" r="2.3" fill="currentColor" stroke="none"/><path d="M12 8v7m0 0-3.5 6.5M12 15l3.5 6.5M6 10.5l6 1 6-1"/></svg>'],
 kb:['Гиря',`<svg viewBox="0 0 24 24" fill="currentColor">${KBI}</svg>`],
 kb2:['Дві гирі',`<svg viewBox="0 0 24 24" fill="currentColor"><g transform="translate(-4.5 3) scale(.75)">${KBI}</g><g transform="translate(9.5 3) scale(.75)">${KBI}</g></svg>`],
 db:['Гантеля','<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M3 9.5v5M6.5 7v10M17.5 7v10M21 9.5v5M6.5 12h11"/></svg>'],
 bb:['Штанга','<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M1.5 12h21M5 7.5v9M8 6v12M16 6v12M19 7.5v9"/></svg>']};
const eqb=e=>{const q=EQN[EX[e].eq]||EQN.kb;return`<div class="eqb">${q[1]}${q[0]}</div>`};
// пункт 61: гантельна вправа — лише гантелі, гирьова — лише гирі; будь-яку іншу вагу можна ввести в панелі («Інша вага»)
const optsFor=e=>{const W=wopt();return W[EX[e].eq]||W.kb};
const MN={chest:'груди',shoulders:'дельти',triceps:'трицепс',biceps:'біцепс',forearms:'передпліччя',abs:'прес',quads:'квадрицепс',calves:'литки',traps:'трапеція',lats:'найширші',lowerback:'поперек',glutes:'сідниці',hamstrings:'біцепс стегна'};

