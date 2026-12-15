/* ---------- import: Health Connect ---------- */
const LIB={zip:'https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',sql:'https://cdn.jsdelivr.net/npm/sql.js@1.10.3/dist/sql-wasm.js',wasm:'https://cdn.jsdelivr.net/npm/sql.js@1.10.3/dist/'};
const HCT={0:'Інше тренування',8:'Велосипед',9:'Велотренажер',10:'Буткемп',11:'Бокс',13:'Калістеніка',16:'Танці',25:'Еліпс',26:'Групове заняття',36:'Інтервальне (HIIT)',37:'Похід',44:'Єдиноборства',48:'Пілатес',53:'Веслування',54:'Гребний тренажер',56:'Біг',57:'Біг на доріжці',61:'Лижі',64:'Футбол',68:'Сходи',69:'Степер',70:'Силове',71:'Розтяжка',73:'Плавання (відкрита вода)',74:'Плавання (басейн)',79:'Ходьба',81:'Важка атлетика',83:'Йога'};
const HC_RUN=[56,57],HC_DEF=[56,57,70,81,13,36,10,33,58],HC_WALK=[79,37];
const RUN_RE=/бег|біг|run|пробіж/i,hcIsRun=r=>HC_RUN.includes(r.t)||RUN_RE.test(r.title||'');
const hcName=t=>HCT[t]||('Тип '+t);
function need(u){return new Promise((ok,no)=>{if(document.querySelector('script[data-lib="'+u+'"]'))return ok();const x=document.createElement('script');x.src=u;x.dataset.lib=u;x.onload=ok;x.onerror=()=>{x.remove();no(Error('Не вдалося завантажити модуль імпорту. Потрібен інтернет.'))};document.head.appendChild(x)})}
async function hcLoad(file){S.hc={st:'load',msg:'Читаю файл…'};reSet();const step=m=>{S.hc.msg=m;reSet();return new Promise(r=>setTimeout(r,30))};
 try{const{ses,apps}=await hcReadFile(file,step);hcPreview(ses,apps)}
 catch(e){const m=(e&&e.message)||'';S.hc={st:'err',msg:/[а-яіїєґ]/i.test(m)?m:'Не вдалося прочитати файл. Обери архів експорту Health Connect (.zip або .db).'}}reSet()}
// Файл експорту Health Connect (zip або .db) → тренування {s,e,t,title,app,km?,hr?} і назви програм
// межі розміру: увесь файл і розпакована база читаються в пам'ять WebView — завеликий експорт міг би покласти застосунок
const HC_MAX=200*1048576,HC_DBMAX=400*1048576,HC_BIG='Файл експорту завеликий для телефона (понад 200 МБ архіву або 400 МБ бази). Зроби в Health Connect новий експорт за коротший період.';
async function hcReadFile(file,step){if(+file.size>HC_MAX)throw Error(HC_BIG);let bytes=new Uint8Array(await file.arrayBuffer());
  if(bytes[0]===0x50&&bytes[1]===0x4b){await step('Розпаковую архів…');await need(LIB.zip);let z=await JSZip.loadAsync(bytes);bytes=null;const f=Object.values(z.files).filter(f=>!f.dir&&/\.db$/i.test(f.name)).sort((a,b)=>(b._data&&b._data.uncompressedSize||0)-(a._data&&a._data.uncompressedSize||0))[0];if(!f)throw Error('У архіві немає бази Health Connect (файлу .db).');if((f._data&&f._data.uncompressedSize||0)>HC_DBMAX)throw Error(HC_BIG);bytes=await f.async('uint8array');z=null}
  await step('Читаю базу…');await need(LIB.sql);const SQL=await initSqlJs({locateFile:f=>LIB.wasm+f});const db=new SQL.Database(bytes);bytes=null;
  try{const q=(sql,p)=>{const r=[],st=db.prepare(sql);if(p)st.bind(p);while(st.step())r.push(st.getAsObject());st.free();return r};
   const T=new Set(q("select name from sqlite_master where type='table'").map(r=>r.name)),cols=t=>new Set(q('pragma table_info('+t+')').map(r=>r.name));
   if(!T.has('exercise_session_record_table'))throw Error('Це не схоже на архів Health Connect: немає таблиці тренувань.');
   const ec=cols('exercise_session_record_table'),apps={};
   if(T.has('application_info_table')){const ac=cols('application_info_table');q('select row_id'+(ac.has('app_name')?',app_name':'')+(ac.has('package_name')?',package_name':'')+' from application_info_table').forEach(r=>apps[r.row_id]=r.app_name||r.package_name||'')}
   let ses=q('select start_time s,end_time e,exercise_type t'+(ec.has('title')?',title':'')+(ec.has('app_info_id')?',app_info_id a':'')+' from exercise_session_record_table order by start_time').map(r=>({s:+r.s,e:+r.e,t:+r.t,title:(r.title||'').trim(),app:apps[r.a]||''})).filter(r=>r.s>0&&r.e-r.s>=120000);
   await step('Рахую дистанцію і пульс…');
   if(T.has('distance_record_table')){const dc=cols('distance_record_table'),D=q('select start_time s,end_time e,distance d'+(dc.has('app_info_id')?',app_info_id a':'')+' from distance_record_table order by start_time').map(r=>[+r.s,+r.e,+r.d,r.a]);
    ses.forEach(r=>{if(!hcIsRun(r))return;const by={};for(const d of D){if(d[0]>r.e+6e4)break;if(d[0]>=r.s-6e4&&d[1]<=r.e+6e4)by[d[3]]=(by[d[3]]||0)+d[2]}const m=Math.max(0,...Object.values(by));r.km=Math.round(m/10)/100})}
   if(T.has('heart_rate_record_series_table')){try{const hc=cols('heart_rate_record_series_table');if(hc.has('epoch_millis')&&hc.has('beats_per_minute')){db.run('create index if not exists tmp_hr_t on heart_rate_record_series_table(epoch_millis)');
    ses.forEach(r=>{if(!hcIsRun(r))return;const a=q('select avg(beats_per_minute) v from heart_rate_record_series_table where epoch_millis between ? and ?',[r.s,r.e])[0];if(a&&a.v)r.hr=Math.round(a.v)})}}catch(e){}}
   return{ses,apps:[...new Set(ses.map(r=>r.app).filter(Boolean))]}}
  finally{db.close()}}
