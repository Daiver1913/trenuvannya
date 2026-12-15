# Турецька (tr-TR) — словник термінів, етап 1

Файл: `i18n/tr/glossary.json`. Мова — турецька для Туреччини (tr-TR). Стежу за літерами İ/i та I/ı
(«İstatistik», «İleri», «İki», «kaldırılan», «Dambıl»).

## Звертання
**«sen» (на «ти»), неформально.** Турецькі версії популярних фітнес- і бігових застосунків (Nike Training Club,
adidas Running, Strava) звертаються до користувача на «sen»: наказовий спосіб 2-ї особи однини без «-iniz»
(«Bitir», «Kaldır»), присвійні на «-in/-ın». Так і в довіднику MuscleWiki tr-tr («Ayaklarınızı…» там трапляється
й ввічливе — але в інтерфейсах застосунків переважає «sen»). У словнику етапу 1 звертань майже немає (кнопки —
короткий наказовий, однаковий для обох форм); на етапі 2 тримаю «sen» скрізь.

## Загальні рішення
- **Назви вправ** — як у турецьких залах і довідниках: базові рухи мають турецькі назви (Şınav, Kalça köprüsü,
  Koşu, Yan eğilme), а більшість силових вправ у Туреччині кажуть **англійською** (squat, deadlift, row, curl,
  press, swing, snatch, lunge) з турецькими уточненнями («Tek kol» — однією рукою, «Çift» — дві гирі,
  «Oturarak» — сидячи, «Dönüşümlü» — почергово, «… ile» — з). Саме так їх називають fitwill.app/tr
  («Tek Kol Kettlebell Snatch», «Vücut Ağırlığı Ile Geriye Lunge», «Zıplamalı Squat») і MuscleWiki tr-tr.
- **Обладнання:** гиря → **kettlebell** (турецьке «gülle» у залах не вживають), гантель → **dambıl**,
  штанга → **halter**, турнік → **barfiks**, бруси → **paralel bar** — як у турецьких магазинах і fitwill tr
  («Dambıl Ile…», «Halter Ile…»).
- **Вправа → «hareket»** (не «egzersiz»): у турецьких залах «hareket» — звичне слово для вправи («göğüs
  hareketleri»), і «Hareketler» вміщається у вкладку (≤ 10), а «Egzersizler» (11) — ні. Одне поняття — одне
  слово скрізь.
- **Підхід → «set»**, **повтор → «tekrar»** — стандарт у турецьких програмах тренувань.
- **Множина:** `Intl.PluralRules('tr')` → `['one','other']` (перевірено в node). Після числа іменник у турецькій
  завжди в однині («3 set», «12 tekrar»), тому обидві форми однакові.
- **Одиниці:** хв → «dk», с → «sn», год → «sa», ккал → «kcal», км → «km» — стандартні турецькі скорочення.
- **М'язи** — розмовні назви з турецьких фітнес-довідників (ön kol, karın, ön bacak, arka bacak, baldır, kanat),
  латинізми лише там, де вони прижилися в залах (triceps, biceps, trapez). Малою літерою — як в українському `MN`.

## Таблиця: ключ · українською · переклад · джерело

Позначки джерел: ✓ — турецьку сторінку й назву я бачив у результатах пошуку; (*) — сторінка того самого
довідника з тим самим номером/адресою, що й англійська; турецьку назву на ній я не зміг відкрити (fitwill.app і
musclewiki.com закриті мережею цієї сесії) — прошу перевіряльника відкрити.

### Категорії й тип

