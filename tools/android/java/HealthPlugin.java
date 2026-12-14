package com.trenuvannya.app;

import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Build;

import androidx.activity.result.ActivityResultLauncher;
import androidx.activity.result.ActivityResultRegistry;
import androidx.appcompat.app.AppCompatActivity;
import androidx.health.connect.client.HealthConnectClient;
import androidx.health.connect.client.PermissionController;
import androidx.health.connect.client.records.ActiveCaloriesBurnedRecord;
import androidx.health.connect.client.records.DistanceRecord;
import androidx.health.connect.client.records.ExerciseSessionRecord;
import androidx.health.connect.client.records.HeartRateRecord;
import androidx.health.connect.client.records.Record;
import androidx.health.connect.client.records.RestingHeartRateRecord;
import androidx.health.connect.client.records.SleepSessionRecord;
import androidx.health.connect.client.records.StepsRecord;
import androidx.health.connect.client.records.TotalCaloriesBurnedRecord;
import androidx.health.connect.client.request.ReadRecordsRequest;
import androidx.health.connect.client.response.ReadRecordsResponse;
import androidx.health.connect.client.time.TimeRangeFilter;

import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

import java.time.Instant;
import java.util.Collections;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.LinkedHashSet;
import java.util.Map;
import java.util.Set;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

import kotlin.coroutines.Continuation;
import kotlin.coroutines.EmptyCoroutineContext;
import kotlin.jvm.JvmClassMappingKt;
import kotlin.jvm.functions.Function2;
import kotlinx.coroutines.BuildersKt;
import kotlinx.coroutines.CoroutineScope;

/**
 * Health Connect — ЛИШЕ ЧИТАННЯ (пункт 26). Контракт — у src/js/00-platform.js (PLAT.health),
 * вигаданий двійник для тестів — tests/fixtures/health.js.
 *
 * status()        → {status:'ok'|'none'|'update'}
 * openStore()     — сторінка Health Connect у Google Play (застосунок сам нічого не завантажує)
 * openSettings()  — дозволи застосунку в Health Connect
 * permissions()   → {granted:[типи]}
 * request({read}) — системне вікно дозволів Health Connect лише для READ-дозволів цих типів → {granted:[типи]}
 * read({type,from,to}) → {records:[...]}; час — мс від 1970:
 *   HeartRate, RestingHeartRate {t,bpm} · SleepSession {s,e} · Steps {s,e,n}
 *   TotalCaloriesBurned, ActiveCaloriesBurned {s,e,kcal} · ExerciseSession {s,e,t,title} · Distance {s,e,m}
 *   (крім пульсу, у кожного запису ще app — назва застосунку-джерела або назва пакета).
 *
 * Жодного запису в Health Connect, жодних WRITE-дозволів і жодної мережі: дані віддаються лише сторінці застосунку.
 * Методи Health Connect — suspend-функції Kotlin; з Java їх викликаємо через runBlocking в окремому потоці.
 */
@CapacitorPlugin(name = "Health")
public class HealthPlugin extends Plugin {
    static final String HC_PACKAGE = "com.google.android.apps.healthdata";
    private static final int PAGE = 1000;             // записів на сторінку (Health Connect дозволяє до 5000)
    private static final int MAX_RECORDS = 10000;     // більше за один запит не віддаємо
    private static final int MAX_SAMPLES = 40000;     // точок пульсу (≈ 11 год щосекунди)

    /** Тип даних (як у JS) → дозвіл на ЧИТАННЯ. Інших дозволів застосунок не просить. */
    static final Map<String, String> READ = new LinkedHashMap<>();
    static {
        READ.put("HeartRate", "android.permission.health.READ_HEART_RATE");
        READ.put("RestingHeartRate", "android.permission.health.READ_RESTING_HEART_RATE");
        READ.put("SleepSession", "android.permission.health.READ_SLEEP");
        READ.put("Steps", "android.permission.health.READ_STEPS");
        READ.put("TotalCaloriesBurned", "android.permission.health.READ_TOTAL_CALORIES_BURNED");
        READ.put("ActiveCaloriesBurned", "android.permission.health.READ_ACTIVE_CALORIES_BURNED");
        READ.put("ExerciseSession", "android.permission.health.READ_EXERCISE");
        READ.put("Distance", "android.permission.health.READ_DISTANCE");
        // пункт 53: історія тренувань з годинника старша за 30 днів — лише дозвіл, окремого типу даних немає
        READ.put("History", "android.permission.health.READ_HEALTH_DATA_HISTORY");
    }

