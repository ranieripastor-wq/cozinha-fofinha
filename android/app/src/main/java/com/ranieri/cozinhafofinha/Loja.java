package com.ranieri.cozinhafofinha;

import android.app.Activity;
import android.webkit.JavascriptInterface;
import android.webkit.WebView;
import com.android.billingclient.api.*;
import java.util.Collections;
import java.util.List;

/**
 * Compra única "Cozinha completa" pela Google Play. O jogo chama window.Loja.comprar() e window.Loja.preco();
 * a Loja responde chamando lojaEstado(true|false) no jogo.
 * shortcut: a compra não é conferida num servidor (o app não tem servidor nem internet própria); se a pirataria
 * virar problema, conferir o token com a Google Play Developer API num servidor.
 */
final class Loja implements PurchasesUpdatedListener {
    static final String PRODUTO = "cozinha_completa";
    private final Activity activity;
    private final WebView web;
    private final BillingClient cliente;
    private volatile ProductDetails detalhes;

    Loja(Activity activity, WebView web) {
        this.activity = activity;
        this.web = web;
        cliente = BillingClient.newBuilder(activity)
            .setListener(this)
            .enablePendingPurchases(PendingPurchasesParams.newBuilder().enableOneTimeProducts().build())
            .enableAutoServiceReconnection()
            .build();
        cliente.startConnection(new BillingClientStateListener() {
            @Override public void onBillingSetupFinished(BillingResult r) {
                if (r.getResponseCode() != BillingClient.BillingResponseCode.OK) return;
                buscarProduto();
                conferirCompras();
            }
            @Override public void onBillingServiceDisconnected() { /* enableAutoServiceReconnection reconecta sozinho */ }
        });
    }

    private void buscarProduto() {
        QueryProductDetailsParams p = QueryProductDetailsParams.newBuilder().setProductList(Collections.singletonList(
            QueryProductDetailsParams.Product.newBuilder().setProductId(PRODUTO).setProductType(BillingClient.ProductType.INAPP).build())).build();
        cliente.queryProductDetailsAsync(p, (r, resultado) -> {
            if (r.getResponseCode() == BillingClient.BillingResponseCode.OK && !resultado.getProductDetailsList().isEmpty())
                detalhes = resultado.getProductDetailsList().get(0);
        });
    }

    /** Ao abrir o app: a compra continua valendo? (também pega compra feita em outro aparelho e reembolso) */
    void conferirCompras() {
        cliente.queryPurchasesAsync(QueryPurchasesParams.newBuilder().setProductType(BillingClient.ProductType.INAPP).build(), (r, compras) -> {
            if (r.getResponseCode() == BillingClient.BillingResponseCode.OK) tratar(compras, true);
        });
    }

    @Override public void onPurchasesUpdated(BillingResult r, List<Purchase> compras) {
        if (r.getResponseCode() == BillingClient.BillingResponseCode.OK && compras != null) tratar(compras, false);
        else if (r.getResponseCode() == BillingClient.BillingResponseCode.ITEM_ALREADY_OWNED) conferirCompras();
    }

    private void tratar(List<Purchase> compras, boolean listaCompleta) {
        boolean tem = false;
        for (Purchase c : compras) {
            if (!c.getProducts().contains(PRODUTO) || c.getPurchaseState() != Purchase.PurchaseState.PURCHASED) continue;
            tem = true;
            // sem confirmar em 3 dias, a Google devolve o dinheiro
            if (!c.isAcknowledged()) cliente.acknowledgePurchase(
                AcknowledgePurchaseParams.newBuilder().setPurchaseToken(c.getPurchaseToken()).build(), x -> {});
        }
        // só a lista completa (ao abrir) pode tirar a liberação; uma atualização sem a compra não diz nada
        if (tem || listaCompleta) avisar(tem);
    }

    private void avisar(boolean liberada) {
        activity.runOnUiThread(() -> web.evaluateJavascript("window.lojaEstado && lojaEstado(" + liberada + ")", null));
    }

    @JavascriptInterface public String preco() {
        ProductDetails d = detalhes;
        return d != null && d.getOneTimePurchaseOfferDetails() != null ? d.getOneTimePurchaseOfferDetails().getFormattedPrice() : "";
    }

    @JavascriptInterface public boolean comprar() {
        ProductDetails d = detalhes;
        if (d == null) { buscarProduto(); return false; }
        activity.runOnUiThread(() -> cliente.launchBillingFlow(activity, BillingFlowParams.newBuilder()
            .setProductDetailsParamsList(Collections.singletonList(
                BillingFlowParams.ProductDetailsParams.newBuilder().setProductDetails(d).build())).build()));
        return true;
    }

    void fechar() { cliente.endConnection(); }
}
