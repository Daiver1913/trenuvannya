# Тренування — правила роботи для Claude

Застосунок для тренувань з гирями та бігу: сайт (GitHub Pages), Android (Capacitor), Google Play.
Спілкування — українською, на «ти». Власник проєкту — Daiver.

## Головне правило
Кожне нововведення спочатку роблю на локальній гілці `preview/<назва>` (не пушу), показую знімки екрана
і пояснюю, що змінилось. Переношу в `main` **лише після «так»** від Daiver.

## Що заборонено
- Справжні особисті дані в репозиторії (він публічний): тести — тільки на синтетичних даних
  (`tests/fixtures/`). Резервні копії власника, ключі підпису, імена, адреси — ніколи не комітити.
- Дані користувача не йдуть у хмару: `allowBackup="false"`, жодної аналітики й зовнішніх запитів
  (шрифти — локальні в `fonts/`, тест перевіряє відсутність зовнішніх запитів).
- `REQUEST_INSTALL_PACKAGES` і встановлення APK із застосунку — через це Play Protect заблокував v0.1.20.
  Оновлення з GitHub лише відкриває посилання в браузері.
- У збірці для Google Play немає плагіна оновлення з GitHub (правила Play).
- Пушити тільки в `main` цього репозиторію. Релізи на GitHub видаляє власник вручну.
- Не видаляти водяний знак Kling; нічого не купувати (GymVisual) без письмової відповіді власника.
- Не вигадувати дані — питати.

## Будова
- Код у `src/`: `shell.html`, `styles.css`, модулі `src/js/00-…23-*.js` (склеюються по порядку в один скрипт).
- `python3 tools/build.py` → `dist/claude.html` (артефакт Claude), `index.html` (сайт), `www/` (Android).
  `--check` — перевірка, що `index.html` відповідає `src`. `--test` — ще й `_test.html`.
- `BUILD`: `'claude'` у джерелі, `'web'` для сайту, `'app'` для Android. CSP — у сайті й застосунку.
- `PLAT` (`00-platform.js`) — шар платформи: kv, files, keepAwake, vibrate, hrm, health, update.
- Ключі localStorage: `gym2.hist`, `gym2.prof`, `gym2.sess`, `gym2.pick`, `gym2.updAt`.
- Android генерується в CI: `cap add` → `tools/android/setup.py` → `cap sync` → gradle.
  `SELF_UPDATE=1` додає `AppUpdatePlugin` (APK з GitHub); `setup.py --play` прибирає його (AAB для Play).

## Перевірки перед пушем
- `npm test` (Playwright, усі тести мають пройти) і `python3 tools/build.py --check`.
- CI «Тести»: test → deploy (Pages) → android (APK + AAB) → android-smoke (емулятор) → release (`v0.1.N`).
- CI «Залежності»: `npm audit` щопонеділка.

## Підпис Android
Тестовий ключ: секрет `ANDROID_KEYSTORE` (base64 PKCS12, alias `trenuvannya`).
Відбиток SHA-256 `b6502ae31b538899501e7b5ce3f5f3d64154c7867ac0adae1f3f66b46fd8cbb2`.
Для Google Play це ключ завантаження; ключ підпису застосунку зберігає Google (Play App Signing).
Ідентифікатор застосунку `com.trenuvannya.app` — не змінювати.

## Відкриті задачі
- Google Play: внутрішнє тестування → закритий тест (12 тестувальників, 14 днів) → відкритий доступ.
  Пізніше — автоматичне завантаження через Play Developer API.
- Перед прямим читанням Health Connect — перенести історію з localStorage у базу даних (пульс кожні 5 с ≈ 1 МБ/рік).
- Плагіни: Health Connect напряму, пульсометр по Bluetooth; меню «Пристрої».
- Зашифровані резервні копії; переклад інтерфейсу; відео вправ (Kling).
- Після переходу на Play — зробити репозиторій приватним і прибрати deploy.
