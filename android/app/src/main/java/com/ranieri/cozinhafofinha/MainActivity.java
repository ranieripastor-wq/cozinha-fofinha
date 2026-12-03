package com.ranieri.cozinhafofinha;

import android.app.Activity;
import android.app.AlertDialog;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.view.WindowInsets;
import android.webkit.*;
import android.widget.FrameLayout;
import androidx.webkit.WebViewAssetLoader;
import java.io.ByteArrayInputStream;
import java.util.Collections;

/** Casca da Cozinha Fofinha: o mesmo jogo do site, empacotado em assets/app. Não acessa a internet. */
public final class MainActivity extends Activity {
    private static long ultimaQueda; // static: o recreate() cria outra Activity
    private static final String ORIGIN = "appassets.androidplatform.net";
    private WebView web;
    private Loja loja;

    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        // Android 13+: com alvo 36 o onBackPressed não é mais chamado; o voltar passa por aqui.
        if (Build.VERSION.SDK_INT >= 33) getOnBackInvokedDispatcher().registerOnBackInvokedCallback(
            android.window.OnBackInvokedDispatcher.PRIORITY_DEFAULT, this::onBackPressed);
        FrameLayout root = new FrameLayout(this);
        root.setBackgroundColor(Color.rgb(243, 226, 210));
        web = new WebView(this);
        root.addView(web, new FrameLayout.LayoutParams(-1, -1));
        setContentView(root);
        if (Build.VERSION.SDK_INT >= 30) {
            getWindow().setDecorFitsSystemWindows(false);
            root.setOnApplyWindowInsetsListener((v, insets) -> {
                android.graphics.Insets safe = insets.getInsets(WindowInsets.Type.displayCutout() | WindowInsets.Type.systemBars());
                v.setPadding(safe.left, safe.top, safe.right, safe.bottom);
                return insets;
            });
        }
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setSupportMultipleWindows(false);
        WebView.setWebContentsDebuggingEnabled(BuildConfig.DEBUG);
        WebViewAssetLoader loader = new WebViewAssetLoader.Builder()
            .addPathHandler("/assets/", new WebViewAssetLoader.AssetsPathHandler(this)).build();
        web.setWebViewClient(new WebViewClient() {
            @Override public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                Uri u = request.getUrl();
                WebResourceResponse r = trusted(u) ? loader.shouldInterceptRequest(u) : null;
                return r != null ? r : new WebResourceResponse("text/plain", "UTF-8", 404, "Not Found", Collections.emptyMap(), new ByteArrayInputStream(new byte[0]));
            }
            @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                return !trusted(request.getUrl()); // nenhum link sai do jogo
            }
            // a tela do jogo caiu: recria uma vez; caiu de novo em seguida, fecha (evita ficar num ciclo)
            @Override public boolean onRenderProcessGone(WebView view, RenderProcessGoneDetail d) {
                long agora = android.os.SystemClock.elapsedRealtime();
                if (agora - ultimaQueda < 60_000) finish(); else recreate();
                ultimaQueda = agora; return true;
            }
        });
        loja = new Loja(this, web);
        web.addJavascriptInterface(loja, "Loja"); // só o jogo local roda aqui: nenhum link de fora carrega
        web.loadUrl("https://" + ORIGIN + "/assets/app/index.html");
    }

    private boolean trusted(Uri u) {
        return "https".equals(u.getScheme()) && ORIGIN.equals(u.getHost()) && u.getPath() != null && u.getPath().startsWith("/assets/app/");
    }

    @Override public void onBackPressed() {
        new AlertDialog.Builder(this).setMessage("Sair da Cozinha Fofinha?")
            .setPositiveButton("Sair", (d, w) -> finish()).setNegativeButton("Ficar", null).show();
    }
    @Override protected void onPause() { if (web != null) web.onPause(); super.onPause(); }
    @Override protected void onResume() { super.onResume(); if (web != null) web.onResume(); if (loja != null) loja.conferirCompras(); }
    @Override protected void onDestroy() { if (loja != null) loja.fechar(); if (web != null) { web.destroy(); web = null; } super.onDestroy(); }
}
