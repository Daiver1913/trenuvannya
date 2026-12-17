// пункт 39: змінив повтори — одразу перераховуються позначка підходу, сума вправи й програми, відновлення м'язів (REC)
const exKc=s=>{const x=s.ex[s.idx],put=(q,v)=>{const e=$(q);if(e)e.textContent=v};REC=null;put('#exkc',kcTxt(exKcal(x)));put('#prkc',kcTxt(sessKcal(s)));put('#tkc',kcTxt(sessKcal(s)));put('#prvol',volTxt(sessVol(s)));put('#exvol',volTxt(sxVol(x)));x.sets.forEach((t,i)=>{['l','r'].forEach(h=>{if(t.done||t['a'+h])put('#skc'+i+h,'+'+armKc(x.id,t,h)+' ккал')});if(t.done)put('#skc'+i,'+'+setKcal(x.id,t)+' ккал')})};
/* ---------- events ---------- */
document.addEventListener('click',ev=>{if(ev.target.closest('[data-mrate]'))setTimeout(()=>menu(false),0)});   // «Оцінити нас» — посилання; меню закривається після переходу
document.addEventListener('click',async ev=>{const b=ev.target.closest('button');if(!b)return;const d=b.dataset,s=S.sess;
 if(d.menu!==undefined)menu(!S.menu);
 else if(d.menuclose!==undefined)menu(false,true);
 else if(d.tab){if(S.menu)menu(false);if(S.view!==d.tab){S.tabs=(S.tabs||[]).concat(S.view).slice(-20)}S.view=d.tab;location.hash=d.tab;render();scrollTo(0,0)}
 else if(d.cday)renderDay(d.cday);
 else if(d.calopen!==undefined||d.calall!==undefined){S.open=null;renderCal()}
 else if(d.achfold!==undefined){LS.set('gym2.achc',!achFolded());const e=$('#achs'),y=e?e.getBoundingClientRect().top:0;render();const f=$('#achs');if(f)scrollTo(0,f.getBoundingClientRect().top+scrollY-y)}
 else if(d.achall!==undefined){if(achFolded())LS.set('gym2.achc',false);if(S.view!=='stats'){S.tabs=(S.tabs||[]).concat(S.view).slice(-20)}S.view='stats';location.hash='stats';render();const e=$('#achs');if(e)scrollTo(0,e.getBoundingClientRect().top+scrollY-12)}   // пункт 83
 else if(d.prof!==undefined){S.open=null;$('#sheet').hidden=true;renderProf()}
 else if(d.eqdel){const[k,v]=d.eqdel.split('|');PROF[k]=(PROF[k]||[]).filter(x=>+x!==+v);saveProf(1);reSet()}   // п.96: і в профілі, і в «Налаштуваннях»
 else if(d.eqadd){const el=b.closest('.addrow').querySelector('input'),v=parseFloat(String(el.value).replace(',','.'));if(!(v>0&&v<=200)){toast('Введи вагу в кг');return}PROF[d.eqadd]=[...new Set([...(PROF[d.eqadd]||[]),v])];saveProf(1);reSet()}
 else if(d.plan){const[k,dv]=d.plan.split('|'),lim={s:[1,7],r:[0,7],km:[1,50]}[k];PROF.plan=Object.assign({},PROF.plan,{[k]:Math.max(lim[0],Math.min(lim[1],(+PROF.plan[k]||0)+ +dv))});saveProf();reSet()}
 else if(d.aimt){const a=(PROF.aim||[]).slice(),j=a.indexOf(d.aimt);if(j<0)a.push(d.aimt);else a.splice(j,1);PROF.aim=a;saveProf();reSet()}   // п.96: мета — кілька на вибір, як у знайомстві
 else if(d.bwadd!==undefined){const v=parseFloat(String($('#bwnew').value).replace(',','.'));if(!(v>30&&v<250)){toast('Введи вагу тіла в кг');return}PROF.bw=[...(PROF.bw||[]),{t:Date.now(),kg:v}];saveProf(1);renderProf()}
 else if(d.bwdel){PROF.bw=(PROF.bw||[]).filter(x=>x.t!==+d.bwdel);saveProf(1);renderProf()}
 else if(d.measadd!==undefined){const o={t:Date.now()};let n=0;['chest','arm','waist','thigh'].forEach(f=>{const v=parseFloat(String($('#m_'+f).value).replace(',','.'));if(v>0&&v<300){o[f]=v;n++}});if(!n){toast('Введи хоча б один замір');return}PROF.meas=[...(PROF.meas||[]),o];saveProf(1);renderProf()}
 else if(d.gt){S.gt=d.gt;renderProf()}
 else if(d.gadd!==undefined){let g;if((S.gt||'ex')==='run'){const km=parseFloat(String($('#g_km').value).replace(',','.')),min=parseFloat(String($('#g_min').value).replace(',','.'));if(!(km>0&&min>0)){toast('Введи дистанцію й час');return}g={t:'run',km,min}}
  else{const r=parseInt($('#g_r').value);if(!(r>0)){toast('Введи кількість повторів');return}g={t:'ex',e:goalEx(),w:goalW(),r}}
  g.id='g'+Date.now();PROF.goals=[...(PROF.goals||[]),g];saveProf(1);renderProf()}
 else if(d.gdel){if(b.dataset.armed){PROF.goals=(PROF.goals||[]).filter(g=>g.id!==d.gdel);saveProf(1);renderProf()}else{b.dataset.armed=1;b.textContent='Видалити?'}}
 else if(d.hcx!==undefined){S.hc=null;reSet()}
 else if(d.hct){const t=+d.hct,H=S.hc;H.sel=H.sel.includes(t)?H.sel.filter(x=>x!==t):[...H.sel,t];reSet()}
 else if(d.clk!==undefined){const k=S.clKeep||(S.clKeep=new Set());k.has(d.clk)?k.delete(d.clk):k.add(d.clk);const op=document.querySelector('#app details[open]')!=null;reSet();if(op){const x=document.querySelector('#app details');if(x)x.open=true}}
 else if(d.clgo!==undefined){const ids=cleanPlan().filter(x=>!x.keep).map(x=>x.w.id);if(!ids.length)return;const kp=cleanPlan().filter(x=>x.keep).map(x=>x.w.id);if(kp.length){PROF.clOk=(PROF.clOk||[]).concat(kp);saveProf()}await delMany(ids);S.clKeep=null;toast('Прибрано записів: '+ids.length);reSet()}
 else if(d.bton!==undefined){btConnect(DEVS().bt||null)}
 else if(d.btoff!==undefined){btOff()}
 else if(d.btforget!==undefined){if(!b.dataset.armed&&S.open!=='add'){b.dataset.armed=1;b.textContent='Точно забути?';return}btForget();if(S.open==='add')addClose();toast('Пристрій забуто')}
 // пункт 26: майстер «Додати пристрій», годинник (Health Connect), пульсометр (Bluetooth)
 else if(d.addev!==undefined)addOpen();
 else if(d.addk)addOpen(d.addk);
 else if(d.addback!==undefined)addBack();
 else if(d.addclose!==undefined)addClose();
 else if(d.auuse){const A=S.add;if(A&&A.use){A.use[d.auuse]=!A.use[d.auuse];renderAdd()}}
 else if(d.hcallow!==undefined)hcAllow();
 else if(d.hcinst!==undefined)PLAT.health.install().catch(()=>toast('Не вдалося відкрити Google Play'));
 else if(d.wperm!==undefined)PLAT.health.settings().catch(()=>toast('Відкрий Health Connect → Дозволи застосунків'));
 else if(d.wuse){const u=wCfg(),k=d.wuse,on=!u.use[k];u.use[k]=on;wSet({use:u.use});
  if(on&&u.on&&PLAT.health.can()&&!wTypes(k).some(t=>u.granted.includes(t))){S.add={k:'hc',st:'why',use:Object.assign({},u.use)};renderAdd();$('#sheet').scrollTo(0,0);return}   // новий вид даних — спершу наше пояснення, потім системний дозвіл
  render();if(u.on)wSync()}
 else if(d.whist!==undefined){b.disabled=true;wHistImport()}
 else if(d.whx!==undefined){S.wh=null;render()}
 else if(d.wsync!==undefined){b.disabled=true;b.textContent='Оновлюю…';wSync(true)}
 else if(d.woff!==undefined){if(!b.dataset.armed){b.dataset.armed=1;b.textContent='Точно відключити?';return}wSet({on:false,granted:[],at:0,err:''});LS.set('gym2.wdata',{});render();toast('Годинник відключено. Дозвіл можна відкликати в Health Connect',5000)}
 else if(d.wrun)wAddRun(d.wrun);
 else if(d.wrunno){const u=wCfg();wSet({skip:u.skip.concat(+d.wrunno).slice(-50)});if(S.open==='sess')renderSession();else render()}
 else if(d.btallow!==undefined)btAllow();
 else if(d.btrescan!==undefined){if(PLAT.hrm.mode()==='pick')btAllow();else btScan()}
 else if(d.btpick)btPick(d.btpick);
 else if(d.hcgo!==undefined){const ws=SAN(hcPick().map(hcWork)).workouts;   // та сама чистка, що й для резервної копії (аудит безпеки)
S.hc={st:'load',msg:'Додаю '+ws.length+' тренувань…'};reSet();const ok=await addMany(ws,n=>{S.hc.msg='Додаю… '+n+' з '+ws.length;reSet()});S.hc=ok===null?{st:'err',msg:FULL}:{st:'done',ok};reSet()}
 else if(d.hmore!==undefined){S.hn=(S.hn||120)+200;render()}
 else if(d.wux){const a=(Array.isArray(PROF.wux)?PROF.wux:WU_DEF).slice(),k=a.indexOf(d.wux);if(k>=0)a.splice(k,1);else if(WU_ID.has(d.wux))a.push(d.wux);PROF.wux=WUL.map(x=>x[0]).filter(x=>a.includes(x));saveProf();const y=scrollY;reSet();scrollTo(0,y)}   // п.105
 else if(d.wuxdef!==undefined){PROF.wux=WU_DEF.slice();saveProf();const y=scrollY;reSet();scrollTo(0,y)}
 else if(d.pset){const i=d.pset.indexOf('|');PROF[d.pset.slice(0,i)]=d.pset.slice(i+1);saveProf();reSet()}
 else if(d.sigtest!==undefined){audioOn();restSignal(true)}
 else if(d.bklater!==undefined){PROF.bkNext=Date.now()+7*864e5;saveProf();render()}
 else if(d.updchk!==undefined)updCheck(false);
 else if(d.updgo!==undefined)updGo();
 else if(d.restdef){PROF.rest=+d.restdef;saveProf();reSet()}
 else if(d.calreset!==undefined){if(!b.dataset.armed){b.dataset.armed=1;b.textContent='Точно скинути? Відповіді буде видалено';return}LS.set('gym2.feelLog',[]);calReset();reSet()}
 else if(d.recov){PROF.recov=+d.recov;REC=null;saveProf();reSet()}
 else if(d.backup!==undefined){if(!PLAT.files.can())return;const now=Date.now(),pr=Object.assign({},PROF,{bk:now,bkNext:now+30*864e5});try{await PLAT.files.save({filename:'trenuvannya-kopiya-'+dk(now)+'.json',data:JSON.stringify({app:'trenuvannya',v:1,saved:now,profile:pr,workouts:hist,feel:LSlist('gym2.feelLog'),walks:walksAll()},null,1)});PROF=pr;saveProf(1);toast('Копію збережено');S.open==='prof'?renderProf(true):render()}catch(e){if(e&&e.code!=='declined')toast('Не вдалося зберегти файл')}}
 else if(d.restorecancel!==undefined){S.restore=null;reSet()}
 else if(d.restorerep!==undefined){const R=S.restore;S.restore=null;b.disabled=true;b.textContent='Замінюю…';const keep=new Set(R.workouts.map(w=>w.id)),gone=hist.filter(w=>!keep.has(w.id)).map(w=>w.id);const ok=await addMany(R.workouts);if(ok===null){reSet();return}await delMany(gone);if(R.profile){PROF=Object.assign({},PDEF,R.profile);saveProf(1)}if(R.feel)feelMerge(R.feel);if(R.walks)walksAdd(R.walks);toast('Історію замінено: '+ok+' тренувань, прибрано '+gone.length);reSet()}
 else if(d.restorego!==undefined){const R=S.restore;S.restore=null;b.disabled=true;b.textContent='Відновлюю…';const ok=await addMany(R.workouts);if(ok===null){reSet();return}if(R.profile){PROF=Object.assign({},PDEF,R.profile);saveProf(1)}if(R.feel)feelMerge(R.feel);if(R.walks)walksAdd(R.walks);toast('Відновлено тренувань: '+ok);reSet()}
 else if(d.mypnew!==undefined)mypOpen(null,d.mypnew);   // п.89: «Мої програми»
 else if(d.mypedit)mypOpen(d.mypedit);
 else if(d.mypto)renderMypTo(d.mypto);
 else if(d.myptok)mypToAdd(d.myptok);
 else if(d.mypset&&S.myp){const[i,v]=d.mypset.split('|').map(Number),q=S.myp.x[i];if(q){q[1]=Math.max(1,Math.min(20,q[1]+v));S.myp.dirty=1;const y=$('#sheet').scrollTop;renderMyp();$('#sheet').scrollTop=y}}
 else if(d.mypmv&&S.myp){const[i,v]=d.mypmv.split('|').map(Number),X=S.myp.x,j=i+v;if(X[i]&&X[j]){[X[i],X[j]]=[X[j],X[i]];S.myp.dirty=1;const y=$('#sheet').scrollTop;renderMyp();$('#sheet').scrollTop=y}}
 else if(d.mypdel!==undefined&&S.myp){S.myp.x.splice(+d.mypdel,1);S.myp.dirty=1;const y=$('#sheet').scrollTop;renderMyp();$('#sheet').scrollTop=y}
 else if(d.myppick!==undefined&&S.myp)pickOpen();
 else if(d.mypt&&S.mypSel)pickToggle(b,d.mypt);
 else if(d.pickdone!==undefined&&S.myp)pickEnd(true);
 else if(d.pickback!==undefined&&S.myp)pickEnd(false);
 else if(d.mypsave!==undefined&&S.myp)mypSave();
 else if(d.mypdup!==undefined&&S.myp)mypDup();
 else if(d.mypx!==undefined&&S.myp){if(S.mypArm&&Date.now()-S.mypArm<4000)mypDelete();else{S.mypArm=Date.now();const y=$('#sheet').scrollTop;renderMyp();$('#sheet').scrollTop=y}}
 else if(d.libm||d.libe||d.libv||d.libclr!==undefined){if(d.libclr!==undefined){S.libM=S.libE=null;S.libV=[]}else if(d.libv){const l=+d.libv,V=S.libV||[];S.libV=V.includes(l)?V.filter(x=>x!==l):[...V,l]}else if(d.libm)S.libM=S.libM===d.libm?null:d.libm;else S.libE=S.libE===d.libe?null:d.libe;
  if(S.open==='mypick'){const sh=$('#sheet'),y=sh.scrollTop;renderPick();sh.scrollTop=y}else{const y=scrollY;render();scrollTo(0,y)}}   // п.89: ті самі фільтри у виборі вправ
 else if(d.info){S.back=S.open;S.open='detail';S.detail=d.info;renderDetail();$('#sheet').scrollTo(0,0)}
 else if(d.sel){selOpen(d.sel)}
 else if(d.selv!==undefined){selPick(d.selv)}
 else if(d.selclose!==undefined){selClose()}
 else if(d.gwst){gwStep(+d.gwst)}
 else if(d.gwq){S.gwTmp=+d.gwq;selOpen('gw',1)}
 else if(d.gwok!==undefined){gwDone(S.gwTmp)}
 else if(d.heq){PROF.heq=PROF.heq===d.heq?'':d.heq;saveProf();const y=scrollY;render();scrollTo(0,y)}   // вибір снаряда на «Головній»; повторний натиск знімає
 else if(d.mprof!==undefined){menu(false);renderProf()}   // меню ☰: «Мій профіль», «Поділитися», «Нагадування»
 else if(d.share!==undefined){menu(false);shareApp()}
 else if(d.rmadd!==undefined)rmdAdd();
 else if(d.tmh!==undefined){S.tm.h=+d.tmh;S.tm.mode='m';tmDraw()}   // вибір часу (16d-chas.js)
 else if(d.tmm!==undefined){S.tm.m=+d.tmm;tmDraw()}
 else if(d.tmmode){S.tm.mode=d.tmmode;tmDraw()}
 else if(d.tmok!==undefined)tmOk();
 else if(d.rmt){S.rmEdit=d.rmt;selOpen('rmt')}
 else if(d.rmk){const[i,k]=d.rmk.split('|'),r=rmdGet(i);if(r){r.k=k;rmdPut()}}
 else if(d.rmon){const r=rmdGet(d.rmon);if(r){r.on=!r.on;rmdPut()}}
 else if(d.rmday){const[i,x]=d.rmday.split('|'),r=rmdGet(i),n=+x;if(r){r.d=r.d.includes(n)?r.d.filter(y=>y!==n):[...r.d,n];rmdPut()}}
 else if(d.rmdel){if(S.rmDel!==d.rmdel){S.rmDel=d.rmdel;render();return}S.rmDel=null;PROF.rmds=PROF.rmds.filter(r=>r.id!==d.rmdel);rmdPut()}
 else if(d.onbnext!==undefined)onbNext();   // п.92: знайомство (10d-znayomstvo.js)
 else if(d.onbback!==undefined)onbBack();
 else if(d.onbskip!==undefined)onbEnd();
 else if(d.onblvl!==undefined){onbRead();S.onb.lvl=d.onblvl;renderOnb(1)}
 else if(d.onbaim){onbRead();const a=S.onb.aim,j=a.indexOf(d.onbaim);if(j<0)a.push(d.onbaim);else a.splice(j,1);renderOnb(1)}
 else if(d.onbsex!==undefined){onbRead();S.onb.sex=d.onbsex;renderOnb(1)}
 else if(d.onbu){onbRead();const o=S.onb,v=parseFloat(String(o.kg).replace(',','.'));if(d.onbu!==o.u&&v>0)o.kg=String(Math.round((d.onbu==='lb'?v/LB:v*LB)*10)/10);o.u=d.onbu;renderOnb(1)}
 else if(d.onbr){onbRead();S.onb.rOn=d.onbr==='on';renderOnb(1)}
 else if(d.onbwalk){onbRead();S.onb.walk=d.onbwalk==='on';renderOnb(1)}
 else if(d.onbagain!==undefined){if(!S.onbArm){S.onbArm=1;reSet();return}S.onbArm=0;onbStart()}
 else if(d.pre){if(S.open==='onb'&&S.onb){onbSave();onbEnd()}renderPre(d.pre)}
 else if(d.prego){if(!preGet(d.prego))return;if(s&&!b.dataset.armed){b.dataset.armed=1;b.textContent='Є незавершена програма. Натисни ще раз — почати цю';return}S.sess=preSess(d.prego);saveSess();wuStart();S.open='sess';btAuto();renderSession();$('#sheet').scrollTo(0,0)}
 else if(d.start){if(!s||s.day!==d.start){if(s&&!b.dataset.armed){b.dataset.armed=1;toast('Є незавершена програма. Натисни ще раз, щоб почати нову');return}S.sess=newSess(d.start);ntfAsk();saveSess();wuStart()}S.open='sess';btAuto();renderSession();$('#sheet').scrollTo(0,0)}
 else if(d.cont){const w=hist.find(x=>x.id===d.cont);if(!w)return;if(s&&s.cont!==w.id&&!b.dataset.armed){b.dataset.armed=1;toast('Є незавершена програма. Натисни ще раз, щоб замість неї продовжити цю');return}
  if(!s||s.cont!==w.id){S.sess=contSess(w);saveSess()}S.open='sess';renderSession();$('#sheet').scrollTo(0,0)}
 else if(d.feel){const[k,v]=d.feel.split('|');feelSet(k,F5V(+v));LS.set('gym2.pick',{d:dk(Date.now()),k});render()}  // лишаємось на оціненій програмі; порада (★) може перейти на іншу
 else if(d.rpe){const sv=S.saved,w=sv&&hist.find(x=>x.id===sv.id);if(!w)return;const v=+d.rpe,n=Object.assign({},w);if(n.rpe===v)delete n.rpe;else n.rpe=v;  // «Наскільки важко?» на екрані «Зроблено»: той самий бал ще раз — прибрати
  if(!(await saveW(n)))return;const el=$('#rpeq');if(el)el.outerHTML=rpeRow(n)}
 else if(d.pick){LS.set('gym2.pick',{d:dk(Date.now()),k:d.pick});render()}
 else if(d.resume!==undefined){S.open='sess';renderSession()}
 else if(d.backsess!==undefined){if(S.lastSess&&!S.sess){S.sess=S.lastSess;S.lastSess=null;saveSess();S.open='sess';renderSession();$('#sheet').scrollTo(0,0)}else closeSheet()}
 else if(d.cancelw!==undefined){const ss=d.cancelw==='sess',sv=ss?null:S.saved;if(ss?!S.sess:!sv)return closeSheet();if(!b.dataset.armed){b.dataset.armed=1;b.classList.add('armed');b.textContent='Точно відмінити? Натисни ще раз';const tg=$('#cancwtag');if(tg)tg.textContent='Тренування буде видалено повністю: без сліду в історії, статистиці, плані, відновленні м’язів і рекордах.';return}
  if(ss){S.sess=null;saveSess();wakeSync()}else{await delW(sv.id);if(sv.pick)LS.set('gym2.pick',sv.pick);S.saved=null}closeSheet();toast('Тренування відмінено — нічого не збережено')}
 else if(d.pause!==undefined){S.open=null;$('#sheet').hidden=true;render()}
 else if(d.cancel!==undefined){if(b.dataset.armed){S.sess=null;saveSess();closeSheet()}else{b.dataset.armed=1;b.textContent='Точно скасувати?'}}
 else if(d.close!==undefined){if(S.open==='day'&&S.dayBack){S.dayBack=false;renderCal(true)}else if(S.open==='detail'&&S.back==='sess'&&s){S.open='sess';S.detail=null;renderSession()}else if(S.open==='detail'&&S.back==='pre'&&S.pre){S.detail=null;renderPre(S.pre)}else if(S.open==='myp')mypBack();else if(S.open==='mypto'){S.open='detail';renderDetail()}else closeSheet()}
 else if(d.tick2){const[i,h]=d.tick2.split('|'),t=s.ex[s.idx].sets[+i],k=h==='l'?'al':'ar';if(!t)return;if(t.done){t.al=t.ar=true}t[k]=!t[k];
  // пункт 63: підхід виконано, коли відмічено обидві руки; одна рука — лише позначка, відпочинок ще не починається
  if(!!(t.al&&t.ar)!==!!t.done)tickSet(s,+i,1);else{saveSess();const y=$('#sheet').scrollTop;renderSession();$('#sheet').scrollTop=y}}
 else if(d.tick!==undefined)tickSet(s,+d.tick);
 else if(d.dw){const x=s.ex[s.idx];if(!x||!EX[x.id]||EX[x.id].eq!=='bw')return;const w=Math.min(DW_MAX,Math.max(0,Math.round((dwCur(x)+ +d.dw*DW_ST)*10)/10)),L=x.sets.some(t=>!t.done)?x.sets.filter(t=>!t.done):x.sets;L.forEach(t=>{t.w=w;t.k=dwK(w)});saveSess();const y=$('#sheet').scrollTop;renderSession();$('#sheet').scrollTop=y}   // п.106
 else if(d.rp){const[i,k]=d.rp.split('|');const t=s.ex[s.idx].sets[+i];t.r=Math.max(0,(parseInt(t.r)||0)+ +k);saveSess();const inp=$('#r'+i);if(inp)inp.value=t.r;exKc(s);lvlLive(s)}
 else if(d.addset!==undefined){const z=s.ex[s.idx],l=z.sets[z.sets.length-1];z.sets.push({w:l.w,k:l.k,r:l.r,done:false});saveSess();renderSession()}
 else if(d.rmset!==undefined){const z=s.ex[s.idx];if(z.sets.length>1)z.sets.pop();saveSess();renderSession()}
 else if(d.rmex!==undefined){s.ex.splice(s.idx,1);s.idx=Math.max(0,Math.min(s.idx,s.ex.length-1));saveSess();renderSession()}
 else if(d.add!==undefined)picker();
 else if(d.pclose!==undefined)$('#picker').hidden=true;
 else if(d.addex){if(!s)return;s.ex.push({id:d.addex,sets:setsFor(d.addex,3)});s.idx=s.ex.length-1;saveSess();renderSession();$('#sheet').scrollTo(0,0)}
 else if(d.nav){s.idx=Math.max(0,Math.min(s.ex.length-1,s.idx+ +d.nav));saveSess();renderSession();$('#sheet').scrollTo(0,0)}
 else if(d.jump!==undefined){s.idx=+d.jump;S.wp=null;saveSess();renderSession();if(d.next!==undefined)$('#sheet').scrollTo(0,0)}
 else if(d.wox!==undefined)wOther(+d.wox);
 else if(d.wp!==undefined||d.wpclose!==undefined||d.wsel){if(d.wsel){const[i,w,...k]=d.wsel.split('|'),z=s.ex[s.idx].sets[+i];z.w=+w;z.k=k.join('|');saveSess();REC=null}S.wp=d.wp!==undefined?+d.wp:null;const y=$('#sheet').scrollTop;renderSession();$('#sheet').scrollTop=y;if(S.wp!=null){const el=$('#wox');if(el){el.focus();el.select()}}}   // п.111: одразу ручне введення
 else if(d.restlen!==undefined){const id=s.ex[s.idx].id,o=[60,90,120,150,180],c=restFor(id);setRestEx(id,o.find(v=>v>c)||o[0]);b.textContent='Відпочинок '+restFor(id)+' с'}
 else if(d.rest){if(!rest)return;if(+d.rest===0)rest.end=0;else{rest.end+=+d.rest*1000;rest.total=Math.max(rest.total,(rest.end-Date.now())/1000);if(rest.ex&&EX[rest.ex]){setRestEx(rest.ex,restFor(rest.ex)+ +d.rest);const rb=$('#sheet [data-restlen]');if(rb&&s&&s.ex&&s.ex[s.idx]&&s.ex[s.idx].id===rest.ex)rb.textContent='Відпочинок '+restFor(rest.ex)+' с'}}drawRest()}
 else if(d.rstart!==undefined){const n=Date.now();Object.assign(s.run,{t0:n,go:n,acc:0,end:0,m:''});S.rkgx=false;saveSess();renderSession();$('#sheet').scrollTo(0,0)}   // біг (пункт 24): таймер — мітки часу
 else if(d.rpause!==undefined){const r=s.run;if(r.go){r.acc=(+r.acc||0)+Date.now()-r.go;r.go=0}saveSess();renderSession()}
 else if(d.rgo!==undefined){const r=s.run;if(r.end){r.end=0;r.min=''}if(!r.go)r.go=Date.now();saveSess();renderSession()}
 else if(d.rstop!==undefined){const r=s.run,n=Date.now();if(r.go){r.acc=(+r.acc||0)+n-r.go;r.go=0}r.end=n;r.min=fmtT(runEl(r));saveSess();renderSession();$('#sheet').scrollTo(0,0)}
 else if(d.rman!==undefined||d.rtimer!==undefined){s.run.m=d.rman!==undefined?'man':'';saveSess();renderSession()}
 else if(d.rkg!==undefined||d.rkgo!==undefined){if(d.rkg!==undefined){s.run.kg=runKgV(d.rkg);S.rkgx=false;saveSess()}else S.rkgx=!S.rkgx;
  const y=$('#sheet').scrollTop;renderSession();$('#sheet').scrollTop=y;const x=$('#rkgx');if(x)x.focus()}
 else if(d.finish!==undefined){const left=s&&s.ex?s.ex.reduce((a,z)=>a+z.sets.filter(t=>!t.done).length,0):0;
  if(left&&!b.dataset.armed){const dn=s.ex.reduce((a,z)=>a+z.sets.filter(t=>t.done).length,0);b.dataset.armed=1;b.classList.add('armed');b.textContent=`ТОЧНО ЗАВЕРШИТИ? ЗРОБЛЕНО ${dn} З ${dn+left}`;const h=b.nextElementSibling;if(h)h.textContent='Натисни ще раз — програма завершиться і збережеться. Не все? Обери вправу вище.';return}finish()}
 else if(d.del){if(b.dataset.armed){await delW(d.del)}else{b.dataset.armed=1;b.textContent='Точно видалити?'}}});
