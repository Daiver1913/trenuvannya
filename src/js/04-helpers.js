/* ---------- helpers ---------- */
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const LS=PLAT.kv;
// значення з пам'яті не того типу (об'єкт чи число замість списку, список замість об'єкта) — порожнє, а не падіння екрана
const LSlist=k=>{const v=LS.get(k,[]);return Array.isArray(v)?v.filter(x=>x&&typeof x==='object'):[]};
const LSobj=k=>{const v=LS.get(k,null);return v&&typeof v==='object'&&!Array.isArray(v)?v:{}};
const fmtD=t=>new Date(t).toLocaleDateString('uk-UA',{day:'numeric',month:'short',year:new Date(t).getFullYear()!==new Date().getFullYear()?'numeric':undefined});
const fmtDur=s=>{s=Math.round(s);const h=Math.floor(s/3600),m=Math.floor(s%3600/60);return h?`${h} год ${m} хв`:`${m} хв`};
const fmtT=s=>{s=Math.round(s);const h=Math.floor(s/3600),m=Math.floor(s%3600/60),x=s%60;return(h?h+':'+String(m).padStart(2,'0'):m)+':'+String(x).padStart(2,'0')};
const pace=(km,sec)=>km>0?fmtT(sec/km):'—';
const tn=n=>[Math.round(n||0).toLocaleString('uk-UA'),'кг'];   // пункт 38: завжди в кілограмах («1 240 кг»), без тонн
const tns=n=>tn(n).join(' ');
const wlabel=s=>s.k||(s.w?String(s.w):'власна вага');
const day0=t=>{const d=new Date(t);d.setHours(0,0,0,0);return d.getTime()};
const ago=t=>{const d=Math.round((day0(Date.now())-day0(t))/864e5);return d<=0?'сьогодні':d===1?'вчора':d<5?d+' дні тому':d+' днів тому'};
// +n тижнів за календарем (не 168 годин: через перехід на літній/зимовий час тиждень буває 167 або 169)
const addWeeks=(t,n)=>{const d=new Date(t);d.setDate(d.getDate()+7*n);return d.getTime()};
// п.101 (Daiver, 17.12.2026): початок тижня — понеділок, неділя або «на вибір» (будь-який день; 0 — неділя … 6 — субота)
const wk0=()=>PROF.wk==='sun'?0:PROF.wk==='any'&&+PROF.wkd>=0&&+PROF.wkd<=6?+PROF.wkd:1;
function weekStart(t){const d=new Date(t);d.setHours(0,0,0,0);d.setDate(d.getDate()-(d.getDay()-wk0()+7)%7);return d.getTime()}   // початок тижня — з «Загальних» (меню ☰)
function toast(m,ms){const t=$('#toast');t.textContent=m;t.hidden=false;clearTimeout(toast.h);toast.h=setTimeout(()=>t.hidden=true,ms||2400)}

