package com.jamtech.fit;
import android.app.Activity;
import android.content.Intent;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.view.WindowInsets;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.util.Collections;
/** Offline-first shell. No JavaScript bridge or arbitrary-file access. */
public final class MainActivity extends Activity {
 private static final String HOST="appassets.androidplatform.net";
 private WebView web;
 @Override public void onCreate(Bundle saved){
  super.onCreate(saved);
  getWindow().setStatusBarColor(Color.rgb(12,12,16));getWindow().setNavigationBarColor(Color.rgb(12,12,16));
  web=new WebView(this);web.setBackgroundColor(Color.rgb(12,12,16));
  WebSettings s=web.getSettings();s.setJavaScriptEnabled(true);s.setDomStorageEnabled(true);s.setAllowFileAccess(false);s.setAllowContentAccess(false);s.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);s.setSafeBrowsingEnabled(true);s.setJavaScriptCanOpenWindowsAutomatically(false);s.setSupportMultipleWindows(false);
  web.setWebViewClient(new WebViewClient(){
   @Override public WebResourceResponse shouldInterceptRequest(WebView view,WebResourceRequest request){
    Uri u=request.getUrl();if(!"https".equals(u.getScheme())||!HOST.equals(u.getHost()))return error(403,"Forbidden");
    String p=u.getPath();if(p==null||"/".equals(p))p="/index.html";
    if(p.contains("..")||!p.matches("/[A-Za-z0-9_./-]+"))return error(403,"Forbidden");
    try{String mime=p.endsWith(".html")?"text/html":p.endsWith(".css")?"text/css":(p.endsWith(".js")||p.endsWith(".mjs"))?"text/javascript":p.endsWith(".svg")?"image/svg+xml":p.endsWith(".png")?"image/png":p.endsWith(".gif")?"image/gif":p.endsWith(".webmanifest")?"application/manifest+json":"application/octet-stream";
     return new WebResourceResponse(mime,"UTF-8",200,"OK",Collections.singletonMap("X-Content-Type-Options","nosniff"),getAssets().open(p.substring(1)));
    }catch(IOException e){return error(404,"Not Found");}
   }
   @Override public boolean shouldOverrideUrlLoading(WebView view,WebResourceRequest request){Uri u=request.getUrl();if("https".equals(u.getScheme())&&HOST.equals(u.getHost()))return false;if(request.isForMainFrame()&&"https".equals(u.getScheme()))try{startActivity(new Intent(Intent.ACTION_VIEW,u));}catch(RuntimeException ignored){}return true;}
  });
  setContentView(web);
  if(Build.VERSION.SDK_INT>=30){getWindow().setDecorFitsSystemWindows(false);web.setOnApplyWindowInsetsListener(new android.view.View.OnApplyWindowInsetsListener(){@Override public WindowInsets onApplyWindowInsets(android.view.View v,WindowInsets insets){android.graphics.Insets bars=insets.getInsets(WindowInsets.Type.systemBars()|WindowInsets.Type.displayCutout());v.setPadding(bars.left,bars.top,bars.right,bars.bottom);return insets;}});}
  if(saved==null||web.restoreState(saved)==null)web.loadUrl("https://"+HOST+"/index.html");
 }
 private WebResourceResponse error(int code,String reason){return new WebResourceResponse("text/plain","UTF-8",code,reason,Collections.emptyMap(),new ByteArrayInputStream(reason.getBytes(java.nio.charset.StandardCharsets.UTF_8)));}
 @Override protected void onSaveInstanceState(Bundle out){super.onSaveInstanceState(out);web.saveState(out);}
 @Override protected void onPause(){web.onPause();super.onPause();}
 @Override protected void onResume(){super.onResume();if(web!=null)web.onResume();}
 @Override public void onBackPressed(){if(web.canGoBack())web.goBack();else super.onBackPressed();}
 @Override protected void onDestroy(){if(web!=null){web.destroy();web=null;}super.onDestroy();}
}
