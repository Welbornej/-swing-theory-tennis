package app.swingtheory.store;

import com.android.billingclient.api.AcknowledgePurchaseParams;
import com.android.billingclient.api.BillingClient;
import com.android.billingclient.api.BillingClientStateListener;
import com.android.billingclient.api.BillingFlowParams;
import com.android.billingclient.api.BillingResult;
import com.android.billingclient.api.PendingPurchasesParams;
import com.android.billingclient.api.ProductDetails;
import com.android.billingclient.api.Purchase;
import com.android.billingclient.api.QueryProductDetailsParams;
import com.android.billingclient.api.QueryPurchasesParams;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.google.android.play.core.review.ReviewManager;
import com.google.android.play.core.review.ReviewManagerFactory;
import java.util.Collections;
import java.util.List;

// The game sells one thing: the full game, once. Google Play keeps the record.
@CapacitorPlugin(name = "Store")
public class StorePlugin extends Plugin {

    private interface Found { void done(ProductDetails product); }
    private interface Owned { void done(boolean owned, boolean pending); }

    private BillingClient billing;
    private PluginCall buying;

    @Override
    public void load() {
        billing = BillingClient.newBuilder(getContext())
            .setListener(this::bought)
            .enablePendingPurchases(PendingPurchasesParams.newBuilder().enableOneTimeProducts().build())
            .enableAutoServiceReconnection()
            .build();
    }

    // opens the line to the store if it isn't open yet, then carries on either way
    private void ready(Runnable next) {
        if (billing.isReady()) { next.run(); return; }
        billing.startConnection(new BillingClientStateListener() {
            private boolean ran = false;
            @Override public void onBillingSetupFinished(BillingResult r) { if (!ran) { ran = true; next.run(); } }
            @Override public void onBillingServiceDisconnected() { if (!ran) { ran = true; next.run(); } }
        });
    }

    private void find(String id, Found then) {
        QueryProductDetailsParams.Product p = QueryProductDetailsParams.Product.newBuilder().setProductId(id).setProductType(BillingClient.ProductType.INAPP).build();
        billing.queryProductDetailsAsync(QueryProductDetailsParams.newBuilder().setProductList(Collections.singletonList(p)).build(), (r, result) -> {
            List<ProductDetails> list = result.getProductDetailsList();
            then.done(list.isEmpty() ? null : list.get(0));
        });
    }

    private void owned(String id, Owned then) {
        billing.queryPurchasesAsync(QueryPurchasesParams.newBuilder().setProductType(BillingClient.ProductType.INAPP).build(), (r, list) -> {
            boolean has = false, waiting = false;
            for (Purchase p : list) {
                if (!p.getProducts().contains(id)) continue;
                if (p.getPurchaseState() == Purchase.PurchaseState.PURCHASED) { has = true; accept(p); } else waiting = true;
            }
            then.done(has, waiting);
        });
    }

    // Google refunds a purchase after three days unless the app says it arrived
    private void accept(Purchase p) {
        if (!p.isAcknowledged()) billing.acknowledgePurchase(AcknowledgePurchaseParams.newBuilder().setPurchaseToken(p.getPurchaseToken()).build(), r -> {});
    }

    private void bought(BillingResult r, List<Purchase> list) {
        boolean has = false, waiting = false;
        if (list != null) for (Purchase p : list) {
            if (p.getPurchaseState() == Purchase.PurchaseState.PURCHASED) { has = true; accept(p); } else waiting = true;
        }
        JSObject out = new JSObject();
        out.put("owned", has || r.getResponseCode() == BillingClient.BillingResponseCode.ITEM_ALREADY_OWNED);
        out.put("pending", waiting);
        if (buying != null) { buying.resolve(out); buying = null; } else notifyListeners("changed", out);
    }

    @PluginMethod
    public void state(PluginCall call) {
        String id = call.getString("id", "");
        ready(() -> find(id, product -> owned(id, (has, waiting) -> {
            JSObject out = new JSObject();
            out.put("owned", has);
            out.put("founder", false);
            if (product != null && product.getOneTimePurchaseOfferDetails() != null) out.put("price", product.getOneTimePurchaseOfferDetails().getFormattedPrice());
            call.resolve(out);
        })));
    }

    @PluginMethod
    public void buy(PluginCall call) {
        ready(() -> find(call.getString("id", ""), product -> {
            if (product == null) { call.reject("The store didn't answer"); return; }
            BillingFlowParams.ProductDetailsParams p = BillingFlowParams.ProductDetailsParams.newBuilder().setProductDetails(product).build();
            buying = call;
            getActivity().runOnUiThread(() -> {
                BillingResult r = billing.launchBillingFlow(getActivity(), BillingFlowParams.newBuilder().setProductDetailsParamsList(Collections.singletonList(p)).build());
                if (r.getResponseCode() != BillingClient.BillingResponseCode.OK && buying != null) { buying.reject("The store didn't open"); buying = null; }
            });
        }));
    }

    @PluginMethod
    public void restore(PluginCall call) {
        ready(() -> owned(call.getString("id", ""), (has, waiting) -> {
            JSObject out = new JSObject();
            out.put("owned", has);
            out.put("founder", false);
            call.resolve(out);
        }));
    }

    @PluginMethod
    public void review(PluginCall call) {
        ReviewManager m = ReviewManagerFactory.create(getContext());
        m.requestReviewFlow().addOnCompleteListener(t -> {
            if (t.isSuccessful() && getActivity() != null) m.launchReviewFlow(getActivity(), t.getResult());
            call.resolve();
        });
    }
}
