package at.jadetable.mahjong;

import android.app.Activity;
import android.os.Build;
import android.os.Bundle;
import android.view.View;
import android.view.ViewGroup;
import android.view.WindowManager;
import android.webkit.ValueCallback;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

/** Offline landscape host for the bundled game. No native JS interface or network access. */
@SuppressWarnings("deprecation")
public final class GameActivity extends Activity {
    private static final String GAME = "file:///android_asset/index.html";
    private WebView board;

    private void fullscreen() {
        getWindow().getDecorView().setSystemUiVisibility(
                View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY |
                View.SYSTEM_UI_FLAG_FULLSCREEN |
                View.SYSTEM_UI_FLAG_HIDE_NAVIGATION |
                View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION |
                View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN |
                View.SYSTEM_UI_FLAG_LAYOUT_STABLE);
    }

    @Override public void onCreate(Bundle saved) {
        super.onCreate(saved);
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
            WindowManager.LayoutParams params = getWindow().getAttributes();
            params.layoutInDisplayCutoutMode =
                    WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_NEVER;
            getWindow().setAttributes(params);
        }
        fullscreen();
        board = new WebView(this);
        board.setBackgroundColor(0xff082f29);
        board.setHorizontalScrollBarEnabled(false);
        board.setVerticalScrollBarEnabled(false);
        board.setOverScrollMode(View.OVER_SCROLL_NEVER);
        WebSettings settings = board.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setBlockNetworkLoads(true);
        settings.setAllowContentAccess(false);
        // Package assets remain available even with arbitrary local file reads disabled.
        settings.setAllowFileAccess(false);
        settings.setAllowFileAccessFromFileURLs(false);
        settings.setAllowUniversalAccessFromFileURLs(false);
        settings.setSupportZoom(false);
        settings.setTextZoom(100);
        // The layout unit is one percent of the landscape viewport height.
        settings.setMinimumFontSize(1);
        settings.setMinimumLogicalFontSize(1);
        board.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest request) {
                return !GAME.equals(request.getUrl().toString());
            }
        });
        setContentView(board);
        board.loadUrl(GAME);
    }

    @Override public void onWindowFocusChanged(boolean focused) {
        super.onWindowFocusChanged(focused);
        if (focused) fullscreen();
    }

    @Override public void onBackPressed() {
        board.evaluateJavascript("window.goBack ? window.goBack() : false", new ValueCallback<String>() {
            @Override public void onReceiveValue(String result) {
                if ("false".equals(result) && !isFinishing() && !isDestroyed()) moveTaskToBack(true);
            }
        });
    }

    @Override protected void onPause() {
        board.onPause();
        board.pauseTimers();
        super.onPause();
    }

    @Override protected void onResume() {
        super.onResume();
        board.resumeTimers();
        board.onResume();
        fullscreen();
    }

    @Override protected void onDestroy() {
        if (board.getParent() instanceof ViewGroup) {
            ((ViewGroup) board.getParent()).removeView(board);
        }
        board.destroy();
        board = null;
        super.onDestroy();
    }
}