| ключ | українською | переклад | джерело |
|---|---|---|---|
| cat.bodyweight.title / .chip | З власною вагою / Власна вага | Vücut ağırlığıyla / Vücut ağırlığı | ✓ https://fitwill.app/tr/exercise/1581/bodyweight-rear-lunge/ («Vücut Ağırlığı Ile…») |
| cat.kettlebell.title / .chip | Гирі / Гиря | Kettlebell / Kettlebell | ✓ https://fitwill.app/tr/exercise/0542/kettlebell-one-arm-snatch/ |
| cat.dumbbell.title / .chip | Гантелі | Dambıl / Dambıl | ✓ https://fitwill.app/tr/exercise/2367/dumbbell-rear-lunge-from-step/ («Dambıl Ile…») |
| cat.barbell.title / .chip | Штанга | Halter / Halter | ✓ https://fitwill.app/tr/exercise/2226/barbell-rear-lunge/ («Halter Ile…») |
| cat.pullup_bar.title / .chip | Турнік і бруси / Турнік | Barfiks ve paralel bar / Barfiks | ✓ https://www.trendyol.com/barfiks-sinav-bari-x-c104285 |
| cat.machine.title / .chip | Тренажери | Makineler / Makine | ✓ https://fitwill.app/tr/exercise/2276/lever-lying-crunch/ («Makineli Mekik») |
| cat.bands.title / .chip | Еспандери й петлі / Еспандери | Direnç bantları ve askı kayışları / Bantlar | ✓ https://www.akakce.com/direnc-lastigi,40.html ; ✓ https://fitwill.app/tr/exercise/1117/suspension-jump-squat/ («Askıda…» — підвісні петлі) |
| cat.cardio.title / .chip | Кардіо | Kardiyo / Kardiyo | ✓ https://support.strava.com/tr/articles/15402097-kosu-icin-strava-antrenman-sozlugu |
| ty.s / ty.c / ty.m | силова / кардіо / силово-кардіо | kuvvet / kardiyo / kuvvet-kardiyo | ✓ https://clearhaircare.com/tr/goster-kendini/fitness-terimleri.html |

### Вправи (усі 44 з `src/js/01-exercises.js`; у завданні сказано 42, але в коді їх 44 — переклав усі)

