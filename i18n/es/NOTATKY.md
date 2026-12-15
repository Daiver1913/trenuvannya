# Іспанська (es) — словник термінів: рішення, джерела, питання

Етап 1: `i18n/es/glossary.json` (112 ключів: 16 `cat.*`, 3 `ty.*`, 44 `ex.*`, 13 `mus.*`, 36 `term.*`).
⚠️ У `src/js/01-exercises.js` зараз **44** вправи (а не 42, як у завданні) — перекладено всі 44.

## Загальні рішення
- **Варіант мови:** нейтральна іспанська (Іспанія + Латинська Америка). Де слова різні — беру те, що розуміють
  усюди й що вживають фітнес-застосунки та довідники (fitwill.app/es, MuscleWiki es-es, Vitónica, Hevy ES, Myprotein ES).
- **Звертання — на «tú»** (неформальне «ти», дієслово в 2-й особі однини, без «vosotros» і без аргентинського «vos»).
  Так пишуть фітнес-застосунки й довідники: fitwill ES («Mantén las caderas quietas…», «Eleva con los abdominales…»),
  Hevy ES, Gymshark es-US, Runna ES («tutorial…», наказовий спосіб на tú). «Usted» у фітнесі звучить канцелярськи.
  Приклад у словнику: `term.rpe` «En general, ¿cuánto te costó?» (te — tú).
- **Однина в назвах вправ** («Sentadilla», «Flexión», «Zancada»…), як у бібліотеках вправ (fitwill, Hevy).
  Виняток — «Aperturas…»: ця вправа іспанською завжди в множині.
- **Велика літера** — як в українському оригіналі: назви вправ, категорій, вкладок і кнопок — з великої;
  м'язи й `ty.*` — з малої (в оригіналі теж з малої).
- **Одне поняття — один переклад:** kettlebell → «kettlebell» (скрізь), «однією рукою» → «a una mano»,
  «в нахилі» → «inclinado», «з вису» → «desde colgado», «взяття» (clean) → «cargada», жим над головою → «press militar»,
  розгинання з-за голови → «extensión de tríceps por encima de la cabeza», підхід → «serie», повтор → «repetición».

