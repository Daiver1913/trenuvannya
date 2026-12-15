# Переклад корейською (ko-KR) — нотатки до словника термінів

Файл: `i18n/ko/glossary.json` (етап 1 — словник термінів). Мова — корейська для Південної Кореї.

## Загальні рішення

- **Рівень ввічливості — 해요체** (ввічливий розмовний, напр. «얼마나 힘들었나요?»). Так пишуть популярні корейські
  фітнес-застосунки й сайти. Вони звертаються до користувача ввічливо, але без офіційного 합쇼체 (-습니다) і без 반말.
  Кнопки, вкладки й заголовки — короткі іменники (완료, 다음, 접기), як заведено в корейському інтерфейсі.
  У застосунку тримати 해요체 скрізь.
- **Назви вправ** — англійські запозичення корейською абеткою, як у залах і застосунках (스쿼트, 데드리프트, 로우).
  Корейські фітнес-сайти рідко перекладають назви вправ рідними словами.
- **Порядок слів:** спочатку обладнання, далі «원암» (однією рукою) / «더블» (дві гирі), потім рух —
  «케틀벨 원암 스내치», «케틀벨 더블 데드리프트». Так пишуть fitwill.app/ko і lyfta.app/ko
  (напр. «케틀벨 원암 스내치», «케틀벨 더블 교대 행 클린»).
- **Правопис:** 푸시업 (нормативне, GQ Korea), а не 푸쉬업; 고블릿 (не 고블렛 — обидва вживаються).
- **Ширина:** склад хангиля = 2 символи. Найдовший чип «유산소» = 6, вкладки ≤ 4, кнопка «수행 방법과 팁» = 13 (межа 16).
- **Множина:** `Intl.PluralRules('ko')` має лише категорію `other` (перевірено в node). Тому `term.sets_n` = `{"other":"{n}세트"}`.
  Число пишеться разом із лічильним словом, без пробілу: «3세트», «12회».
- **Одне поняття — один переклад:** «вправа» = 운동 (і вкладка «Вправи» = 운동); «підхід» = 세트; «повтор» = 회;
  «програма» = 루틴; «гиря» = 케틀벨; «однією рукою» = 원암; «дві гирі» = 더블; «сидячи» = 시티드.

## Таблиця: ключ · українською · переклад · джерело

### Категорії й типи