| ключ | українською | переклад | джерело |
|---|---|---|---|
| ex.decline_pushup | Віджимання з ногами на лавці | Decline şınav (ayaklar bankta) | ✓ https://fitwill.app/tr/exercise/0280/decline-push-up/ («Decline Push-Up (Eğimli Şınav)») |
| ex.pushup | Віджимання від підлоги | Şınav | ✓ https://clearhaircare.com/tr/goster-kendini/sinav-cekme.html |
| ex.squat | Присідання | Squat | ✓ https://musclewiki.com/tr-tr/exercise/jump-squats ; ✓ https://fitwill.app/tr/exercise/3222/semi-squat-jump/ |
| ex.lunge | Випади назад | Geriye lunge | ✓ https://fitwill.app/tr/exercise/1581/bodyweight-rear-lunge/ («Vücut Ağırlığı Ile Geriye Lunge») |
| ex.glute_bridge | Сідничний міст | Kalça köprüsü | ✓ https://fitwill.app/tr/exercise/0145/butt-bridge/ («Kalça Köprüsü») |
| ex.superman | «Супермен» лежачи на животі | Superman (yüzüstü) | (*) https://fitwill.app/tr/exercise/3436/superman/ |
| ex.crunch | Скручування лежачи | Crunch | ✓ https://www.fanatik.com.tr/saglik/crunch-hareketi-nasil-yapilir-bilinmesi-gerekenler-ve-tavsiyeler-2121619 |
| ex.jump_squat | Присідання з вистрибуванням | Zıplamalı squat | ✓ https://fitwill.app/tr/exercise/3704/double-jump-squat/ («Çift Zıplamalı Squat») ; ✓ https://musclewiki.com/tr-tr/exercise/jump-squats |
| ex.pike_pushup | Віджимання «гірка» на плечі | Pike şınav | ✓ https://fitwill.app/tr/exercise/1296/exercise-ball-pike-push-up/ («Egzersiz Topu Ile Pike Şınav») |
| ex.burpee | Берпі | Burpee | (*) https://fitwill.app/tr/exercise/1160/burpee/ |
| ex.floor_press | Жим гирі однією рукою лежачи | Tek kol kettlebell floor press | (*) https://fitwill.app/tr/exercise/1298/kettlebell-one-arm-floor-press/ |
| ex.oh_ext | Розгинання з-за голови однією рукою сидячи | Oturarak tek kol baş üstü triceps extension | (*) https://fitwill.app/tr/exercise/6158/dumbbell-seated-single-arm-overhead-triceps-extension/ |
| ex.calf_shrug | Підйом навшпиньки + підйом плечей | Kettlebell ile calf raise + shrug | ✓ https://fitwill.app/tr/exercise/5854/kettlebell-standing-calf-raise/ («Kettlebell Ile Ayakta Calf Raise») |
| ex.deadlift | Станова тяга з гирями | Çift kettlebell deadlift | (*) https://fitwill.app/tr/exercise/3902/kettlebell-deadlift/ |
| ex.row | Тяга гирі однією рукою в нахилі | Tek kol kettlebell bent-over row | ✓ https://musclewiki.com/tr-tr/exercise/single-arm-row ; (*) https://fitwill.app/tr/exercise/0541/kettlebell-one-arm-row/ |
| ex.halo | Обертання гирі навколо голови | Kettlebell halo | (*) https://musclewiki.com/tr-tr/exercise/kettlebell-halo |
| ex.side_press | Жим гирі однією рукою вгору | Tek kol kettlebell overhead press | ✓ https://fitwill.app/tr/exercise/0540/kettlebell-one-arm-push-press/ («Kettlebell Tek Kol Push Press») |
| ex.gorilla | Тяга «горила» | Gorilla row | ✓ https://musclewiki.com/tr-tr/exercise/kettlebell-gorilla-row |
| ex.goblet_mob | Гоблет-присідання (мобільність) | Goblet squat (mobilite) | (*) https://fitwill.app/tr/exercise/0534/kettlebell-goblet-squat/ |
| ex.windmill | Низький млин з гирею | Kettlebell low windmill | (*) https://musclewiki.com/tr-tr/exercise/kettlebell-windmill |
| ex.wrist | Згинання зап’ястя | Bilek bükme | (*) https://fitwill.app/tr/exercise/0364/dumbbell-one-arm-wrist-curl/ |
| ex.twist | Скручування з поворотами з гирею | Kettlebell ile Russian twist | (*) https://fitwill.app/tr/exercise/4393/kettlebell-russian-twist/ |
| ex.snatch | Ривок гирі однією рукою | Tek kol kettlebell snatch | ✓ https://fitwill.app/tr/exercise/0542/kettlebell-one-arm-snatch/ («Tek Kol Kettlebell Snatch») |
| ex.suitcase | Станова тяга «валіза» | Suitcase deadlift | (*) https://fitwill.app/tr/exercise/4133/kettlebell-suitcase-deadlift/ |
| ex.run | Біг | Koşu | ✓ https://support.strava.com/tr/articles/15402097-kosu-icin-strava-antrenman-sozlugu |
| ex.conc_curl | Концентроване згинання на біцепс | Konsantrasyon curl | (*) https://fitwill.app/tr/exercise/5856/kettlebell-concentration-curl/ |
| ex.swing | Махи гирею | Kettlebell swing | (*) https://fitwill.app/tr/exercise/0549/kettlebell-swing/ |
| ex.upright_row | Тяга гирі до підборіддя | Kettlebell upright row | (*) https://fitwill.app/tr/exercise/4408/kettlebell-upright-row/ |
| ex.low_fly | Розведення гир лежачи на лавці | Bankta kettlebell fly | (*) https://musclewiki.com/tr-tr/exercise/kettlebell-fly |
| ex.alt_curl | Почергове згинання на біцепс | Dönüşümlü biceps curl | ✓ https://fitwill.app/tr/exercise/2584/dumbbell-alternate-biceps-curl/ |
| ex.arnold | Жим Арнольда | Arnold press | (*) https://fitwill.app/tr/exercise/0523/kettlebell-arnold-press/ |
| ex.bottoms_up | Взяття гирі дном догори з вису | Bottoms-up kettlebell hang clean | (*) https://fitwill.app/tr/exercise/0535/kettlebell-hang-clean/ |
| ex.figure8 | «Вісімка» з гирею | Kettlebell figure 8 | (*) https://fitwill.app/tr/exercise/0532/kettlebell-figure-8/ |
| ex.dbl_clean | Почергове взяття двох гир з вису | Çift kettlebell dönüşümlü hang clean | (*) https://fitwill.app/tr/exercise/0526/kettlebell-double-alternating-hang-clean/ |
| ex.two_arm_row | Тяга двох гир у нахилі | Çift kettlebell bent-over row | (*) https://fitwill.app/tr/exercise/1345/kettlebell-two-arm-row/ |
| ex.hammer | Молоткові згинання | Hammer curl | ✓ https://www.hurriyet.com.tr/haberleri/dumbbell ; (*) https://fitwill.app/tr/exercise/0312/dumbbell-hammer-curl/ |
| ex.curl | Згинання на біцепс з гирею | Kettlebell biceps curl | ✓ https://musclewiki.com/tr-tr/exercise/kettlebell-single-arm-curl ; (*) https://fitwill.app/tr/exercise/5857/kettlebell-biceps-curl/ |
| ex.deep_pushup | Глибокі віджимання на гирях | Kettlebell üzerinde derin şınav | ✓ https://clearhaircare.com/tr/goster-kendini/sinav-cekme.html (різновиди şınav) |
| ex.oh_ext2 | Розгинання з-за голови двома руками | İki elle baş üstü triceps extension | (*) https://fitwill.app/tr/exercise/5860/kettlebell-overhead-triceps-extension/ |
| ex.goblet | Гоблет-присідання | Goblet squat | (*) https://fitwill.app/tr/exercise/0534/kettlebell-goblet-squat/ |
| ex.renegade | Тяга «ренегат» у планці | Renegade row | (*) https://fitwill.app/tr/exercise/0521/kettlebell-alternating-renegade-row/ |
| ex.seated_press | Жим двох гир сидячи | Oturarak çift kettlebell press | (*) https://fitwill.app/tr/exercise/0546/kettlebell-seated-press/ |
| ex.side_bend | Нахили в бік з гирею | Kettlebell ile yan eğilme | ✓ https://fitwill.app/tr/exercise/6054/bottle-weighted-side-bend/ («Şişe Ile Ağırlıklı Yan Eğilme») ; ✓ https://musclewiki.com/tr-tr/exercise/dumbbell-side-bend |
| ex.sumo | Сумо-присідання з гирею | Kettlebell sumo squat | (*) https://fitwill.app/tr/exercise/4089/kettlebell-sumo-squat/ |

