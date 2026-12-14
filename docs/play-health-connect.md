# Health Connect і Bluetooth у Google Play (пункт 26)

Що застосунок «Тренування» (`com.trenuvannya.app`) просить, навіщо, і готові тексти для Play Console.
Дозволи додає `tools/android/setup.py` в **обидві** збірки (APK з GitHub і AAB для Play);
перевіряють `tests/play-policy.test.js` і крок «Збирання для Google Play (AAB)» у `.github/workflows/test.yml`.

## Дозволи Health Connect — лише ЧИТАННЯ

Жодного `android.permission.health.WRITE_*` і жодного фонового читання (`READ_HEALTH_DATA_IN_BACKGROUND`).
Історію старшу за 30 днів (`READ_HEALTH_DATA_HISTORY`) застосунок читає лише на натискання «Перенести історію з годинника»
(пункт 53, рішення Daiver 14.12.2026). Дані читаються, лише коли застосунок відкритий,
зберігаються тільки на телефоні й нікуди не передаються.

| Дозвіл | Тип у застосунку | Навіщо |
|---|---|---|
| `READ_HEART_RATE` | `HeartRate` | пульс під час силового тренування й пробіжки: середній і максимальний пульс, пульсові зони, точніші калорії в «Аналізі програми» |
| `READ_RESTING_HEART_RATE` | `RestingHeartRate` | пульс у спокої вранці на «Головній» і порівняння зі звичним (медіана за 30 днів) — для оцінки відновлення |
| `READ_SLEEP` | `SleepSession` | тривалість сну минулої ночі на «Головній» — для оцінки відновлення |
| `READ_STEPS` | `Steps` | кроки за день і за тиждень у «Статистиці» |
| `READ_TOTAL_CALORIES_BURNED` | `TotalCaloriesBurned` | загальні калорії за день у «Статистиці» |
| `READ_ACTIVE_CALORIES_BURNED` | `ActiveCaloriesBurned` | активні калорії за тренування й пробіжку з годинника (на екрані «Зроблено» й у записі) |
| `READ_EXERCISE` | `ExerciseSession` | знайти пробіжку, записану годинником, і запропонувати додати її одним дотиком |
| `READ_DISTANCE` | `Distance` | дистанція цієї пробіжки (без ручного введення) |
| `READ_HEALTH_DATA_HISTORY` | `History` (лише дозвіл) | перенести в «Історію» й «Статистику» старі пробіжки й силові з годинника (старші за 30 днів) — один раз на натискання; ходьба й інші види не читаються |

Порядок у застосунку: «Пристрої» → «＋ Додати пристрій» → «Годинник або браслет» → **наш екран пояснення**
(які дані, навіщо, що вони лишаються на телефоні; користувач може вимкнути будь-який вид даних) → лише після
«Дозволити» — системне вікно Health Connect лише з вибраними READ-дозволами.

**Екран пояснення дозволів** (обов’язковий для Play): `HealthRationaleActivity` показує вбудовану в застосунок
політику конфіденційності, розділ «Health Connect» (`privacy.html#health`), без інтернету.
- Android 13 і нижче — `intent-filter` з `androidx.health.ACTION_SHOW_PERMISSIONS_RATIONALE`;
- Android 14+ — `activity-alias` з `android.intent.action.VIEW_PERMISSION_USAGE` +
  `android.intent.category.HEALTH_PERMISSIONS` і `android:permission="android.permission.START_VIEW_PERMISSION_USAGE"`.

## Bluetooth (нагрудний пульсометр)

| Дозвіл | Навіщо |
|---|---|
| `BLUETOOTH_SCAN` з `usesPermissionFlags="neverForLocation"` | знайти поруч пульсометр (шукаються лише пристрої зі стандартним сервісом пульсу 0x180D) |
| `BLUETOOTH_CONNECT` | під’єднатися до вибраного пульсометра й отримувати пульс |
| `BLUETOOTH`, `BLUETOOTH_ADMIN` (`maxSdkVersion="30"`) | те саме на Android 11 і старіших (системні дозволи без вікна) |
| `uses-feature bluetooth_le required="false"` | застосунок ставиться й на телефони без Bluetooth LE |

**Геолокації немає.** Плагін `@capacitor-community/bluetooth-le` сам оголошує `ACCESS_FINE_LOCATION` і
`ACCESS_COARSE_LOCATION` (на Android 11 і старіших пошук BLE без них не працює) — `setup.py` їх прибирає
(`tools:node="remove"`). Наслідок: на Android 11 і старіших пульсометр недоступний, застосунок пояснює це словами;
годинник через Health Connect там працює.

