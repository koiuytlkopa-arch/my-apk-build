package app.myappx1rche2j;

import android.app.Activity;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.webkit.*;
import java.io.*;
import android.webkit.MimeTypeMap;

public class MainActivity extends Activity {
    private WebView web;
    private ValueCallback<Uri[]> picker;
    private PermissionRequest pendingReq;
    private GeolocationPermissions.Callback geoCb;
    private String geoOrigin;
    private int retries = 0;

    private static final String ENTRY = "apk-builder-pro-v3.3_(4).html";
    private WebResourceResponse asset(String p) throws IOException {
        InputStream in = getAssets().open("www" + p);
        String ext = MimeTypeMap.getFileExtensionFromUrl(p);
        String mime = MimeTypeMap.getSingleton().getMimeTypeFromExtension(ext);
        if ("mjs".equals(ext)) mime = "text/javascript";
        if ("wasm".equals(ext)) mime = "application/wasm";
        if (mime == null) mime = "application/octet-stream";
        return new WebResourceResponse(mime, "UTF-8", in);
    }

    @Override protected void onCreate(Bundle b) {
        super.onCreate(b);
        web = new WebView(this);
        setContentView(web);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        web.setWebViewClient(new WebViewClient() {
            @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
                Uri u = r.getUrl();
                if (!"app.local".equals(u.getHost())) return null;
                String p = u.getPath();
                if (p == null || p.equals("/")) p = "/" + ENTRY;
                try { return asset(p); } catch (IOException e) {
                    try { if (!p.contains(".")) return asset("/" + ENTRY); } catch (IOException e2) { }
                    return new WebResourceResponse("text/plain", "UTF-8", 404, "Not Found", null, new ByteArrayInputStream(new byte[0]));
                }
            }
        });
        web.setWebChromeClient(new WebChromeClient() {
            @Override public void onPermissionRequest(final PermissionRequest r) {
                runOnUiThread(() -> {
                    java.util.ArrayList<String> need = new java.util.ArrayList<>();
                    for (String res : r.getResources()) {
                        String perm = PermissionRequest.RESOURCE_VIDEO_CAPTURE.equals(res) ? android.Manifest.permission.CAMERA
                                : PermissionRequest.RESOURCE_AUDIO_CAPTURE.equals(res) ? android.Manifest.permission.RECORD_AUDIO : null;
                        if (perm != null && android.os.Build.VERSION.SDK_INT >= 23
                                && checkSelfPermission(perm) != android.content.pm.PackageManager.PERMISSION_GRANTED) need.add(perm);
                    }
                    if (need.isEmpty()) { r.grant(r.getResources()); return; }
                    pendingReq = r;
                    requestPermissions(need.toArray(new String[0]), 9);
                });
            }
            @Override public void onGeolocationPermissionsShowPrompt(String origin, GeolocationPermissions.Callback cb) {
                if (android.os.Build.VERSION.SDK_INT >= 23
                        && checkSelfPermission(android.Manifest.permission.ACCESS_FINE_LOCATION) != android.content.pm.PackageManager.PERMISSION_GRANTED
                        && checkSelfPermission(android.Manifest.permission.ACCESS_COARSE_LOCATION) != android.content.pm.PackageManager.PERMISSION_GRANTED) {
                    if (geoCb != null) geoCb.invoke(geoOrigin, false, false);
                    geoCb = cb; geoOrigin = origin;
                    requestPermissions(new String[]{android.Manifest.permission.ACCESS_FINE_LOCATION, android.Manifest.permission.ACCESS_COARSE_LOCATION}, 10);
                } else cb.invoke(origin, true, false);
            }
            @Override public boolean onJsAlert(WebView w, String url, String msg, final JsResult r) {
                new android.app.AlertDialog.Builder(MainActivity.this).setMessage(msg)
                        .setPositiveButton(android.R.string.ok, (d, k) -> r.confirm()).setOnCancelListener(d -> r.cancel()).show();
                return true;
            }
            @Override public boolean onJsConfirm(WebView w, String url, String msg, final JsResult r) {
                new android.app.AlertDialog.Builder(MainActivity.this).setMessage(msg)
                        .setPositiveButton(android.R.string.ok, (d, k) -> r.confirm())
                        .setNegativeButton(android.R.string.cancel, (d, k) -> r.cancel()).setOnCancelListener(d -> r.cancel()).show();
                return true;
            }
            @Override public boolean onShowFileChooser(WebView w, ValueCallback<Uri[]> cb, FileChooserParams p) {
                if (picker != null) picker.onReceiveValue(null);
                picker = cb;
                Intent i = new Intent(Intent.ACTION_GET_CONTENT).addCategory(Intent.CATEGORY_OPENABLE)
                        .setType("*/*").putExtra(Intent.EXTRA_ALLOW_MULTIPLE, true);
                startActivityForResult(i, 1);
                return true;
            }
        });
        web.setDownloadListener((url, ua, cd, mime, len) -> {
            try { startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(url))); } catch (Exception e) { }
        });
        web.loadUrl("https://app.local/" + ENTRY);
    }

    @Override public void onRequestPermissionsResult(int code, String[] perms, int[] results) {
        super.onRequestPermissionsResult(code, perms, results);
        if (code == 10) {
            boolean any = false;
            for (int g : results) if (g == android.content.pm.PackageManager.PERMISSION_GRANTED) any = true;
            if (geoCb != null) geoCb.invoke(geoOrigin, any, false);
            geoCb = null; geoOrigin = null;
            return;
        }
        if (code != 9 || pendingReq == null) return;
        boolean ok = results.length > 0;
        for (int g : results) if (g != android.content.pm.PackageManager.PERMISSION_GRANTED) ok = false;
        if (ok) pendingReq.grant(pendingReq.getResources()); else pendingReq.deny();
        pendingReq = null;
    }

    @Override protected void onActivityResult(int req, int res, Intent d) {
        if (req != 1 || picker == null) return;
        Uri[] out = null;
        if (res == RESULT_OK && d != null) {
            if (d.getClipData() != null) {
                out = new Uri[d.getClipData().getItemCount()];
                for (int k = 0; k < out.length; k++) out[k] = d.getClipData().getItemAt(k).getUri();
            } else if (d.getData() != null) out = new Uri[]{d.getData()};
        }
        picker.onReceiveValue(out);
        picker = null;
    }

    @Override public void onBackPressed() { if (web.canGoBack()) web.goBack(); else super.onBackPressed(); }
}
