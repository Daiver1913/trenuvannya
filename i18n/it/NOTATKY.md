# Італійська (it-IT) — словник термінів, етап 1

Файл словника: `i18n/it/glossary.json` (плаский «ключ → переклад», 112 ключів).

## Загальні рішення

- **Мова:** італійська для Італії (it-IT).
- **Звертання — на «tu» (ти).** Італійські фітнес-застосунки й довідники звертаються до користувача на «tu»
  в наказовому способі: «Assumi una posizione eretta…», «Tira il kettlebell…», «Solleva i talloni…»
  (MuscleWiki IT, Fitwill IT, My-personaltrainer, Lyfta IT — див. джерела нижче). «Lei» у фітнесі звучить
  холодно й офіційно. Тримаю «tu» скрізь (напр. `term.rpe` «Quanto è stato faticoso…» — безособово, без «Lei»).
- **Англіцизми.** В італійських залах багато вправ звуть англійською (squat, crunch, curl, swing, snatch,
  floor press, military press, Arnold press, renegade row). Де італійська назва справді вживана (rematore,
  stacco, affondi, croci, tirate al mento, ponte glutei, piegamenti) — беру її; де ні — англійську, як у
  італійських застосунках.
- **Віджимання = «piegamenti sulle braccia».** Розмовно кажуть ще «flessioni», але My-personaltrainer прямо
  пише, що «flessioni» — неточна назва, а Fitwill IT і Project inVictus вживають «piegamenti». Тому вся
  родина віджимань — «Piegamenti …», а «flessioni» лишаю лише для нахилів у бік («Flessioni laterali»),
  щоб не плутати.
- **Жим гирі вгору = «Military press»** (як у Fitwill IT: «Military Press Con Kettlebell A Un Braccio»,
  «Military Press Con Due Kettlebell Da Seduti»).
- **М'язи** — назви з італійського MuscleWiki й залів, у множині й з малої літери, як в українському `MN`
  («dorsali», «trapezi», «zona lombare», «femorali»), а не латинська анатомія.
- **Множина** (`Intl.PluralRules('it')`, перевірено в node 22): категорії `one`, `many`, `other`.
  `many` — це мільйони (1 000 000 → «1000000 di serie», в італійській після «milione» стоїть «di»).
  0, 2, 5 → `other`; 1 → `one`.
- **Довжини:** чипи ≤ 14, вкладки ≤ 10, кнопки ≤ 16 — усе в межах (найдовше: «Guida e consigli» = 16,
  «Corpo libero» = 12, «Progressi» = 9).
