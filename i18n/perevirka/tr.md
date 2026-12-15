# Перевірка перекладу: tr (турецька)

**Вердикт: ✅** (повторна перевірка, коміт `38e6055`).
Перша перевірка — 🟠, 3 зауваження (нижче).
Гілка `preview/pereklad-tr`, коміт `9c9431a`. Перевірено 15.12.2026.

## 1. Автоматично — ✅
112 ключів; зайвих/пропущених немає; кирилиці й порожніх немає; форми `one/other` = `Intl.PluralRules('tr')`
(після числа турецька не ставить множину — «{n} set», «{n} tekrar» в обох формах правильно); довжини в межах;
у NOTATKY.md 70 посилань.

## 2. Сліпий зворотний переклад — сенс збігається
- Звертання: кнопки — наказовий спосіб на «sen» (Bitir, Daralt, Kaldır), питання безособові — однаково скрізь.
- Підстановки `{t} daha hızlı` / `{t} daha uzun` граматично правильні; «daha uzun» = «довше» — точно як в оригіналі «на {t} довше».
- «hareket» = вправа скрізь (і у вкладці «Hareketler»).

## 3. Джерела (перекладач не зміг відкрити fitwill/musclewiki — звірив через пошук)
| ключ | назва | результат |
|---|---|---|
| `ex.decline_pushup` | Decline şınav | ✅ fitwill tr «Decline Push-Up (Eğimli Şınav)», «Diz Üstü Decline Şınav» |
| `ex.pike_pushup` | Pike şınav | ✅ fitwill tr «Pike Push-Up», musclewiki tr — вживається |
| `ex.conc_curl` | Konsantrasyon curl | ✅ fitwill tr «… Konsantrasyon Curl» (кілька сторінок) |
| `mus.lats` | kanat | ✅ fitwill tr «Lat (Kanat) Esnetme», «Lat (Kanat) Masajı» |
| `ex.suitcase` | Suitcase deadlift | ✅ англ. назва; турецької сторінки fitwill у пошуку немає, сусідні — «Kettlebell Sumo Deadlift» — стиль той самий |
| `ex.crunch` | Crunch (yarım mekik) | 🟠 у fitwill tr «Yarım Mekik» — **окрема вправа** (half sit-up), а crunch там — «Crunch»/«Mekik» |
| `ex.wrist` | Bilek curl | 🟠 fitwill tr називає wrist curl **«Bilek Bükme»** |

## 4. Узгодженість
🟠 `ex.oh_ext` «Oturarak tek kol dambıl triceps extension» — немає «baş üstü» (з-за голови), а в парній `ex.oh_ext2` є
(«İki elle baş üstü triceps extension»). Оригінал в обох — «з-за голови».

## Зауваження
1. 🟠 `ex.crunch` → пропозиція **«Crunch (mekik)»** або просто **«Crunch»**: «yarım mekik» у турецьких довідниках — інша вправа (half sit-up).
2. 🟠 `ex.wrist` → **«Bilek bükme»** (так у fitwill tr).
3. 🟠 `ex.oh_ext` → **«Oturarak tek kol baş üstü triceps extension»** (як у `oh_ext2`; «dambıl» можна лишити, якщо хочеш).

## Повторна перевірка (коміт `38e6055`) — ✅
- `ex.crunch` «Crunch», `ex.wrist` «Bilek bükme», `ex.oh_ext` «Oturarak tek kol baş üstü triceps extension». Автоматична перевірка ✅.