    // усе читання — по черзі в одному фоновому потоці (Health Connect не можна викликати з головного)
    private final ExecutorService io = Executors.newSingleThreadExecutor(r -> {
        Thread t = new Thread(r, "health-connect");
        t.setDaemon(true);
        return t;
    });
    private final Map<String, String> labels = new HashMap<>();   // пакет → назва застосунку (лише в потоці io)
    private HealthConnectClient client;

    // ---------- виклик suspend-функцій Kotlin з Java ----------

    private interface Suspend<T> {
        Object run(Continuation<? super T> c);
    }

    private static <T> T await(Suspend<T> f) throws Exception {
        Function2<CoroutineScope, Continuation<? super T>, Object> block = (scope, c) -> f.run(c);
        return BuildersKt.runBlocking(EmptyCoroutineContext.INSTANCE, block);
    }

    private interface Each<T> {
        /** false — досить (досягнуто межі). */
        boolean add(T x) throws Exception;
    }

    // ---------- допоміжне ----------

    private boolean available() {
        return HealthConnectClient.getSdkStatus(getContext()) == HealthConnectClient.SDK_AVAILABLE;
    }

    private HealthConnectClient hc() {
        if (client == null) client = HealthConnectClient.getOrCreate(getContext());
        return client;
    }

    private Set<String> grantedPermissions() throws Exception {
        if (!available()) return Collections.emptySet();
        PermissionController pc = hc().getPermissionController();
        return HealthPlugin.<Set<String>>await(c -> pc.getGrantedPermissions(c));
    }

    /** Дозволи → наші назви типів, лише з переліку READ. */
    private static JSObject grantedResult(Set<String> perms) {
        JSArray a = new JSArray();
        for (Map.Entry<String, String> e : READ.entrySet()) if (perms.contains(e.getValue())) a.put(e.getKey());
        JSObject r = new JSObject();
        r.put("granted", a);
        return r;
    }

    private static Long num(PluginCall call, String key) {
        Object v = call.getData().opt(key);
        if (v instanceof Number) {
            double d = ((Number) v).doubleValue();
            if (!Double.isNaN(d) && !Double.isInfinite(d)) return (long) d;
        }
        return null;
    }

    private static double round1(double x) {
        return Math.round(x * 10) / 10.0;
    }

    /** Назва застосунку, що записав дані (OHealth, Samsung Health…); якщо Android її не показує — назва пакета. */
    private String app(Record r) {
        String p = r.getMetadata().getDataOrigin().getPackageName();
        if (p == null || p.isEmpty()) return "";
        String l = labels.get(p);
        if (l == null) {
            try {
                PackageManager pm = getContext().getPackageManager();
                l = pm.getApplicationLabel(pm.getApplicationInfo(p, 0)).toString();
            } catch (Exception e) {
                l = p;
            }
            labels.put(p, l);
        }
        return l;
    }

    private static long ms(Instant t) {
        return t.toEpochMilli();
    }

    /** Читає всі сторінки (pageToken) від старих до нових, доки не скінчаться дані або не спрацює межа. true — обрізано. */
    private <T extends Record> boolean readAll(Class<T> cls, TimeRangeFilter f, Each<T> each) throws Exception {
        String token = null;
        int n = 0;
        do {
            ReadRecordsRequest<T> req = new ReadRecordsRequest<>(JvmClassMappingKt.getKotlinClass(cls), f,
                    Collections.emptySet(), true, PAGE, token);
            HealthConnectClient c0 = hc();
            ReadRecordsResponse<T> res = HealthPlugin.<ReadRecordsResponse<T>>await(c -> c0.readRecords(req, c));
            for (T x : res.getRecords()) {
                if (n >= MAX_RECORDS || !each.add(x)) return true;
                n++;
            }
            token = res.getPageToken();
        } while (token != null && !token.isEmpty());
        return false;
    }

