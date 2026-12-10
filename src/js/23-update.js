/* ---------- оновлення застосунку з GitHub (лише Android-збірка з GitHub) ---------- */
// Перевіряє останню версію на GitHub Releases, завантажує APK і відкриває системне вікно встановлення.
// Android сам перевіряє, що нова версія підписана тим самим ключем; дані тренувань зберігаються.
var UPD;  // var, а не let: картка малюється ще до того, як виконається цей модуль
async function updInit(){if(!PLAT.update.can())return;try{const i=await PLAT.update.info();UPD={ok:true,cur:+i.current||0};if(S.view==='set')reSet();
  if(PROF.upd!=='off'&&Date.now()-(+LS.get('gym2.updAt',0))>20*36e5)updCheck(true)}catch(e){}}
async function updCheck(quiet){if(!quiet){S.upd={st:'chk'};reSet()}
 try{const r=await PLAT.update.check();LS.set('gym2.updAt',Date.now());if(+r.current)UPD.cur=+r.current;
  const nw=+r.latest>UPD.cur&&r.url;S.upd=nw?{st:'new',v:String(r.version||''),url:r.url,size:+r.size||0}:quiet?S.upd:{st:'same'};
  if(quiet&&nw)toast('Є нова версія застосунку — Налаштування → Оновлення',5000)}
 catch(e){if(!quiet)S.upd={st:'err',msg:'Немає з’єднання з GitHub. Перевір інтернет і спробуй ще раз.'}}
 reSet()}
async function updGo(){const u=S.upd;if(!u||!u.url)return;S.upd=Object.assign({},u,{st:'dl',p:0});reSet();
 const t=setInterval(async()=>{try{const p=await PLAT.update.progress();if(S.upd&&S.upd.st==='dl'&&p.total>0){S.upd.p=Math.round(p.done/p.total*100);reSet()}}catch(e){}},600);
 try{await PLAT.update.install(u.url);S.upd=Object.assign({},u,{st:'inst'})}
 catch(e){S.upd=Object.assign({},u,e&&(e.code==='permission'||/дозвіл/i.test(e.message||''))?{st:'perm'}:{st:'err',msg:'Не вдалося завантажити оновлення. Спробуй ще раз.'})}
 clearInterval(t);reSet()}
function updCard(){if(!(UPD&&UPD.ok))return'';const u=S.upd||{},mb=n=>(n/1048576).toFixed(1).replace('.',',')+' МБ',go='<button class="ghost" data-updgo>⤓ Оновити</button>',chk='<button class="ghost" data-updchk>↻ Перевірити оновлення</button>';
 const body=u.st==='chk'?'<div class="tag">Перевіряю…</div>'
  :u.st==='same'?`<div class="warn mok" style="margin:0 0 10px">✓ У тебе остання версія.</div>${chk}`
  :u.st==='new'?`<div class="warn r1" style="margin:0 0 10px">Є нова версія <b>${esc(u.v)}</b>${u.size?' ('+mb(u.size)+')':''}. Історія й налаштування збережуться.</div>${go}`
  :u.st==='dl'?`<div class="tag">Завантажую… <b>${u.p||0}%</b></div><div class="zbar" style="margin-top:8px;background:var(--line)"><i style="width:${u.p||0}%;background:var(--neo)"></i></div>`
  :u.st==='inst'?`<div class="warn mok" style="margin:0 0 10px">Відкрилось вікно встановлення — натисни в ньому «Оновити». Застосунок перезапуститься вже новим.</div>${go}`
  :u.st==='perm'?`<div class="warn r1" style="margin:0 0 10px">Один раз дозволь застосунку встановлювати оновлення: у вікні, що відкрилось, увімкни «Дозволити з цього джерела», повернись сюди й натисни «Оновити» ще раз.</div>${go}`
  :u.st==='err'?`<div class="warn r0" style="margin:0 0 10px">${esc(u.msg)}</div>${u.url?go:chk}`:chk;
 return`<div class="glass pad"><h3>Оновлення застосунку</h3><div class="tag" style="margin:-4px 0 10px">Версія <b>0.1.${UPD.cur}</b>. Нова версія з’являється на GitHub після того, як пройде всі тести.</div>${body}
 <div class="tag" style="margin-top:14px">Перевіряти раз на день при запуску</div><div class="seg" style="margin:8px 0 0"><button data-pset="upd|on" aria-pressed="${(PROF.upd||'on')==='on'}">Увімкнено</button><button data-pset="upd|off" aria-pressed="${PROF.upd==='off'}">Вимкнено</button></div></div>`}
