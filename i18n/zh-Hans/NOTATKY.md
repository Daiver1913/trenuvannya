# Китайська (zh-Hans) — нотатки до словника термінів (етап 1)

Спрощені ієрогліфи, материковий Китай. Ширина: 1 ієрогліф = 2 символи (перевірено скриптом `tools/i18n/perevirka.py`).

## Звертання
**你 (на «ти»)** — так пишуть Keep, 薄荷健康, MuscleWiki zh-cn, Fitwill zh-hans: короткі дружні підказки без 您.
У словнику звертання трапляється лише в `term.rpe` («整体感觉有多吃力？» — без займенника, як у Keep); у повному словнику (етап 2) — скрізь 你.

## Загальні рішення
- **Порядок слів у назвах вправ:** обладнання → «单臂/双手» → позиція → рух, як у Fitwill zh-hans
  («壶铃单臂…», «坐姿单臂哑铃…»). Дві гирі — префікс «双壶铃».
- **Одне поняття — один переклад:** жим лежачи / на підлозі — 推举 у «地板推举»; жим угору — 推举; тяга в нахилі — 俯身划船;
  згинання на біцепс — 弯举; розгинання з-за голови — 颈后臂屈伸; взяття (clean) — 翻 / 悬垂翻; вправа — 动作 (і вкладка теж 动作).
- **Множина:** `Intl.PluralRules('zh-Hans')` (node 22) має лише категорію `other` → `{"other":"{n}组"}`, `{"other":"{n}次"}`.
  Між числом і лічильним словом пробілу немає (так у китайській).
- **Час:** окремі слова 分钟 / 秒 / 小时; у складеному виразі китайською природно «12分23秒» (без «钟») —
  це врахувати на етапі 2 (окремий шаблон для тривалості).

## Таблиця

Стан джерела: **T** — назва в заголовку сторінки; **S** — назва в тексті сторінки (за пошуковим витягом);
**—** — китайського джерела не знайдено (назва описова, див. питання). Сторінки відкрити напряму з цього середовища не вдалося
(мережа не пускає на ці сайти), тому все взято з результатів пошуку — перевіряльнику варто відкрити посилання.

### Категорії й тип
| ключ | українською | переклад | джерело / пояснення |
|---|---|---|---|
| cat.bodyweight | З власною вагою / Власна вага | 自重训练 / 自重 | «自重训练» — стандартна назва (Fitwill «bodyweight …» → 自重) https://fitwill.app/zh-hans/exercise/6464/bodyweight-frog-hip-thrust/ |
| cat.kettlebell | Гирі / Гиря | 壶铃 / 壶铃 | https://fitwill.app/zh-hans/exercise/2356/kettlebell-goblet-squat/ |
| cat.dumbbell | Гантелі | 哑铃 / 哑铃 | https://fitwill.app/zh-hans/exercise/2239/dumbbell-hammer-curl/ |
| cat.barbell | Штанга (зокрема EZ-гриф) | 杠铃 / 杠铃 | https://fitwill.app/zh-hans/exercise/1409/barbell-glute-bridge/ ; EZ-гриф = EZ杆, окремо не виношу |
| cat.pullup_bar | Турнік і бруси / Турнік | 单杠和双杠 / 单杠 | загальновживані 单杠 (турнік), 双杠 (бруси) |
| cat.machine | Тренажери | 器械 / 器械 | «器械» у залах — блоки, Сміт тощо (固定器械) |
| cat.bands | Еспандери й петлі / Еспандери | 弹力带和悬挂带 / 弹力带 | 弹力带 — гумовий еспандер; TRX = 悬挂训练带 → коротко 悬挂带 (Fitwill «suspension …») https://fitwill.app/zh-hans/exercise/1078/suspension-hip-bridge/ |
| cat.cardio | Кардіо | 有氧 / 有氧 | «有氧» — так у Keep і Fitwill позначають кардіо |
| ty.s / ty.c / ty.m | силова / кардіо / силово-кардіо | 力量 / 有氧 / 力量有氧 | «力量有氧» — поширена назва силових вправ з високим пульсом (гирьові махи, берпі) |