    // ---------- методи для JS ----------

    @PluginMethod
    public void status(PluginCall call) {
        int s = HealthConnectClient.getSdkStatus(getContext());
        JSObject r = new JSObject();
        r.put("status", s == HealthConnectClient.SDK_AVAILABLE ? "ok"
                : s == HealthConnectClient.SDK_UNAVAILABLE_PROVIDER_UPDATE_REQUIRED ? "update" : "none");
        call.resolve(r);
    }

    /** Лише відкриває сторінку Health Connect у Google Play (або в браузері, якщо Play немає). */
    @PluginMethod
    public void openStore(PluginCall call) {
        Intent i = new Intent(Intent.ACTION_VIEW,
                Uri.parse("market://details?id=" + HC_PACKAGE + "&url=healthconnect%3A%2F%2Fonboarding"));
        if (start(i)) { call.resolve(); return; }
        if (start(new Intent(Intent.ACTION_VIEW, Uri.parse("https://play.google.com/store/apps/details?id=" + HC_PACKAGE)))) {
            call.resolve();
            return;
        }
        call.reject("Не вдалося відкрити Google Play");
    }

    /** Дозволи застосунку в Health Connect; запасний шлях — головний екран налаштувань Health Connect. */
    @PluginMethod
    public void openSettings(PluginCall call) {
        if (Build.VERSION.SDK_INT >= 34) {
            Intent i = new Intent("android.health.connect.action.MANAGE_HEALTH_PERMISSIONS");
            i.putExtra(Intent.EXTRA_PACKAGE_NAME, getContext().getPackageName());
            if (start(i)) { call.resolve(); return; }
        }
        if (start(new Intent(HealthConnectClient.getHealthConnectSettingsAction()))) { call.resolve(); return; }
        call.reject("Не вдалося відкрити Health Connect");
    }

    private boolean start(Intent i) {
        try {
            AppCompatActivity a = getActivity();
            if (a != null) a.startActivity(i);
            else {
                i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                getContext().startActivity(i);
            }
            return true;
        } catch (ActivityNotFoundException | SecurityException e) {
            return false;
        }
    }

    @PluginMethod
    public void permissions(PluginCall call) {
        io.execute(() -> {
            try {
                call.resolve(grantedResult(grantedPermissions()));
            } catch (Exception e) {
                call.reject("Не вдалося прочитати дозволи Health Connect", e);
            }
        });
    }

    /** Системне вікно Health Connect лише з READ-дозволами для вказаних типів. Відповідь — усі надані зараз типи. */
    @PluginMethod
    public void request(PluginCall call) {
        Set<String> want = new LinkedHashSet<>();
        JSArray read = call.getArray("read");
        if (read != null) for (int k = 0; k < read.length(); k++) {
            String p = READ.get(read.optString(k));
            if (p != null) want.add(p);
        }
        if (!available()) { call.resolve(grantedResult(Collections.emptySet())); return; }
        if (want.isEmpty()) { permissions(call); return; }
        AppCompatActivity a = getActivity();
        if (a == null) { call.reject("Застосунок не на екрані"); return; }
        a.runOnUiThread(() -> {
            // реєструємо одноразово й одразу знімаємо після відповіді: вікно дозволів відкривається лише на натискання
            ActivityResultRegistry reg = a.getActivityResultRegistry();
            final Object[] h = new Object[1];
            ActivityResultLauncher<Set<String>> l = reg.register("health-connect-" + System.nanoTime(),
                    PermissionController.createRequestPermissionResultContract(), res -> {
                        ((ActivityResultLauncher<?>) h[0]).unregister();
                        permissions(call);   // повний перелік наданих (разом із дозволеними раніше)
                    });
            h[0] = l;
            try {
                l.launch(want);
            } catch (Exception e) {
                l.unregister();
                call.reject("Не вдалося відкрити вікно дозволів Health Connect", e);
            }
        });
    }

