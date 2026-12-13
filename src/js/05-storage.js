/* ---------- storage ---------- */
let hist=[],store='local',col=null,loadNote='',pdoc=null;
function setHist(a){hist=a.slice().sort((x,y)=>y.finished-x.finished);REC=null;render()}
function useLocal(){store='local';const h=LS.get('gym2.hist',[]);if(!h.length&&BUILD!=='claude')loadNote='Історії ще немає. Щоб перенести її: меню ☰ зверху зліва → «Налаштування» → Резервна копія → «Відновити з файлу».';setHist(h)}
const storeNote=()=>store==='db'?'Історія зберігається у твоєму акаунті Claude.':BUILD==='claude'?'Історія зберігається лише в цьому браузері.':'Історія зберігається на цьому телефоні. Раз на місяць роби резервну копію в Налаштуваннях.';
async function initStore(){try{const use=window.claude&&window.claude.use;if(!use)return useLocal();
 use('downloads').then(x=>{if(x)PLAT.files.useClaude(x)}).catch(()=>{});
 const db=await use('db');if(!db)return useLocal();store='db';col=db.collection('workouts');
 pdoc=db.doc('profile/me');pdoc.onSnapshot(sn=>{if(sn.exists){PROF=Object.assign({},PDEF,sn.data());LS.set('gym2.prof',PROF);REC=null;if(S.open==='prof')renderProf(true);else if(!S.open)render()}},()=>{});
 const tm=setTimeout(()=>{loadNote='Історія ще завантажується…';render()},10000);
 col.onSnapshot(s=>{clearTimeout(tm);loadNote='';setHist(s.docs.map(d=>({id:d.id,...d.data()})))},err=>{clearTimeout(tm);loadNote='Не вдалося завантажити історію.';render()})}catch(e){useLocal()}}
const FULL='Пам’ять застосунку заповнена — НЕ збережено. Зроби резервну копію в Налаштуваннях і звільни місце на телефоні.';
async function saveW(w){if(store==='db'&&col){try{await col.doc(w.id).set(w);return true}catch(e){toast('Не вдалося зберегти: '+(e&&e.code||'помилка'));return false}}
 const a=LS.get('gym2.hist',[]).filter(x=>x.id!==w.id);a.push(w);if(!LS.set('gym2.hist',a)){toast(FULL,7000);return false}setHist(a);return true}
let pT=null;
function saveProf(now){LS.set('gym2.prof',PROF);REC=null;clearTimeout(pT);const go=async()=>{if(pdoc){try{await pdoc.set(JSON.parse(JSON.stringify(PROF)))}catch(e){toast('Профіль не збережено: '+(e&&e.code||'помилка'))}}};if(now)go();else pT=setTimeout(go,700)}
async function delW(id){if(store==='db'&&col){try{await col.doc(id).delete()}catch(e){toast('Не вдалося видалити')}return}
 const a=LS.get('gym2.hist',[]).filter(x=>x.id!==id);LS.set('gym2.hist',a);setHist(a)}