// Попередній перегляд: без ходьби, один запис на день і вид, позначені ті, що вже є в історії
function hcPreview(ses,apps){const kind=r=>hcIsRun(r)?'run':'gym',kept=[];
   for(const r of ses){if(HC_WALK.includes(r.t)||/ходьб|walk|прогулян|пішк/i.test(r.title||''))continue;const o=kept.find(k=>kind(k)===kind(r)&&dk(k.s)===dk(r.s));
    if(!o){kept.push(r);continue}const better=kind(r)==='run'?(r.km||0)>(o.km||0):(r.e-r.s)>(o.e-o.s);if(better)Object.assign(o,r)}
   const ex=new Set(hist.map(w=>wKind(w)+dk(w.started||w.finished)));
   kept.forEach(r=>{r.dup=ex.has(kind(r)+dk(r.s))});
   const types={};kept.forEach(r=>{const x=types[r.t]||(types[r.t]={n:0,dup:0});x.n++;if(r.dup)x.dup++});
   S.hc={st:'prev',rows:kept,types,sel:Object.keys(types).map(Number).filter(t=>HC_DEF.includes(t)),apps}}
function hcPick(){const H=S.hc;return H.rows.filter(r=>!r.dup&&H.sel.includes(r.t))}
function hcWork(r){const sec=Math.round((r.e-r.s)/1000),src={src:'hc',app:r.app||''};
 if(hcIsRun(r))return Object.assign({id:'h'+r.s,title:'Біг',day:'R',started:r.s,finished:r.e,dur:sec,volume:0,ex:[],run:{km:r.km||0,sec,hr:r.hr||null}},src);
 return Object.assign({id:'h'+r.s,title:r.title&&r.title.length<60?r.title:hcName(r.t),day:'H',hct:r.t,started:r.s,finished:r.e,dur:sec,volume:0,ex:[]},src)}
function hcCard(bare){const H=S.hc;let body='';
 if(!H)body=`<label class="ghost hcpick" style="cursor:pointer">⟳ Оновити дані з Health Connect<input type="file" id="hcfile" accept=".zip,.db,application/zip,application/octet-stream" hidden></label>`;
 else if(H.st==='load')body=`<div class="tag"><b style="color:var(--neo)">${esc(H.msg)}</b> Великий архів може читатися хвилину.</div>`;
 else if(H.st==='err')body=`<div class="warn r0">${esc(H.msg)}</div><div style="margin-top:10px"><button class="ghost" data-hcx>Зрозуміло</button></div>`;
 else if(H.st==='done')body=`<div class="tag"><b style="color:var(--neo2)">Додано тренувань: ${H.ok}.</b> Вони вже в Історії, календарі й статистиці.</div><div style="margin-top:10px"><button class="ghost" data-hcx>Готово</button></div>`;
 else{const pick=hcPick(),all=H.rows,t0=all.length?all[0].s:0,t1=all.length?all[all.length-1].s:0,ks=Object.keys(H.types).map(Number).sort((a,b)=>H.types[b].n-H.types[a].n);
  body=`<div class="tag">Знайдено <b>${all.length}</b> тренувань${all.length?` (${fmtD(t0)} — ${fmtD(t1)})`:''}.${H.apps.length?' Програми: '+H.apps.map(esc).join(', ')+'.':''}</div>
  <div class="tag" style="margin:10px 0 6px">Що додати (натисни, щоб увімкнути або вимкнути):</div><div class="chipx">${ks.map(t=>{const x=H.types[t],on=H.sel.includes(t);return`<button class="ghost" data-hct="${t}" aria-pressed="${on}" style="${on?'border-color:var(--neo);color:var(--neo)':''}">${on?'✓ ':''}${esc(hcName(t))} · ${x.n-x.dup}${x.dup?` <small class="tag">(+${x.dup} вже є)</small>`:''}</button>`}).join('')}</div>
  ${pick.length?`<div class="tag" style="margin-top:10px">Приклад: ${pick.slice(-3).reverse().map(r=>`${fmtD(r.s)} — ${esc(hcName(r.t))}${r.km?' '+esc(r.km)+' км':''}${r.hr?' · пульс '+esc(r.hr):''}`).join('; ')}</div>`:''}
  <div class="tag" style="margin-top:6px">Ходьба не додається. Якщо того ж дня вже є такий самий запис (біг або силове), імпорт його пропускає.</div>
  <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px"><button class="ghost" data-hcgo ${pick.length?'':'disabled'} style="border-color:var(--neo2);color:var(--neo2)">Додати ${pick.length}</button><button class="ghost" data-hcx>Скасувати</button></div>`}
 if(bare)return body;
 return`<div class="glass pad"><h3>Імпорт з Health Connect</h3><div class="tag" style="margin:-4px 0 10px">Старі тренування з інших програм: біг і силові. Файл читається лише на цьому пристрої й нікуди не відправляється.</div>${body}</div>`}
