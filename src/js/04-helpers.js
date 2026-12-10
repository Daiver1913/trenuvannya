/* ---------- helpers ---------- */
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const LS={get(k,d){try{const v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const fmtD=t=>new Date(t).toLocaleDateString('uk-UA',{day:'numeric',month:'short',year:new Date(t).getFullYear()!==new Date().getFullYear()?'numeric':undefined});
const fmtDur=s=>{s=Math.round(s);const h=Math.floor(s/3600),m=Math.floor(s%3600/60);return h?`${h} год ${m} хв`:`${m} хв`};
const fmtT=s=>{s=Math.round(s);const h=Math.floor(s/3600),m=Math.floor(s%3600/60),x=s%60;return(h?h+':'+String(m).padStart(2,'0'):m)+':'+String(x).padStart(2,'0')};
const pace=(km,sec)=>km>0?fmtT(sec/km):'—';
const tn=n=>n>=10000?[(n/1000).toLocaleString('uk-UA',{maximumFractionDigits:1}),'т']:[Math.round(n).toLocaleString('uk-UA'),'кг'];
const tns=n=>tn(n).join(' ');
const wlabel=s=>s.k||(s.w?String(s.w):'власна вага');
const day0=t=>{const d=new Date(t);d.setHours(0,0,0,0);return d.getTime()};
const ago=t=>{const d=Math.round((day0(Date.now())-day0(t))/864e5);return d<=0?'сьогодні':d===1?'вчора':d<5?d+' дні тому':d+' днів тому'};
function weekStart(t){const d=new Date(t);d.setHours(0,0,0,0);d.setDate(d.getDate()-((d.getDay()+6)%7));return d.getTime()}
function toast(m,ms){const t=$('#toast');t.textContent=m;t.hidden=false;clearTimeout(toast.h);toast.h=setTimeout(()=>t.hidden=true,ms||2400)}

