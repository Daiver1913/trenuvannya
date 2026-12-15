# Німецька (de) — словник термінів, етап 1

Файл: `i18n/de/glossary.json` (плаский об'єкт «ключ → переклад»). Мова — стандартна німецька для Німеччини,
Австрії й Швейцарії (написання з «ß»; у Швейцарії його замінюють на «ss» — окремий словник не потрібен, див. питання).

## Звертання
**На «du»** (з малої літери). Так звертаються популярні фітнес-застосунки й журнали німецькою: Freeletics
(«Hol dir deinen Coach» — https://www.freeletics.com/de/blog/posts/freeletics-exercises/), Runner's World,
FITBOOK (інструкції до вправ на «du»). «Sie» трапляється лише в бібліотеках вправ з машинним перекладом (fitwill.app).
У словнику етапу 1 звертання з'являється лише в `term.rpe` — фраза без займенника, тож підходить до «du».
Кнопки — інфінітив або іменник (Beenden, Weiter, Entfernen), як заведено в німецьких інтерфейсах.

## Правила, яких тримаюсь
- Назви вправ — як у німецьких залах і журналах. Злічувані — у множині (Liegestütze, Kniebeugen, Hammercurls),
  віддієслівні — в однині (Kreuzheben, Rudern, Schulterdrücken), як у німецьких списках вправ.
- Англійські назви лишаю там, де німці кажуть саме так (Kettlebell-Swings, Goblet Squats, Burpees, Russian Twists,
  Renegade Rows, Arnold Press). «Kettlebell» + інше слово — **завжди з дефісом** (Kettlebell-Swings, Kettlebell-Halo,
  Kettlebell-Rudern, Kettlebell-Bizepscurls; правило Duden про складні слова з англійськими частинами), так само
  Suitcase-Kreuzheben, Pike-Liegestütze. Усталені англійські назви з двох слів (Goblet Squats, Renegade Rows, Russian Twists,
  Arnold Press, Hang Cleans, Low Windmill) — як пишуть німецькі джерела (FITBOOK), без дефіса.
- Гиря — «Kettlebell» (так кажуть у залах; «Kugelhantel» — рідко й застаріло).
- Одне поняття — один переклад: вправа = Übung, підхід = Satz, повтор = Wiederholung, гиря = Kettlebell,
  відпочинок = Pause, відновлення = Erholung.
- `term.left` / `term.right` — «L» / «R» (links / rechts).
- `term.sets_n`, `term.reps_n`: `Intl.PluralRules('de')` (node) → категорії `one`, `other`.
- Довжини: найдовший chip — «Klimmzugstange» (14 ≤ 14); вкладки ≤ 9; кнопки ≤ 15 («Technik & Tipps»).

## Спірні терміни (варіанти і чому обрано цей)
| ключ | обрано | інші варіанти | чому |
|---|---|---|---|
| `term.program` | Routine | Workout, Trainingsplan, Trainingseinheit | «Workout» — це ще й проведене тренування (запис в історії), тож плутався б з історією. Trainingsplan — часто план на тижні; Trainingseinheit — сам факт тренування. «Routine» — збережений набір вправ на день, як у Hevy (de); так само обрано в англійському перекладі (routine). |
| `cat.machine` | Maschinen | Geräte, Kraftgeräte | «Geräte» уже зайняте вкладкою «Пристрої» (`term.tab.devices`) — щоб не було двох однакових слів для різних речей. |
| `term.tab.devices` | Geräte | Uhren & Sensoren | Коротко (6) і звично для «годинник, пульсометр». |
| `term.readiness` | Muskelbereitschaft | Muskelerholung, Erholungsstatus | «Erholung» уже = «Відновлення» (`term.recovery`); Bereitschaft = «готовність» точно. |
| `term.lifted_total` | Insgesamt gehoben | Gesamtvolumen, Bewegtes Gewicht | Найближче до «Піднято загалом» і зрозуміло без знання терміна «Volumen». |
| `term.pace` | Pace | Tempo | Бігуни й бігові застосунки кажуть «Pace» (хв/км); «Tempo» — загальне слово (AOK, Runner's World). |
| `term.btn.howto` | Technik & Tipps | Ausführung & Tipps (18 > 16) | Влазить у 16 символів; «Technik» у залах = правильне виконання. |
| `term.btn.done` | Geschafft | Fertig, Erledigt | Заголовок підсумку — «Geschafft» звучить як у фітнес-застосунках; «Fertig» — сухо. |
| `term.slower` | {t} länger | {t} langsamer | Українське «довше» — про тривалість, тому «länger» (а не «повільніше»). |
| `term.min/sec/hour` | Min. / Sek. / Std. | min / s / h | Звичні побутові скорочення в німецькому тексті («12 Min. und 23 Sek.»). |
| `ty.m` | Kraft-Cardio | Kraftausdauer, Kraft & Cardio | «Kraftausdauer» — інше поняття (силова витривалість); «Kraft-Cardio» прямо каже «силова з високим пульсом». |
| `cat.bands` | Fitnessbänder & Schlingentrainer | Widerstandsbänder, Sling-Trainer | Обидва «Bänder» уживані (FITBOOK); «Fitnessbänder» коротше для кнопки (13). TRX — «Schlingentrainer» (без бренду). |
| `ex.floor_press` | Einarmige Kettlebell-Floor-Press | Bankdrücken am Boden, Bodendrücken | «Bodendrücken» у німецьких джерелах не знайдено; кажуть «Floor Press». |
| `ex.oh_ext`, `ex.oh_ext2` | …Trizepsdrücken über Kopf | Trizepsstrecken, French Press | У німецьких джерелах частіше «Trizepsdrücken». |
| `ex.figure8` | Kettlebell-Figure-8 | Kettlebell-Achter | «Figure 8» — звична назва; «Achter» трапляється лише в описах. |
| `ex.dbl_clean` | Alternierende Hang Cleans mit zwei Kettlebells | …Umsetzen aus dem Hang | «Umsetzen» — термін для штанги / важкої атлетики; з гирями кажуть «Clean». |
| `ex.windmill` | Low Windmill mit Kettlebell | Kettlebell-Windmühle (tief) | FITBOOK — «Kettlebell Windmill»; «Low» — точна назва варіанта (гиря внизу). |
| `ex.glute_bridge` | Beckenheben | Glute Bridge | Обидва вживані; «Beckenheben» зрозуміле всім, FITBOOK частіше пише «Glute Bridge». |
| `ex.calf_shrug` | Wadenheben + Shrugs | Wadenheben + Schulterheben | У залах і журналах — «Shrugs». |
| `mus.shoulders` | Schultern | Deltamuskeln | Як у застосунках (getfitcraft, книжки про тренування); «Deltamuskel» — анатомічна назва. |
| `mus.abs` | Bauchmuskeln | Bauch | Точніше; «Bauch» — про весь живіт. |

## Питання до Daiver
1. **Вправ 44, а не 42**: у `src/js/01-exercises.js` 44 вправи (зокрема `side_bend` і `sumo` без поля `v`). Переклав усі 44.
2. «Програма тренувань» → **Routine** (як у Hevy). Влаштовує, чи краще «Trainingsplan»?
3. Для Швейцарії «ß» → «ss» (Gesäß → Gesäss, Füßen → Füssen). Робити окремий варіант de-CH чи лишити один словник?
4. `term.btn.done` «Geschafft» (емоційно) чи нейтральне «Fertig»?

## Джерела для `bottoms_up` і `sumo`
Німецької сторінки саме про «Bottoms-up Clean» не знайдено — назву лишено англійською, як з гирями кажуть у залах.
`sumo` — FITBOOK згадує «Goblet Sumo Squat»; «Sumo-Kniebeugen» — звичайна німецька назва цієї вправи.
Джерела знайдено пошуком; частину сторінок перевірено лише за заголовком і фрагментом у пошуку.

## Таблиця: ключ · українською · переклад · джерело
| ключ | українською | Deutsch | джерело |
|---|---|---|---|
| `cat.bodyweight.title` | З власною вагою | Mit Eigengewicht | — |
| `cat.bodyweight.chip` | Власна вага | Eigengewicht | — |
| `cat.kettlebell.title` | Гирі | Kettlebells | — |
| `cat.kettlebell.chip` | Гиря | Kettlebell | — |
| `cat.dumbbell.title` | Гантелі | Kurzhanteln | — |
| `cat.dumbbell.chip` | Гантелі | Kurzhanteln | — |
| `cat.barbell.title` | Штанга | Langhantel | https://www.wikifit.de/fitnessuebungen/bizepstraining/bizepscurls-sz-stange |
| `cat.barbell.chip` | Штанга | Langhantel | — |
| `cat.pullup_bar.title` | Турнік і бруси | Klimmzugstange & Barren | https://www.shop-apotheke.com/fitness-trends/klimmzugstange-uebungen/ |
| `cat.pullup_bar.chip` | Турнік | Klimmzugstange | https://www.shop-apotheke.com/fitness-trends/klimmzugstange-uebungen/ |
| `cat.machine.title` | Тренажери | Maschinen | — |
| `cat.machine.chip` | Тренажери | Maschinen | — |
| `cat.bands.title` | Еспандери й петлі | Fitnessbänder & Schlingentrainer | https://www.fitbook.de/fitness/trainieren-mit-fitnessbaendern ; https://www.shop-apotheke.com/fitness-trends/schlingentrainer-uebungen-fuer-zuhause/ |
| `cat.bands.chip` | Еспандери | Fitnessbänder | https://www.fitbook.de/fitness/trainieren-mit-fitnessbaendern |
| `cat.cardio.title` | Кардіо | Cardio | — |
| `cat.cardio.chip` | Кардіо | Cardio | — |
| `ty.s` | силова | Kraft | — |
| `ty.c` | кардіо | Cardio | — |
| `ty.m` | силово-кардіо | Kraft-Cardio | — |
| `ex.decline_pushup` | Віджимання з ногами на лавці | Liegestütze mit erhöhten Füßen | https://fitwill.app/de/exercise/0280/decline-push-up/ |
| `ex.pushup` | Віджимання від підлоги | Liegestütze | https://www.fitbook.de/fitness/push-ups-liegestuetze-anleitung |
| `ex.squat` | Присідання | Kniebeugen | https://www.fitbook.de/fitness/kniebeugen-squats-die-richtige-technik |
| `ex.lunge` | Випади назад | Ausfallschritte nach hinten | https://fitwill.app/de/exercise/1581/bodyweight-rear-lunge/ |
| `ex.glute_bridge` | Сідничний міст | Beckenheben | https://www.wunderweib.de/glute-bridge-mit-beckenlifts-zu-einem-sexy-po-102665.html |
| `ex.superman` | «Супермен» лежачи на животі | Superman in Bauchlage | https://fitwill.app/de/exercise/0804/superman/ |
| `ex.crunch` | Скручування лежачи | Crunches | https://www.gymondo.com/magazin/crunches-die-wunderwaffe |
| `ex.jump_squat` | Присідання з вистрибуванням | Sprungkniebeugen | https://www.fitbook.de/fitness/jump-squats |
| `ex.pike_pushup` | Віджимання «гірка» на плечі | Pike-Liegestütze | https://www.fitbook.de/fitness/pike-push-ups-technik-haeufige-fehler-varianten |
| `ex.burpee` | Берпі | Burpees | https://www.fitbook.de/fitness/burpees-anleitung |
| `ex.floor_press` | Жим гирі однією рукою лежачи | Einarmige Kettlebell-Floor-Press | https://fitwill.app/de/exercise/4846/kettlebell-lying-on-floor-single-arm-bottoms-up-chest-press/ |
| `ex.oh_ext` | Розгинання з-за голови однією рукою сидячи | Einarmiges Trizepsdrücken über Kopf im Sitzen | https://fitwill.app/de/exercise/6158/dumbbell-seated-single-arm-overhead-triceps-extension/ |
| `ex.calf_shrug` | Підйом навшпиньки + підйом плечей | Wadenheben + Shrugs | https://www.fitbook.de/fitness/stehendes-wadenheben ; https://musclewiki.com/de-de/exercise/kettlebell-shrug |
| `ex.deadlift` | Станова тяга з гирями | Kreuzheben mit Kettlebells | https://www.lyfta.app/de/exercise/kettlebell-kreuzheben-8nm |
| `ex.row` | Тяга гирі однією рукою в нахилі | Einarmiges Kettlebell-Rudern vorgebeugt | https://www.lyfta.app/de/exercise/einarmiges-vorgebeugtes-rudern-8h |
| `ex.halo` | Обертання гирі навколо голови | Kettlebell-Halo | https://lifefitness.com/de-de/kundendienst/education-hub/blog/die-3-effektivsten-warm-up-ubungen-mit-der-kettlebell |
| `ex.side_press` | Жим гирі однією рукою вгору | Einarmiges Kettlebell-Schulterdrücken | https://fitwill.app/de/exercise/3737/kettlebell-seated-one-arm-military-press/ |
| `ex.gorilla` | Тяга «горила» | Gorilla-Rudern | https://musclewiki.com/de-de/exercise/kettlebell-gorilla-row |
| `ex.goblet_mob` | Гоблет-присідання (мобільність) | Goblet Squats (Mobilität) | https://www.fitbook.de/fitness/goblet-squat-kraftuebung |
| `ex.windmill` | Низький млин з гирею | Low Windmill mit Kettlebell | https://www.fitbook.de/fitness/kettlebell-windmill-eine-der-wertvollsten-praeventionsuebungen ; https://www.lyfta.app/de/exercise/kettlebell-windmühle-9jl |
| `ex.wrist` | Згинання зап’ястя | Handgelenkcurls | https://www.corahealth.app/de/exercises/dumbbell-over-bench-wrist-curl |
| `ex.twist` | Скручування з поворотами з гирею | Russian Twists mit Kettlebell | https://www.fitbook.de/fitness/russian-twist |
| `ex.snatch` | Ривок гирі однією рукою | Einarmiger Kettlebell-Snatch | https://www.fitbook.de/fitness/kettlebell-snatch |
| `ex.suitcase` | Станова тяга «валіза» | Suitcase-Kreuzheben | https://fitwill.app/de/exercise/4133/kettlebell-suitcase-deadlift/ |
| `ex.run` | Біг | Laufen | https://www.runnersworld.de/training-basiswissen/pace-wichtige-kennzahl-fuer-dein-lauftraining/ |
| `ex.conc_curl` | Концентроване згинання на біцепс | Konzentrationscurls | https://www.wikifit.de/fitnessuebungen/bizepstraining/konzentrationscurls |
| `ex.swing` | Махи гирею | Kettlebell-Swings | https://www.fitbook.de/fitness/kettlebell-swing-technik-varianten |
| `ex.upright_row` | Тяга гирі до підборіддя | Aufrechtes Rudern mit Kettlebell | https://www.lyfta.app/de/exercise/aufrechtes-kettlebell-rudern-9gv |
| `ex.low_fly` | Розведення гир лежачи на лавці | Fliegende mit Kettlebells auf der Bank | https://www.fitbook.de/fitness/fliegende-mit-kurzhanteln |
| `ex.alt_curl` | Почергове згинання на біцепс | Alternierende Bizepscurls | https://www.wikifit.de/Wissen/Uebungen/15-Alternierende_Bizepscurls_mit_Handgelenkdrehung/ |
| `ex.arnold` | Жим Арнольда | Arnold Press | https://fitwill.app/de/exercise/2386/dumbbell-arnold-press/ |
| `ex.bottoms_up` | Взяття гирі дном догори з вису | Kettlebell-Bottoms-up-Clean | https://fitwill.app/exercise/0525/kettlebell-bottoms-up-clean-from-the-hang-position/ (англ.; німецької сторінки не знайдено) |
| `ex.figure8` | «Вісімка» з гирею | Kettlebell-Figure-8 | https://de.gymreapers.com/blogs/news/kettlebell-figure-8 |
| `ex.dbl_clean` | Почергове взяття двох гир з вису | Alternierende Hang Cleans mit zwei Kettlebells | https://www.lyfta.app/de/exercise/kettlebell-abwechselnd-hang-clean-6nu |
| `ex.two_arm_row` | Тяга двох гир у нахилі | Vorgebeugtes Rudern mit zwei Kettlebells | https://www.corahealth.app/de/exercises/kettlebell-two-arm-row |
| `ex.hammer` | Молоткові згинання | Hammercurls | https://www.fitbook.de/fitness/hammercurls |
| `ex.curl` | Згинання на біцепс з гирею | Kettlebell-Bizepscurls | https://www.fitbook.de/fitness/bizeps-curls-ausfuehrung |
| `ex.deep_pushup` | Глибокі віджимання на гирях | Tiefe Liegestütze auf Kettlebells | https://fitwill.app/de/exercise/1486/deep-push-up-with-push-up-bars/ |
| `ex.oh_ext2` | Розгинання з-за голови двома руками | Beidarmiges Trizepsdrücken über Kopf | https://www.wikifit.de/fitnessuebungen/trizepstraining/trizepsdruecken-beidarmig-kurzhantel |
| `ex.goblet` | Гоблет-присідання | Goblet Squats | https://www.fitbook.de/fitness/goblet-squat-kraftuebung |
| `ex.renegade` | Тяга «ренегат» у планці | Renegade Rows | https://getfitcraft.com/de/exercises/renegade-row |
| `ex.seated_press` | Жим двох гир сидячи | Schulterdrücken mit zwei Kettlebells im Sitzen | https://fitwill.app/de/exercise/1438/kettlebell-seated-two-arm-military-press/ |
| `ex.side_bend` | Нахили в бік з гирею | Seitbeugen mit Kettlebell | https://fitwill.app/de/exercise/4396/kettlebell-side-bend-version-2/ |
| `ex.sumo` | Сумо-присідання з гирею | Sumo-Kniebeugen mit Kettlebell | https://www.fitbook.de/fitness/goblet-squat-kraftuebung (згадує Goblet Sumo Squat; слабке джерело) |
| `mus.chest` | груди | Brust | https://getfitcraft.com/de/exercises/muscle/ ; https://www.m-vg.de/mediafiles/Inhaltsverzeichnis/9783868836929.pdf |
| `mus.shoulders` | дельти | Schultern | https://getfitcraft.com/de/exercises/muscle/ ; https://www.m-vg.de/mediafiles/Inhaltsverzeichnis/9783868836929.pdf |
| `mus.triceps` | трицепс | Trizeps | https://getfitcraft.com/de/exercises/muscle/ ; https://www.m-vg.de/mediafiles/Inhaltsverzeichnis/9783868836929.pdf |
| `mus.biceps` | біцепс | Bizeps | https://getfitcraft.com/de/exercises/muscle/ ; https://www.m-vg.de/mediafiles/Inhaltsverzeichnis/9783868836929.pdf |
| `mus.forearms` | передпліччя | Unterarme | https://getfitcraft.com/de/exercises/muscle/ ; https://www.m-vg.de/mediafiles/Inhaltsverzeichnis/9783868836929.pdf |
| `mus.abs` | прес | Bauchmuskeln | https://getfitcraft.com/de/exercises/muscle/ ; https://www.m-vg.de/mediafiles/Inhaltsverzeichnis/9783868836929.pdf |
| `mus.quads` | квадрицепс | Quadrizeps | https://getfitcraft.com/de/exercises/muscle/ ; https://www.m-vg.de/mediafiles/Inhaltsverzeichnis/9783868836929.pdf |
| `mus.calves` | литки | Waden | https://getfitcraft.com/de/exercises/muscle/ ; https://www.m-vg.de/mediafiles/Inhaltsverzeichnis/9783868836929.pdf |
| `mus.traps` | трапеція | Trapezmuskel | https://getfitcraft.com/de/exercises/muscle/ ; https://www.m-vg.de/mediafiles/Inhaltsverzeichnis/9783868836929.pdf |
| `mus.lats` | найширші | Latissimus | https://getfitcraft.com/de/exercises/muscle/ ; https://www.m-vg.de/mediafiles/Inhaltsverzeichnis/9783868836929.pdf |
| `mus.lowerback` | поперек | Unterer Rücken | https://www.fitnessfirst.de/magazin/training/muskelaufbau/split-training |
| `mus.glutes` | сідниці | Gesäß | https://getfitcraft.com/de/exercises/muscle/ ; https://www.m-vg.de/mediafiles/Inhaltsverzeichnis/9783868836929.pdf |
| `mus.hamstrings` | біцепс стегна | Beinbeuger | https://getfitcraft.com/de/exercises/muscle/ ; https://www.m-vg.de/mediafiles/Inhaltsverzeichnis/9783868836929.pdf |
| `term.exercise` | вправа | Übung | — |
| `term.set` | підхід | Satz | https://www.fitbook.de/fitness/anzahl-saetze-krafttraining-studie |
| `term.rep` | повтор | Wiederholung | https://www.fitbook.de/fitness/effektive-wiederholungen-muskeltraining |
| `term.program` | програма тренувань | Routine | — |
| `term.rest` | Відпочинок | Pause | — |
| `term.weight` | вага | Gewicht | — |
| `term.per_arm` | на кожну руку | pro Arm | — |
| `term.left` | Л | L | — |
| `term.right` | П | R | — |
| `term.readiness` | готовність м'язів | Muskelbereitschaft | — |
| `term.lifted_total` | Піднято загалом | Insgesamt gehoben | — |
| `term.kcal` | ккал | kcal | — |
| `term.km` | км | km | — |
| `term.pace` | Темп | Pace | https://www.aok.de/pk/magazin/sport/fitness/pace-das-richtige-tempo-beim-laufen-client-bw/ |
| `term.recovery` | Відновлення | Erholung | — |
| `term.rpe` | Наскільки важко було загалом? | Wie anstrengend war es insgesamt? | — |
| `term.difficulty.easy` | Легка | Leicht | — |
| `term.difficulty.medium` | Середня | Mittel | — |
| `term.difficulty.hard` | Важка | Schwer | — |
| `term.tab.home` | Головна | Start | — |
| `term.tab.stats` | Статистика | Statistik | — |
| `term.tab.exercises` | Вправи | Übungen | — |
| `term.tab.devices` | Пристрої | Geräte | — |
| `term.btn.finish` | Завершити | Beenden | — |
| `term.btn.collapse` | Згорнути | Einklappen | — |
| `term.btn.next` | Далі | Weiter | — |
| `term.btn.howto` | Як виконувати й поради | Technik & Tipps | — |
| `term.btn.done` | Зроблено | Geschafft | — |
| `term.btn.remove` | Прибрати | Entfernen | — |
| `term.faster` | на {t} швидше | {t} schneller | — |
| `term.slower` | на {t} довше | {t} länger | — |
| `term.min` | хв | Min. | — |
| `term.sec` | с | Sek. | — |
| `term.hour` | год | Std. | — |
| `term.sets_n` | {n} підхід / підходи / підходів | one: {n} Satz · other: {n} Sätze | https://www.fitbook.de/fitness/anzahl-saetze-krafttraining-studie |
| `term.reps_n` | {n} повтор / повтори / повторів | one: {n} Wiederholung · other: {n} Wiederholungen | https://www.fitbook.de/fitness/effektive-wiederholungen-muskeltraining |
