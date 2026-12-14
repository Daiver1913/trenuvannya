/* ---------- пункт 52: власна панель вибору замість системного списку (<select>) ---------- */
// Одна панель для всіх виборів: кнопка показує поточне значення, натискання відкриває панель знизу (як вибір ваги гирі).
// Рядки — для назв (вправи, стать), плитки — для ваги. Системних <select> у застосунку немає (тест vybir.test.js).
const SEL_DEF={
 pe:{t:'Вправа для графіка',o:()=>Object.keys(EX).filter(e=>!EX[e].old&&e!=='run').map(e=>[e,EX[e].n]),v:()=>S.pe,set:v=>{S.pe=v;render();drawProg()}},
 sex:{t:'Стать',o:()=>[['','не вказано'],['m','чоловік'],['f','жінка']],v:()=>PROF.sex||'',set:v=>{PROF.sex=v;saveProf();renderProf(true)}},
 ge:{t:'Вправа для цілі',o:()=>Object.keys(EX).filter(e=>!EX[e].old&&e!=='run').map(e=>[e,EX[e].n]),v:()=>goalEx(),set:v=>{S.ge=v;S.gw=null;renderProf(true)}},
 gw:{t:'Вага',grid:1,o:()=>optsFor(goalEx()).filter((o,i,A)=>A.findIndex(x=>x.w===o.w)===i).map(o=>[String(o.w),o.w?o.w+' кг':o.k,o.w&&o.k!==String(o.w)?o.k:'']),v:()=>String(goalW()),set:v=>{S.gw=+v;renderProf(true)}}
};
// вправа й вага для нової цілі: вибір користувача або перша доступна
const goalEx=()=>{const c=Object.keys(EX).filter(e=>!EX[e].old&&e!=='run');return S.ge&&c.includes(S.ge)?S.ge:c[0]};
const goalW=()=>{const o=optsFor(goalEx());return S.gw!=null&&o.some(x=>x.w===S.gw)?S.gw:o[0].w};
function selBtn(k,id){const D=SEL_DEF[k],v=D.v(),o=D.o().find(x=>x[0]===String(v??''));
 return`<button type="button" class="selb"${id?` id="${id}"`:''} data-sel="${k}" aria-haspopup="dialog"><span>${esc(o?o[1]:'—')}</span><i aria-hidden="true">›</i></button>`}
function selOpen(k){const D=SEL_DEF[k];if(!D)return;S.sel=k;let p=$('#selp');if(!p){p=document.createElement('div');p.id='selp';document.body.appendChild(p)}
 const v=String(D.v()??''),o=D.o();
 p.innerHTML=`<button class="wpbg" data-selclose aria-label="Закрити вибір"></button><div class="wpanel glass selpan" role="dialog" aria-label="${esc(D.t)}"><div class="hs"><h3 style="margin:0">${esc(D.t)}</h3><button class="ghost" data-selclose>Закрити</button></div>
 ${D.grid?`<div class="wgrid">${o.map(([x,l,s])=>`<button class="wt${x===v?' on':''}" data-selv="${esc(x)}" aria-pressed="${x===v}"><b>${esc(l)}</b>${s?`<span>${esc(s)}</span>`:''}</button>`).join('')}</div>`
 :`<div class="sellist">${o.map(([x,l])=>`<button class="selr${x===v?' on':''}" data-selv="${esc(x)}" aria-pressed="${x===v}"><span>${esc(l)}</span>${x===v?'<i aria-hidden="true">✓</i>':''}</button>`).join('')}</div>`}</div>`;
 p.hidden=false;const L=p.querySelector('.sellist,.wgrid'),on=p.querySelector('.on');if(L&&on)L.scrollTop=Math.max(0,on.offsetTop-L.offsetTop-L.clientHeight/2+on.offsetHeight/2)}
function selClose(){const p=$('#selp');if(p){p.hidden=true;p.innerHTML=''}S.sel=null}
function selPick(v){const D=SEL_DEF[S.sel];selClose();if(D&&D.o().some(x=>x[0]===v))D.set(v)}
