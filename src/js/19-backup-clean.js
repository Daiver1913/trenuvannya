/* ---------- backup file: strict cleaning ---------- */
const SAN=(()=>{const T0=946684800000,txt=(v,n)=>typeof v==='string'?v.replace(/[<>`\u0000-\u001f\u007f\u2028\u2029]/g,'').trim().slice(0,n):'';
 const num=(v,a,b,int)=>{if(typeof v==='string'&&v.trim()!=='')v=+v;if(typeof v!=='number'||!isFinite(v)||v<a||v>b)return null;return int?Math.round(v):v};
 const ts=v=>num(v,T0,Date.now()+864e5,1),ID=/^[\w-]{1,60}$/;
 function set(t){if(!t||typeof t!=='object')return null;const w=num(t.w,0,500),r=num(t.r,0,1000,1);if(w===null||r===null)return null;const o={w,r};const k=txt(t.k,40);if(k)o.k=k;const at=num(t.at,0,864e2,1);if(at!==null)o.at=at;const rs=num(t.rs,0,900,1);if(rs!==null)o.rs=rs;if(t.bad===1||t.bad===true)o.bad=1;return o}
 function ex(z){if(!z||typeof z!=='object'||typeof z.id!=='string'||!Object.hasOwn(EX,exA(z.id))||!Array.isArray(z.sets))return null;const sets=z.sets.slice(0,100).map(set).filter(Boolean);return sets.length?{id:exA(z.id),sets}:null}
 function workout(w){if(!w||typeof w!=='object'||Array.isArray(w)||typeof w.id!=='string'||!ID.test(w.id))return null;const fin=ts(w.finished);if(fin===null)return null;
  const o={id:w.id,title:txt(w.title,80),day:/^[A-Z]{1,3}$/.test(w.day)?w.day:'',started:ts(w.started)??fin,finished:fin,dur:num(w.dur,0,864e2,1)??0,volume:num(w.volume,0,1e7)??0,ex:Array.isArray(w.ex)?w.ex.slice(0,60).map(ex).filter(Boolean):[]};
  if(typeof w.src==='string'&&/^[a-z]{1,12}$/.test(w.src))o.src=w.src;const app=txt(w.app,60);if(app)o.app=app;const hct=num(w.hct,0,999,1);if(hct!==null)o.hct=hct;const rest=num(w.rest,0,900,1);if(rest!==null)o.rest=rest;const wk=num(w.wkcal,0,2e4,1);if(wk!==null)o.wkcal=wk;if(Number.isInteger(w.rpe)&&w.rpe>=1&&w.rpe<=10)o.rpe=w.rpe;const lf=num(w.left,0,999,1);if(lf!==null)o.left=lf;
  if(Array.isArray(w.hr)){const h=[];for(let i=0;i+1<w.hr.length&&h.length<2e4;i+=2){const t=num(w.hr[i],0,864e2,1),b=num(w.hr[i+1],30,250,1);if(t!==null&&b!==null)h.push(t,b)}if(h.length)o.hr=h}
  if(w.run&&typeof w.run==='object'&&!Array.isArray(w.run)){const r={},km=num(w.run.km,0,500),sec=num(w.run.sec,0,2e5,1);if(km!==null)r.km=km;if(sec!==null)r.sec=sec;if('hr' in w.run)r.hr=num(w.run.hr,30,250,1);const hx=num(w.run.hrmax,30,250,1);if(hx!==null)r.hrmax=hx;const kg=num(w.run.kg,0,50);if(kg!==null)r.kg=kg;o.run=r}
  return o}
 const nums=(a,lo,hi,max)=>Array.isArray(a)?a.slice(0,max).map(v=>num(v,lo,hi)).filter(v=>v!==null):null;
 const list=(a,max,f)=>Array.isArray(a)?a.slice(0,max).map(x=>x&&typeof x==='object'?f(x):null).filter(Boolean):null;
 function profile(p){if(!p||typeof p!=='object'||Array.isArray(p))return null;const o={};
  for(const k of ['name','born','height','hrmax'])if(k in p)o[k]=txt(String(p[k]??''),40);
  for(const k of ['wake','sig','theme','fs','bkr','sex','upd','wk'])if(typeof p[k]==='string'&&/^[a-z]{1,8}$/.test(p[k]))o[k]=p[k];
  const kb=nums(p.kb,1,100,20),db=nums(p.db,0.5,100,20);if(kb)o.kb=kb;if(db)o.db=db;
  if(p.plan&&typeof p.plan==='object'){const s=num(p.plan.s,0,14,1),r=num(p.plan.r,0,14,1),km=num(p.plan.km,0,500);if(s!==null&&r!==null&&km!==null)o.plan={s,r,km}}
  if(p.restEx&&typeof p.restEx==='object'&&!Array.isArray(p.restEx)){const r={};for(const[k,v]of Object.entries(p.restEx).slice(0,300)){const n=num(v,15,600,1);if(/^[a-z0-9_]{1,30}$/.test(k)&&n!==null)r[k]=n}if(Object.keys(r).length)o.restEx=r}
  for(const[k,a,b]of[['wkd',0,6],['rest',0,900],['recov',0,10],['bk',0,Date.now()+864e5],['bkNext',0,Date.now()+400*864e5]]){const v=num(p[k],a,b,1);if(v!==null)o[k]=v}
  const bw=list(p.bw,3000,x=>{const t=ts(x.t),kg=num(x.kg,30,250);return t!==null&&kg!==null?{t,kg}:null});if(bw)o.bw=bw;
  const meas=list(p.meas,3000,x=>{const t=ts(x.t);if(t===null)return null;const m={t};let n=0;for(const f of['chest','arm','waist','thigh']){const v=num(x[f],0.1,300);if(v!==null){m[f]=v;n++}}return n?m:null});if(meas)o.meas=meas;
  const goals=list(p.goals,200,g=>{const id=typeof g.id==='string'&&/^g\d{1,15}$/.test(g.id)?g.id:null;if(!id)return null;
   if(g.t==='run'){const km=num(g.km,0.1,500),min=num(g.min,1,3000);return km!==null&&min!==null?{id,t:'run',km,min}:null}
   if(g.t==='ex'&&typeof g.e==='string'&&Object.hasOwn(EX,g.e)){const w=num(g.w,0,500),r=num(g.r,1,1000,1);return w!==null&&r!==null?{id,t:'ex',e:g.e,w,r}:null}return null});if(goals)o.goals=goals;
  if(Array.isArray(p.clOk))o.clOk=p.clOk.slice(0,5000).filter(x=>typeof x==='string'&&ID.test(x));
  return Object.keys(o).length?o:null}
 return function(j){const raw=Array.isArray(j)?j:j&&typeof j==='object'&&Array.isArray(j.workouts)?j.workouts:[];const seen=new Set(),ws=[];
  for(const w of raw.slice(0,20000)){const c=workout(w);if(c&&!seen.has(c.id)){seen.add(c.id);ws.push(c)}}
  return{workouts:ws,profile:Array.isArray(j)?null:profile(j&&j.profile),dropped:raw.length-ws.length}}})();
// відновлення з файлу — спосіб полагодити пошкоджену історію: старий нечитабельний запис спершу відкладаємо в gym2.hist.bad (якщо вистачає місця)
async function addMany(ws,prog){if(store==='local'){let h0=histLS();if(h0===null){let v;try{v=localStorage.getItem('gym2.hist')}catch(e){toast(HBAD,8000);return null}try{localStorage.setItem('gym2.hist.bad',v||'')}catch(e){}h0=[]}const m=new Map(h0.map(w=>[w.id,w]));ws.forEach(w=>m.set(w.id,w));const a=[...m.values()];if(!LS.set('gym2.hist',a)){toast(FULL,7000);return null}loadNote='';setHist(a);return ws.length}let ok=0;for(const w of ws){if(await saveW(w))ok++;if(prog&&ok%25===0)prog(ok)}return ok}