## Категорії й тип вправи
| ключ | українською | переклад | джерело / пояснення |
|---|---|---|---|
| `cat.bodyweight.title` / `.chip` | З власною вагою / Власна вага | Peso corporal / Peso corporal (13) | [fitwill ES «con peso corporal»](https://fitwill.app/es/exercise/3543/bodyweight-drop-jump-squat/) |
| `cat.kettlebell.title` / `.chip` | Гирі / Гиря | Kettlebells / Kettlebell (10) | [Vitónica «kettlebells o pesas rusas»](https://www.vitonica.com/entrenamiento/los-nueve-mejores-ejercicios-con-kettlebells-o-pesas-rusas-para-trabajar-todo-tu-cuerpo) |
| `cat.dumbbell.title` / `.chip` | Гантелі | Mancuernas / Mancuernas (10) | [fitwill ES «Curl martillo con mancuernas»](https://fitwill.app/es/exercise/2239/dumbbell-hammer-curl/) |
| `cat.barbell.title` / `.chip` | Штанга (зокрема EZ-гриф) | Barra / Barra (5) | [fitwill ES «Remo al mentón con barra»](https://fitwill.app/es/exercise/0121/barbell-upright-row/) — штанга = «barra», EZ-гриф = «barra Z/EZ» |
| `cat.pullup_bar.title` / `.chip` | Турнік і бруси / Турнік | Barra de dominadas y paralelas / Dominadas (9) | «barra de dominadas» (Іспанія) = «barra fija» (Лат. Америка); «paralelas» — бруси |
| `cat.machine.title` / `.chip` | Тренажери | Máquinas / Máquinas (8) | [fitwill ES «Crunch sentado en máquina»](https://fitwill.app/es/exercise/3881/lever-seated-full-crunch/) |
| `cat.bands.title` / `.chip` | Еспандери й петлі / Еспандери | Bandas elásticas y suspensión / Bandas (6) | [fitwill ES «Curl alterno de bíceps con banda»](https://fitwill.app/es/exercise/0968/band-alternating-biceps-curl/); TRX — торгова марка, тому «suspensión» (entrenamiento en suspensión) |
| `cat.cardio.title` / `.chip` | Кардіо | Cardio / Cardio (6) | загальновживане |
| `ty.s` | силова | fuerza | |
| `ty.c` | кардіо | cardio | |
| `ty.m` | силово-кардіо | fuerza y cardio | |

## Вправи (44)
| ключ | українською | переклад | джерело (іспанською) |
|---|---|---|---|
| `ex.decline_pushup` | Віджимання з ногами на лавці | Flexión declinada | [джерело](https://www.corahealth.app/es/exercises/decline-push-up) — «Flexión declinada» (corahealth); fitwill: «Flexiones en declive» |
| `ex.pushup` | Віджимання від підлоги | Flexión de brazos | [джерело](https://www.cronista.com/informacion-gral/flexiones-de-brazos-las-diferentes-formas-de-poner-las-manos-en-el-piso-y-como-hacerlas-correctamente/) — «flexiones de brazos» (AR); MX «lagartijas», CO «flexiones de pecho» |
| `ex.squat` | Присідання | Sentadilla | [джерело](https://www.vitonica.com/musculacion/guia-para-principiantes-viii-squats-sentadillas) — «sentadillas» |
| `ex.lunge` | Випади назад | Zancada hacia atrás | [джерело](https://www.hola.com/estar-bien/20260723914221/zancada-hacia-atras-mancuernas-ejercicio-fortalecer-gluteos-abdomen/) — «zancada hacia atrás» |
| `ex.glute_bridge` | Сідничний міст | Puente de glúteos | [джерело](https://fitwill.app/es/exercise/0145/butt-bridge/) — «Puente de glúteos» |
| `ex.superman` | «Супермен» лежачи на животі | Superman | [джерело](https://www.vitonica.com/musculacion/guia-para-principiantes-xxviii-extension-lumbar-en-suelo-o-superman) — «extensión lumbar en suelo o superman» |
| `ex.crunch` | Скручування лежачи | Crunch abdominal | [джерело](https://www.hsnstore.com/blog/rutinas-entrenamiento/abdominales/crunch/) — «crunch abdominal» |
| `ex.jump_squat` | Присідання з вистрибуванням | Sentadilla con salto | [джерело](https://fitwill.app/es/exercise/3543/bodyweight-drop-jump-squat/) — варіант «Sentadilla con salto…»; також musclewiki es «jump squats» |
| `ex.pike_pushup` | Віджимання «гірка» на плечі | Flexión en pica | [джерело](https://fitwill.app/es/exercise/3818/pike-push-up/) — «Flexión en pica» |
| `ex.burpee` | Берпі | Burpee | [джерело](https://www.vitonica.com/entrenamiento/burpees-perfectos-paso-a-paso-como-conseguir-tecnica-perfecta) — «burpees» |
| `ex.floor_press` | Жим гирі однією рукою лежачи | Press de suelo a una mano con kettlebell | [джерело](https://fitwill.app/es/exercise/5093/dumbbell-single-arm-floor-press/) — «Press de suelo con mancuerna a un brazo» (та сама вправа з гантеллю) |
| `ex.oh_ext` | Розгинання з-за голови однією рукою сидячи | Extensión de tríceps por encima de la cabeza a una mano, sentado | [джерело](https://fitwill.app/es/exercise/6159/dumbbell-seated-single-arm-overhead-triceps-extension-left/) — «Extensión de tríceps por encima de la cabeza con mancuerna, sentado, a un brazo» |
| `ex.calf_shrug` | Підйом навшпиньки + підйом плечей | Elevación de talones con encogimiento de hombros | [джерело](https://fitwill.app/es/exercise/6697/kettlebell-standing-calf-raise/) — «Elevación de gemelos de pie con kettlebell»; «encogimiento de hombros» — musclewiki es |
| `ex.deadlift` | Станова тяга з гирями | Peso muerto con kettlebells | [джерело](https://fitwill.app/es/exercise/3322/kettlebell-deadlift/) — «Peso muerto con kettlebell» |
| `ex.row` | Тяга гирі однією рукою в нахилі | Remo inclinado a una mano con kettlebell | [джерело](https://www.corahealth.app/es/exercises/kettlebell-one-arm-row) — «Remo a un brazo con pesa rusa»; «remo inclinado» — runna/hola |
| `ex.halo` | Обертання гирі навколо голови | Halo con kettlebell | [джерело](https://www.vitonica.com/entrenamiento/guia-crossfit-lx-halo) — «Halo» (Guía CrossFit) |
| `ex.side_press` | Жим гирі однією рукою вгору | Press militar a una mano con kettlebell | [джерело](https://fitwill.app/es/exercise/0539/kettlebell-one-arm-military-press-to-the-side/) — «Press militar unilateral con kettlebell» |
| `ex.gorilla` | Тяга «горила» | Remo gorila con kettlebells | [джерело](https://www.vitonica.com/entrenamiento/asi-se-hace-gorilla-row-ejercicio-que-fortalecera-tu-core-afinara-tu-cintura) — Vitónica: «gorilla row»; [fitwill ES «Remo gorila con peso de botella»](https://fitwill.app/es/exercise/7276/bottle-weighted-gorilla-row/) — «remo gorila» іспанською |
| `ex.goblet_mob` | Гоблет-присідання (мобільність) | Sentadilla goblet (movilidad) | [джерело](https://www.vitonica.com/entrenamiento/guia-crossfit-lxiv-goblet-squat) — «Goblet squat» / «sentadilla goblet» |
| `ex.windmill` | Низький млин з гирею | Molino bajo con kettlebell | [джерело](https://www.vitonica.com/entrenamiento/molino-mancuerna-ejercicio-que-fortalece-tus-abdominales-oblicuos-aumenta-tu-movilidad-mejora-estabilidad) — «Molino con mancuerna»; myprotein ES — molino con kettlebell |
| `ex.wrist` | Згинання зап’ястя | Curl de muñeca | [джерело](https://www.lyfta.app/es/exercise/curl-de-mueca-6n) — «Curl de muñeca» |
| `ex.twist` | Скручування з поворотами з гирею | Giro ruso con kettlebell | [джерело](https://fitwill.app/es/exercise/4393/kettlebell-russian-twist/) — «Giro ruso con kettlebell» |
| `ex.snatch` | Ривок гирі однією рукою | Arrancada a una mano con kettlebell | [джерело](https://fitwill.app/es/exercise/0542/kettlebell-one-arm-snatch/) — «Arrancada a una mano con kettlebell»; fitwill також «Arranque con kettlebell» |
| `ex.suitcase` | Станова тяга «валіза» | Peso muerto maleta con kettlebell | [джерело](https://fitwill.app/pt-br/exercise/4133/kettlebell-suitcase-deadlift/) — ⚠️ ES-сторінки не знайшов; pt-br «Levantamento terra estilo mala»; lyfta ca «Maleta kettlebell deadlift» |
| `ex.run` | Біг | Carrera | [джерело](https://www.vitonica.com/carrera/musculacion-para-corredores-xi-sentadillas) — розділ «carrera» на Vitónica |
| `ex.conc_curl` | Концентроване згинання на біцепс | Curl concentrado | [джерело](https://okdiario.com/metabolic/deporte/entrenamiento/ejercicios-biceps-12730343) — «curl concentrado» |
| `ex.swing` | Махи гирею | Swing con kettlebell | [джерело](https://www.gymshark.com/es-US/blog/article/how-to-do-kettlebell-swings) — «swing con kettlebell» |
| `ex.upright_row` | Тяга гирі до підборіддя | Remo al mentón con kettlebell | [джерело](https://www.vitonica.com/entrenamiento/remo-al-menton-asi-como-se-realiza-correctamente-para-ganar-musculo-zona-hombros) — «Remo al mentón» |
| `ex.low_fly` | Розведення гир лежачи на лавці | Aperturas en banco con kettlebells | [джерело](https://www.myprotein.com/thezone/entrenamiento/aperturas-con-mancuernas-como-hacer/) — «Aperturas con mancuernas»; musclewiki es — apertura con kettlebell |
| `ex.alt_curl` | Почергове згинання на біцепс | Curl alterno con kettlebells | [джерело](https://fitwill.app/es/exercise/0023/barbell-alternate-biceps-curl/) — «Curl alternado/alterno de bíceps» |
| `ex.arnold` | Жим Арнольда | Press Arnold con kettlebell | [джерело](https://www.myprotein.com/thezone/entrenamiento/ejercicios-pesas-rusas-kettlebell/) — «press Arnold» у переліку вправ з kettlebell |
| `ex.bottoms_up` | Взяття гирі дном догори з вису | Cargada desde colgado con kettlebell boca abajo | [джерело](https://fitwill.app/es/exercise/4846/kettlebell-lying-on-floor-single-arm-bottoms-up-chest-press/) — «kettlebell boca abajo» (bottoms-up) |
| `ex.figure8` | «Вісімка» з гирею | Figura en 8 con kettlebell | [джерело](https://fitwill.app/es/exercise/2535/kettlebell-figure-8/) — «Figura 8 con kettlebell» |
| `ex.dbl_clean` | Почергове взяття двох гир з вису | Cargada alterna desde colgado con dos kettlebells | [джерело](https://fitwill.app/exercise/0526/kettlebell-double-alternating-hang-clean/) — ⚠️ ES-сторінки не знайшов (en: Double Alternating Hang Clean); «cargada» — стандарт ES для clean |
| `ex.two_arm_row` | Тяга двох гир у нахилі | Remo inclinado con dos kettlebells | [джерело](https://support.runna.com/es/articles/6398104-tutorial-del-ejercicio-de-remo-agachado) — «remo agachado/inclinado» |
| `ex.hammer` | Молоткові згинання | Curl martillo | [джерело](https://fitwill.app/es/exercise/2239/dumbbell-hammer-curl/) — «Curl martillo con mancuernas» |
| `ex.curl` | Згинання на біцепс з гирею | Curl de bíceps con kettlebell | [джерело](https://www.vitonica.com/entrenamiento/que-curl-biceps-martillo-que-se-diferencia-tradicional) — «curl de bíceps» |
| `ex.deep_pushup` | Глибокі віджимання на гирях | Flexión profunda sobre kettlebells | [джерело](https://fitwill.app/es/exercise/4521/kettlebell-press-up/) — «Flexión con kettlebells» |
| `ex.oh_ext2` | Розгинання з-за голови двома руками | Extensión de tríceps por encima de la cabeza a dos manos | [джерело](https://fitwill.app/es/exercise/6148/dumbbell-seated-alternate-overhead-triceps-extension/) — «Extensión … de tríceps por encima de la cabeza sentado con mancuerna» |
| `ex.goblet` | Гоблет-присідання | Sentadilla goblet | [джерело](https://www.vitonica.com/entrenamiento/guia-crossfit-lxiv-goblet-squat) — «Goblet squat» / «sentadilla goblet» |
| `ex.renegade` | Тяга «ренегат» у планці | Remo renegado con kettlebells | [джерело](https://www.vitonica.com/entrenamiento/remo-renegado-un-ejercicio-completo) — «Remo renegado» |
| `ex.seated_press` | Жим двох гир сидячи | Press militar sentado con dos kettlebells | [джерело](https://fitwill.app/es/exercise/1438/kettlebell-seated-two-arm-military-press/) — «Press militar sentado con dos kettlebells» |
| `ex.side_bend` | Нахили в бік з гирею | Inclinación lateral con kettlebell | [джерело](https://fitwill.app/es/exercise/0407/dumbbell-side-bend/) — «Inclinación lateral con mancuerna» |
| `ex.sumo` | Сумо-присідання з гирею | Sentadilla sumo con kettlebell | [джерело](https://fitwill.app/es/exercise/5073/kettlebell-sumo-squat-version-2/) — «Sentadilla sumo con kettlebell» |

## М'язи (13)
| ключ | українською | переклад | джерело |
|---|---|---|---|
| `mus.chest` | груди | pecho | [Hevy ES — mapa muscular](https://www.hevyapp.com/es/funciones/mapa-muscular/); [fitwill ES](https://fitwill.app/es/exercise/0876/body-muscles-back-view/) |
| `mus.shoulders` | дельти | hombros | [Hevy ES — mapa muscular](https://www.hevyapp.com/es/funciones/mapa-muscular/); [fitwill ES](https://fitwill.app/es/exercise/0876/body-muscles-back-view/) |
| `mus.triceps` | трицепс | tríceps | [Hevy ES — mapa muscular](https://www.hevyapp.com/es/funciones/mapa-muscular/); [fitwill ES](https://fitwill.app/es/exercise/0876/body-muscles-back-view/) |
| `mus.biceps` | біцепс | bíceps | [Hevy ES — mapa muscular](https://www.hevyapp.com/es/funciones/mapa-muscular/); [fitwill ES](https://fitwill.app/es/exercise/0876/body-muscles-back-view/) |
| `mus.forearms` | передпліччя | antebrazos | [Hevy ES — mapa muscular](https://www.hevyapp.com/es/funciones/mapa-muscular/); [fitwill ES](https://fitwill.app/es/exercise/0876/body-muscles-back-view/) |
| `mus.abs` | прес | abdominales | [Hevy ES — mapa muscular](https://www.hevyapp.com/es/funciones/mapa-muscular/); [fitwill ES](https://fitwill.app/es/exercise/0876/body-muscles-back-view/) |
| `mus.quads` | квадрицепс | cuádriceps | [Hevy ES — mapa muscular](https://www.hevyapp.com/es/funciones/mapa-muscular/); [fitwill ES](https://fitwill.app/es/exercise/0876/body-muscles-back-view/) |
| `mus.calves` | литки | pantorrillas | [Hevy ES — mapa muscular](https://www.hevyapp.com/es/funciones/mapa-muscular/); [fitwill ES](https://fitwill.app/es/exercise/0876/body-muscles-back-view/) |
| `mus.traps` | трапеція | trapecios | [Hevy ES — mapa muscular](https://www.hevyapp.com/es/funciones/mapa-muscular/); [fitwill ES](https://fitwill.app/es/exercise/0876/body-muscles-back-view/) |
| `mus.lats` | найширші | dorsales | [Hevy ES — mapa muscular](https://www.hevyapp.com/es/funciones/mapa-muscular/); [fitwill ES](https://fitwill.app/es/exercise/0876/body-muscles-back-view/) |
| `mus.lowerback` | поперек | zona lumbar | [Hevy ES — mapa muscular](https://www.hevyapp.com/es/funciones/mapa-muscular/); [fitwill ES](https://fitwill.app/es/exercise/0876/body-muscles-back-view/) |
| `mus.glutes` | сідниці | glúteos | [Hevy ES — mapa muscular](https://www.hevyapp.com/es/funciones/mapa-muscular/); [fitwill ES](https://fitwill.app/es/exercise/0876/body-muscles-back-view/) |
| `mus.hamstrings` | біцепс стегна | isquiotibiales | [Hevy ES — mapa muscular](https://www.hevyapp.com/es/funciones/mapa-muscular/); [fitwill ES](https://fitwill.app/es/exercise/0876/body-muscles-back-view/) |

## Слова застосунку (term.*)
| ключ | українською | переклад | примітка |
|---|---|---|---|
| `term.exercise` | вправа | ejercicio | |
| `term.set` | підхід | serie | стандарт у ES-застосунках («3 series de 15 repeticiones») |
| `term.rep` | повтор | repetición | |
| `term.program` | програма тренувань | rutina de entrenamiento | див. «Спірні» |
| `term.rest` | Відпочинок | Descanso | |
| `term.weight` | вага | peso | |
| `term.per_arm` | на кожну руку | por brazo | |
| `term.left` / `term.right` | Л / П | I / D | izquierda / derecha |
| `term.readiness` | готовність м'язів | preparación muscular | див. «Спірні» |
| `term.lifted_total` | Піднято загалом | Peso total levantado | |
| `term.kcal` / `term.km` | ккал / км | kcal / km | |
| `term.pace` | Темп | Ritmo | у бігових застосунках «ritmo» (min/km) |
| `term.recovery` | Відновлення | Recuperación | |
| `term.rpe` | Наскільки важко було загалом? | En general, ¿cuánto te costó? | нейтрально (без «qué tan» — LatAm, «cómo de» — Іспанія) |
| `term.difficulty.*` | Легка / Середня / Важка | Fácil / Media / Difícil | «Media» — жін. рід (rutina/dificultad) |
| `term.tab.*` | Головна / Статистика / Вправи / Пристрої | Inicio / Progreso / Ejercicios / Sensores | ≤ 10; див. «Спірні» |
| `term.btn.*` | Завершити / Згорнути / Далі / Як виконувати й поради / Зроблено / Прибрати | Terminar / Contraer / Siguiente / Guía y consejos / Completado / Quitar | ≤ 16 |
| `term.faster` / `term.slower` | на {t} швидше / на {t} довше | {t} más rápido / {t} más lento | |
| `term.min` / `term.sec` / `term.hour` | хв / с / год | min / s / h | |
| `term.sets_n` | {n} підхід… | one «{n} serie», many/other «{n} series» | `Intl.PluralRules('es')` у node: many, one, other (many — 1 000 000 і т.п.; з цифрами форма та сама, що other) |
| `term.reps_n` | {n} повтор… | one «{n} repetición», many/other «{n} repeticiones» | те саме |

## Спірні терміни (варіанти і чому обрано цей)
1. **Гиря:** «kettlebell» vs «pesa rusa». Обидва зрозумілі; фітнес-застосунки й довідники (fitwill, MuscleWiki, Hevy,
   Gymshark es-US) пишуть «kettlebell», «pesa rusa» частіше в статтях («kettlebells o pesas rusas»). Обрано «kettlebell» —
   коротше на кнопці й однаково в Іспанії та Лат. Америці.
2. **Віджимання:** «flexión (de brazos)» vs «lagartija» (Мексика, Коста-Рика) vs «flexión de pecho» (Колумбія) vs «plancha».
   «Flexión» розуміють усюди й вживають у застосунках.
3. **Литки:** «pantorrillas» vs «gemelos». «Gemelos» — Іспанія (у Лат. Америці ще й «близнюки»/«запонки»);
   «pantorrillas» — Лат. Америка й нормативна мова, у застосунках (WorkoutAI, Hevy ES) — «pantorrillas».
4. **Біцепс стегна:** «isquiotibiales» vs «femorales» vs «bíceps femoral». Обрано «isquiotibiales» (Hevy ES, fitwill ES);
   «bíceps femoral» — лише один із трьох м'язів, неточно.
5. **Програма тренувань (комплекс на день):** «rutina (de entrenamiento)» vs «programa» vs «entrenamiento».
   В іспанських застосунках «programa/plan» — багатотижневий план, а комплекс на день — «rutina». Обрано «rutina de entrenamiento».
6. **Готовність м'язів:** «preparación muscular» vs «recuperación muscular» (Fitbod ES) vs «estado muscular».
   «Recuperación» уже зайнято під `term.recovery` (одне поняття — один переклад), тому «preparación muscular».
7. **Вкладка «Статистика»:** «Estadísticas» — 12 символів (> 10). Обрано «Progreso» (8); запасний — «Datos».
8. **Вкладка «Пристрої»:** «Dispositivos» — 12 символів (> 10). Обрано «Sensores» (8; пульсометри/датчики); «Equipos» — плутається з обладнанням.
9. **Кнопка «Як виконувати й поради»:** «Técnica y consejos» — 18 (> 16). Обрано «Guía y consejos» (15).
10. **Ривок (snatch):** «arrancada» vs «arranque» — обидва вживаються (fitwill має обидва). Обрано «arrancada» (термін важкої атлетики в RAE).
11. **Турнік:** «barra de dominadas» (Іспанія) vs «barra fija» (Лат. Америка). На кнопці — «Dominadas», щоб не плутати з «Barra» (штанга).
12. **Станова «валіза» / взяття двох гир з вису:** іспанських сторінок саме з такою назвою не знайшов; назви складено з усталених
    частин («peso muerto maleta» — калька з suitcase, вживається в залах; «cargada … desde colgado» — hang clean).

## Питання до Daiver
1. Вкладки: «Progreso» замість «Статистика» і «Sensores» замість «Пристрої» — підходить? Чи можна дати вкладкам до 12 символів
   (тоді «Estadísticas», «Dispositivos»)?
2. Чи буде на вкладці «Пристрої» щось, крім датчиків (годинник, ваги)? Якщо так — краще «Dispositivos» (потрібно 12 символів).
3. У списку вправ 44, а не 42 — перекладено всі; чи правильно, що враховуються й старі (`old:1`)?
