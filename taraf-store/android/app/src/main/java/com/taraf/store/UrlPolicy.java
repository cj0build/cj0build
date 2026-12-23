package com.taraf.store;
import java.net.URI;
import java.util.Arrays;
import java.util.HashSet;
import java.util.Set;
/** Allow only the configured HTTPS store and explicit business-contact destinations. */
public final class UrlPolicy {
  private static final Set<String> ASSETS = new HashSet<>(Arrays.asList(
    "index.html","styles.css","app.mjs","core.mjs","catalogue.mjs","manifest.webmanifest","sw.js",
    "assets/mark.svg","assets/icon-192.png","assets/icon-512.png","assets/office.webp","assets/hotel.webp","assets/heritage.webp"));
  private UrlPolicy() {}
  public static boolean isInternal(String value,String origin) {
    try {
      URI u=new URI(value), o=new URI(origin);
      return "https".equalsIgnoreCase(u.getScheme()) && u.getRawUserInfo()==null &&
        o.getHost()!=null && o.getHost().equalsIgnoreCase(u.getHost()) && (u.getPort()==-1 || u.getPort()==443);
    } catch(Exception ignored) { return false; }
  }
  public static boolean isExternal(String value) {
    if("tel:+966552997869".equals(value)||"mailto:info@tarafalkhuyut.com".equals(value))return true;
    try {
      URI u=new URI(value);
      return "https".equalsIgnoreCase(u.getScheme()) && "wa.me".equalsIgnoreCase(u.getHost()) &&
        u.getRawUserInfo()==null && (u.getPort()==-1||u.getPort()==443) && "/966552997869".equals(u.getPath());
    }catch(Exception ignored){return false;}
  }
  public static String assetPath(String path) {
    if(path==null)return null;
    if("/".equals(path)||path.isEmpty())return "index.html";
    String p=path.startsWith("/")?path.substring(1):path;
    return ASSETS.contains(p)?p:null;
  }
}
