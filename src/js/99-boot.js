/* ---------- запуск: останнім, коли всі модулі вже оголошені ---------- */
// (раніше стояло в 21-events.js — тоді перший показ екрана не бачив констант з 22-insights.js, напр. для кардіо в «Статистиці», п.66)
route();render();initStore();PLAT.init();updInit();PLAT.back.on(goBack);
if(onbNeed())onbStart();else if(PROF.rmd)rmdSync();   // п.92: знайомство при першому запуску; нагадування про тренування — на 7 днів наперед
// годинник: дані з Health Connect — при запуску й коли повертаєшся в застосунок (не частіше ніж раз на 5 хв)
wSync();document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&Date.now()-wCfg().at>3e5)wSync()});
