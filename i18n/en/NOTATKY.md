# Англійська (en) — словник термінів: рішення, джерела, питання

Етап 1. Файл перекладу — `i18n/en/glossary.json` (плаский об'єкт «ключ → переклад»; `term.sets_n`, `term.reps_n` —
об'єкти за категоріями `Intl.PluralRules('en')` = `one`, `other`, перевірено в node).

## Загальні рішення
- **Правопис** — американський (program, color, favorite). Одиниці лишаються метричні, як у застосунку (kg, km).
- **Звертання.** В англійській немає «ти/ви»; у фітнес-застосунках (Strava, Nike Training Club, Fitbod, Hevy) заведено
  пряме дружнє «you» і наказовий спосіб без «please» в кнопках («Finish», «Start workout»). Так і тримаємо скрізь:
  «you», коротко, без канцеляризмів і без зайвої ввічливості. Відповідає нашому «ти».
- **Регістр.** Назви вправ — Title Case (так їх пишуть NSCA/ACE/NASM і застосунки: «Kettlebell Swing»).
  Підписи й кнопки — sentence case (стандарт Android / Material: «Total lifted», «How-to & tips»).
  Де в українському джерелі мала літера (м'язи, тип вправи, «вправа», «підхід») — теж мала, бо слово вставляється
  всередину речення (`MN` іде в «Як почуваються м'язи — груди, …»).
- **Однаковість.** «Single-Arm» (не «One-Arm») скрізь; «Triceps»/«Biceps» (не «Tricep/Bicep»); «Push-Up» з дефісом
  (як NASM/ACE); «Double Kettlebell» — коли вправа з двома гирями й це важливо для відмінності.
- Українська назва без слова «гиря» → англійська теж без «Kettlebell», якщо назва від цього не стає неоднозначною
  (Arnold Press, Concentration Curl, Alternating Biceps Curl).

## Таблиця: ключ · українською · переклад · джерело
| ключ | українською | en | джерело |
|---|---|---|---|
| `ex.decline_pushup` | Віджимання з ногами на лавці | Decline Push-Up | https://www.nasm.org/resource-center/exercise-library/decline-push-up |
| `ex.pushup` | Віджимання від підлоги | Push-Up | https://www.nasm.org/resource-center/exercise-library/push-up |
| `ex.squat` | Присідання | Bodyweight Squat | https://weighttraining.guide/exercises/bodyweight-squat |
| `ex.lunge` | Випади назад | Reverse Lunge | https://www.masterclass.com/articles/reverse-lunge-guide |
| `ex.glute_bridge` | Сідничний міст | Glute Bridge | https://www.acefitness.org/resources/everyone/exercise-library/49/glute-bridge/ |
| `ex.superman` | «Супермен» лежачи на животі | Superman | https://www.acefitness.org/resources/everyone/exercise-library/9/supermans/ |
| `ex.crunch` | Скручування лежачи | Crunch | https://www.acefitness.org/resources/everyone/exercise-library/52/crunch/ |
| `ex.jump_squat` | Присідання з вистрибуванням | Jump Squat | https://www.nasm.org/resource-center/exercise-library/squat-jump |
| `ex.pike_pushup` | Віджимання «гірка» на плечі | Pike Push-Up | https://www.nasm.org/resource-center/exercise-library/pike-push-up |
| `ex.burpee` | Берпі | Burpee | https://m.nasm.org/exercise-library/squat-thrust |
| `ex.floor_press` | Жим гирі однією рукою лежачи | Single-Arm Kettlebell Floor Press | https://bodybuilding.com/exercises/one-arm-kettlebell-floor-press |
| `ex.oh_ext` | Розгинання з-за голови однією рукою сидячи | Seated Single-Arm Overhead Triceps Extension | https://fitwill.app/exercise/6158/dumbbell-seated-single-arm-overhead-triceps-extension |
| `ex.calf_shrug` | Підйом навшпиньки + підйом плечей | Calf Raise to Shrug | https://fitbod.me/exercises/calf-raise-to-shrug |
| `ex.deadlift` | Станова тяга з гирями | Double Kettlebell Deadlift | https://www.garagegymreviews.com/kettlebell-deadlift |
| `ex.row` | Тяга гирі однією рукою в нахилі | Single-Arm Kettlebell Row | https://sweat.com/exercises/single-arm-kettlebell-row-1 |
| `ex.halo` | Обертання гирі навколо голови | Kettlebell Halo | https://www.acefitness.org/resources/everyone/exercise-library/394/halo/ |
| `ex.side_press` | Жим гирі однією рукою вгору | Single-Arm Kettlebell Overhead Press | https://www.trainwell.net/exercises/single-arm-single-kettlebell-overhead-press |
| `ex.gorilla` | Тяга «горила» | Kettlebell Gorilla Row | https://experiencelife.lifetime.life/article/break-it-down-the-gorilla-row/ |
| `ex.goblet_mob` | Гоблет-присідання (мобільність) | Prying Goblet Squat | https://www.exercise.com/exercises/prying-goblet-squat/ ; https://www.strongfirst.com/?p=104757 |
| `ex.windmill` | Низький млин з гирею | Kettlebell Low Windmill | https://www.acefitness.org/resources/everyone/exercise-library/387/low-windmill |
| `ex.wrist` | Згинання зап’ястя | Wrist Curl | https://exrx.net/WeightExercises/WristFlexors/DBWristCurl |
| `ex.twist` | Скручування з поворотами з гирею | Kettlebell Russian Twist | https://www.gymreapers.com/blogs/news/kettlebell-russian-twist |
| `ex.snatch` | Ривок гирі однією рукою | Kettlebell Snatch | https://www.strongfirst.com/the-snatch-the-tsar-of-kettlebell-lifts/ |
| `ex.suitcase` | Станова тяга «валіза» | Kettlebell Suitcase Deadlift | https://fitbod.me/exercises/kettlebell-suitcase-deadlift |
| `ex.run` | Біг | Running | https://www.strava.com/sports/running |
| `ex.conc_curl` | Концентроване згинання на біцепс | Concentration Curl | https://bodybuilding.com/exercises/concentration-curls |
| `ex.swing` | Махи гирею | Kettlebell Swing | https://www.acefitness.org/resources/everyone/exercise-library/391/swing/ |
| `ex.upright_row` | Тяга гирі до підборіддя | Kettlebell Upright Row | https://fitbod.me/exercises/kettlebell-upright-row |
| `ex.low_fly` | Розведення гир лежачи на лавці | Kettlebell Chest Fly | https://www.trainwell.net/exercises/kettlebell-chest-fly |
| `ex.alt_curl` | Почергове згинання на біцепс | Alternating Biceps Curl | https://barbend.com/alternating-biceps-curls/ |
| `ex.arnold` | Жим Арнольда | Arnold Press | https://bodybuilding.com/exercises/kettlebell-arnold-press- |
| `ex.bottoms_up` | Взяття гирі дном догори з вису | Bottoms-Up Kettlebell Hang Clean | https://bodybuilding.com/exercises/bottoms-up-clean-from-the-hang-position |
| `ex.figure8` | «Вісімка» з гирею | Kettlebell Figure 8 | https://www.acefitness.org/resources/everyone/exercise-library/382/figure-eight/ |
| `ex.dbl_clean` | Почергове взяття двох гир з вису | Double Kettlebell Alternating Hang Clean | https://bodybuilding.com/exercises/double-kettlebell-alternating-hang-clean |
| `ex.two_arm_row` | Тяга двох гир у нахилі | Double Kettlebell Bent-Over Row | https://elitefts.com/education/exercise-index/double-bent-over-kettlebell-rows |
| `ex.hammer` | Молоткові згинання | Hammer Curl | https://www.bodybuilding.com/exercises/hammer-curls |
| `ex.curl` | Згинання на біцепс з гирею | Kettlebell Biceps Curl | https://fitwill.app/exercise/5857/kettlebell-biceps-curl/ |
| `ex.deep_pushup` | Глибокі віджимання на гирях | Kettlebell Deficit Push-Up | https://fitnessvolt.com/deficit-push-ups/ |
| `ex.oh_ext2` | Розгинання з-за голови двома руками | Two-Arm Overhead Triceps Extension | https://fitwill.app/exercise/5860/kettlebell-overhead-triceps-extension |
| `ex.goblet` | Гоблет-присідання | Goblet Squat | https://www.nasm.org/resource-center/blog/training/how-to-perform-goblet-squats |
| `ex.renegade` | Тяга «ренегат» у планці | Kettlebell Renegade Row | https://barbend.com/kettlebell-renegade-row/ |
| `ex.seated_press` | Жим двох гир сидячи | Seated Double Kettlebell Press | https://www.strengthlog.com/seated-kettlebell-press/ |
| `ex.side_bend` | Нахили в бік з гирею | Kettlebell Side Bend | https://www.physitrack.com/en-gb/exercise-library/how-to-perform-the-kettlebell-side-bends-exercise |
| `ex.sumo` | Сумо-присідання з гирею | Kettlebell Sumo Squat | https://www.bodybuilding.com/exercises/kettlebell-sumo-squat |
|  |  |  |  |
| `mus.chest` | груди | chest | назви груп м'язів у Fitbod/Hevy/Strong; https://exrx.net/Lists/Directory |
| `mus.shoulders` | дельти | shoulders | назви груп м'язів у Fitbod/Hevy/Strong; https://exrx.net/Lists/Directory |
| `mus.triceps` | трицепс | triceps | назви груп м'язів у Fitbod/Hevy/Strong; https://exrx.net/Lists/Directory |
| `mus.biceps` | біцепс | biceps | назви груп м'язів у Fitbod/Hevy/Strong; https://exrx.net/Lists/Directory |
| `mus.forearms` | передпліччя | forearms | назви груп м'язів у Fitbod/Hevy/Strong; https://exrx.net/Lists/Directory |
| `mus.abs` | прес | abs | назви груп м'язів у Fitbod/Hevy/Strong; https://exrx.net/Lists/Directory |
| `mus.quads` | квадрицепс | quads | назви груп м'язів у Fitbod/Hevy/Strong; https://exrx.net/Lists/Directory |
| `mus.calves` | литки | calves | назви груп м'язів у Fitbod/Hevy/Strong; https://exrx.net/Lists/Directory |
| `mus.traps` | трапеція | traps | назви груп м'язів у Fitbod/Hevy/Strong; https://exrx.net/Lists/Directory |
| `mus.lats` | найширші | lats | назви груп м'язів у Fitbod/Hevy/Strong; https://exrx.net/Lists/Directory |
| `mus.lowerback` | поперек | lower back | назви груп м'язів у Fitbod/Hevy/Strong; https://exrx.net/Lists/Directory |
| `mus.glutes` | сідниці | glutes | назви груп м'язів у Fitbod/Hevy/Strong; https://exrx.net/Lists/Directory |
| `mus.hamstrings` | біцепс стегна | hamstrings | назви груп м'язів у Fitbod/Hevy/Strong; https://exrx.net/Lists/Directory |
| `cat.bodyweight.title` / `.chip` | З власною вагою / Власна вага | Bodyweight / Bodyweight | фільтри обладнання в Fitbod/Hevy |
| `cat.kettlebell.title` / `.chip` | Гирі / Гиря | Kettlebells / Kettlebell | фільтри обладнання в Fitbod/Hevy |
| `cat.dumbbell.title` / `.chip` | Гантелі / Гантелі | Dumbbells / Dumbbells | фільтри обладнання в Fitbod/Hevy |
| `cat.barbell.title` / `.chip` | Штанга / Штанга | Barbell / Barbell | фільтри обладнання в Fitbod/Hevy |
| `cat.pullup_bar.title` / `.chip` | Турнік і бруси / Турнік | Pull-Up & Dip Bars / Pull-Up Bar | фільтри обладнання в Fitbod/Hevy |
| `cat.machine.title` / `.chip` | Тренажери / Тренажери | Machines / Machines | фільтри обладнання в Fitbod/Hevy |
| `cat.bands.title` / `.chip` | Еспандери й петлі / Еспандери | Bands & Suspension Trainers / Bands | фільтри обладнання в Fitbod/Hevy |
| `cat.cardio.title` / `.chip` | Кардіо / Кардіо | Cardio / Cardio | фільтри обладнання в Fitbod/Hevy |
| `ty.s` | силова | strength |  |
| `ty.c` | кардіо | cardio |  |
| `ty.m` | силово-кардіо | strength & cardio |  |
| `term.exercise` | вправа | exercise |  |
| `term.set` | підхід | set |  |
| `term.rep` | повтор | rep |  |
| `term.program` | програма тренувань | routine |  |
| `term.rest` | Відпочинок | Rest |  |
| `term.weight` | вага | weight |  |
| `term.per_arm` | на кожну руку | per arm |  |
| `term.left` | Л | L |  |
| `term.right` | П | R |  |
| `term.readiness` | готовність м'язів | muscle readiness |  |
| `term.lifted_total` | Піднято загалом | Total lifted |  |
| `term.kcal` | ккал | kcal |  |
| `term.km` | км | km |  |
| `term.pace` | Темп | Pace |  |
| `term.recovery` | Відновлення | Recovery |  |
| `term.rpe` | Наскільки важко було загалом? | How hard was it overall? |  |
| `term.difficulty.easy` | Легка | Easy |  |
| `term.difficulty.medium` | Середня | Medium |  |
| `term.difficulty.hard` | Важка | Hard |  |
| `term.tab.home` | Головна | Home |  |
| `term.tab.stats` | Статистика | Stats |  |
| `term.tab.exercises` | Вправи | Exercises |  |
| `term.tab.devices` | Пристрої | Devices |  |
| `term.btn.finish` | Завершити | Finish |  |
| `term.btn.collapse` | Згорнути | Collapse |  |
| `term.btn.next` | Далі | Next |  |
| `term.btn.howto` | Як виконувати й поради | How-to & tips |  |
| `term.btn.done` | Зроблено | Done |  |
| `term.btn.remove` | Прибрати | Remove |  |
| `term.faster` | на {t} швидше | {t} faster |  |
| `term.slower` | на {t} довше | {t} slower |  |
| `term.min` | хв | min |  |
| `term.sec` | с | sec |  |
| `term.hour` | год | hr |  |
| `term.sets_n` | {n} підхід/підходи/підходів | one: {n} set · other: {n} sets |  |
| `term.reps_n` | {n} повтор/повтори/повторів | one: {n} rep · other: {n} reps |  |

## Спірні терміни (варіанти і чому обрано)
1. **term.program → «routine»** (як у Hevy), не «program» і не «workout». *Program* в англійській — багатотижневий план;
   *workout* — ще й проведене тренування (запис в історії, екран «Done»). Щоб програма-шаблон дня («Chest, Arms»)
   і проведене тренування не злилися в одне слово, програма = «routine», проведене тренування = «workout»
   (зауваження перевіряльника, прийнято).
2. **mus.shoulders («дельти») → «shoulders»**, не «delts»/«deltoids». Застосунки й ExRx-групи кажуть «shoulders»;
   «delts» — сленг, «deltoids» — анатомія. Ключ у коді теж `shoulders`.
3. **ex.goblet_mob → «Prying Goblet Squat»**, не дослівне «Goblet Squat (Mobility)». Опис (глибокий присід, лікті
   розводять коліна) — це вправа на мобільність з програми StrongFirst / Дена Джона; усталена назва — «Prying Goblet Squat»
   (exercise.com, StrongFirst; зауваження перевіряльника, прийнято).
4. **ex.windmill → «Kettlebell Low Windmill»**: гиря в опущеній руці, друга вгорі — так це називає ACE («Low Windmill»);
   «high windmill» — коли гиря над головою.
5. **ex.twist → «Kettlebell Russian Twist»**: наша версія лежачи з піднятими ногами й піднятим тулубом — фактично
   положення «V» російського скручування. Окремої усталеної назви для «лежачи» немає.
6. **ex.calf_shrug → «Calf Raise to Shrug»** — усталена назва комбінованої вправи (Fitbod), замість «Calf Raise + Shrug».
7. **ex.deep_pushup → «Kettlebell Deficit Push-Up»**: «глибокі віджимання на гирях» англійською — *deficit* push-up.
8. **ex.jump_squat → «Jump Squat»**: NASM пише «Squat Jump», застосунки (Fitbod, Nike) частіше «Jump Squat»; обидва
   правильні, взято поширеніше в застосунках.
9. **ex.snatch → «Kettlebell Snatch»** без «Single-Arm»: ривок гирі — завжди однією рукою (StrongFirst), уточнення зайве.
10. **ex.run → «Running»** (як вид активності в Strava/Garmin Connect), не «Run».
11. **term.slower → «{t} slower»**: у нас «на {t} довше» (про час), але пара до «faster» в англійській — «slower».
12. **term.left/right → «L»/«R»**; **term.hour → «hr»**, **term.sec → «sec»** — як в Apple Fitness/Strava (US).
13. **term.lifted_total → «Total lifted»**: у Hevy/Strong це «Volume», але «Total lifted» зрозуміліше без пояснень.
14. **cat.bands → «Bands & Suspension Trainers»**: «TRX» — торгова марка, у Play не можна чужих брендів → загальне
    «suspension trainer».
15. **ty.m → «strength & cardio»**; варіанти «hybrid», «conditioning», «metcon» — менш зрозумілі новачкові.

## Питання до Daiver
1. У `src/js/01-exercises.js` **44** вправи, а не 42 (є ще `side_bend` «Нахили в бік з гирею» і `sumo`
   «Сумо-присідання з гирею» — старі, без картинки). Переклав усі 44. Чи так?
2. «Програма тренувань» → «routine», а проведене тренування — «workout» (див. п.1 вище) — згоден?
3. «Дельти» → «shoulders» чи залишити ближче до українського «delts»?
4. Одиниці: залишаємо kg/km для англійської, чи колись знадобляться lb/mi для США?

