package com.taraf.store;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.graphics.Color;
import android.net.Uri;
import android.net.http.SslError;
import android.os.Bundle;
import android.view.Gravity;
import android.view.View;
import android.webkit.CookieManager;
import android.webkit.SslErrorHandler;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Button;
import android.widget.LinearLayout;
import android.widget.TextView;
import android.widget.Toast;
import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.util.HashMap;
import java.util.Map;

/** Small, dependency-free wrapper. It exposes no JavaScript-to-Java bridge. */
public final class MainActivity extends Activity {
  private WebView web;
  private LinearLayout offlineBar;
  private volatile boolean offlineMode=false;
  private String origin;

  @Override public void onCreate(Bundle state) {
    super.onCreate(state);
    origin=getString(R.string.store_origin);
    getWindow().setStatusBarColor(Color.rgb(16,62,50));
    getWindow().setNavigationBarColor(Color.rgb(16,62,50));
    LinearLayout layout=new LinearLayout(this);
    layout.setOrientation(LinearLayout.VERTICAL);
    layout.setBackgroundColor(Color.rgb(247,244,238));
    // Respect status/navigation-bar and display-cutout insets, including Android 15+.
    layout.setOnApplyWindowInsetsListener((v,insets)->{
      v.setPadding(insets.getSystemWindowInsetLeft(),insets.getSystemWindowInsetTop(),
        insets.getSystemWindowInsetRight(),insets.getSystemWindowInsetBottom());
      return insets;
    });
    offlineBar=new LinearLayout(this);
    offlineBar.setGravity(Gravity.CENTER_VERTICAL);
    offlineBar.setPadding(16,4,16,4);
    offlineBar.setBackgroundColor(Color.rgb(232,222,199));
    TextView notice=new TextView(this);
    notice.setText("نسخة محفوظة • Offline edition");
    notice.setTextColor(Color.rgb(16,62,50));
    notice.setTextSize(12);
    offlineBar.addView(notice,new LinearLayout.LayoutParams(0,LinearLayout.LayoutParams.WRAP_CONTENT,1));
    Button retry=new Button(this);
    retry.setText("إعادة المحاولة / Retry");
    retry.setTextSize(11);
    retry.setOnClickListener(v->{offlineMode=false;offlineBar.setVisibility(View.GONE);web.loadUrl(origin+"/");});
    offlineBar.addView(retry);
    offlineBar.setVisibility(View.GONE);
    layout.addView(offlineBar);
    web=new WebView(this);
    web.setBackgroundColor(Color.rgb(247,244,238));
    layout.addView(web,new LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT,0,1));
    setContentView(layout);
    layout.requestApplyInsets();
    WebSettings s=web.getSettings();
    s.setJavaScriptEnabled(true);
    s.setDomStorageEnabled(true);
    s.setAllowFileAccess(false);
    s.setAllowContentAccess(false);
    s.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
    s.setSafeBrowsingEnabled(true);
    s.setJavaScriptCanOpenWindowsAutomatically(false);
    s.setSupportMultipleWindows(false);
    s.setMediaPlaybackRequiresUserGesture(true);
    s.setUserAgentString(s.getUserAgentString()+" TarafAndroid/1.0");
    WebView.setWebContentsDebuggingEnabled(false);
    CookieManager.getInstance().setAcceptThirdPartyCookies(web,false);
    web.setWebViewClient(new WebViewClient(){
      @Override public boolean shouldOverrideUrlLoading(WebView view,WebResourceRequest request){
        String url=request.getUrl().toString();
        if(UrlPolicy.isInternal(url,origin))return false;
        if(request.isForMainFrame()&&UrlPolicy.isExternal(url))openExternal(url);
        return true;
      }
      @Override public WebResourceResponse shouldInterceptRequest(WebView view,WebResourceRequest request){
        if(!UrlPolicy.isInternal(request.getUrl().toString(),origin))return blocked();
        if(!offlineMode)return null;
        String path=UrlPolicy.assetPath(request.getUrl().getPath());
        if(path==null)return blocked();
        try {
          Map<String,String> headers=new HashMap<>();
          headers.put("Cache-Control","no-store");
          headers.put("X-Content-Type-Options","nosniff");
          return new WebResourceResponse(mime(path),"UTF-8",200,"OK",headers,getAssets().open("web/"+path));
        }catch(IOException ignored){return blocked();}
      }
      @Override public void onReceivedError(WebView view,WebResourceRequest request,WebResourceError error){
        if(request.isForMainFrame()&&UrlPolicy.isInternal(request.getUrl().toString(),origin))fallback();
      }
      @Override public void onReceivedHttpError(WebView view,WebResourceRequest request,WebResourceResponse response){
        if(request.isForMainFrame()&&response.getStatusCode()>=400&&UrlPolicy.isInternal(request.getUrl().toString(),origin))fallback();
      }
      @Override public void onReceivedSslError(WebView view,SslErrorHandler handler,SslError error){
        handler.cancel(); // Never bypass certificate validation.
        if(UrlPolicy.isInternal(error.getUrl(),origin))fallback();
      }
    });
    web.setDownloadListener((url,ua,disposition,type,length)->{
      if(UrlPolicy.isInternal(url,origin))openExternal(url);
    });
    web.loadUrl(origin+"/");
  }
  private void fallback(){
    if(offlineMode)return;
    runOnUiThread(()->{if(offlineMode)return;offlineMode=true;web.stopLoading();
      offlineBar.setVisibility(View.VISIBLE);web.loadUrl(origin+"/");});
  }
  private static WebResourceResponse blocked(){
    return new WebResourceResponse("text/plain","UTF-8",404,"Not Found",new HashMap<>(),
      new ByteArrayInputStream("Not available".getBytes(StandardCharsets.UTF_8)));
  }
  private static String mime(String p){
    if(p.endsWith(".html"))return "text/html";
    if(p.endsWith(".css"))return "text/css";
    if(p.endsWith(".mjs")||p.endsWith(".js"))return "application/javascript";
    if(p.endsWith(".svg"))return "image/svg+xml";
    if(p.endsWith(".png"))return "image/png";
    if(p.endsWith(".webp"))return "image/webp";
    if(p.endsWith(".webmanifest"))return "application/manifest+json";
    return "application/octet-stream";
  }
  private void openExternal(String url){
    try {
      String action=url.startsWith("tel:")?Intent.ACTION_DIAL:url.startsWith("mailto:")?Intent.ACTION_SENDTO:Intent.ACTION_VIEW;
      startActivity(new Intent(action,Uri.parse(url)));
    }catch(ActivityNotFoundException ignored){Toast.makeText(this,"لا يوجد تطبيق مناسب / No compatible app installed",Toast.LENGTH_LONG).show();}
  }
  @Override public void onBackPressed(){
    // Dismiss an HTML dialog before navigating backward or leaving the app.
    web.evaluateJavascript("(()=>{const d=document.querySelector('dialog[open]');if(d){d.close();return true;}return false;})()",result->{
      if(!"true".equals(result)){if(web.canGoBack())web.goBack();else finish();}
    });
  }
  @Override protected void onPause(){if(web!=null)web.onPause();super.onPause();}
  @Override protected void onResume(){super.onResume();if(web!=null)web.onResume();}
  @Override protected void onDestroy(){if(web!=null){web.stopLoading();web.destroy();}super.onDestroy();}
}
