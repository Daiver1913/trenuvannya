# Французька (fr) — словник термінів: рішення, джерела, питання

Мова: **fr-FR** (Франція), без регіоналізмів — зрозуміло в Бельгії, Швейцарії, Канаді.
Типографіка: нерозривний пробіл (U+00A0) перед «?» «!» «:»; апостроф — типографський «’».

## Звертання — на «tu»
Обрано **tu** (неформально). Причини: (1) застосунок українською звертається на «ти»; (2) багато французьких
фітнес-застосунків і спортивних брендів пишуть на «tu» (напр. Nike Training Club у App Store: «Entraîne-toi à ton rythme» —
https://apps.apple.com/FR/app/id301521403). Але не всі: Freeletics пише на «vous» (https://apps.apple.com/FR/app/id654810212).
Для коротких кнопок і заголовків форма звертання здебільшого не потрібна. У словнику етапу 1 вона не трапляється
(term.rpe сформульовано безособово). На етапі 2 — скрізь «tu», однаково.

## Множина (Intl.PluralRules('fr'))
`node -e "console.log(new Intl.PluralRules('fr').resolvedOptions().pluralCategories)"` → `many, one, other`.
- `one` — 0 і 1 (у французькій 0 — однина: «0 série»);
- `many` — мільйони (1 000 000, 2 000 000…): «1 000 000 **de** séries»;
- `other` — решта: «3 séries».

## Таблиця: ключ · українською · переклад · джерело
| ключ | українською | переклад | джерело |
|---|---|---|---|
| ex.decline_pushup | Віджимання з ногами на лавці | Pompes déclinées | https://fitwill.app/fr/exercise/0280/decline-push-up/ · https://www.corahealth.app/fr/exercises/decline-push-up |
| ex.pushup | Віджимання від підлоги | Pompes | https://conseilsport.decathlon.fr/comment-faire-des-pompes-lessentiel-pour-sy-mettre · https://www.fitadium.com/conseils/pompes/ |
| ex.squat | Присідання | Squat | https://fitwill.app/fr/exercise/3948/air-squat/ |
| ex.lunge | Випади назад | Fentes arrière | https://vitrinelinguistique.oqlf.gouv.qc.ca/fiche-gdt/fiche/26570786/fente-arriere · https://fitwill.app/fr/exercise/0078/barbell-rear-lunge/ |
| ex.glute_bridge | Сідничний міст | Pont fessier | https://fitwill.app/fr/exercise/3013/low-glute-bridge-on-the-floor/ |
| ex.superman | «Супермен» лежачи на животі | Superman au sol | https://fitwill.app/fr/exercise/0804/superman/ |
| ex.crunch | Скручування лежачи | Crunch | https://conseilsport.decathlon.fr/le-crunch-lexercice-des-abdos-en-beton |
| ex.jump_squat | Присідання з вистрибуванням | Squat sauté | https://www.corahealth.app/fr/exercises/jump-squat |
| ex.pike_pushup | Віджимання «гірка» на плечі | Pompes piquées | https://conseilsport.decathlon.fr/les-meilleurs-exercices-pour-muscler-ses-deltoides («pompes piquées») · https://fitwill.app/fr/exercise/3818/pike-push-up/ |
| ex.burpee | Берпі | Burpee | https://conseilsport.decathlon.fr/les-burpees-pourquoi-et-comment-faire |
| ex.floor_press | Жим гирі однією рукою лежачи | Développé au sol à un bras au kettlebell | https://fitwill.app/fr/exercise/5093/dumbbell-single-arm-floor-press/ · https://fitwill.app/fr/exercise/4846/kettlebell-lying-on-floor-single-arm-bottoms-up-chest-press/ |
| ex.oh_ext | Розгинання з-за голови однією рукою сидячи | Extension triceps à un bras au-dessus de la tête, assis | https://fitwill.app/fr/exercise/6158/dumbbell-seated-single-arm-overhead-triceps-extension/ |
| ex.calf_shrug | Підйом навшпиньки + підйом плечей | Mollets debout + shrugs | https://fitwill.app/fr/exercise/5009/elevated-standing-calf-raise/ · https://nutriandco.com/fr/pages/shrug-musculation (поєднання двох рухів — назва складена) |
| ex.deadlift | Станова тяга з гирями | Soulevé de terre aux kettlebells | https://support.runna.com/fr/articles/6383735-tutoriel-d-exercice-de-souleve-de-terre-avec-kettlebell · https://vitrinelinguistique.oqlf.gouv.qc.ca/fiche-gdt/fiche/8418825/souleve-de-terre |
| ex.row | Тяга гирі однією рукою в нахилі | Rowing à un bras au kettlebell | https://conseilsport.decathlon.fr/maitriser-le-rowing-haltere-ou-tirage-bucheron · https://www.corahealth.app/fr/exercises/kettlebell-one-arm-row |
| ex.halo | Обертання гирі навколо голови | Halo au kettlebell | ⚠️ французької сторінки не знайдено; англ.: https://kettlebellsworkouts.com/kettlebell-halo/ |
| ex.side_press | Жим гирі однією рукою вгору | Développé militaire à un bras au kettlebell | https://fitwill.app/fr/exercise/0539/kettlebell-one-arm-military-press-to-the-side/ · https://fitwill.app/fr/exercise/4446/kettlebell-half-kneeling-one-arm-bottoms-up-press/ |
| ex.gorilla | Тяга «горила» | Gorilla row | https://musclewiki.com/fr-fr/exercise/kettlebell-gorilla-row (фр. версія сайту, назва англійська) |
| ex.goblet_mob | Гоблет-присідання (мобільність) | Goblet squat (mobilité) | https://boxlifemagazine.com/goblet-squat/ |
| ex.windmill | Низький млин з гирею | Windmill bas au kettlebell | https://fitwill.app/fr/exercise/4519/kettlebell-windmill/ · https://www.fitadium.com/conseils/programme-entrainement-kettlebells/ |
| ex.wrist | Згинання зап’ястя | Flexion des poignets | https://fitwill.app/fr/exercise/2633/dumbbell-seated-palms-up-wrist-curl/ |
| ex.twist | Скручування з поворотами з гирею | Russian twist au kettlebell | https://musclewiki.com/fr-fr/exercise/kettlebell-russian-twist |
| ex.snatch | Ривок гирі однією рукою | Arraché à un bras au kettlebell | https://fitwill.app/fr/exercise/0542/kettlebell-one-arm-snatch/ |
| ex.suitcase | Станова тяга «валіза» | Soulevé de terre valise | https://www.lyfta.app/fr/exercise/kettlebell-valise-deadlift-99k (машинна назва) · https://vitrinelinguistique.oqlf.gouv.qc.ca/fiche-gdt/fiche/8418825/souleve-de-terre |
| ex.run | Біг | Course à pied | https://conseilsport.decathlon.fr/debuter-ou-reprendre-la-course-a-pied |
| ex.conc_curl | Концентроване згинання на біцепс | Curl concentré | https://boxlifemagazine.com/curl-concentre/ |
| ex.swing | Махи гирею | Kettlebell swing | https://conseilsport.decathlon.fr/le-kettlebell-swing-un-exercice-complet-aux-multiples-bienfaits |
| ex.upright_row | Тяга гирі до підборіддя | Tirage menton au kettlebell | https://nutriandco.com/fr/pages/tirage-menton · https://boxlifemagazine.com/tirage-menton/ |
| ex.low_fly | Розведення гир лежачи на лавці | Écarté couché aux kettlebells | https://www.fitadium.com/conseils/ecarte-couche/ |
| ex.alt_curl | Почергове згинання на біцепс | Curl alterné | https://fitwill.app/fr/exercise/2584/dumbbell-alternate-biceps-curl/ |
| ex.arnold | Жим Арнольда | Développé Arnold | https://www.fitadium.com/conseils/developpe-arnold · https://fitwill.app/fr/exercise/2386/dumbbell-arnold-press/ |
| ex.bottoms_up | Взяття гирі дном догори з вису | Épaulé bottoms-up au kettlebell | https://fitwill.app/fr/exercise/4230/kettlebell-bottoms-up-to-knee-turkish-get-up/ («bottoms-up» без перекладу) · ⚠️ сторінки саме «épaulé bottoms-up» не знайдено |
| ex.figure8 | «Вісімка» з гирею | Figure 8 au kettlebell | https://www.lyfta.app/fr/exercise/kettlebell-figure-8-6o8 |
| ex.dbl_clean | Почергове взяття двох гир з вису | Épaulé alterné aux kettlebells | https://www.lyfta.app/fr/exercise/kettlebell-alterné-hang-clean-6nu (слабке, машинний переклад) · ⚠️ назву складено: «épaulé» = clean |
| ex.two_arm_row | Тяга двох гир у нахилі | Rowing buste penché aux kettlebells | https://conseilsport.decathlon.fr/bien-maitriser-le-rowing-barre-ou-rowing-buste-penche-en-musculation |
| ex.hammer | Молоткові згинання | Curl marteau | https://nutriandco.com/fr/pages/curl-marteau · https://fitwill.app/fr/exercise/2239/dumbbell-hammer-curl/ |
| ex.curl | Згинання на біцепс з гирею | Curl biceps au kettlebell | https://www.fitadium.com/conseils/biceps-curl/ · https://nutriandco.com/fr/pages/curl-biceps |
| ex.deep_pushup | Глибокі віджимання на гирях | Pompes profondes sur kettlebells | https://www.lyfta.app/fr/exercise/pompes-profondes-kettlebell-8ur · https://fitwill.app/fr/exercise/4521/kettlebell-press-up/ |
| ex.oh_ext2 | Розгинання з-за голови двома руками | Extension triceps à deux mains au-dessus de la tête | https://musclewiki.com/fr-fr/exercise/kettlebell-overhead-tricep-extension |
| ex.goblet | Гоблет-присідання | Goblet squat | https://boxlifemagazine.com/goblet-squat/ |
| ex.renegade | Тяга «ренегат» у планці | Rowing renegade | https://musclewiki.com/fr-fr/exercise/dumbbell-renegade-row |
| ex.seated_press | Жим двох гир сидячи | Développé militaire assis aux kettlebells | https://fitwill.app/fr/exercise/0405/dumbbell-seated-shoulder-press/video/ |
| ex.side_bend | Нахили в бік з гирею | Flexion latérale au kettlebell | https://www.physitrack.com/fr/exercise-library/how-to-perform-the-kettlebell-side-bends-exercise · https://support.runna.com/fr/articles/6344920-tutoriel-pour-l-exercice-de-flexion-laterale-debout |
| ex.sumo | Сумо-присідання з гирею | Squat sumo au kettlebell | https://www.fitadium.com/conseils/squat-sumo/ |
| mus.chest | груди | pectoraux | https://www.fitadium.com/conseils/entrainement/exercices-musculation/ · https://musclewiki.com/fr-fr/exercise/barbell-squat |
| mus.shoulders | дельти | épaules | https://www.fitadium.com/conseils/entrainement/exercices-musculation/ · https://musclewiki.com/fr-fr/exercise/barbell-squat · https://conseilsport.decathlon.fr/les-meilleurs-exercices-pour-muscler-ses-deltoides |
| mus.triceps | трицепс | triceps | https://www.fitadium.com/conseils/entrainement/exercices-musculation/ · https://musclewiki.com/fr-fr/exercise/barbell-squat |
| mus.biceps | біцепс | biceps | https://www.fitadium.com/conseils/entrainement/exercices-musculation/ · https://musclewiki.com/fr-fr/exercise/barbell-squat |
| mus.forearms | передпліччя | avant-bras | https://www.fitadium.com/conseils/entrainement/exercices-musculation/ · https://musclewiki.com/fr-fr/exercise/barbell-squat |
| mus.abs | прес | abdominaux | https://www.fitadium.com/conseils/entrainement/exercices-musculation/ · https://musclewiki.com/fr-fr/exercise/barbell-squat |
| mus.quads | квадрицепс | quadriceps | https://www.fitadium.com/conseils/entrainement/exercices-musculation/ · https://musclewiki.com/fr-fr/exercise/barbell-squat |
| mus.calves | литки | mollets | https://www.fitadium.com/conseils/entrainement/exercices-musculation/ · https://musclewiki.com/fr-fr/exercise/barbell-squat |
| mus.traps | трапеція | trapèzes | https://www.fitadium.com/conseils/entrainement/exercices-musculation/ · https://musclewiki.com/fr-fr/exercise/barbell-squat |
| mus.lats | найширші | grands dorsaux | https://www.fitadium.com/conseils/entrainement/exercices-musculation/ · https://musclewiki.com/fr-fr/exercise/barbell-squat |
| mus.lowerback | поперек | lombaires | https://www.fitadium.com/conseils/entrainement/exercices-musculation/ · https://musclewiki.com/fr-fr/exercise/barbell-squat |
| mus.glutes | сідниці | fessiers | https://www.fitadium.com/conseils/entrainement/exercices-musculation/ · https://musclewiki.com/fr-fr/exercise/barbell-squat |
| mus.hamstrings | біцепс стегна | ischio-jambiers | https://www.fitadium.com/conseils/entrainement/exercices-musculation/ · https://musclewiki.com/fr-fr/exercise/barbell-squat |
| cat.bodyweight.title / .chip | З власною вагою / Власна вага | Poids du corps / Poids du corps | — |
| cat.kettlebell.title / .chip | Гирі / Гиря | Kettlebells / Kettlebell | — |
| cat.dumbbell.title / .chip | Гантелі / Гантелі | Haltères / Haltères | — |
| cat.barbell.title / .chip | Штанга / Штанга | Barre / Barre | — |
| cat.pullup_bar.title / .chip | Турнік і бруси / Турнік | Barre fixe et barres parallèles / Barre fixe | — |
| cat.machine.title / .chip | Тренажери / Тренажери | Machines / Machines | — |
| cat.bands.title / .chip | Еспандери й петлі / Еспандери | Élastiques et sangles / Élastiques | — |
| cat.cardio.title / .chip | Кардіо / Кардіо | Cardio / Cardio | — |
| ty.s | силова | force | — |
| ty.c | кардіо | cardio | — |
| ty.m | силово-кардіо | force et cardio | — |
| term.exercise | вправа | exercice | — |
| term.set | підхід | série | https://getfitcraft.com/fr/exercises/decline-push-ups («3 séries de 10») |
| term.rep | повтор | répétition | https://www.fitadium.com/conseils/programme-entrainement-kettlebells/ |
| term.program | програма тренувань | programme d’entraînement | — |
| term.rest | Відпочинок | Repos | — |
| term.weight | вага | poids | — |
| term.per_arm | на кожну руку | par bras | — |
| term.left | Л | G | — |
| term.right | П | D | — |
| term.readiness | готовність м’язів | forme des muscles | — |
| term.lifted_total | Піднято загалом | Total soulevé | — |
| term.kcal | ккал | kcal | — |
| term.km | км | km | — |
| term.pace | Темп | Allure | https://conseilsport.decathlon.fr/debuter-ou-reprendre-la-course-a-pied |
| term.recovery | Відновлення | Récupération | — |
| term.rpe | Наскільки важко було загалом? | Globalement, c’était dur à quel point ? | — |
| term.difficulty.easy | Легка | Facile | — |
| term.difficulty.medium | Середня | Moyen | — |
| term.difficulty.hard | Важка | Difficile | — |
| term.tab.home | Головна | Accueil | — |
| term.tab.stats | Статистика | Stats | — |
| term.tab.exercises | Вправи | Exercices | — |
| term.tab.devices | Пристрої | Appareils | — |
| term.btn.finish | Завершити | Terminer | — |
| term.btn.collapse | Згорнути | Réduire | — |
| term.btn.next | Далі | Suivant | — |
| term.btn.howto | Як виконувати й поради | Guide technique | — |
| term.btn.done | Зроблено | C’est fait ! | — |
| term.btn.remove | Прибрати | Retirer | — |
| term.faster | на {t} швидше | {t} plus vite | — |
| term.slower | на {t} довше | {t} plus lent | — |
| term.min | хв | min | — |
| term.sec | с | s | — |
| term.hour | год | h | — |
| term.sets_n | {n} підхід/-и/-ів | one: {n} série / many: {n} de séries / other: {n} séries | — |
| term.reps_n | {n} повтор/-и/-ів | one: {n} répétition / many: {n} de répétitions / other: {n} répétitions | — |

## Спірні терміни (варіанти й чому обрано цей)
1. **term.set = «série»**, **term.rep = «répétition»** — стандарт французьких залів («3 séries de 10 répétitions»). «Set» — англіцизм, уживається рідше.
2. **term.program = «programme d’entraînement»** — альтернатива «séance type» (шаблон тренування на день). «Programme» у Франції часто означає план на кілька тижнів, але й «programme pecs-bras» на один день уживане. «Séance» залишаю для самого тренування (етап 2), щоб не злити два поняття.
3. **term.readiness = «forme des muscles»** — «récupération musculaire» вживають фітнес-застосунки, але воно злилося б із term.recovery = «Récupération». Альтернатива — «disponibilité musculaire» (точніше, але канцелярське).
4. **term.pace = «Allure»** — у французькому бігу темп (хв/км) = «allure»; «rythme» — розмовне, «vitesse» — км/год.
5. **term.left/right = «G» / «D»** (gauche/droite) — стандартні французькі скорочення.
6. **term.btn.done = «C’est fait !»** — не «Terminé !», щоб не плутати з кнопкою term.btn.finish «Terminer» (зауваження перевіряльника).
6а. **term.btn.howto = «Guide technique»** (15 символів) — повне «Comment faire et conseils» не влазить у 16; «Technique» сама по собі губить «поради».
7. **Позичені англійські назви**: «Goblet squat», «Kettlebell swing», «Windmill», «Russian twist», «Gorilla row», «Rowing renegade», «Figure 8», «bottoms-up», «Burpee», «Crunch», «Superman» — так їх реально називають у французьких залах і довідниках (Decathlon, Boxlife, Fitwill). Французькі кальки («moulin», «rotations russes») звучать як машинний переклад. Порядок «Goblet squat» (не «squat goblet») — як у Decathlon/Boxlife.
8. **«à un bras» замість «unilatéral»** — обидва вживані; скрізь однаково «à un bras» (row, side_press, floor_press, snatch, oh_ext), як у каталозі Fitwill.
9. **mus.shoulders = «épaules»** (не «deltoïdes») — так у фільтрах популярних застосунків; українське «дельти» ближче до «deltoïdes» — запасний варіант.
10. **mus.lats = «grands dorsaux»** (MuscleWiki fr) — «dorsaux» коротше, але менш точно (усі м’язи спини).
11. **cat.barbell = «Barre»** і **cat.pullup_bar = «Barre fixe»** — обидва зі словом «barre». Альтернатива для турніка — «Traction», але «barre fixe» — точна назва снаряда.
12. **cat.bands = «Élastiques et sangles»** — «TRX» — торгова марка, у назві не вживаю (правило проєкту про чужі бренди).
13. **term.difficulty = «Facile / Moyen / Difficile»** — чоловічий рід (за «niveau»/«exercice»); українське «Легка» — жіночий рід через «вправа».
14. **term.faster/slower = «{t} plus vite» / «{t} plus lent»** — природно для бігу й загального часу; альтернатива «{t} de moins» / «{t} de plus».
15. **ty.* = «force / cardio / force et cardio»** — «musculation» ширше (увесь силовий спорт), тому «force».
16. **ex.calf_shrug = «Mollets debout + shrugs»** — двох рухів однією назвою у французькій немає; «extension des mollets» довге, «mollets debout» — уживане скорочення в залах.

## Без надійного французького джерела (перевірити носієм мови)
- **ex.halo** — французької сторінки не знайдено; у залах кажуть «halo» без перекладу.
- **ex.bottoms_up** «Épaulé bottoms-up au kettlebell» — «bottoms-up» у французьких каталогах без перекладу, «épaulé» = clean; сторінки саме з такою назвою немає.
- **ex.dbl_clean**, **ex.suitcase**, **ex.figure8** — знайдено лише машинно перекладені сторінки (Lyfta); назву обрано за аналогією.
- Сторінки fitwill.app і musclewiki.com з цього середовища не відкривалися (обмеження мережі) — джерела взято з результатів пошуку (назва в заголовку сторінки).

## Питання до Daiver
1. Звертання **tu** — гаразд? (Freeletics — «vous», Nike — «tu».)
2. «Програма тренувань» — «programme d’entraînement» чи «séance type»?
3. Вправ у коді **44**, а не 42 (ще `side_bend` і `sumo`, без поля `v`) — переклав усі 44.
