package com.sdanabenlong8.oxford5000;

import android.os.Bundle;
import android.webkit.JavascriptInterface;
import android.webkit.WebView;
import androidx.activity.OnBackPressedCallback;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    private static final String BACK_JS =
        "(function(){try{" +
        "if(typeof window.oxGoBack==='function'){return !!window.oxGoBack();}" +
        "if(typeof isInnerView==='function' && isInnerView()){" +
        "if(typeof exitToHome==='function'){exitToHome();return true;}" +
        "}" +
        "var panels=document.querySelectorAll('.tool-card:not([hidden])');" +
        "if(panels.length && typeof hideToolPanels==='function'){hideToolPanels();return true;}" +
        "}catch(e){}return false;})()";

    private static final String SYNC_BACK_JS =
        "(function(){try{if(typeof window.oxSyncNativeBack==='function'){window.oxSyncNativeBack();}}catch(e){}})()";

    private final OnBackPressedCallback backCallback = new OnBackPressedCallback(false) {
        @Override
        public void handleOnBackPressed() {
            WebView webView = getBridge() != null ? getBridge().getWebView() : null;
            if (webView == null) {
                setEnabled(false);
                getOnBackPressedDispatcher().onBackPressed();
                return;
            }
            webView.evaluateJavascript(BACK_JS, handled -> {
                if (!"true".equals(handled)) {
                    setEnabled(false);
                    getOnBackPressedDispatcher().onBackPressed();
                }
            });
        }
    };

    private class NavBridge {
        @JavascriptInterface
        public void setCanGoBack(final boolean canGoBack) {
            runOnUiThread(() -> backCallback.setEnabled(canGoBack));
        }
    }

    @Override
    public void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        getOnBackPressedDispatcher().addCallback(this, backCallback);
        WebView webView = getBridge() != null ? getBridge().getWebView() : null;
        if (webView != null) {
            // 固定 WebView 文字缩放为 100%，避免手机系统大字体把页面撑破
            webView.getSettings().setTextZoom(100);
            webView.addJavascriptInterface(new NavBridge(), "OxNav");
        }
    }

    @Override
    public void onResume() {
        super.onResume();
        WebView webView = getBridge() != null ? getBridge().getWebView() : null;
        if (webView != null) {
            webView.evaluateJavascript(SYNC_BACK_JS, null);
        }
    }
}