### М'язи (`MN` у `src/js/02-profile.js`)

| ключ | українською | переклад | джерело |
|---|---|---|---|
| mus.chest | груди | göğüs | ✓ https://clearhaircare.com/tr/goster-kendini/fitness-terimleri.html |
| mus.shoulders | дельти | omuz | ✓ там само («Deltoid (anterior): Ön omuz») |
| mus.triceps | трицепс | triceps | ✓ там само («Triceps: Arka kol») |
| mus.biceps | біцепс | biceps | ✓ там само («Biceps: Pazu») |
| mus.forearms | передпліччя | ön kol | ✓ там само («Forearm: Ön kol») |
| mus.abs | прес | karın | ✓ https://www.fanatik.com.tr/saglik/crunch-hareketi-nasil-yapilir-bilinmesi-gerekenler-ve-tavsiyeler-2121619 («karın kasları») |
| mus.quads | квадрицепс | ön bacak | ✓ https://clearhaircare.com/tr/goster-kendini/fitness-terimleri.html («Quadriceps: Bacağın ön kısmındaki kaslar») |
| mus.calves | литки | baldır | ✓ там само («Calf: Baldır») |
| mus.traps | трапеція | trapez | ✓ https://fitwill.app/tr/exercise/0889/body-muscles-back-view/ |
| mus.lats | найширші | kanat | ✓ https://eksisozluk.com/entry/123036284 («kanat kası») ; ✓ https://www.fanatik.com.tr/barfiks-nedir-barfiks-cekme-hareketi-ile-hangi-kaslar-gelisir-barfiksin-faydalari-2103212 |
| mus.lowerback | поперек | alt sırt | ✓ https://fitwill.app/tr/exercise/0889/body-muscles-back-view/ |
| mus.glutes | сідниці | kalça | ✓ https://fitwill.app/tr/exercise/0145/butt-bridge/ ; MuscleWiki tr-tr — категорія «Kalça Kasları» |
| mus.hamstrings | біцепс стегна | arka bacak | ✓ https://fitwill.app/tr/exercise/0889/body-muscles-back-view/ («arka bacaklar (hamstring)») |

### Слова застосунку (term.*)