`REQUEST_INSTALL_PACKAGES`, `BODY_SENSORS`, геолокації — немає й не буде (CI зупиняє збірку для Play, якщо з’являться).

## Play Console: що заповнити (робить Daiver)

1. **Вміст застосунку → Політика конфіденційності:** `https://daiver1913.github.io/trenuvannya/privacy.html`
   (після злиття в `main` сторінка оновиться разом із сайтом).
2. **Вміст застосунку → Health Connect (декларація доступу до даних Health Connect):** для кожного з 8 дозволів вище
   обрати «читання» і вставити опис нижче. Категорія застосунку — фітнес / тренування (не медичний).
3. **Безпека даних (Data safety):** дані Health Connect і пульсометра **не збираються** в розумінні Google
   (не залишають пристрій) і **не передаються**. Якщо форма все ж питає про «Здоров’я й фітнес» — зазначити:
   обробляються лише на пристрої, не передаються, не потрібні для роботи застосунку (необов’язкові).
4. Якщо Google попросить відео — показати шлях «Пристрої» → «＋ Додати пристрій» → «Годинник або браслет» →
   наше пояснення → «Дозволити» → вікно Health Connect → «Готово», і як відкрити пояснення з Health Connect
   (Health Connect → Дозволи застосунків → Тренування → посилання на політику).

### Текст декларації — українською

> «Тренування» — застосунок для силових тренувань з гирями та бігу. Він лише ЧИТАЄ з Health Connect дані, які
> користувач сам дозволив на екрані «Пристрої» → «Додати пристрій», і нічого не записує в Health Connect.
> Пульс (HeartRate) — щоб показати середній і максимальний пульс, пульсові зони й точніші калорії для тренування або
> пробіжки. Пульс у спокої (RestingHeartRate) і сон (SleepSession) — щоб на головному екрані показати, як користувач
> відпочив, для оцінки відновлення перед наступним тренуванням. Кроки (Steps) і загальні калорії
> (TotalCaloriesBurned) — для денної статистики. Активні калорії (ActiveCaloriesBurned) — калорії за конкретне
> тренування з годинника. Тренування (ExerciseSession) і дистанція (Distance) — щоб додати пробіжку, записану
> годинником, без ручного введення.
> Дані читаються лише тоді, коли застосунок відкритий, зберігаються тільки на телефоні користувача й нікуди не
> передаються: немає сервера, акаунтів, реклами й аналітики. Використання даних відповідає правилам дозволів
> Health Connect, зокрема вимогам щодо обмеженого використання (Limited Use). Дозвіл можна відкликати будь-коли
> в Health Connect. Застосунок не є медичним виробом.

### Declaration text — English

> “Тренування” (Trenuvannya) is a kettlebell strength-training and running app. It only READS from Health Connect the
> data types the user has allowed in “Devices” → “Add device”, and never writes to Health Connect.
> Heart rate (HeartRate) is used to show average and maximum heart rate, heart-rate zones and more accurate calories
> for a workout or run. Resting heart rate (RestingHeartRate) and sleep (SleepSession) are shown on the home screen to
> indicate how well the user has recovered before the next workout. Steps (Steps) and total calories
> (TotalCaloriesBurned) are used for daily statistics. Active calories (ActiveCaloriesBurned) are the calories of a
> specific workout recorded by the watch. Exercise sessions (ExerciseSession) and distance (Distance) let the user add
> a run recorded by the watch without typing it in.
> Data is read only while the app is open, is stored only on the user’s phone and is never transmitted: there is no
> server, no accounts, no ads and no analytics. The use of information received from Health Connect adheres to the
> Health Connect Permissions policy, including the Limited Use requirements. Access can be revoked at any time in
> Health Connect. The app is not a medical device.

## Що перевірити на телефоні (Daiver)

- «＋ Додати пристрій» → «Годинник або браслет»: наше пояснення → «Дозволити» → системне вікно Health Connect лише з
  потрібними видами даних → «Готово»; на «Головній» — сон і пульс у спокої, у «Статистиці» — кроки.
- Health Connect → Дозволи застосунків → «Тренування»: посилання на пояснення відкриває нашу політику (розділ Health Connect).
- Пробіжка з годинника (OHealth → Health Connect) пропонується одним дотиком, з дистанцією й пульсом.
- Нагрудний пульсометр (якщо є): «Нагрудний пульсометр» → дозвіл «Пристрої поблизу» (без геолокації) → пошук → пульс.
