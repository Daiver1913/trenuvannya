# Перевірка перекладу: de (німецька)

**Вердикт: ✅** (повторна перевірка, коміт `1521fc5`); лишається 1 питання до Daiver (не блокує).
Перша перевірка — 🟠, 2 зауваження (нижче).
Гілка `preview/pereklad-de`, коміт `e42f63b`. Перевірено 15.12.2026.

## 1. Автоматично — ✅
112 ключів (36 term.* — як у списку); кирилиці/порожніх немає; `one/other` = `Intl.PluralRules('de')`; довжини в межах.

## 2. Сліпий зворотний переклад — сенс збігається
- Звертання: ні du, ні Sie — кнопки й питання безособові; однаково.
- `term.slower` «{t} länger» = «на {t} довше» — точно як оригінал.
- `term.btn.done` «Geschafft» → «Впорався!» (емоційно) — перекладач сам питає Daiver; обидва варіанти коректні.

## 3. Джерела (через пошук)
| ключ | назва | результат |
|---|---|---|
| `ex.glute_bridge` | Beckenheben | ✅ fitwill de, fitbook, wunderweib («Beckenlift oder Beckenheben») |
| `ex.suitcase` | Suitcase-Kreuzheben | ✅ fitwill de 4133, kettlebellblog («Kreuzheben Suitcase-Style») |
| `ex.pike_pushup` | Pike-Liegestütze | ✅ wikifit.de «pike-liegestuetze», fitwill de «Pike-Liegestütz auf der Bank» |
| `ex.jump_squat` | Sprungkniebeugen | ✅ lyfta de, fitwill de |
| `ex.gorilla` | Gorilla-Rudern | ⚠️ німецьких сторінок не знайдено (лише англ. «gorilla row»); назва складена правильно — прийнято |

## 4. Узгодженість
🟠 Дефіси в складених назвах непослідовні: «Kettlebell-Bizepscurls», «Kettlebell-Rudern», «Kettlebell-Floor-Press» — з дефісом, а «Kettlebell Swings», «Kettlebell Halo», «Kettlebell Figure 8», «Kettlebell Bottoms-up Clean» — без. За правилами німецької — з дефісом.

## Зауваження
1. 🟠 `term.program` «Workout» — та сама проблема, що була в en: «Workout» — це й проведене тренування (історія). В en уже змінено на «routine». Пропозиція: **«Routine»** (так у Hevy de) або «Trainingsplan», або пояснити в NOTATKY, чому «Workout».
2. 🟠 Дефіси: **«Kettlebell-Swings», «Kettlebell-Halo», «Kettlebell-Figure-8», «Kettlebell-Bottoms-up-Clean»**.
3. ❓ Daiver: `term.btn.done` — «Geschafft» (емоційно) чи «Fertig» (нейтрально)?

## Повторна перевірка (коміт `1521fc5`) — ✅
- `term.program` «Routine»; дефіси: «Kettlebell-Swings», «Kettlebell-Halo», «Kettlebell-Figure-8», «Kettlebell-Bottoms-up-Clean» (правило записано в NOTATKY). Автоматична перевірка ✅.