const wKind=w=>w.run||w.day==='R'||(w.src==='hc'&&RUN_RE.test(w.title||''))?'run':'gym';
const isWalk=w=>w.src==='hc'&&(HC_WALK.includes(w.hct)||/ходьб|walk|прогулян|пішк|похід/i.test(w.title||''));
// дубль — запис з імпорту, що за часом перетинається з іншим (п.53, Daiver 15.12.2026): з твоїм записом або з іншим імпортованим
// (той самий біг чи силове з двох програм — лишається з більшою дистанцією або довший). Два різні тренування одного дня — не дублі.
const clIv=w=>{const e=+w.finished||+w.started||0;return{s:+w.started||e-(+w.dur||0)*1000,e}};
const clOv=(a,b)=>Math.min(a.e,b.e)>Math.max(a.s,b.s)||(a.s===a.e&&a.s>=b.s&&a.s<=b.e)||(b.s===b.e&&b.s>=a.s&&b.s<=a.e);
function cleanPlan(){const out=[],keep=S.clKeep||new Set(),mine=hist.filter(w=>w.src!=='hc').map(clIv),seen=[];
 const hc=hist.filter(w=>w.src==='hc').sort((a,b)=>((b.run&&b.run.km)||0)-((a.run&&a.run.km)||0)||(b.dur||0)-(a.dur||0));
 const ok=new Set(PROF.clOk||[]);for(const w of hc){const v=clIv(w);let why='';if(ok.has(w.id)){seen.push(v);continue}if(isWalk(w))why='ходьба';else if(mine.some(m=>clOv(m,v)))why='перетинається з твоїм записом';else if(seen.some(m=>clOv(m,v)))why='дубль з іншої програми';else seen.push(v);
  if(why)out.push({w,why,keep:keep.has(w.id)})}
 return out.sort((a,b)=>b.w.finished-a.w.finished)}
function cleanCard(){const P=cleanPlan();if(!P.length)return'';const go=P.filter(x=>!x.keep),nw=P.filter(x=>x.why==='ходьба').length,nd=P.length-nw;
 return`<div class="glass pad" style="margin-bottom:14px;border-color:color-mix(in srgb,var(--amb) 55%,transparent)"><h3>Зайве з імпорту</h3><div class="tag">Знайдено: ходьба — <b>${nw}</b>, дублі — <b>${nd}</b>. Дубль — запис, що за часом перетинається з іншим (той самий біг чи силове з іншої програми або вже записане тобою). Два різні тренування одного дня — не дублі. Твої власні записи не чіпаю.</div>
 <details style="margin-top:8px"><summary class="tag" style="cursor:pointer">▸ Показати список. Натисни рядок, якщо хочеш його залишити</summary><div style="margin-top:6px">${P.map(x=>`<button class="ghost" data-clk="${esc(x.w.id)}" style="display:block;width:100%;text-align:left;margin-top:6px;${x.keep?'opacity:.55':''}">${x.keep?'✓ залишиться':'✕ буде прибрано'} · ${fmtD(x.w.finished)} — ${esc(x.w.title||'')}${x.w.run&&x.w.run.km?' '+esc(x.w.run.km)+' км':''} <small class="tag">(${x.why})</small></button>`).join('')}</div></details>
 <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px"><button class="ghost" data-clgo ${go.length?'':'disabled'} style="border-color:var(--amb);color:var(--amb)">Прибрати ${go.length}</button></div></div>`}
async function delMany(ids){const set=new Set(ids);if(store==='db'&&col){for(const id of ids){try{await col.doc(id).delete()}catch(e){}}return}
 const h0=histLS();if(h0===null){toast(HBAD,8000);return}const a=h0.filter(x=>!set.has(x.id));if(!LS.set('gym2.hist',a)){toast(FULL,7000);return}setHist(a)}
