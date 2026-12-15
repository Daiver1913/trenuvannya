# Перевірка перекладу: fr (французька)

**Вердикт: ✅** (повторна перевірка, коміт `026282c`).
Перша перевірка — 🟠, 2 зауваження (нижче).
Гілка `preview/pereklad-fr`, коміт `1500599`. Перевірено 15.12.2026.

## 1. Автоматично — ✅
112 ключів; кирилиці/порожніх немає; `many/one/other` = `Intl.PluralRules('fr')`; форма many «{n} de séries» правильна
(лише для мільйонів: «1 000 000 de séries»); перед «?» і «!» — нерозривний пробіл U+00A0 (французька типографіка) ✅; довжини в межах.

## 2. Сліпий зворотний переклад — сенс збігається
- Звертання: ні tu, ні vous — кнопки в інфінітиві, питання безособове; однаково.
- `term.btn.howto` «Guide technique» — «поради» випали (довжина) — прийнято.

## 3. Джерела (через пошук)
| ключ | назва | результат |
|---|---|---|
| `ex.glute_bridge` | Pont fessier | ✅ fitwill fr «Pont Fessier», runna fr |
| `ex.pike_pushup` | Pompes piquées | ✅ Decathlon conseilsport (сторінка про дельти); також вживають «pompes en épi» |
| `ex.upright_row` | Tirage menton au kettlebell | ✅ musclewiki fr «Tirage menton avec kettlebell» |
| `ex.suitcase` | Soulevé de terre valise | ✅ lyfta fr «Kettlebell Valise Deadlift», musclewiki fr «soulevé de terre valise à la barre» |
| `ex.renegade` | Rowing renegade | ✅ назва вживається (англ. renegade row) |

## 4. Узгодженість
🟠 `ex.oh_ext` «Extension triceps à un bras assis» — немає «au-dessus de la tête», а в парній `ex.oh_ext2` є. Оригінал в обох — «з-за голови».

## Зауваження
1. 🟠 `term.btn.done` «Terminé !» і `term.btn.finish` «Terminer» — майже однакові слова на різних кнопках (позначити зроблене / завершити тренування), легко сплутати. Пропозиція: **«C’est fait !»** або **«Fait !»**.
2. 🟠 `ex.oh_ext` → **«Extension triceps au-dessus de la tête à un bras, assis»** (як у `oh_ext2`).

## Повторна перевірка (коміт `026282c`) — ✅
- `term.btn.done` «C’est fait !» (U+00A0 перед «!»), `ex.oh_ext` «Extension triceps à un bras au-dessus de la tête, assis». Автоматична перевірка ✅.
