/* ---------- пункт 52: власна панель вибору замість системного списку (<select>) ---------- */
// Одна панель для всіх виборів: кнопка показує поточне значення, натискання відкриває панель знизу (як вибір ваги гирі).
// Рядки — для назв (вправи, стать), плитки — для ваги. Системних <select> у застосунку немає (тест vybir.test.js).
const SEL_DEF={
 pe:{t:'Вправа для графіка',o:()=>Object.keys(EX).filter(e=>!EX[e].old&&e!=='run').map(e=>[e,EX[e].n]),v:()=>S.pe,set:v=>{S.pe=v;render();drawProg()}},
 rmd:{t:'Час нагадування',time:1,o:()=>[],v:()=>S.onb?S.onb.rmd:'',set:v=>{if(S.onb){S.onb.rmd=v;renderOnb(1)}}},   // п.92: знайомство
 rmt:{t:'Час нагадування',time:1,o:()=>[],v:()=>(rmdGet(S.rmEdit)||{}).t,set:v=>{const r=rmdGet(S.rmEdit);if(r){r.t=v;rmdPut()}}},   // меню ☰ → «Нагадування»
 sex:{t:'Стать',o:()=>[['','не вказано'],['m','чоловік'],['f','жінка']],v:()=>PROF.sex||'',set:v=>{PROF.sex=v;saveProf();renderProf(true)}},
 ge:{t:'Вправа для цілі',o:()=>Object.keys(EX).filter(e=>!EX[e].old&&e!=='run').map(e=>[e,EX[e].n]),v:()=>goalEx(),set:v=>{S.ge=v;S.gw=null;renderProf(true)}},
 gw:{t:'Вага',o:()=>gwBw()?[['0','власна вага']]:[[String(goalW()),goalW()+' кг']],v:()=>String(goalW()),set:v=>{S.gw=+v;renderProf(true)}}
};
// вправа й вага для нової цілі: вибір користувача або перша доступна
const goalEx=()=>{const c=Object.keys(EX).filter(e=>!EX[e].old&&e!=='run');return S.ge&&c.includes(S.ge)?S.ge:c[0]};
// вага цілі (п.52, варіант Б Daiver): будь-яка від 2 до 60 кг кроком 2; швидкий вибір — 8, 16, 24, 32 кг в один ряд (Daiver)
const GW_MIN=2,GW_MAX=60,GW_ST=2,gwBw=()=>EX[goalEx()].eq==='bw';
const gwOk=w=>Number.isFinite(w)&&w>=GW_MIN&&w<=GW_MAX;
const goalW=()=>gwBw()?0:gwOk(S.gw)?S.gw:(optsFor(goalEx()).find(o=>o.w>0)||{w:16}).w;
const gwQuick=()=>[8,16,24,32];
function gwPanel(){const v=S.gwTmp;return`<div class="gwst"><button class="wt" data-gwst="-1" aria-label="Менше на ${GW_ST} кг"${v<=GW_MIN?' disabled':''}>−</button><div class="num" aria-live="polite">${v}<small> кг</small></div><button class="wt" data-gwst="1" aria-label="Більше на ${GW_ST} кг"${v>=GW_MAX?' disabled':''}>+</button></div>
 <div class="tag" style="text-align:center">Крок ${GW_ST} кг · від ${GW_MIN} до ${GW_MAX} кг</div><div class="tag" style="margin-top:14px">Швидкий вибір</div>
 <div class="seg gwq" style="margin-top:8px">${gwQuick().map(w=>`<button data-gwq="${w}" aria-pressed="${w===v}">${w} кг</button>`).join('')}</div><button class="neo-btn" data-gwok style="width:100%;margin-top:16px">ГОТОВО</button>`}
function gwStep(d){const v=S.gwTmp,n=d>0?Math.floor(v/GW_ST)*GW_ST+GW_ST:Math.ceil(v/GW_ST)*GW_ST-GW_ST;S.gwTmp=Math.min(GW_MAX,Math.max(GW_MIN,n));selOpen('gw',1)}
function selBtn(k,id){const D=SEL_DEF[k],v=D.v(),o=D.o().find(x=>x[0]===String(v??'')),l=D.time?v||'—':o?o[1]:'—';
 return`<button type="button" class="selb"${id?` id="${id}"`:''} data-sel="${k}" aria-haspopup="dialog"><span>${esc(l)}</span><i aria-hidden="true">›</i></button>`}
function selOpen(k,keep){const D=SEL_DEF[k];if(!D)return;if(D.time){tmOpen(k);return}   // час — власна панель (16d-chas.js)
 S.sel=k;const step=k==='gw'&&!gwBw();if(step&&!keep)S.gwTmp=goalW();let p=$('#selp');if(!p){p=document.createElement('div');p.id='selp';document.body.appendChild(p)}
 const v=String(D.v()??''),o=D.o();
 p.innerHTML=`<button class="wpbg" data-selclose aria-label="Закрити вибір"></button><div class="wpanel glass selpan" role="dialog" aria-label="${esc(D.t)}"><div class="hs"><h3 style="margin:0">${esc(D.t)}</h3><button class="ghost" data-selclose>Закрити</button></div>
 ${step?gwPanel():D.grid?`<div class="wgrid">${o.map(([x,l,s])=>`<button class="wt${x===v?' on':''}" data-selv="${esc(x)}" aria-pressed="${x===v}"><b>${esc(l)}</b>${s?`<span>${esc(s)}</span>`:''}</button>`).join('')}</div>`
 :`<div class="sellist">${o.map(([x,l])=>`<button class="selr${x===v?' on':''}" data-selv="${esc(x)}" aria-pressed="${x===v}"><span>${esc(l)}</span>${x===v?'<i aria-hidden="true">✓</i>':''}</button>`).join('')}</div>`}</div>`;
 p.hidden=false;const L=p.querySelector('.sellist,.wgrid'),on=p.querySelector('.on');if(L&&on)L.scrollTop=Math.max(0,on.offsetTop-L.offsetTop-L.clientHeight/2+on.offsetHeight/2)}
function selClose(){const p=$('#selp');if(p){p.hidden=true;p.innerHTML=''}S.sel=null;S.gwTmp=null;S.tm=null}
function selPick(v){const D=SEL_DEF[S.sel];selClose();if(D&&D.o().some(x=>x[0]===v))D.set(v)}
function gwDone(w){if(!gwOk(w))return;selClose();S.gw=w;renderProf(true)}