// аналіз тренування в історії рахується лише при розгортанні
document.addEventListener('toggle',ev=>{const d=ev.target;if(!d.open||!d.classList||!d.classList.contains('hrow'))return;const sl=d.querySelector('.insslot');if(!sl||sl.childElementCount)return;
 const w=hist.find(x=>x.id===sl.dataset.wid);if(w)sl.innerHTML=insCard(w,insights(w,null,prevSame(w)))},true);
document.addEventListener('toggle',ev=>{const d=ev.target;if(d.dataset&&d.dataset.how)S.how=Object.assign({},S.how,{[d.dataset.how]:d.open})},true);
document.addEventListener('change',ev=>{const t=ev.target;
 if(t.dataset.pf){setTimeout(()=>renderProf(true),0);return}
 if(t.id==='hcfile'&&t.files&&t.files[0]){hcLoad(t.files[0]);return}
 if(t.id==='restore'&&t.files&&t.files[0]){const f=t.files[0];t.value='';if(f.size>20*1024*1024){toast('Файл завеликий для копії тренувань');return}f.text().then(x=>{let j;try{j=JSON.parse(x)}catch(e){toast('Це не файл копії');return}
  const R=SAN(j);if(!R.workouts.length){toast('У файлі немає тренувань');return}R.feel=j&&j.feel;R.walks=j&&Array.isArray(j.walks)?walkSan(j.walks).slice(-3000):null;
  S.restore=R;reSet()});return}
});
document.addEventListener('input',ev=>{const t=ev.target,s=S.sess;if(t.dataset.pf){PROF[t.dataset.pf]=t.value.slice(0,60);saveProf();return}if(t.id==='onbkg'&&S.onb){S.onb.kg=t.value.trim();const k=$('#onbkgt');if(k)k.textContent=onbKgT(S.onb);return}if(t.id==='mypn'&&S.myp){S.myp.n=t.value.slice(0,40);S.myp.dirty=1;return}if(!s)return;
 if(t.dataset.r!==undefined){s.ex[s.idx].sets[+t.dataset.r].r=t.value;saveSess();exKc(s);lvlLive(s)}
 if(t.id==='rkm'||t.id==='rmin'||t.id==='rhr'){s.run[{rkm:'km',rmin:'min',rhr:'hr'}[t.id]]=t.value;saveSess();runLive()}
 if(t.id==='rkgx'){s.run.kg=runKgV(t.value);saveSess();runLive()}});
