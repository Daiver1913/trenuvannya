/* ---------- detail ---------- */
// п.90 (Daiver, 16.12.2026): блок «Моя статистика» з картки вправи прибрано; дані лишаються в історії, статистиці й рекордах
function renderDetail(){const e=S.detail,E=EX[e],sh=$('#sheet'),mm=mediaMus(e);sh.hidden=false;
 sh.innerHTML=`<div class="wrap"><div class="bar"><button class="ghost" data-close>‹ Назад</button></div><div class="layout"><div>${mm||media(e)}</div><div class="glass pad"><div class="eyebrow">ВПРАВА</div><h1 style="font-size:clamp(28px,5vw,40px);margin:4px 0 8px">${E.n}</h1><div class="vzrow">${eqb(e)}${lvlTag(e)}</div>
 ${mm?'':`<div style="margin-top:14px"><div class="tag">Яскраві — основні м'язи, приглушені — допоміжні</div>${mchips(E.pr,E.se)}</div>`}
 ${E.h&&E.h[0]||TECH[e]?`<h3 style="margin-top:18px">Техніка</h3>${E.h&&E.h[0]?`<p style="margin:0"><b>Початок:</b> ${E.h[0]}</p>${E.h[1]?`<p style="margin:6px 0 0"><b>Кінець:</b> ${E.h[1]}</p>`:''}`:''}${howBlocks(e)}`:''}
 ${e==='run'||S.back==='sess'?'':`<div class="mypbtns"><button class="ghost" data-mypnew="${e}">＋ Нова програма</button><button class="ghost" data-mypto="${e}">Додати до програми…</button></div>`}</div></div></div>`}   // п.89: дві кнопки (рішення Daiver); під час тренування їх немає

