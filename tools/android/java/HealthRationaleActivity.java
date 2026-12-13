package com.trenuvannya.app;

import android.app.Activity;
import android.content.Intent;
import android.graphics.Color;
import android.net.Uri;
import android.os.Bundle;
import android.webkit.WebResourceRequest;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;

/**
 * Екран пояснення дозволів Health Connect (обов’язковий для Google Play):
 * Health Connect відкриває його з вікна дозволів і зі списку «Дозволи застосунків»
 * (Android 13 і нижче — дія androidx.health.ACTION_SHOW_PERMISSIONS_RATIONALE,
 * Android 14+ — VIEW_PERMISSION_USAGE через activity-alias з дозволом START_VIEW_PERMISSION_USAGE; див. tools/android/setup.py).
 *
 * Показує вбудовану в застосунок політику конфіденційності (www/privacy.html → assets/public), розділ про Health Connect.
 * Без інтернету й без JavaScript; посилання назовні (GitHub Issues) відкриваються в браузері.
 */
public class HealthRationaleActivity extends Activity {
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        FrameLayout root = new FrameLayout(this);
        root.setFitsSystemWindows(true);   // не під рядком стану й системними кнопками
        root.setBackgroundColor(Color.rgb(6, 9, 13));
        WebView w = new WebView(this);
        w.getSettings().setJavaScriptEnabled(false);
        w.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest req) {
                Uri u = req.getUrl();
                if ("file".equals(u.getScheme())) return false;
                try {
                    startActivity(new Intent(Intent.ACTION_VIEW, u));
                } catch (Exception e) {
                    // немає браузера — лишаємось на сторінці
                }
                return true;
            }
        });
        root.addView(w, new FrameLayout.LayoutParams(FrameLayout.LayoutParams.MATCH_PARENT, FrameLayout.LayoutParams.MATCH_PARENT));
        setContentView(root);
        w.loadUrl("file:///android_asset/public/privacy.html#health");
    }
}