const pro=new ResizeObserver(()=>{if(S.view==='stats')drawProg()});pro.observe(document.body);
function route(){const h=location.hash.slice(1);if(TN[h])S.view=h}
// пункт 35: запам'ятати (поки на екрані), які розділи Налаштувань відкриті — подія toggle не спливає, тож ловимо на захопленні
document.addEventListener('toggle',e=>{const d=e.target;if(!d||!d.dataset)return;if(d.dataset.libsec)(S.libShut=S.libShut||{})[d.dataset.libsec]=!d.open;if(d.dataset.sec&&S.view==='set')(S.setOpen=S.setOpen||{})[d.dataset.sec]=d.open;if(d.dataset.nrow&&S.view==='nal')(S.nalOpen=S.nalOpen||{})[d.dataset.nrow]=d.open;if(d.dataset.note)(S.noteOpen=S.noteOpen||{})[d.dataset.note]=d.open},true);
addEventListener('hashchange',()=>{if(S.menu)menu(false);route();render()});
// вага в рядку підходу: вийшли з поля (не на кнопку вибору ваги) — змінене значення зберігаємо
addEventListener('focusout',e=>{const t=e.target;if(!t||t.id!=='wox')return;const r=e.relatedTarget;if(r&&r.closest&&r.closest('.wpanel,.wpbg'))return;const s=S.sess,z=s&&s.ex[s.idx]&&s.ex[s.idx].sets[+t.dataset.woxi],v=parseFloat(String(t.value).replace(',','.'));if(z&&v>0&&v<=100&&Math.abs(v-(+z.w||0))>1e-6)wOther(+t.dataset.woxi)});
addEventListener('keydown',e=>{if(e.key==='Escape'&&S.menu)menu(false,true);if(e.key==='Enter'&&e.target&&e.target.dataset&&e.target.dataset.woxi!==undefined){e.preventDefault();wOther(+e.target.dataset.woxi)}});
// «Назад» на телефоні: закрити відкрите (меню ☰, панель ваги, вибір вправи, вікно; тренування згортається й лишається) →
// попередня вкладка → головна → «натисни ще раз, щоб вийти»
function goBack(){const sh=$('#sheet');
 if(S.menu){menu(false);return}                                   // п.30: спершу закривається меню ☰
 if(S.sel){selClose();return}                                     // п.52: панель вибору
 if(S.open==='sess'&&S.sess&&S.wp!=null){S.wp=null;renderSession();return}
 const pk=$('#picker');if(S.open==='sess'&&pk&&!pk.hidden){pk.hidden=true;pk.innerHTML='';return}
 if(sh&&!sh.hidden&&S.open==='add'){addBack();return}   // «Назад» у майстрі — крок назад, це не згода
 if(sh&&!sh.hidden){if(S.open==='sess'){S.open=null;sh.hidden=true;render();return}
  if(S.open==='day'&&S.dayBack){S.dayBack=false;renderCal(true);return}
  if(S.open==='detail'&&S.back==='sess'&&S.sess){S.open='sess';S.detail=null;renderSession();return}
  if(S.open==='detail'&&S.back==='pre'&&S.pre){S.detail=null;renderPre(S.pre);return}
  if(S.open==='onb'){if(S.onb&&S.onb.i>0)onbBack();else onbEnd();return}   // п.92: «Назад» на першому кроці = пропустити
  if(S.open==='mypick'){pickEnd(false);return}   // п.89: вибір вправ → редактор → (зміни?) → назад
  if(S.open==='myp'){mypBack();return}
  if(S.open==='mypto'){S.open='detail';renderDetail();return}
  closeSheet();return}
 const tab=v=>{S.view=v;try{history.replaceState(null,'','#'+v)}catch(e){}render();scrollTo(0,0)};
 if(S.tabs&&S.tabs.length){const v=S.tabs.pop();if(v!==S.view&&TN[v]){tab(v);return}}
 if(S.view!=='home'){tab('home');return}
 if(Date.now()-(S.exitAt||0)<3000){S.exitAt=0;PLAT.back.exit();return}
 S.exitAt=Date.now();toast('Натисни «Назад» ще раз, щоб вийти',3000)}
