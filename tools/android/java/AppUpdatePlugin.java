package com.trenuvannya.app;

import android.content.Intent;
import android.content.pm.PackageInfo;
import android.net.Uri;
import android.os.Build;
import android.provider.Settings;

import androidx.core.content.FileProvider;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;

/**
 * Оновлення застосунку з GitHub Releases (лише для збірок з GitHub; у версії для Google Play цього плагіна немає).
 * check()   — поточна версія і остання опублікована;
 * install() — завантажує APK і відкриває системне вікно встановлення (Android сам перевіряє, що підпис той самий);
 * progress()— скільки завантажено.
 * Мережа — тільки на натискання або раз на добу при запуску; адреса жорстко задана, інших запитів немає.
 */
@CapacitorPlugin(name = "AppUpdate")
public class AppUpdatePlugin extends Plugin {
    private static final String API = "https://api.github.com/repos/Daiver1913/trenuvannya/releases/latest";
    private static final String DL = "https://github.com/Daiver1913/trenuvannya/releases/download/";
    private volatile long done = 0, total = 0;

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
            try {
                JSObject r = new JSObject();
                r.put("current", current());
                HttpURLConnection c = open(API);
                c.setRequestProperty("Accept", "application/vnd.github+json");
                int code = c.getResponseCode();
                if (code == 404) { r.put("latest", 0); call.resolve(r); return; }
                if (code != 200) { call.reject("GitHub відповів " + code); return; }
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
                    if (u.startsWith(DL) && u.endsWith(".apk")) { r.put("url", u); r.put("size", a.optLong("size")); }
                }
                r.put("latest", latest);
                r.put("version", tag.substring(1));
                call.resolve(r);
            } catch (Exception e) {
                call.reject("Немає з'єднання з GitHub", e);
            }
        }).start();
    }

    @PluginMethod
    public void progress(PluginCall call) {
        JSObject r = new JSObject();
        r.put("done", done);
        r.put("total", total);
        call.resolve(r);
    }

    @PluginMethod
    public void install(PluginCall call) {
        String url = call.getString("url", "");
        if (!url.startsWith(DL) || !url.endsWith(".apk")) { call.reject("Невідома адреса оновлення"); return; }
        if (Build.VERSION.SDK_INT >= 26 && !getContext().getPackageManager().canRequestPackageInstalls()) {
            Intent i = new Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES, Uri.parse("package:" + getContext().getPackageName()));
            i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            getContext().startActivity(i);
            call.reject("Потрібен дозвіл", "permission");
            return;
        }
        new Thread(() -> {
            try {
                File f = new File(getContext().getCacheDir(), "onovlennya.apk");
                HttpURLConnection c = open(url);
                if (c.getResponseCode() != 200) { call.reject("GitHub відповів " + c.getResponseCode()); return; }
                done = 0;
                total = c.getContentLengthLong();
                try (InputStream in = c.getInputStream(); OutputStream out = new FileOutputStream(f)) {
                    byte[] buf = new byte[65536];
                    for (int n; (n = in.read(buf)) > 0; ) { out.write(buf, 0, n); done += n; }
                }
                Uri uri = FileProvider.getUriForFile(getContext(), getContext().getPackageName() + ".fileprovider", f);
                Intent i = new Intent(Intent.ACTION_VIEW);
                i.setDataAndType(uri, "application/vnd.android.package-archive");
                i.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_ACTIVITY_NEW_TASK);
                getContext().startActivity(i);
                call.resolve();
            } catch (Exception e) {
                call.reject("Не вдалося завантажити оновлення", e);
            }
        }).start();
    }
}