### Вправи
| ключ | українською | переклад | джерело |
|---|---|---|---|
| ex.decline_pushup | Віджимання з ногами на лавці | 下斜俯卧撑 | S: https://gymkee.com/zh/exercises/chest/decline-push-ups/ ; https://fitwill.app/zh-hans/exercise/3935/kneeling-decline-push-up/ |
| ex.pushup | Віджимання від підлоги | 俯卧撑 | S: https://gymkee.com/zh/exercises/chest/push-ups/ |
| ex.squat | Присідання | 徒手深蹲 | T (zh-Hant, та сама назва): https://www.commonhealth.com.tw/article/80296 |
| ex.lunge | Випади назад | 后撤箭步蹲 | S: https://fitwill.app/zh-hans/exercise/2219/dumbbell-rear-lunge/ ; T: https://fitwill.app/zh-hans/exercise/7458/reverse-lunge-forward-lunge/ |
| ex.glute_bridge | Сідничний міст | 臀桥 | S: https://fitwill.app/zh-hans/exercise/3816/glute-bridge-march/ ; https://fitwill.app/zh-hans/exercise/1409/barbell-glute-bridge/ |
| ex.superman | «Супермен» лежачи на животі | 俯卧超人式 | S: https://fitwill.app/zh-hans/exercise/0804/superman/ (超人式; «俯卧» додано, як в українській) |
| ex.crunch | Скручування лежачи | 卷腹 | S: https://fitwill.app/zh-hans/workout/1d0cf4b9-af30-468d-beb8-0c53fac74287/ultimate-core-strength-workout-4-bodyweight-exercises-for-killer-abs/exercises/ |
| ex.jump_squat | Присідання з вистрибуванням | 跳跃深蹲 | S: https://fitwill.app/zh-hans/exercise/0513/jump-squat-version-2/ |
| ex.pike_pushup | Віджимання «гірка» на плечі | 派克俯卧撑 | S: https://fitwill.app/zh-hans/exercise/3818/pike-push-up/ |
| ex.burpee | Берпі | 波比跳 | S: https://fitwill.app/zh-hans/exercise/2794/burpee/ |
| ex.floor_press | Жим гирі однією рукою лежачи | 壶铃单臂地板推举 | S: https://fitwill.app/zh-hans/exercise/5093/dumbbell-single-arm-floor-press/ (哑铃单臂地板推举) |
| ex.oh_ext | Розгинання з-за голови однією рукою сидячи | 坐姿单臂哑铃颈后臂屈伸 | T: https://fitwill.app/zh-hans/exercise/6159/dumbbell-seated-single-arm-overhead-triceps-extension-left-side/ |
| ex.calf_shrug | Підйом навшпиньки + підйом плечей | 双壶铃提踵耸肩 | T: https://fitwill.app/zh-hans/exercise/3241/exercise-ball-on-the-wall-calf-raise-tennis-ball-between-ankles/ (提踵) ; S: https://fitwill.app/zh-hans/exercise/0406/dumbbell-shrug/ (耸肩) |
| ex.deadlift | Станова тяга з гирями | 双壶铃硬拉 | S: https://fitwill.app/zh-hans/exercise/3322/kettlebell-deadlift/ |
| ex.row | Тяга гирі однією рукою в нахилі | 壶铃单臂俯身划船 | S: https://fitwill.app/zh-hans/exercise/0522/kettlebell-alternating-row/ (壶铃…划船, 俯身) |
| ex.halo | Обертання гирі навколо голови | 壶铃绕头 | — (описова назва; англ. «kettlebell halo» https://www.onepeloton.com/blog/kettlebell-halos) |
| ex.side_press | Жим гирі однією рукою вгору | 壶铃单臂推举 | T: https://fitwill.app/zh-hans/exercise/2932/kettlebell-kneeling-one-arm-shoulder-press/ (壶铃单膝跪姿单臂推举) |
| ex.gorilla | Тяга «горила» | 壶铃大猩猩划船 | S: https://fitwill.app/zh-hans/exercise/7276/bottle-weighted-gorilla-row/ |
| ex.goblet_mob | Гоблет-присідання (мобільність) | 壶铃高脚杯深蹲（灵活性） | S: https://fitwill.app/zh-hans/exercise/2356/kettlebell-goblet-squat/ |
| ex.windmill | Низький млин з гирею | 壶铃低位风车 | S (zh-Hant, 壶铃风车): https://fitwill.app/zh-hk/exercise/0530/kettlebell-double-windmill/ ; «低位» = low windmill |
| ex.wrist | Згинання зап’ястя | 哑铃腕弯举 | T: https://fitwill.app/zh-hans/exercise/2686/dumbbell-one-arm-wrist-curl-forearm/ |
| ex.twist | Скручування з поворотами з гирею | 壶铃俄罗斯转体 | S: https://fitwill.app/zh-hans/exercise/4393/kettlebell-russian-twist/ |
| ex.snatch | Ривок гирі однією рукою | 壶铃单臂抓举 | S: https://fitwill.app/zh-hans/exercise/4532/kettlebell-snatch/ ; https://fitwill.app/zh-hans/exercise/0542/kettlebell-one-arm-snatch/ |
| ex.suitcase | Станова тяга «валіза» | 壶铃行李箱硬拉 | — (zh-cn сторінка є, назву не побачив): https://musclewiki.com/zh-cn/exercise/barbell-suitcase-deadlift |
| ex.run | Біг | 跑步 | T: https://support.strava.com/zh-CN/articles/15401806 |
| ex.conc_curl | Концентроване згинання на біцепс | 壶铃集中弯举 | T: https://post.smzdm.com/p/a5043kxk/ (哑铃集中弯举) |
| ex.swing | Махи гирею | 壶铃摇摆 | T: https://www.sohu.com/a/355431806_721099 |
| ex.upright_row | Тяга гирі до підборіддя | 壶铃直立划船 | — (直立划船 — стандарт для upright row; у Fitwill лише в пошуковому витягу) |
| ex.low_fly | Розведення гир лежачи на лавці | 双壶铃仰卧飞鸟 | T: https://m.maigoo.com/goomai/188988.html (仰卧飞鸟) ; https://fitwill.app/zh-hans/exercise/3175/dumbbell-fly-knees-at-90-degrees/ |
| ex.alt_curl | Почергове згинання на біцепс | 双壶铃交替弯举 | T: https://www.lyfta.app/zh-CN/exercise/dumbbell-alternate-biceps-curl-7y0 (哑铃交替二头肌弯举) |
| ex.arnold | Жим Арнольда | 壶铃阿诺德推举 | T: https://gymkee.com/zh/exercises/shoulders/dumbbell-arnold-press-seated/ |
| ex.bottoms_up | Взяття гирі дном догори з вису | 壶铃倒立式悬垂翻 | T (термін 倒立式): https://fitwill.app/zh-hans/exercise/4230/kettlebell-bottoms-up-to-knee-turkish-get-up/ ; S (悬垂翻): https://fitwill.app/zh-hans/exercise/0535/kettlebell-hang-clean/ |
| ex.figure8 | «Вісімка» з гирею | 壶铃8字绕腿 | — (лише zh-Hant «壺鈴圖8»: https://www.lyfta.app/zh-TW/exercise/kettlebell-figure-8-7by) |
| ex.dbl_clean | Почергове взяття двох гир з вису | 双壶铃交替悬垂翻 | S: https://fitwill.app/zh-hans/exercise/0535/kettlebell-hang-clean/ |
| ex.two_arm_row | Тяга двох гир у нахилі | 双壶铃俯身划船 | S (壶铃…划船): https://fitwill.app/zh-hans/exercise/0522/kettlebell-alternating-row/ |
| ex.hammer | Молоткові згинання | 哑铃锤式弯举 | S: https://fitwill.app/zh-hans/exercise/2239/dumbbell-hammer-curl/ |
| ex.curl | Згинання на біцепс з гирею | 壶铃弯举 | — (弯举 — як у ex.alt_curl/ex.hammer) |
| ex.deep_pushup | Глибокі віджимання на гирях | 壶铃深度俯卧撑 | S: https://fitwill.app/zh-hans/exercise/4521/kettlebell-press-up/ (壶铃俯卧撑; «深度» — глибина) |
| ex.oh_ext2 | Розгинання з-за голови двома руками | 壶铃双手颈后臂屈伸 | — (颈后臂屈伸 — як у ex.oh_ext) |
| ex.goblet | Гоблет-присідання | 壶铃高脚杯深蹲 | S: https://fitwill.app/zh-hans/exercise/2356/kettlebell-goblet-squat/ |
| ex.renegade | Тяга «ренегат» у планці | 双壶铃叛徒划船 | S: https://gymkee.com/zh/exercises/lats/renegade-row/ |
| ex.seated_press | Жим двох гир сидячи | 双壶铃坐姿推举 | S: https://fitwill.app/zh-hans/exercise/1438/kettlebell-seated-two-arm-military-press/ (壶铃坐姿双臂推举) |
| ex.side_bend | Нахили в бік з гирею | 壶铃体侧屈 | S: https://fitwill.app/zh-hans/exercise/0407/dumbbell-side-bend/ (哑铃侧屈) |
| ex.sumo | Сумо-присідання з гирею | 壶铃相扑深蹲 | S: https://fitwill.app/zh-hans/exercise/4089/kettlebell-sumo-squat/ |

### М'язи
| ключ | українською | переклад | джерело |
|---|---|---|---|
| mus.chest | груди | 胸肌 | S (胸部): https://musclewiki.com/zh-cn/exercises |
| mus.shoulders | дельти | 三角肌 | S: https://musclewiki.com/zh-cn/exercises |
| mus.triceps | трицепс | 肱三头肌 | T: https://gymkee.com/exercises/muscles/triceps/ |
| mus.biceps | біцепс | 肱二头肌 | за аналогією з 肱三头肌; https://musclewiki.com/zh-cn/exercises/short-head-bicep |
| mus.forearms | передпліччя | 前臂 | S: https://musclewiki.com/zh-cn/exercises |
| mus.abs | прес | 腹肌 | S: https://musclewiki.com/zh-cn/exercises |
| mus.quads | квадрицепс | 股四头肌 | S: https://gymkee.com/zh/exercises/quadriceps/ |
| mus.calves | литки | 小腿 | S: https://musclewiki.com/zh-cn/exercises |
| mus.traps | трапеція | 斜方肌 | S: https://musclewiki.com/zh-cn/exercises |
| mus.lats | найширші | 背阔肌 | S: https://gymkee.com/zh/exercises/cardio/skierg/ |
| mus.lowerback | поперек | 下背部 | — (у фітнес-текстах «下背部», напр. витяг Fitwill про глют-міст) https://fitwill.app/zh-hans/exercise/2471/rear-decline-bridge/ |
| mus.glutes | сідниці | 臀肌 | S (臀大肌): https://musclewiki.com/zh-cn/exercises |
| mus.hamstrings | біцепс стегна | 腘绳肌 | S (腿后肌群 / 腘绳肌内侧): https://musclewiki.com/zh-cn/exercises |

### Слова застосунку
| ключ | українською | переклад | джерело / пояснення |
|---|---|---|---|
| term.exercise | вправа | 动作 | Keep: «动作库», «动作要领» |
| term.set / term.rep | підхід / повтор | 组 / 次 | «3 组 × 6–12 次» https://www.bilibili.com/read/cv50257875 ; «重复…12 到 15 次» https://www.mayoclinic.org/zh-hans/healthy-lifestyle/fitness/basics/strength-training/hlv-20049447 |
| term.program | програма тренувань | 训练计划 | див. спірні |
| term.rest | Відпочинок | 休息 | |
| term.weight | вага | 重量 | |
| term.per_arm | на кожну руку | 每只手 | |
| term.left / term.right | Л / П | 左 / 右 | |
| term.readiness | готовність м'язів | 肌肉准备度 | див. спірні |
| term.lifted_total | Піднято загалом | 累计举起重量 | |
| term.kcal / term.km | ккал / км | 千卡 / 公里 | так у Keep і Strava |
| term.pace | Темп | 配速 | T: https://support.strava.com/zh-CN/articles/15401806 |
| term.recovery | Відновлення | 恢复 | |
| term.rpe | Наскільки важко було загалом? | 整体感觉有多吃力？ | |
| term.difficulty.* | Легка / Середня / Важка | 简单 / 中等 / 困难 | |
| term.tab.* | Головна / Статистика / Вправи / Пристрої | 首页 / 统计 / 动作 / 设备 | |
| term.btn.* | Завершити / Згорнути / Далі / Як виконувати й поради / Зроблено / Прибрати | 结束训练 / 收起 / 下一步 / 动作要领与提示 / 已完成 / 移除 | |
| term.faster / term.slower | на {t} швидше / довше | 快了{t} / 慢了{t} | |
| term.min / sec / hour | хв / с / год | 分钟 / 秒 / 小时 | |
| term.sets_n / reps_n | {n} підходів / повторів | {n}组 / {n}次 | лише `other` |

## Спірні терміни
1. **ex.swing:** 壶铃摇摆 чи 壶铃摆荡. Обидві назви поширені; 摇摆 частіше в заголовках статей.
2. **ex.lunge:** 箭步蹲 чи 弓步蹲 (обидві вживаються); взяв 后撤箭步蹲, бо так у Fitwill zh-hans.
3. **ex.jump_squat:** 跳跃深蹲 (Fitwill) чи 深蹲跳 (часто в застосунках, напр. Keep). Взяв той, що з джерелом.
4. **ex.renegade:** 叛徒划船 (Gymkee) чи 叛逆者划船 (у статтях). Взяв той, що з джерелом.
5. **ex.floor_press:** 地板推举 (Fitwill) / 地面卧推 / 地板卧推. Взяв 地板推举.
6. **ex.bottoms_up:** «дном догори» — 倒立式 (Fitwill) чи 倒置. Взяв 倒立式.
7. **term.program:** 训练计划 (план на день / тиждень) чи 课程 (одне заняття в Keep). 训练计划 ширше й зрозуміліше.
8. **term.readiness:** 肌肉准备度 чи 肌肉恢复度. Але «恢复» вже зайняте під term.recovery, тому 准备度.
9. **mus.hamstrings:** 腘绳肌 (фітнес-застосунки) чи 腿后肌群 / 大腿后侧 (простіше, MuscleWiki).
10. **term.btn.finish / done:** 结束训练 (дія) і 已完成 (заголовок підсумку) — різні слова, щоб не плутати.

## Питання до Daiver
1. У `src/js/01-exercises.js` **44** вправи (зокрема `side_bend`, `sumo`), а в завданні — 42. Переклав усі 44.
2. Для `ex.halo`, `ex.figure8`, `ex.suitcase`, `ex.upright_row`, `ex.curl`, `ex.oh_ext2` китайського джерела саме з цією назвою
   не знайшов — назви складені за тими самими правилами (див. «Загальні рішення»). Добре було б, щоб їх глянув носій мови.
3. Сайти з китайськими джерелами (fitwill.app, musclewiki.com, gymkee.com тощо) з цього середовища не відкриваються —
   джерела взяті з результатів пошуку.