    @PluginMethod
    public void read(PluginCall call) {
        String type = call.getString("type", "");
        Long from = num(call, "from"), to = num(call, "to");
        if (!READ.containsKey(type) || "History".equals(type)) { call.reject("Невідомий тип даних"); return; }
        if (from == null || to == null) { call.reject("Потрібні from і to (мс)"); return; }
        io.execute(() -> {
            try {
                if (!available()) { call.reject("Health Connect недоступний"); return; }
                JSArray out = new JSArray();
                JSObject res = new JSObject();
                if (to > from) {
                    TimeRangeFilter f = TimeRangeFilter.between(Instant.ofEpochMilli(from), Instant.ofEpochMilli(to));
                    boolean cut = readType(type, f, from, to, out);
                    if (cut) res.put("truncated", true);
                }
                res.put("records", out);
                call.resolve(res);
            } catch (SecurityException e) {
                call.reject("Немає дозволу Health Connect: " + type, e);
            } catch (Exception e) {
                call.reject("Не вдалося прочитати Health Connect", e);
            }
        });
    }

    private boolean readType(String type, TimeRangeFilter f, long from, long to, JSArray out) throws Exception {
        switch (type) {
            case "HeartRate": {
                final int[] n = {0};
                return readAll(HeartRateRecord.class, f, r -> {
                    for (HeartRateRecord.Sample s : r.getSamples()) {
                        long t = ms(s.getTime());
                        if (t < from || t > to) continue;
                        if (n[0]++ >= MAX_SAMPLES) return false;
                        out.put(new JSObject().put("t", t).put("bpm", s.getBeatsPerMinute()));
                    }
                    return true;
                });
            }
            case "RestingHeartRate":
                return readAll(RestingHeartRateRecord.class, f, r -> {
                    out.put(new JSObject().put("t", ms(r.getTime())).put("bpm", r.getBeatsPerMinute()).put("app", app(r)));
                    return true;
                });
            case "SleepSession":
                return readAll(SleepSessionRecord.class, f, r -> {
                    out.put(new JSObject().put("s", ms(r.getStartTime())).put("e", ms(r.getEndTime())).put("app", app(r)));
                    return true;
                });
            case "Steps":
                return readAll(StepsRecord.class, f, r -> {
                    out.put(new JSObject().put("s", ms(r.getStartTime())).put("e", ms(r.getEndTime()))
                            .put("n", r.getCount()).put("app", app(r)));
                    return true;
                });
            case "TotalCaloriesBurned":
                return readAll(TotalCaloriesBurnedRecord.class, f, r -> {
                    out.put(new JSObject().put("s", ms(r.getStartTime())).put("e", ms(r.getEndTime()))
                            .put("kcal", round1(r.getEnergy().getKilocalories())).put("app", app(r)));
                    return true;
                });
            case "ActiveCaloriesBurned":
                return readAll(ActiveCaloriesBurnedRecord.class, f, r -> {
                    out.put(new JSObject().put("s", ms(r.getStartTime())).put("e", ms(r.getEndTime()))
                            .put("kcal", round1(r.getEnergy().getKilocalories())).put("app", app(r)));
                    return true;
                });
            case "ExerciseSession":
                return readAll(ExerciseSessionRecord.class, f, r -> {
                    String title = r.getTitle();
                    out.put(new JSObject().put("s", ms(r.getStartTime())).put("e", ms(r.getEndTime()))
                            .put("t", r.getExerciseType()).put("title", title == null ? "" : title).put("app", app(r)));
                    return true;
                });
            case "Distance":
                return readAll(DistanceRecord.class, f, r -> {
                    out.put(new JSObject().put("s", ms(r.getStartTime())).put("e", ms(r.getEndTime()))
                            .put("m", round1(r.getDistance().getMeters())).put("app", app(r)));
                    return true;
                });
            default:
                return false;
        }
    }
}
