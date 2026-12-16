#!/usr/bin/env python3
"""Вигаданий архів Health Connect для тестів: python3 make_hc.py <out.zip|out.db> [варіант].

Варіанти (інші версії експорту): full — як зараз; bare — лише таблиця тренувань без назв і програм,
без дистанції й пульсу; notrain — база без таблиці тренувань; nodb — архів без бази.

Схема — як у справжньому експорті (лише потрібні застосунку таблиці).
Час — київський (UTC+2). Очікування тестів:
  4 сесії: пробіжка 07.12, силове 08.12, прогулянка 09.12 (має відсіятись),
  пробіжка 02.12 (у вигаданій історії вже є пробіжка того дня → «вже є»).
"""
import datetime as dt, os, sqlite3, sys, tempfile, zipfile

TZ = dt.timezone(dt.timedelta(hours=2))
ms = lambda s: int(dt.datetime.fromisoformat(s).replace(tzinfo=TZ).timestamp() * 1000)

SESSIONS = [  # start, end, exercise_type, title, distance m, avg hr
    ('2026-12-07T07:00', '2026-12-07T07:50', 56, 'Біг на вулиці', 8200, 142),
    ('2026-12-08T18:00', '2026-12-08T19:00', 58, 'Тренування в довільному стилі', 0, 0),
    ('2026-12-09T12:00', '2026-12-09T12:40', 79, 'Ходьба', 3100, 95),
    ('2026-12-02T07:00', '2026-12-02T07:45', 56, 'Біг на вулиці', 8400, 145),
]


def main(out, variant='full'):
    d = tempfile.mkdtemp()
    db = os.path.join(d, 'health_connect_export.db')
    c = sqlite3.connect(db)
    if variant == 'nodb':
        with zipfile.ZipFile(out, 'w') as z:
            z.writestr('readme.txt', 'нічого')
        return
    if variant == 'notrain':
        c.execute('create table steps_record_table(row_id integer primary key, count integer)'); c.commit(); c.close()
        return pack(db, out)
    if variant == 'bare':
        c.execute('create table exercise_session_record_table(row_id integer primary key, start_time integer, end_time integer, exercise_type integer)')
        for i, (a, b, t, *_ ) in enumerate(SESSIONS, 1):
            c.execute('insert into exercise_session_record_table values(?,?,?,?)', (i, ms(a), ms(b), t))
        c.commit(); c.close()
        return pack(db, out)
    c.executescript('''
      create table application_info_table(row_id integer primary key, package_name text, app_name text);
      create table exercise_session_record_table(row_id integer primary key, app_info_id integer, start_time integer,
        end_time integer, exercise_type integer, title text);
      create table distance_record_table(row_id integer primary key, app_info_id integer, start_time integer, end_time integer, distance real);
      create table heart_rate_record_table(row_id integer primary key, app_info_id integer, start_time integer, end_time integer);
      create table heart_rate_record_series_table(row_id integer primary key, parent_key integer, beats_per_minute integer, epoch_millis integer);
    ''')
    evil = variant == 'evil'   # аудит безпеки: підозрілі назва програми й тренування
    c.execute("insert into application_info_table values(1,'com.oplus.health',?)", ('<img src=x onerror=alert(1)>OHealth' if evil else 'OHealth',))
    for i, (a, b, t, title, dist, hr) in enumerate(SESSIONS, 1):
        s, e = ms(a), ms(b)
        if evil and t == 58: title = '"><svg onload=alert(1)>Сила`'
        c.execute('insert into exercise_session_record_table values(?,?,?,?,?,?)', (i, 1, s, e, t, title))
        if dist:
            c.execute('insert into distance_record_table values(?,?,?,?,?)', (i, 1, s, e, dist))
        if hr:
            c.execute('insert into heart_rate_record_table values(?,?,?,?)', (i, 1, s, e))
            for k in range(5):
                c.execute('insert into heart_rate_record_series_table(parent_key,beats_per_minute,epoch_millis) values(?,?,?)',
                          (i, hr - 4 + 2 * k, s + (k + 1) * (e - s) // 6))
    c.commit(); c.close()
    pack(db, out)


def pack(db, out):
    if out.endswith('.db'):
        os.replace(db, out)
        return
    with zipfile.ZipFile(out, 'w', zipfile.ZIP_DEFLATED) as z:
        z.write(db, 'health_connect_export.db')


if __name__ == '__main__':
    main(*sys.argv[1:3])