| ключ | українською | переклад | примітка |
|---|---|---|---|
| term.exercise | вправа | hareket | див. «Загальні рішення» |
| term.set | підхід | set | |
| term.rep | повтор | tekrar | |
| term.program | програма тренувань | antrenman programı | |
| term.rest | Відпочинок | Dinlenme | |
| term.weight | вага | ağırlık | |
| term.per_arm | на кожну руку | her kol için | |
| term.left / term.right | Л / П | Sol / Sağ | див. спірні |
| term.readiness | готовність м'язів | kas hazırlığı | |
| term.lifted_total | Піднято загалом | Toplam kaldırılan | |
| term.kcal / term.km | ккал / км | kcal / km | |
| term.pace | Темп | Tempo | ✓ Strava tr («tempo», dk/km) |
| term.recovery | Відновлення | Toparlanma | ✓ Strava tr («aktif toparlanma») |
| term.rpe | Наскільки важко було загалом? | Genel olarak ne kadar zordu? | |
| term.difficulty.* | Легка / Середня / Важка | Kolay / Orta / Zor | |
| term.tab.* | Головна / Статистика / Вправи / Пристрої | Ana sayfa (9) / İstatistik (10) / Hareketler (10) / Cihazlar (8) | ≤ 10 |
| term.btn.finish / collapse / next | Завершити / Згорнути / Далі | Bitir / Daralt / İleri | |
| term.btn.howto | Як виконувати й поради | Nasıl yapılır? (14) | див. спірні |
| term.btn.done / remove | Зроблено / Прибрати | Tamamlandı / Kaldır | |
| term.faster / term.slower | на {t} швидше / на {t} довше | {t} daha hızlı / {t} daha uzun | |
| term.min / sec / hour | хв / с / год | dk / sn / sa | |
| term.sets_n | {n} підхід… | {"one":"{n} set","other":"{n} set"} | Intl.PluralRules('tr') = one, other |
| term.reps_n | {n} повтор… | {"one":"{n} tekrar","other":"{n} tekrar"} | |

## Спірні терміни (варіанти й чому обрано цей)

1. **term.left / term.right — «Sol» / «Sağ» (3 літери), а не одна літера.** Обидва слова починаються з «S»,
   тож одна літера не розрізняє руки. «L/R» — англійські, турецький користувач їх не чекає. Варіант-символ
   «◀ / ▶» читається як «назад/вперед». Якщо на кнопці справді вміщається лише 1 символ — питання до Daiver (нижче).
2. **term.exercise — «hareket»** проти «egzersiz». «Egzersiz» формальніше і довше; «Egzersizler» не влазить у вкладку.
3. **term.btn.howto — «Nasıl yapılır?»** Повне «Nasıl yapılır ve ipuçları» (26) не вміщається в 16; «ipuçları» (поради) випало.
4. **ex.crunch — «Crunch».** Спершу було «Crunch (yarım mekik)», але у fitwill tr «Yarım Mekik» — окрема вправа (half sit-up); за зауваженням перевіряльника лишив «Crunch». Так само ex.wrist — «Bilek bükme» (як у fitwill tr), ex.oh_ext — з «baş üstü», як і парна oh_ext2.
5. **Англійські назви силових вправ** (row, curl, press, snatch, swing, windmill) проти калік на кшталт «kürek çekme»
   (тяга), «dik çekiş» (тяга до підборіддя). У турецьких залах і довідниках (fitwill tr) панують англійські.
6. **mus.lats — «kanat»** («крила», розмовне в залах) проти «sırt» (уся спина — ширше) чи латинського «latissimus».
7. **mus.quads / mus.hamstrings — «ön bacak» / «arka bacak»** проти «quadriceps» / «hamstring». Розмовні описові
   назви зрозуміліші; латинізми теж поширені.
8. **cat.bands.title — «Direnç bantları ve askı kayışları»** — без бренду TRX (правила Play: жодних чужих брендів).
9. **term.pace — «Tempo»** (у бігових застосунках tr саме так; «pace» трапляється, але це англійське).
10. **ex.windmill — «Kettlebell low windmill»** («низький млин» — гиря в нижній руці). Турецького відповідника немає.

## Питання до Daiver
1. Кнопки «Л/П»: чи вміщається 3 літери («Sol»/«Sağ»)? Якщо ні — символи «◀»/«▶» чи щось інше?
2. «Вправи» → «Hareketler» (рух/вправа, розмовне) — чи гаразд, чи краще «Egzersiz» (тоді вкладка без множини)?
3. Назви вправ здебільшого англійські з турецькими уточненнями — як і в турецьких залах. Підходить?