- **Бренди.** TRX — торгова марка, тому в `cat.bands` не пишу її: «Elastici e cinghie» (cinghie per
  l'allenamento in sospensione = підвісні петлі).

## Таблиця

### Категорії й тип вправи

| ключ | українською | італійською | джерело / пояснення |
|---|---|---|---|
| cat.bodyweight.title / .chip | З власною вагою / Власна вага | A corpo libero / Corpo libero | «esercizi a corpo libero» — https://www.my-personaltrainer.it/allenamento/push-up-come-si-fa-a-cosa-serve-ed-errori-comuni.html |
| cat.kettlebell.title / .chip | Гирі / Гиря | Kettlebell / Kettlebell | в Італії гирю звуть «kettlebell» — https://www.my-personaltrainer.it/allenamento/kettlebell-perche-sceglierle-esercizi-e-muscoli-coinvolti.html |
| cat.dumbbell.title / .chip | Гантелі | Manubri | https://www.my-personaltrainer.it/Esercizi/Rematore_con_manubrio.html |
| cat.barbell.title / .chip | Штанга | Bilanciere | https://www.my-personaltrainer.it/allenamento/rematore-bilanciere-come-esegue-benefici-errori-non-commettere.html |
| cat.pullup_bar.title / .chip | Турнік і бруси / Турнік | Sbarra e parallele / Sbarra | «sbarra» (турнік), «parallele» (бруси) — https://www.my-personaltrainer.it/crunch-inverso-parallele-come-esegue-benefici-errori-non-commettere.html |
| cat.machine.title / .chip | Тренажери | Macchine | «shoulder press machine» — https://www.my-personaltrainer.it/allenamento/shoulder-press-machine-come-si-esegue-benefici-ed-errori-da-non-commettere.html |
| cat.bands.title / .chip | Еспандери й петлі / Еспандери | Elastici e cinghie / Elastici | «elastico» — https://fitwill.app/it/exercise/4685/bar-band-standing-side-bend/ ; без бренду TRX |
| cat.cardio.title / .chip | Кардіо | Cardio | загальновживане |
| ty.s | силова | forza | «Forza: 1-20 rep» — https://www.projectinvictus.it/ipertrofia-muscolare-la-guida-completa/ |
| ty.c | кардіо | cardio | загальновживане |
| ty.m | силово-кардіо | forza e cardio | описово; див. спірні |

### Вправи (44)

| ключ | українською | італійською | джерело |
|---|---|---|---|
| ex.decline_pushup | Віджимання з ногами на лавці | Piegamenti declinati | https://musclewiki.com/it-it/exercise/decline-push-up ; https://fitwill.app/it/exercise/3935/kneeling-decline-push-up/ («Piegamenti In Declinata») |
| ex.pushup | Віджимання від підлоги | Piegamenti sulle braccia | https://www.projectinvictus.it/piegamenti-sulle-braccia-esecuzione-e-muscoli-coinvolti/ |
| ex.squat | Присідання | Squat | https://www.my-personaltrainer.it/allenamento/come-fare-lo-squat-in-modo-corretto.html |
| ex.lunge | Випади назад | Affondi posteriori | https://www.my-personaltrainer.it/allenamento/come-eseguire-gli-affondi-per-i-glutei-la-variante-piu-efficace.html |
| ex.glute_bridge | Сідничний міст | Ponte glutei | https://www.my-personaltrainer.it/Tv/Esercizi/Ponte_glutei.html |
| ex.superman | «Супермен» лежачи на животі | Superman | https://fitprime.com/it/magazine/esercizio-superman |
| ex.crunch | Скручування лежачи | Crunch a terra | https://www.my-personaltrainer.it/Esercizi/Crunch_a_terra.html |
| ex.jump_squat | Присідання з вистрибуванням | Jump squat | https://www.my-personaltrainer.it/allenamento/jump-squat-come-eseguirli-senza-errori.html |
| ex.pike_pushup | Віджимання «гірка» на плечі | Pike push-up | https://fitwill.app/it/exercise/3818/pike-push-up/ |
| ex.burpee | Берпі | Burpee | https://www.my-personaltrainer.it/allenamento/burpees.html |
| ex.floor_press | Жим гирі однією рукою лежачи | Floor press con kettlebell a un braccio | https://www.physitrack.com/it/exercise-library/how-to-perform-the-floor-press-kettlebell-exercise ; https://musclewiki.com/it-it/exercise/kettlebell-single-arm-floor-press |
| ex.oh_ext | Розгинання з-за голови однією рукою сидячи | Estensioni tricipiti sopra la testa a un braccio da seduto | https://fitwill.app/it/exercise/6159/dumbbell-seated-single-arm-overhead-triceps-extension-left-side/ («Estensione Tricipiti Sopra La Testa Con Manubrio Da Seduto») |
| ex.calf_shrug | Підйом навшпиньки + підйом плечей | Calf raise + scrollate | https://fitprime.com/it/magazine/calf-raises ; «scrollate» (shrug) — https://musclewiki.com/it-it/exercises/traps/8 |
| ex.deadlift | Станова тяга з гирями | Stacco da terra con kettlebell | https://fitwill.app/it/exercise/3322/kettlebell-deadlift/ ; https://www.lyfta.app/it/exercise/stacco-con-kettlebell-8df |
| ex.row | Тяга гирі однією рукою в нахилі | Rematore con kettlebell a un braccio | https://www.corahealth.app/it/exercises/kettlebell-one-arm-row |
| ex.halo | Обертання гирі навколо голови | Halo con kettlebell | англ. назва без італ. відповідника; https://www.acefitness.org/resources/everyone/exercise-library/394/halo/ (італ. сторінки не знайшов — див. спірні) |
| ex.side_press | Жим гирі однією рукою вгору | Military press con kettlebell a un braccio | https://fitwill.app/it/exercise/0539/kettlebell-one-arm-military-press-to-the-side/ |
| ex.gorilla | Тяга «горила» | Gorilla row | https://musclewiki.com/it-it/exercise/kettlebell-gorilla-row |
| ex.goblet_mob | Гоблет-присідання (мобільність) | Goblet squat (mobilità) | https://fitwill.app/it/exercise/2993/kettlebell-goblet-squat-mobility/ |
| ex.windmill | Низький млин з гирею | Windmill basso con kettlebell | https://www.physitrack.com/it/exercise-library/how-to-perform-the-kettlebell-windmills |
| ex.wrist | Згинання зап'ястя | Curl per i polsi | https://fitwill.app/it/exercise/2633/dumbbell-seated-palms-up-wrist-curl/ |
| ex.twist | Скручування з поворотами з гирею | Russian twist con kettlebell | https://www.my-personaltrainer.it/allenamento/russian-twist-variazioni-torsione-russa.html |
| ex.snatch | Ривок гирі однією рукою | Snatch con kettlebell a un braccio | https://fitwill.app/it/exercise/0542/kettlebell-one-arm-snatch/ |
| ex.suitcase | Станова тяга «валіза» | Stacco a valigia con kettlebell | https://musclewiki.com/it-it/exercise/kettlebell-suitcase-deadlift («Stacco a valigia con kettlebell») |
| ex.run | Біг | Corsa | https://runlovers.it/2021/i-parametri-per-allenare-la-corsa-il-passo/ |
| ex.conc_curl | Концентроване згинання на біцепс | Curl di concentrazione | https://www.my-personaltrainer.it/Esercizi/Curl_di_concentrazione.html |
| ex.swing | Махи гирею | Kettlebell swing | https://tg24.sky.it/lifestyle/approfondimenti/kettlebell-swing-esecuzione |
| ex.upright_row | Тяга гирі до підборіддя | Tirate al mento con kettlebell | https://www.my-personaltrainer.it/Tv/Esercizi/Row_verticale_kettlebell.html |
| ex.low_fly | Розведення гир лежачи на лавці | Croci su panca con kettlebell | https://www.my-personaltrainer.it/Tv/Esercizi/Croci_kettlebell_panca_piana.html |
| ex.alt_curl | Почергове згинання на біцепс | Curl alternato | https://www.my-personaltrainer.it/allenamento/curl-manubri-alternato-con-supinazione-come-si-esegue-benefici-ed-errori-da-non-commettere.html |
| ex.arnold | Жим Арнольда | Arnold press | https://www.my-personaltrainer.it/Tv/Esercizi/Arnoldpress_manubri.html («Arnold press con manubri o Kettlebell») |
| ex.bottoms_up | Взяття гирі дном догори з вису | Bottoms-up clean con kettlebell | https://fitwill.app/it/exercise/4846/kettlebell-lying-on-floor-single-arm-bottoms-up-chest-press/ («bottoms-up» в італ. назвах); див. спірні |
| ex.figure8 | «Вісімка» з гирею | Figura 8 con kettlebell | https://www.lyfta.app/it/exercise/kettlebell-figura-8-6o8 |
| ex.dbl_clean | Почергове взяття двох гир з вису | Hang clean alternato con due kettlebell | https://www.rawtraining.eu/?p=8091 («Double hang clean», італ. енциклопедія kettlebell) |
| ex.two_arm_row | Тяга двох гир у нахилі | Rematore con due kettlebell | https://www.corahealth.app/it/exercises/kettlebell-two-arm-row |
| ex.hammer | Молоткові згинання | Curl a martello | https://www.my-personaltrainer.it/allenamento/hammer-curl-come-esegue-benefici-errori-non-commettere.html ; https://www.lyfta.app/it/exercise/curl-con-martello-e-manubri-6i5 |
| ex.curl | Згинання на біцепс з гирею | Curl con kettlebell | https://musclewiki.com/it-it/exercise/kettlebell-curl |
| ex.deep_pushup | Глибокі віджимання на гирях | Piegamenti profondi sui kettlebell | https://www.lyfta.app/it/exercise/push-up-profondi-con-kettlebell-8ur |
| ex.oh_ext2 | Розгинання з-за голови двома руками | Estensioni tricipiti sopra la testa a due mani | https://musclewiki.com/it-it/exercise/kettlebell-overhead-tricep-extension ; https://www.my-personaltrainer.it/allenamento/estensioni-dietro-testa-come-eseguono-benefici-errori-non-commettere.html |
| ex.goblet | Гоблет-присідання | Goblet squat | https://www.physitrack.com/it/exercise-library/how-to-perform-the-kettlebell-goblet-squats |
| ex.renegade | Тяга «ренегат» у планці | Renegade row | https://www.corahealth.app/it/exercises/kettlebell-alternating-renegade-row |
| ex.seated_press | Жим двох гир сидячи | Military press da seduto con due kettlebell | https://fitwill.app/it/exercise/1438/kettlebell-seated-two-arm-military-press/ |
| ex.side_bend | Нахили в бік з гирею | Flessioni laterali con kettlebell | https://fitwill.app/it/exercise/2597/dumbbell-side-bend/ («Flessioni Laterali Con Manubrio») |
| ex.sumo | Сумо-присідання з гирею | Squat sumo con kettlebell | https://www.my-personaltrainer.it/Tv/Esercizi/Sumo_squat_kettlebell_combinato_swing_braccia.html |

### М'язи (13)

Джерело для всіх — італійська бібліотека вправ MuscleWiki (список груп м'язів: «Addominali, Bicipiti, Dorsali,
Trapezi, Zona lombare…») https://musclewiki.com/it-it/exercises і статті My-personaltrainer про групи м'язів
https://www.my-personaltrainer.it/allenamento/quali-gruppi-muscolari-dovresti-allenare-insieme.html

| ключ | українською | італійською |
|---|---|---|
| mus.chest | груди | pettorali |
| mus.shoulders | дельти | deltoidi |
| mus.triceps | трицепс | tricipiti |
| mus.biceps | біцепс | bicipiti |
| mus.forearms | передпліччя | avambracci |
| mus.abs | прес | addominali |
| mus.quads | квадрицепс | quadricipiti |
| mus.calves | литки | polpacci |
| mus.traps | трапеція | trapezi |
| mus.lats | найширші | dorsali |
| mus.lowerback | поперек | zona lombare |
| mus.glutes | сідниці | glutei |
| mus.hamstrings | біцепс стегна | femorali |

### Слова застосунку (term.*)

| ключ | українською | італійською | джерело / пояснення |
|---|---|---|---|
| term.exercise | вправа | esercizio | загальновживане |
| term.set | підхід | serie | «serie e ripetizioni» — https://www.projectinvictus.it/programmazione-allenamento-palestra/ |
| term.rep | повтор | ripetizione | там само |
| term.program | програма тренувань | scheda di allenamento | в італ. залах денний комплекс — «scheda» — https://www.my-personaltrainer.it/allenamento/come-si-abbinano-i-gruppi-muscolari-in-palestra-ecco-come-dividere-la-scheda.html |
| term.rest | Відпочинок | Riposo | див. спірні (rest ≠ recovery) |
| term.weight | вага | peso | |
| term.per_arm | на кожну руку | per braccio | |
| term.left / term.right | Л / П | S / D | sinistra / destra |
| term.readiness | готовність м'язів | prontezza muscolare | див. спірні |
| term.lifted_total | Піднято загалом | Totale sollevato | |
| term.kcal / term.km | ккал / км | kcal / km | |
| term.pace | Темп | Passo | «il passo (min/km)» — https://runlovers.it/2021/i-parametri-per-allenare-la-corsa-il-passo/ |
| term.recovery | Відновлення | Recupero | сон, пульс у спокої, відновлення пульсу |
| term.rpe | Наскільки важко було загалом? | Quanto è stato faticoso nel complesso? | |
| term.difficulty.* | Легка / Середня / Важка | Facile / Media / Difficile | прикметник до «difficoltà» (ж. р.) |
| term.tab.home | Головна | Home | так в італ. застосунках |
| term.tab.stats | Статистика | Progressi | «Statistiche» = 11 > 10; див. питання |
| term.tab.exercises | Вправи | Esercizi | |
| term.tab.devices | Пристрої | Device | «Dispositivi» = 11 > 10; див. питання |
| term.btn.finish | Завершити | Termina | |
| term.btn.collapse | Згорнути | Comprimi | як в Android it |
| term.btn.next | Далі | Avanti | |
| term.btn.howto | Як виконувати й поради | Guida e consigli | 16 символів; «Esecuzione e consigli» = 21 — задовге |
| term.btn.done | Зроблено | Fatto | заголовок підсумку |
| term.btn.remove | Прибрати | Rimuovi | |
| term.faster / term.slower | на {t} швидше / на {t} довше | {t} in meno / {t} in più | «12 min e 23 s in meno» — природно для часу |
| term.min / sec / hour | хв / с / год | min / s / h | |
| term.sets_n | {n} підхід… | one «{n} serie», many «{n} di serie», other «{n} serie» | «serie» не змінюється |
| term.reps_n | {n} повтор… | one «{n} ripetizione», many «{n} di ripetizioni», other «{n} ripetizioni» | |

## Спірні терміни (варіанти і чому обрано)

1. **Віджимання: «Piegamenti» vs «Flessioni».** «Flessioni» частіше в розмові, «piegamenti sulle braccia» —
   у довідниках (My-personaltrainer, Project inVictus, Fitwill IT). Обрав «Piegamenti»; «flessioni» залишив
   для нахилів у бік.
2. **term.rest «Riposo» vs «Recupero».** В італ. залах паузу між підходами часто звуть «recupero», але
   «Recupero» потрібне для `term.recovery` (сон, пульс). Щоб одне слово не означало двох речей:
   відпочинок між підходами — «Riposo» (як «Timer di riposo» в італ. версіях трекерів), відновлення — «Recupero».
3. **term.program «scheda di allenamento» vs «programma di allenamento».** «Programma» звучить як план на
   тижні/місяці; денний комплекс у залі — «scheda» («Scheda A, Scheda B»). Обрав «scheda».
4. **Жими гирі: «Military press» vs «Lento avanti» / «Distensioni sopra la testa».** «Lento avanti» — переважно
   зі штангою; Fitwill IT для гирі пише «Military press». Обрав одне слово «press» для всієї родини
   (floor press, military press, Arnold press).
5. **ex.side_bend «Flessioni laterali» vs «Piegamenti laterali».** Обидва вживані; «piegamenti» вже зайняте
   віджиманнями.
6. **ex.suitcase «Stacco a valigia con kettlebell» vs «Suitcase deadlift».** Італ. MuscleWiki — «Stacco a
   valigia»; узгоджено з «Stacco da terra».
7. **ex.bottoms_up «Bottoms-up clean».** Італійської назви не знайшов (Lyfta IT має машинний переклад
   «tocca il fondo in modo pulito» — непридатний). «Clean» в італ. гирьовому середовищі не перекладають
   («girata» — для штанги). Слово «з вису» (dall'hang) опустив заради стислості — питання нижче.
8. **ex.halo, ex.gorilla, ex.renegade, ex.windmill** — англійські назви без усталеного італ. відповідника;
   італ. сторінки є для gorilla (MuscleWiki IT), renegade (Cora IT), windmill (Physitrack IT); для halo
   знайшов лише англомовні джерела.
9. **ty.m «forza e cardio»** — описово; варіант «metabolico» точніший для тренера, але незрозумілий новачку.
10. **term.readiness «prontezza muscolare»** — дослівно; варіанти: «recupero muscolare» (зайнято), «stato dei
    muscoli» (розмито).

## Питання до Daiver

1. **Вкладки ≤ 10 символів:** «Statistiche» (11) не влазить → поставив «Progressi» (прогрес). Залишаємо, чи
   збільшити межу до 11 і писати «Statistiche»?
2. **«Пристрої»:** «Dispositivi» (11) не влазить → поставив англіцизм «Device» (в Італії його розуміють).
   Інший варіант — «Sensori» (але Health Connect — не датчик). Що обираєш, чи можна 11 символів?
3. **Вправ у коді 44, а не 42** (у завданні — 42). Переклав усі 44 (`src/js/01-exercises.js`, разом зі
   старими `old:1`).
4. **ex.bottoms_up:** додавати «dall'hang» (з вису), чи лишити коротко?
