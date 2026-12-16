package com.trenuvannya.app;

import android.content.Intent;
import android.content.pm.PackageInfo;
import android.net.Uri;
import android.os.Build;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/**
 * Оновлення застосунку з GitHub Releases (лише для збірок з GitHub; у версії для Google Play цього плагіна немає).
 * check()   — поточна версія і остання опублікована;
 * open()    — відкриває посилання на новий APK у браузері (він завантажує файл, Android встановлює поверх).
 * Застосунок сам нічого не завантажує й не встановлює і не має дозволу REQUEST_INSTALL_PACKAGES:
 * з ним Google Play Захист блокує застосунок як «завантажувач».
 * Мережа — тільки на натискання або раз на добу при запуску; адреси жорстко задані (API і запасна сторінка релізів), інших запитів немає.
 */
@CapacitorPlugin(name = "AppUpdate")
public class AppUpdatePlugin extends Plugin {
    private static final String API = "https://api.github.com/repos/Daiver1913/trenuvannya/releases/latest";
    private static final String DL = "https://github.com/Daiver1913/trenuvannya/releases/download/";
    // лише точна адреса нашого випуску (аудит безпеки 16.12.2026): без «..» й чужих шляхів
    private static final Pattern APK = Pattern.compile(
        "^https://github\\.com/Daiver1913/trenuvannya/releases/download/v0\\.1\\.\\d{1,7}/trenuvannya-\\d{1,7}\\.apk$");
    private static final String LATEST = "https://github.com/Daiver1913/trenuvannya/releases/latest";

    private long current() throws Exception {
        PackageInfo pi = getContext().getPackageManager().getPackageInfo(getContext().getPackageName(), 0);
        return Build.VERSION.SDK_INT >= 28 ? pi.getLongVersionCode() : pi.versionCode;
    }

    private HttpURLConnection open(String url) throws Exception {
        HttpURLConnection c = (HttpURLConnection) new URL(url).openConnection();
        c.setConnectTimeout(15000);
        c.setReadTimeout(30000);
        c.setInstanceFollowRedirects(true);
        c.setRequestProperty("User-Agent", "trenuvannya-app");
        return c;
    }

    @PluginMethod
    public void info(PluginCall call) {
        try {
            JSObject r = new JSObject();
            r.put("current", current());
            call.resolve(r);
        } catch (Exception e) {
            call.reject("info", e);
        }
    }

    @PluginMethod
    public void check(PluginCall call) {
        new Thread(() -> {
            JSObject r = new JSObject();
            String why;
            try {
                r.put("current", current());
            } catch (Exception e) {
                call.reject("Не вдалося прочитати версію застосунку", e);
                return;
            }
            // 1) GitHub API: версія, посилання на APK і розмір. Без входу — 60 запитів на годину з однієї IP-адреси;
            //    у мобільного інтернету одна адреса на багатьох абонентів, тож ліміт буває вичерпано чужими запитами (403/429).
            try {
                why = fromApi(r);
                if (why == null) { call.resolve(r); return; }
            } catch (Exception e) {
                why = e.getClass().getSimpleName() + (e.getMessage() != null ? ": " + e.getMessage() : "");
            }
            // 2) запасний шлях без ліміту: сторінка .../releases/latest перенаправляє на .../releases/tag/v0.1.N
            try {
                String w2 = fromRedirect(r);
                if (w2 == null) { r.put("via", "redirect"); call.resolve(r); return; }
                call.reject("GitHub: " + why + "; " + w2);
            } catch (Exception e) {
                call.reject("Немає з'єднання з GitHub (" + why + "; " + e.getClass().getSimpleName() + ")", e);
            }
        }).start();
    }

    /** Повертає null, якщо вдалося; інакше — коротку причину. 404 — релізів ще немає. */
    private String fromApi(JSObject r) throws Exception {
        HttpURLConnection c = open(API);
        c.setRequestProperty("Accept", "application/vnd.github+json");
        int code = c.getResponseCode();
        if (code == 404) { r.put("latest", 0); return null; }
        if (code != 200) return "API відповів " + code;
        ByteArrayOutputStream b = new ByteArrayOutputStream();
        try (InputStream in = c.getInputStream()) {
            byte[] buf = new byte[8192];
            for (int n; (n = in.read(buf)) > 0; ) b.write(buf, 0, n);
        }
        JSONObject j = new JSONObject(b.toString("UTF-8"));
        String tag = j.getString("tag_name");                 // v0.1.42
        long latest = Long.parseLong(tag.substring(tag.lastIndexOf('.') + 1));
        JSONArray as = j.getJSONArray("assets");
        for (int i = 0; i < as.length(); i++) {
            JSONObject a = as.getJSONObject(i);
            String u = a.getString("browser_download_url");
            if (APK.matcher(u).matches()) { r.put("url", u); r.put("size", a.optLong("size")); }
        }
        r.put("latest", latest);
        r.put("version", tag.substring(1));
        return null;
    }

    /** Запасний шлях: номер останньої версії — з перенаправлення сторінки релізів; повертає null, якщо вдалося. */
    private String fromRedirect(JSObject r) throws Exception {
        HttpURLConnection c = open(LATEST);
        c.setInstanceFollowRedirects(false);
        int code = c.getResponseCode();
        String loc = c.getHeaderField("Location");
        if (code / 100 != 3 || loc == null) return "сторінка релізів відповіла " + code;
        Matcher m = Pattern.compile("/releases/tag/(v\\d+\\.\\d+\\.(\\d+))$").matcher(loc);
        if (!m.find()) return "невідома адреса релізу";
        String tag = m.group(1), n = m.group(2);
        r.put("latest", Long.parseLong(n));
        r.put("version", tag.substring(1));
        r.put("url", DL + tag + "/trenuvannya-" + n + ".apk");   // назва файлу — як у збірці (.github/workflows/test.yml)
        return null;
    }

    /** Відкриває посилання на APK у браузері: завантаження й встановлення — звичайними засобами Android. */
    @PluginMethod
    public void open(PluginCall call) {
        String url = call.getString("url", "");
        if (url == null || !APK.matcher(url).matches()) { call.reject("Невідома адреса оновлення"); return; }
        Intent i = new Intent(Intent.ACTION_VIEW, Uri.parse(url));
        i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        getContext().startActivity(i);
        call.resolve();
    }
}
