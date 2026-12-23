import com.taraf.store.UrlPolicy;
public final class UrlPolicyTest {
  public static void main(String[] args) {
    String origin="https://taraf-store.onrender.com";
    check(UrlPolicy.isInternal(origin+"/",origin));
    check(UrlPolicy.isInternal(origin+"/index.html#collections",origin));
    check(!UrlPolicy.isInternal("http://taraf-store.onrender.com",origin));
    check(!UrlPolicy.isInternal("https://taraf-store.onrender.com.evil.example/",origin));
    check(!UrlPolicy.isInternal("https://user@taraf-store.onrender.com/",origin));
    check(!UrlPolicy.isInternal(origin+":8443/",origin));
    check(!UrlPolicy.isInternal("javascript:alert(1)",origin));
    check(UrlPolicy.isExternal("https://wa.me/966552997869?text=test"));
    check(!UrlPolicy.isExternal("https://wa.me.evil.example/966552997869"));
    check(!UrlPolicy.isExternal("https://wa.me/19999999999"));
    check(UrlPolicy.isExternal("tel:+966552997869"));
    check(UrlPolicy.isExternal("mailto:info@tarafalkhuyut.com"));
    check(!UrlPolicy.isExternal("intent://evil"));
    check(UrlPolicy.assetPath("/").equals("index.html"));
    check(UrlPolicy.assetPath("/assets/office.webp").equals("assets/office.webp"));
    check(UrlPolicy.assetPath("/../secret")==null);
    check(UrlPolicy.assetPath("/%2e%2e/secret")==null);
    check(UrlPolicy.assetPath("/downloads/taraf-store-preview.apk")==null);
    System.out.println("18 Android URL policy checks passed");
  }
  private static void check(boolean result) { if(!result)throw new AssertionError("URL policy assertion failed"); }
}
