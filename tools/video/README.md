# Відео вправ: плавний безшовний цикл

Ролик із Kling (Motion Control) → плавне відео, зациклене на кілька повторень.
Позначку Kling у кадрі не прибираємо (ліцензія).

1. Прибрати подвоєні кадри (Kling віддає 25 кадрів/с, записані як 30):
   `ffmpeg -i src.mp4 -vf decimate=cycle=6 -c:v libx264 -qp 0 dec25.mp4`
2. Один повтор `F[s:e]`, останні N кадрів плавно «перетікають» у кадр s (оптичний потік),
   три копії без втрат + різниці між кадрами `.d.npy`:
   `python3 -I morph_loop.py dec25.mp4 rep3_25.mp4 s e N`
3. Проміжні кадри до 100 кадрів/с:
   `ffmpeg -i rep3_25.mp4 -vf "minterpolate=fps=100:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1" -c:v libx264 -qp 0 rep3_100.mp4`
4. Рівна швидкість руху, 50 кадрів/с, з середньої копії; зсув старту ховає шов:
   `python3 -I retime.py rep3_100.mp4 rep3_25.d.npy L out.mp4 повторів [зсув]`

Потрібно: Python 3 з `opencv-python` і `numpy`, ffmpeg.
Нове відео — з новою назвою файлу (`video/…_k2.mp4`), бо сервіс-воркер кешує відео назавжди.
