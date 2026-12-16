/* ---------- storage ---------- */
let hist=[],store='local',col=null,loadNote='',pdoc=null;
function setHist(a){hist=a.map(exAW).sort((x,y)=>y.finished-x.finished);REC=null;render()}
// історія з пам'яті телефону: [] — ще немає; null — запис є, але не читається (пошкоджений). Тоді НІЧОГО не перезаписуємо,
// інакше одне нове тренування стерло б усю історію
function histLS(){let v;try{v=localStorage.getItem('gym2.hist')}catch(e){return null}if(v==null)return[];try{const a=JSON.parse(v);return Array.isArray(a)?a:null}catch(e){return null}}
const HBAD='Історію на телефоні не вдалося прочитати — щоб її не стерти, зараз нічого не записується. Закрий і відкрий застосунок; якщо не допоможе — «Відновити з файлу» (меню ☰ → «Резервна копія й оновлення»).';
function useLocal(){store='local';const h0=histLS();if(h0===null){loadNote=HBAD;setHist([]);return}const h=h0;if(!h.length&&BUILD!=='claude')loadNote='Історії ще немає. Щоб перенести її: меню ☰ зверху зліва → «Резервна копія й оновлення» → «Відновити з файлу».';setHist(h)}
const storeNote=()=>store==='db'?'Історія зберігається у твоєму акаунті Claude.':BUILD==='claude'?'Історія зберігається лише в цьому браузері.':'Історія зберігається на цьому телефоні. Раз на місяць роби резервну копію (меню ☰ → «Резервна копія й оновлення»).';
async function initStore(){try{const use=window.claude&&window.claude.use;if(!use)return useLocal();
 use('downloads').then(x=>{if(x)PLAT.files.useClaude(x)}).catch(()=>{});
 const db=await use('db');if(!db)return useLocal();store='db';col=db.collection('workouts');
 pdoc=db.doc('profile/me');pdoc.onSnapshot(sn=>{if(sn.exists){PROF=profFix(sn.data());LS.set('gym2.prof',PROF);REC=null;if(S.open==='prof')renderProf(true);else if(!S.open)render()}},()=>{});
 const tm=setTimeout(()=>{loadNote='Історія ще завантажується…';render()},10000);
 col.onSnapshot(s=>{clearTimeout(tm);loadNote='';setHist(s.docs.map(d=>({id:d.id,...d.data()})))},err=>{clearTimeout(tm);loadNote='Не вдалося завантажити історію.';render()})}catch(e){useLocal()}}
const FULL='Пам’ять застосунку заповнена — НЕ збережено. Зроби резервну копію (меню ☰ → «Резервна копія й оновлення») і звільни місце на телефоні.';
async function saveW(w){if(store==='db'&&col){try{await col.doc(w.id).set(w);return true}catch(e){toast('Не вдалося зберегти: '+(e&&e.code||'помилка'));return false}}
 const h0=histLS();if(h0===null){toast(HBAD,8000);return false}const a=h0.filter(x=>x.id!==w.id);a.push(w);if(!LS.set('gym2.hist',a)){toast(FULL,7000);return false}setHist(a);return true}
// запис не вдався (пам'ять заповнена): попередження, але не частіше ніж раз на 30 с — saveSess пишеться на кожен дотик
let fullAt=0;function lsFull(){const n=Date.now();if(n-fullAt>=3e4||n<fullAt){fullAt=n;toast(FULL,7000)}}
let pT=null;
function saveProf(now){if(!LS.set('gym2.prof',PROF))lsFull();REC=null;clearTimeout(pT);const go=async()=>{if(pdoc){try{await pdoc.set(JSON.parse(JSON.stringify(PROF)))}catch(e){toast('Профіль не збережено: '+(e&&e.code||'помилка'))}}};if(now)go();else pT=setTimeout(go,700)}
async function delW(id){if(store==='db'&&col){try{await col.doc(id).delete()}catch(e){toast('Не вдалося видалити')}return}
 const h0=histLS();if(h0===null){toast(HBAD,8000);return}const a=h0.filter(x=>x.id!==id);if(!LS.set('gym2.hist',a)){toast(FULL,7000);return}setHist(a)}

