# Перевірка перекладу: en (англійська)

**Вердикт: ✅** (повторна перевірка, коміт `3bb1217`): обидва зауваження 🟠 виправлено.
Перша перевірка — 🟠, 2 зауваження (нижче).
Гілка `preview/pereklad-en`, коміт `fbdf66b`. Перевірено 15.12.2026.

## 1. Автоматично (`tools/i18n/perevirka.py en --ref origin/preview/pereklad-en`) — ✅
- JSON дійсний; 112 ключів: 44 вправи (`EX`), 13 м'язів (`MN`), 16 `cat.*`, 3 `ty.*`, 36 `term.*`; зайвих і пропущених немає.
- Кирилиці й порожніх значень немає; зайвих пробілів немає.
- Форми множини `term.sets_n`, `term.reps_n` = `one`, `other` — як `Intl.PluralRules('en')`.
- Довжина: `.chip` ≤ 14, `term.tab.*` ≤ 10, `term.btn.*` ≤ 16 — усе вміщається.
- `NOTATKY.md`: 57 посилань на джерела.

## 2. Сліпий зворотний переклад (субагент бачив лише англійські значення) — сенс збігається
Розбіжностей сенсу (🔴) немає. Дрібні відтінки, які варто знати:
- `term.slower` «{t} slower» → «на {t} повільніше»; в оригіналі «на {t} довше» (про час). Для порівняння бігу сенс той самий — прийнято.
- `term.difficulty.*` Easy/Medium/Hard → «Легко/Середньо/Важко» (в оригіналі «Легка/Середня/Важка») — для англійської однаково.
- `term.program` «workout» → «програма тренувань / тренування» — див. зауваження 🟠 1.

## 3. Терміни й джерела (вибірково 7; сайти недоступні з мережі сесії напряму, перевірено через пошук за заголовками сторінок)
| ключ | назва | джерело | результат |
|---|---|---|---|
| `ex.windmill` | Kettlebell Low Windmill | acefitness.org …/387/low-windmill | ✅ сторінка «Low Windmill», обладнання — kettlebells |
| `ex.calf_shrug` | Calf Raise to Shrug | fitbod.me/exercises/calf-raise-to-shrug | ✅ |
| `ex.gorilla` | Kettlebell Gorilla Row | experiencelife.lifetime.life …/the-gorilla-row | ✅ (також fitwill «Kettlebell Gorilla Row») |
| `ex.bottoms_up` | Bottoms-Up Kettlebell Hang Clean | bodybuilding.com …/bottoms-up-clean-from-the-hang-position | ✅ |
| `ex.deep_pushup` | Kettlebell Deficit Push-Up | fitnessvolt.com/deficit-push-ups | ✅ назва вживається (стаття загальна про deficit push-ups, з гирями — в інших джерелах) |
| `ex.twist` | Kettlebell Russian Twist | gymreapers.com | ✅ назва поширена |
| `ex.goblet_mob` | Goblet Squat Pry | aol.com (Dan John) | 🟠 у джерелі слова «pry» в назві немає; усталене — **«Prying Goblet Squat»** (exercise.com, StrongFirst) |

## 4. Узгодженість — ✅
«set/rep/exercise» скрізь однаково; «Single-Arm», «Triceps/Biceps», «Push-Up», «Double Kettlebell» — однаково; звертання — пряме «you», наказовий спосіб у кнопках.

## Зауваження
1. 🟠 `term.program` = «workout». В англійських застосунках «workout» — це й **проведене тренування** (запис в історії). Якщо в інтерфейсі буде і «програма» (шаблон дня), і «тренування» (виконане), обидва стануть «workout» і зіллються. Пропозиція: **«routine»** (як у Hevy) для програми, «workout» — для виконаного тренування. Якщо «тренування» окремо не перекладається — лишити.
2. 🟠 `ex.goblet_mob` = «Goblet Squat Pry» → пропозиція **«Prying Goblet Squat»** (так у exercise.com і StrongFirst).

## Повторна перевірка (коміт `3bb1217`) — ✅
- `term.program` = «routine» (проведене тренування — «workout»); `ex.goblet_mob` = «Prying Goblet Squat». Автоматична перевірка ✅.