| ключ | українською | переклад | джерело / пояснення |
|---|---|---|---|
| cat.bodyweight.title / .chip | З власною вагою / Власна вага | 맨몸 운동 / 맨몸 | «맨몸 운동» — звичне слово (GQ Korea: https://www.gqkorea.co.kr/?p=412254) |
| cat.kettlebell.title / .chip | Гирі / Гиря | 케틀벨 / 케틀벨 | https://namu.wiki/w/%EC%BC%80%ED%8B%80%EB%B2%A8 |
| cat.dumbbell.* | Гантелі | 덤벨 | https://www.lyfta.app/ko/exercise/dumbbell-hammer-curl-6i5 |
| cat.barbell.* | Штанга | 바벨 | https://fitwill.app/ko/exercise/2606/barbell-seated-overhead-triceps-extension/ |
| cat.pullup_bar.title / .chip | Турнік і бруси / Турнік | 철봉·평행봉 / 철봉 | 철봉 = турнік, 평행봉 = бруси (звичайні корейські слова) |
| cat.machine.* | Тренажери | 머신 | у корейських залах тренажери звуть «머신» (스미스 머신, 케이블 머신) |
| cat.bands.title / .chip | Еспандери й петлі / Еспандери | 밴드·서스펜션 / 밴드 | 밴드 = гумовий еспандер; 서스펜션 = підвісні петлі (TRX) — https://fitwill.app/ko/exercise/0914/band-overhead-triceps-extension/ |
| cat.cardio.* | Кардіо | 유산소 | 유산소 운동 = аеробне/кардіо, найзвичніше слово |
| ty.s | силова | 근력 | 근력 운동 = силові вправи |
| ty.c | кардіо | 유산소 | як cat.cardio |
| ty.m | силово-кардіо | 근력·유산소 | поєднання двох попередніх |

### Вправи

| ключ | українською | переклад | джерело |
|---|---|---|---|
| ex.decline_pushup | Віджимання з ногами на лавці | 디클라인 푸시업 | https://fitwill.app/ko/exercise/3935/kneeling-decline-push-up/ |
| ex.pushup | Віджимання від підлоги | 푸시업 | https://www.gqkorea.co.kr/?p=412254 |
| ex.squat | Присідання | 스쿼트 | https://www.lyfta.app/ko/exercise/air-squat-9nx («에어 스쿼트») |
| ex.lunge | Випади назад | 리버스 런지 | https://brunch.co.kr/@tenbody/3245 |
| ex.glute_bridge | Сідничний міст | 글루트 브릿지 | https://www.gqkorea.co.kr/?p=315515 |
| ex.superman | «Супермен» лежачи на животі | 슈퍼맨 | https://fitwill.app/ko/exercise/0804/superman/ ; https://www.gqkorea.co.kr/?p=276614 |
| ex.crunch | Скручування лежачи | 크런치 | https://www.gqkorea.co.kr/?p=384387 |
| ex.jump_squat | Присідання з вистрибуванням | 점프 스쿼트 | https://fitwill.app/ko/exercise/0513/jump-squat-version-2/ |
| ex.pike_pushup | Віджимання «гірка» на плечі | 파이크 푸시업 | https://fitwill.app/ko/exercise/2832/pike-push-up-on-bench/ |
| ex.burpee | Берпі | 버피 | https://lady.khan.co.kr/health/article/201410081545381 |
| ex.floor_press | Жим гирі однією рукою лежачи | 케틀벨 원암 플로어 프레스 | https://fitwill.app/ko/exercise/5093/dumbbell-single-arm-floor-press/ («덤벨 싱글 암 플로어 프레스») |
| ex.oh_ext | Розгинання з-за голови однією рукою сидячи | 시티드 원암 오버헤드 트라이셉스 익스텐션 | https://fitwill.app/ko/exercise/6158/dumbbell-seated-single-arm-overhead-triceps-extension/ |
| ex.calf_shrug | Підйом навшпиньки + підйом плечей | 카프 레이즈 + 슈러그 | https://fitwill.app/ko/exercise/3018/standing-calf-raise/ ; https://www.gqkorea.co.kr/?p=365325 |
| ex.deadlift | Станова тяга з гирями | 케틀벨 더블 데드리프트 | https://wikidocs.net/blog/@Ounwan/28085/ |
| ex.row | Тяга гирі однією рукою в нахилі | 케틀벨 원암 로우 | https://fitwill.app/ko/exercise/2393/dumbbell-one-arm-bent-over-row/ |
| ex.halo | Обертання гирі навколо голови | 케틀벨 헤일로 | https://dategom.com/?p=15374 ; https://www.gqkorea.co.kr/?p=374621 |
| ex.side_press | Жим гирі однією рукою вгору | 케틀벨 원암 오버헤드 프레스 | https://fitwill.app/ko/exercise/0539/kettlebell-one-arm-military-press-to-the-side/ |
| ex.gorilla | Тяга «горила» | 케틀벨 고릴라 로우 | https://fitwill.app/ko/exercise/7276/bottle-weighted-gorilla-row/ (слабке джерело — див. спірні) |
| ex.goblet_mob | Гоблет-присідання (мобільність) | 고블릿 스쿼트 (가동성) | https://fitwill.app/ko/exercise/2356/kettlebell-goblet-squat/ ; 가동성 = мобільність |
| ex.windmill | Низький млин з гирею | 케틀벨 윈드밀 | https://www.lyfta.app/ko/exercise/kettlebell-advanced-windmill-6nt |
| ex.wrist | Згинання зап’ястя | 리스트 컬 | https://fitwill.app/ko/exercise/2686/dumbbell-one-arm-wrist-curl-forearm/ ; https://www.gqkorea.co.kr/?p=288659 |
| ex.twist | Скручування з поворотами з гирею | 케틀벨 러시안 트위스트 | https://www.lyfta.app/ko/exercise/russian-twist-6sj |
| ex.snatch | Ривок гирі однією рукою | 케틀벨 원암 스내치 | https://fitwill.app/ko/exercise/0542/kettlebell-one-arm-snatch/ |
| ex.suitcase | Станова тяга «валіза» | 수트케이스 데드리프트 | https://namu.wiki/w/%EC%BC%80%ED%8B%80%EB%B2%A8 (правопис «수트케이스» — у «수트케이스 캐리»; окремого корейського джерела для «…데드리프트» не знайдено) |
| ex.run | Біг | 러닝 | https://www.gqkorea.co.kr/?p=342096 |
| ex.conc_curl | Концентроване згинання на біцепс | 컨센트레이션 컬 | https://fitwill.app/ko/exercise/2372/dumbbell-concentration-curl/ |
| ex.swing | Махи гирею | 케틀벨 스윙 | https://lady.khan.co.kr/health/article/202505071013001 ; https://kormedi.com/1258156/ |
| ex.upright_row | Тяга гирі до підборіддя | 케틀벨 업라이트 로우 | https://www.lyfta.app/ko/exercise/kettlebell-upright-row-9gv |
| ex.low_fly | Розведення гир лежачи на лавці | 케틀벨 벤치 플라이 | https://www.lyfta.app/ko/exercise/dumbbell-fly-7u6 ; https://fitwill.app/ko/exercise/5858/kettlebell-floor-fly/ |
| ex.alt_curl | Почергове згинання на біцепс | 케틀벨 얼터네이트 바이셉스 컬 | https://fitwill.app/ko/exercise/2584/dumbbell-alternate-biceps-curl/ |
| ex.arnold | Жим Арнольда | 아놀드 프레스 | https://fitwill.app/ko/exercise/2386/dumbbell-arnold-press/ |
| ex.bottoms_up | Взяття гирі дном догори з вису | 케틀벨 바텀스업 행 클린 | https://fitwill.app/ko/exercise/4846/kettlebell-lying-on-floor-single-arm-bottoms-up-chest-press/ («바텀스업»); https://www.lyfta.app/ko/exercise/kettlebell-hang-clean-6o1 («행클린») |
| ex.figure8 | «Вісімка» з гирею | 케틀벨 피겨 에이트 | корейського джерела не знайдено; англ. https://fitwill.app/exercise/0532/kettlebell-figure-8/ — див. спірні |
| ex.dbl_clean | Почергове взяття двох гир з вису | 케틀벨 더블 얼터네이트 행 클린 | https://www.lyfta.app/ko/exercise/kettlebell-double-alternating-hang-clean-6nc («케틀벨 더블 교대 행 클린») |
| ex.two_arm_row | Тяга двох гир у нахилі | 케틀벨 더블 벤트오버 로우 | https://fitwill.app/ko/exercise/3799/dumbbell-bent-over-reverse-row/ ; https://fitwill.app/ko/exercise/4749/dumbbell-rdl-and-bent-over-row/ |
| ex.hammer | Молоткові згинання | 해머 컬 | https://www.lyfta.app/ko/exercise/dumbbell-hammer-curl-6i5 |
| ex.curl | Згинання на біцепс з гирею | 케틀벨 바이셉스 컬 | https://www.gqkorea.co.kr/?p=18254 («케틀벨 암 컬»); https://fitwill.app/ko/exercise/2584/dumbbell-alternate-biceps-curl/ |
| ex.deep_pushup | Глибокі віджимання на гирях | 케틀벨 딥 푸시업 | https://fitwill.app/ko/exercise/4521/kettlebell-press-up/ ; https://planfit.ai/ko/kettlebell-push-up-vs-dumbbell-bench-press |
| ex.oh_ext2 | Розгинання з-за голови двома руками | 케틀벨 오버헤드 트라이셉스 익스텐션 | https://fitwill.app/ko/exercise/2605/barbell-standing-overhead-triceps-extension/ ; https://www.kukinews.com/article/view/kuk201702150197 |
| ex.goblet | Гоблет-присідання | 고블릿 스쿼트 | https://fitwill.app/ko/exercise/2356/kettlebell-goblet-squat/ ; https://www.gqkorea.co.kr/?p=374621 |
| ex.renegade | Тяга «ренегат» у планці | 레니게이드 로우 | https://fitwill.app/ko/exercise/2981/dumbbell-renegade-row/ |
| ex.seated_press | Жим двох гир сидячи | 케틀벨 더블 시티드 숄더 프레스 | https://www.lyfta.app/ko/exercise/dumbbell-seated-shoulder-press-6ko |
| ex.side_bend | Нахили в бік з гирею | 케틀벨 사이드 벤드 | https://www.lyfta.app/ko/exercise/dumbbell-side-bend-94u ; https://www.kukinews.com/article/view/kuk201705290244 |
| ex.sumo | Сумо-присідання з гирею | 케틀벨 스모 스쿼트 | https://fitwill.app/ko/exercise/5073/kettlebell-sumo-squat-version-2/ |

### М’язи

| ключ | українською | переклад | джерело |
|---|---|---|---|
| mus.chest | груди | 가슴 | https://www.gqkorea.co.kr/?p=412254 |
| mus.shoulders | дельти | 어깨 | у застосунках м’язова група «어깨» (анатомічно 삼각근) — https://agrowingmanlee.tistory.com/36 |
| mus.triceps | трицепс | 삼두 | https://www.gqkorea.co.kr/?p=336180 |
| mus.biceps | біцепс | 이두 | https://www.gqkorea.co.kr/?p=336180 |
| mus.forearms | передпліччя | 전완근 | https://www.gqkorea.co.kr/?p=336180 ; https://fitwill.app/ko/exercise/2686/dumbbell-one-arm-wrist-curl-forearm/ |
| mus.abs | прес | 복근 | https://www.gqkorea.co.kr/?p=288407 |
| mus.quads | квадрицепс | 대퇴사두 | https://agrowingmanlee.tistory.com/36 |
| mus.calves | литки | 종아리 | https://fitwill.app/ko/exercise/0889/body-muscles-back-view/ |
| mus.traps | трапеція | 승모근 | https://fitwill.app/ko/exercise/0889/body-muscles-back-view/ |
| mus.lats | найширші | 광배근 | https://agrowingmanlee.tistory.com/36 |
| mus.lowerback | поперек | 허리 | https://adipo.tistory.com/entry/%EC%B2%99%EC%A3%BC%EC%84%B8%EC%9B%80%EA%B7%BC (척추기립근 = м’язи-випрямлячі; у застосунках група «허리») |
| mus.glutes | сідниці | 둔근 | https://agrowingmanlee.tistory.com/36 |
| mus.hamstrings | біцепс стегна | 햄스트링 | https://agrowingmanlee.tistory.com/36 |

### Слова застосунку

| ключ | українською | переклад | джерело / пояснення |
|---|---|---|---|
| term.exercise | вправа | 운동 | у корейських застосунках вправа = 운동 (운동 라이브러리 — https://fitwill.app/ko/exercises/1/) |
| term.set | підхід | 세트 | https://tilnote.io/books/6a0af304feaf255d2099bb3c/6a0af303feaf255d2099bb12 |
| term.rep | повтор | 회 | там само («10~12회») |
| term.program | програма тренувань | 루틴 | https://www.gqkorea.co.kr/?p=374621 |
| term.rest | Відпочинок | 휴식 | https://tilnote.io/books/6a0af304feaf255d2099bb3c/6a0af303feaf255d2099bb12 |
| term.weight | вага | 무게 | звичне слово для ваги снаряда |
| term.per_arm | на кожну руку | 한 팔당 | «на одну руку» |
| term.left / term.right | Л / П | 좌 / 우 | один склад, як на корейських кнопках «좌/우» |
| term.readiness | готовність м’язів | 근육 준비도 | див. спірні |
| term.lifted_total | Піднято загалом | 총 들어 올린 무게 | див. спірні |
| term.kcal / term.km | ккал / км | kcal / km | корейські застосунки пишуть латиницею |
| term.pace | Темп | 페이스 | https://www.gqkorea.co.kr/?p=342096 |
| term.recovery | Відновлення | 회복 | |
| term.rpe | Наскільки важко було загалом? | 전체적으로 얼마나 힘들었나요? | 해요체 |
| term.difficulty.* | Легка / Середня / Важка | 쉬움 / 보통 / 어려움 | стандартна шкала складності |
| term.tab.* | Головна / Статистика / Вправи / Пристрої | 홈 / 통계 / 운동 / 기기 | |
| term.btn.finish | Завершити | 운동 종료 | «завершити тренування»; щоб не плутати з «완료» |
| term.btn.collapse | Згорнути | 접기 | |
| term.btn.next | Далі | 다음 | |
| term.btn.howto | Як виконувати й поради | 수행 방법과 팁 | |
| term.btn.done | Зроблено | 완료 | |
| term.btn.remove | Прибрати | 제거 | |
| term.faster / term.slower | на {t} швидше / довше | {t} 더 빠름 / {t} 더 느림 | як у бігових застосунках |
| term.min / sec / hour | хв / с / год | 분 / 초 / 시간 | |
| term.sets_n | {n} підходів | {"other":"{n}세트"} | лише `other` |
| term.reps_n | {n} повторів | {"other":"{n}회"} | лише `other` |

## Спірні терміни (варіанти і чому обрано цей)

1. **ex.windmill — «케틀벨 윈드밀»**, а не «케틀벨 로우 윈드밀». Корейські джерела «로우 윈드밀» не вживають.
   До того ж «로우» корейською означає і «low», і «row» (тягу), тож назва плутала б. «Низький» у назві втрачається.
   Якщо Daiver хоче зберегти — «케틀벨 윈드밀 (낮은 자세)».
2. **ex.figure8 — «케틀벨 피겨 에이트».** Корейського джерела не знайдено. Варіанти: «케틀벨 피겨 8», «케틀벨 8자 패스».
3. **ex.suitcase — «수트케이스» чи «슈트케이스».** Нормативний правопис «suit» — 슈트, але у фітнесі (나무위키,
   «수트케이스 캐리») пишуть 수트케이스. Обрано 수트케이스.
4. **ex.deep_pushup — «케틀벨 딥 푸시업».** «딥» тут — «глибокі», але «딥스» корейською — віджимання на брусах.
   Варіант без плутанини — «케틀벨 푸시업»; лишив «딥», щоб відрізнити від звичайного 푸시업.
5. **ex.gorilla — «케틀벨 고릴라 로우»** — є лише одне слабке джерело (англ. заголовок, корейський опис).
6. **term.program — «루틴»**, а не «프로그램». У корейських фітнес-застосунках «루틴» = комплекс на день; «프로그램» —
   багатотижневий план.
7. **term.rep — «회»**, а не «렙». «렙» — сленг залу; у застосунках «12회».
8. **term.readiness — «근육 준비도».** Варіанти: «근육 컨디션», «회복 상태». Не взяв «회복», бо «회복» — це вже term.recovery.
9. **term.lifted_total — «총 들어 올린 무게».** Варіанти: «총 볼륨» (жаргон, означає вага × повтори) і коротке «총 중량».
10. **mus.triceps / mus.biceps — «삼두 / 이두»** (без «근»), а інші — «전완근, 승모근, 광배근, 둔근» (з «근»).
    Так їх найчастіше пишуть у застосунках. Повні форми «삼두근 / 이두근» теж правильні.
11. **mus.lowerback — «허리»** (побутове «поперек»), а не анатомічне «척추기립근».
12. **ex.run — «러닝»** (як у бігових застосунках), а не «달리기».

## Питання до Daiver

1. «Низький млин»: чи важливо зберегти «низький» у корейській назві (тоді «케틀벨 윈드밀 (낮은 자세)»)?
2. «Готовність м’язів» і «Відновлення» в застосунку — різні показники? Від цього залежить, чи не злиються переклади.
3. «Піднято загалом» — це сума ваги × повторів (тоді корейською природніше «총 볼륨»)?
4. Кнопки «Л/П» — лишаю 좌/우 (один склад). Чи вміщається на кнопці 2 одиниці ширини?
