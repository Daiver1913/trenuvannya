/* ---------- пункт 89 (Daiver, 16.12.2026): «Мої програми» ----------
   Свої програми зберігаються в профілі (PROF.myp — тож потрапляють у резервну копію й відновлення разом із профілем).
   Поки людина нічого не змінювала, «Мої програми» — це наявні програми (DAYS у 01-exercises.js) і «Біг»: їхні ключі (A, B, C, R)
   лишаються тими самими, тож історія, черга «Радимо сьогодні» й оцінки відчуттів далі прив'язані до програми за ключем.
   Видалена програма не зникає з DAYS (del), щоб у старих записах лишилась її назва; у списках її немає.
   «Біг» (R) — лише перейменувати; «Вільна програма» (F) — не програма зі списку. */
const DAYS0=JSON.parse(JSON.stringify(DAYS));
// перевірка даних з профілю (свої, з копії чи з хмари): лише відомі вправи, 1–20 підходів, назва без розмітки
function mypSan(a){if(!Array.isArray(a))return null;const out=[],seen=new Set();
 for(const p of a){if(!p||typeof p!=='object'||Array.isArray(p)||typeof p.k!=='string'||!/^[A-Za-z0-9_-]{1,24}$/.test(p.k)||p.k==='F'||seen.has(p.k))continue;
  const n=typeof p.n==='string'?p.n.replace(/[\u0000-\u001f\u007f<>]/g,'').replace(/\s+/g,' ').trim().slice(0,40):'';
  if(p.k==='R'){out.push({k:'R',n:n||'Біг',x:{}});seen.add('R');continue}
  const x={};if(p.x&&typeof p.x==='object'&&!Array.isArray(p.x))for(const e of Object.keys(p.x)){const id=exA(e),v=Math.round(+p.x[e]);if(Object.hasOwn(EX,id)&&id!=='run'&&v>=1&&v<=20&&!x[id])x[id]=v}
  if(!n||!Object.keys(x).length)continue;seen.add(p.k);out.push(p.del?{k:p.k,n,x,del:1}:{k:p.k,n,x})}
 if(!seen.has('R'))out.push({k:'R',n:'Біг',x:{}});   // без DAYS0: profFix викликається раніше, ніж він оголошений
 return out}
const mypDef=()=>Object.keys(DAYS0).map(k=>({k,n:DAYS0[k].n,x:Object.assign({},DAYS0[k].x)}));
const mypList=()=>Array.isArray(PROF.myp)?PROF.myp:mypDef();
// DAYS — той самий об'єкт, що й раніше (на нього посилається решта коду), але вміст — з «Моїх програм»
function mypApply(){const L=mypList();for(const k of Object.keys(DAYS))delete DAYS[k];for(const p of L)DAYS[p.k]=p.del?{n:p.n,x:Object.assign({},p.x),del:1}:{n:p.n,x:Object.assign({},p.x)}}
mypApply();
const mypKeys=()=>mypList().filter(p=>!p.del).map(p=>p.k);           // у списках: «Мої програми» по порядку, разом з «Бігом»
const mypStr=()=>mypKeys().filter(k=>k!=='R');                       // силові — для черги «Радимо сьогодні»
const mypDefN=e=>{const l=lastSets(e);return l&&l.length?Math.min(10,l.length):3};   // підходів за замовчуванням: як минулого разу, інакше 3
const mypNewKey=()=>{let k;do k='u'+Date.now().toString(36)+Math.random().toString(36).slice(2,5);while(DAYS[k]);return k};
// зберегти програму p ({k,n,x}) у «Мої програми»: заміна наявної або нова в кінці списку
function mypPut(p){const L=mypList().map(q=>Object.assign({},q,{x:Object.assign({},q.x)})),i=L.findIndex(q=>q.k===p.k);if(i<0)L.push(p);else L[i]=p;
 PROF.myp=mypSan(L);saveProf(1);mypApply()}
