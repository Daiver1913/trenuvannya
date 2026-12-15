# Перевірка перекладу: es (іспанська)

**Вердикт: ✅** (повторна перевірка, коміт `8b59571`).
Перша перевірка — 🟠, 1 зауваження (нижче).
Гілка `preview/pereklad-es`, коміт `4143b08`. Перевірено 15.12.2026.

## 1. Автоматично (`perevirka.py es --ref origin/preview/pereklad-es --terms <36 term.* з en>`) — ✅
112 ключів (44 вправи, 13 м'язів, 16 cat, 3 ty, 36 term); зайвих/пропущених немає; кирилиці й порожніх немає;
форми множини `many/one/other` = `Intl.PluralRules('es')`; довжини в межах; у NOTATKY.md 76 посилань.

## 2. Сліпий зворотний переклад — сенс збігається
- Звертання лише в `term.rpe` — на «tú» (відповідає нашому «ти»); «usted» немає.
- «serie/repetición/flexión/sentadilla/kettlebell» — однаково скрізь.
- Зсуви, свідомо зроблені через довжину (пояснено в NOTATKY): `term.tab.stats` «Progreso» (→ «Прогрес»),
  `term.tab.devices` «Sensores» (→ «Датчики»), `term.btn.howto` «Guía y consejos», `cat.pullup_bar.chip` «Dominadas»
  (→ «Підтягування» — називає вправу, а не обладнання, але не плутається з «Barra» = штанга). Прийнято.

## 3. Джерела (вибірково, через пошук; сайти напряму закриті мережею сесії)
| ключ | назва | результат |
|---|---|---|
| `ex.pike_pushup` | Flexión en pica | ✅ fitwill es «Flexión En Pica», lyfta «Flexión de pica» |
| `ex.twist` | Giro ruso con kettlebell | ✅ fitwill es — точна назва |
| `ex.deadlift` | Peso muerto con kettlebells | ✅ fitwill es «Peso Muerto Con Kettlebell» |
| `ex.windmill` | Molino bajo con kettlebell | ✅ сенс (ACE «low windmill»); іспанською частіше «molino (de viento) con kettlebell» — норм |
| `ex.suitcase` | Peso muerto maleta con kettlebell | ⚠️ лише lyfta (каталанська сторінка «Maleta Kettlebell Deadlift»); перекладач сам це позначив — прийнято |
| `ex.gorilla` | Remo gorila con kettlebells | 🟠 «remo gorila» в іспанських джерелах не знайдено; Vitónica пише англійською «gorilla row» |

## 4. Узгодженість — ✅

## Зауваження
1. 🟠 `ex.gorilla` «Remo gorila con kettlebells» — іспанських джерел із такою назвою немає (пошук дає лише бренд Gorila).
   Пропозиція: **«Remo gorilla con kettlebells»** (як англ. назва) або дати джерело, де вжито «remo gorila».

## Повторна перевірка (коміт `8b59571`) — ✅
- `ex.gorilla` лишено «Remo gorila con kettlebells» з джерелом fitwill es /exercise/7276/ («Remo Gorila Con Peso De Botella»); та сама сторінка 7276 є в pt («Remada Gorila Com Garrafa»), ro, sl. «gorila» — нормативний іспанський правопис (RAE). Прийнято. Автоматична перевірка ✅.
