package com.sdanabenlong8.oxford5000;

import android.os.Bundle;
import android.webkit.WebView;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    private static final String BACK_JS =
        "(function(){try{" +
        "if(typeof isInnerView==='function' && isInnerView()){" +
        "if(typeof exitToHome==='function'){exitToHome();return true;}" +
        "}" +
        "var panels=document.querySelectorAll('.tool-card:not([hidden])');" +
        "if(panels.length && typeof hideToolPanels==='function'){hideToolPanels();return true;}" +
        "}catch(e){}return false;})()";

    @Override
    public void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        // 固定 WebView 文字缩放为 100%，避免手机系统大字体把页面撑破
        WebView webView = getBridge() != null ? getBridge().getWebView() : null;
        if (webView != null) {
            webView.getSettings().setTextZoom(100);
        }
    }

    @Override
    public void onBackPressed() {
        WebView webView = getBridge() != null ? getBridge().getWebView() : null;
        if (webView == null) {
            super.onBackPressed();
            return;
        }
        webView.evaluateJavascript(BACK_JS, handled -> {
            if (!"true".equals(handled)) {
                MainActivity.super.onBackPressed();
            }
        });
    }
}