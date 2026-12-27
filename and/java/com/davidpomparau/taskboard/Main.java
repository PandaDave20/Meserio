package com.davidpomparau.taskboard;
import android.app.*; import android.content.*; import android.content.pm.*; import android.graphics.Color; import android.net.Uri; import android.os.*; import android.speech.RecognizerIntent; import android.view.*; import android.webkit.*; import android.util.Base64;
import java.io.*; import java.util.*; import org.json.*;
public class Main extends Activity {
  static final String HOST = "appassets.androidplatform.net"; WebView w; ValueCallback<Uri[]> pick; String openId, saveText, wantIcon; boolean ready;
  static final Map<String, String> CT = new HashMap<>(); static { CT.put("html", "text/html"); CT.put("js", "text/javascript"); CT.put("css", "text/css"); CT.put("json", "application/json"); CT.put("png", "image/png"); CT.put("woff2", "font/woff2"); }
  @Override protected void onCreate(Bundle b) {
    super.onCreate(b); getSystemService(NotificationManager.class).cancel("upd".hashCode()); w = new WebView(this); setContentView(w); w.setBackgroundColor(Color.rgb(15, 18, 19)); WebSettings s = w.getSettings(); s.setJavaScriptEnabled(true); s.setDomStorageEnabled(true); s.setAllowFileAccess(false); s.setAllowContentAccess(false); s.setTextZoom(100);
    w.addJavascriptInterface(new Bridge(), "TBA");
    w.setWebViewClient(new WebViewClient() {
      @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) { Uri u = r.getUrl(); if (!HOST.equals(u.getHost())) return null; String p = u.getPath().replaceFirst("^/", ""); if (p.isEmpty()) p = "index.html";
        try { return new WebResourceResponse(CT.getOrDefault(p.substring(p.lastIndexOf('.') + 1), "application/octet-stream"), p.endsWith("png") || p.endsWith("woff2") ? null : "utf-8", getAssets().open(p)); } catch (Exception e) { return new WebResourceResponse("text/plain", "utf-8", 404, "Not found", new HashMap<>(), new ByteArrayInputStream(new byte[0])); } }
      @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) { if (HOST.equals(r.getUrl().getHost())) return false; web(r.getUrl().toString()); return true; }
      @Override public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) { ready = false; ((ViewGroup) v.getParent()).removeView(v); v.destroy(); recreate(); return true; }
    });
    w.setWebChromeClient(new WebChromeClient() {
      @Override public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> cb, FileChooserParams p) { if (pick != null) pick.onReceiveValue(null); pick = cb; Intent i = new Intent(Intent.ACTION_GET_CONTENT).addCategory(Intent.CATEGORY_OPENABLE).setType("*/*").putExtra(Intent.EXTRA_ALLOW_MULTIPLE, true); try { startActivityForResult(i, 1); } catch (Exception e) { pick = null; cb.onReceiveValue(null); return false; } return true; }
    });
    NotificationChannel c = new NotificationChannel("r", "Meserio", NotificationManager.IMPORTANCE_HIGH); getSystemService(NotificationManager.class).createNotificationChannel(c);
    openId = getIntent().getStringExtra("open"); shared(getIntent()); w.loadUrl("https://" + HOST + "/index.html");
  }
  void web(String u) { if (u.matches("(?i)^https?://.*")) try { startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(u))); } catch (Exception e) {} }
  void js(String s) { runOnUiThread(() -> w.evaluateJavascript(s, null)); }
  void open() { if (ready && share != null) { js("window.tbShare&&tbShare(" + JSONObject.quote(share) + ")"); share = null; } if (ready && openId != null && !openId.isEmpty()) { js("window.tbOpen&&tbOpen(" + JSONObject.quote(openId) + ")"); openId = null; } }
  @Override protected void onNewIntent(Intent i) { super.onNewIntent(i); getSystemService(NotificationManager.class).cancel("upd".hashCode()); openId = i.getStringExtra("open"); shared(i); open(); }
  // "Share" from the browser or another app
  String share; void shared(Intent i) { if (!Intent.ACTION_SEND.equals(i.getAction()) || (i.getFlags() & Intent.FLAG_ACTIVITY_LAUNCHED_FROM_HISTORY) != 0) return; String a = i.getStringExtra(Intent.EXTRA_SUBJECT), b = i.getStringExtra(Intent.EXTRA_TEXT); if (b == null) return; share = (a == null || b.contains(a) ? "" : a + " ") + b; if (share.length() > 4000) share = share.substring(0, 4000); i.setAction(Intent.ACTION_MAIN); }
  @Override public void onBackPressed() { w.evaluateJavascript("!!(window.tbBack&&tbBack())", r -> { if (!"true".equals(r)) moveTaskToBack(true); }); }
  // the icon changes when you leave the app, otherwise some phones close it
  @Override protected void onStop() { super.onStop(); if (wantIcon != null) { swap(this, wantIcon); wantIcon = null; } }
  static void swap(Context x, String k) { PackageManager m = x.getPackageManager(); String[] all = x.getString(R.string.jobs).split(","); if (k.isEmpty() || !Arrays.asList(all).contains(k)) k = "none"; ComponentName on = new ComponentName(x, "com.davidpomparau.taskboard.I_" + k); m.setComponentEnabledSetting(on, PackageManager.COMPONENT_ENABLED_STATE_ENABLED, PackageManager.DONT_KILL_APP);
    for (String a : all) if (!a.equals(k)) { ComponentName n = new ComponentName(x, "com.davidpomparau.taskboard.I_" + a); int s = m.getComponentEnabledSetting(n); if (s == PackageManager.COMPONENT_ENABLED_STATE_ENABLED || s == PackageManager.COMPONENT_ENABLED_STATE_DEFAULT && a.equals("none")) m.setComponentEnabledSetting(n, PackageManager.COMPONENT_ENABLED_STATE_DISABLED, PackageManager.DONT_KILL_APP); } }
  @Override protected void onActivityResult(int q, int r, Intent d) { super.onActivityResult(q, r, d);
    if (q == 4) js("window.tbUpd&&tbUpd('" + (Upd.may(this) ? "may" : "no") + "',0)");
    if (q == 1 && pick != null) { List<Uri> l = new ArrayList<>(); if (r == RESULT_OK && d != null) { if (d.getClipData() != null) for (int i = 0; i < d.getClipData().getItemCount(); i++) l.add(d.getClipData().getItemAt(i).getUri()); else if (d.getData() != null) l.add(d.getData()); } pick.onReceiveValue(l.isEmpty() ? null : l.toArray(new Uri[0])); pick = null; }
    if (q == 2) { ArrayList<String> x = r == RESULT_OK && d != null ? d.getStringArrayListExtra(RecognizerIntent.EXTRA_RESULTS) : null; if (x != null && !x.isEmpty()) js("tbSay(true," + JSONObject.quote(x.get(0)) + ")"); }
    if (q == 3 && r == RESULT_OK && d != null && saveText != null) { try (OutputStream o = getContentResolver().openOutputStream(d.getData())) { o.write(saveText.getBytes("UTF-8")); } catch (Exception e) {} saveText = null; } }
  class Bridge {
    @JavascriptInterface public boolean mayUpdate() { return Upd.may(Main.this); }
    @JavascriptInterface public void askUpdate() { runOnUiThread(() -> { Upd.at.m = new java.lang.ref.WeakReference<>(Main.this); Upd.ask(Main.this); }); }
    @JavascriptInterface public void update(String u, String sha, String t, String b) { if (u.startsWith("https://github.com/") && sha.matches("[0-9a-f]{64}")) Upd.run(Main.this, u, sha, t, b); else Upd.say("fail", 0); }
    @JavascriptInterface public void ready() { runOnUiThread(() -> { ready = true; Main.this.open(); }); }
    @JavascriptInterface public void open(String u) { runOnUiThread(() -> web(u)); }
    @JavascriptInterface public void share(String x) { runOnUiThread(() -> { try { startActivity(Intent.createChooser(new Intent(Intent.ACTION_SEND).setType("text/plain").putExtra(Intent.EXTRA_SUBJECT, "Meserio").putExtra(Intent.EXTRA_TEXT, x), null)); } catch (Exception e) {} }); }
    @JavascriptInterface public void askNotif() { if (Build.VERSION.SDK_INT >= 33) runOnUiThread(() -> requestPermissions(new String[]{"android.permission.POST_NOTIFICATIONS"}, 9)); }
    @JavascriptInterface public void notify(String t, String b, String id) { Alarm.show(Main.this, id, t, b); }
    @JavascriptInterface public void alarms(String j) { Alarm.set(Main.this, j); }
    @JavascriptInterface public void icon(String k) { runOnUiThread(() -> { SharedPreferences p = getSharedPreferences("tb", 0); if (!p.getString("icon", "").equals(k)) { p.edit().putString("icon", k).apply(); wantIcon = k; } }); }
    @JavascriptInterface public void bar(String c) { runOnUiThread(() -> { try { int v = Color.parseColor(c); Window x = getWindow(); x.setStatusBarColor(v); x.setNavigationBarColor(v); boolean light = Color.luminance(v) > .4; x.getDecorView().setSystemUiVisibility(light ? View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR | View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR : 0); } catch (Exception e) {} }); }
    @JavascriptInterface public void listen(String l) { runOnUiThread(() -> { try { startActivityForResult(new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH).putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM).putExtra(RecognizerIntent.EXTRA_LANGUAGE, l), 2); } catch (Exception e) { js("tbSay(false,'')"); } }); }
    @JavascriptInterface public void save(String n, String s, String ct) { runOnUiThread(() -> { try {
        if (ct.equals("text/calendar")) { File f = Files.put(Main.this, "Meserio.ics", s.getBytes("UTF-8")); view(f, ct); return; }
        saveText = s; startActivityForResult(new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType(ct).putExtra(Intent.EXTRA_TITLE, n), 3); } catch (Exception e) {} }); }
    @JavascriptInterface public void login(int n, String kind) { new Thread(() -> { int st = 200; String tx; try { Login.Open o = u -> runOnUiThread(() -> web(u)); switch (kind) { case "chatgpt": Keep.on(Main.this, "ChatGPT"); try { tx = Login.chatgpt(Main.this, o); } finally { Keep.off(Main.this); } break; case "openrouter": Keep.on(Main.this, "OpenRouter"); try { tx = Login.openrouter(o); } finally { Keep.off(Main.this); } break; case "out": tx = Login.out(Main.this) ? "ok" : "no"; break; default: tx = Login.st(Main.this).has("rt") ? "yes" : ""; } } catch (Exception e) { st = 400; String q = e.getMessage(); tx = q != null && q.matches("[a-z0-9 ]{2,30}") ? q : e.getClass().getSimpleName(); } js("tbHttp(" + n + "," + st + "," + JSONObject.quote(tx) + ")"); }).start(); }
    @JavascriptInterface public void http(int n, String url, String head, String a, String b64, String z) { new Thread(() -> { int st = 0; String tx = ""; java.net.HttpURLConnection c = null; try { if (url.startsWith("https://")) { c = (java.net.HttpURLConnection) new java.net.URL(url).openConnection(); c.setConnectTimeout(20000); c.setReadTimeout(180000); c.setInstanceFollowRedirects(false); JSONObject h = new JSONObject(head); for (Iterator<String> i = h.keys(); i.hasNext(); ) { String k = i.next(); String hv = h.getString(k); if (hv.equals("@chatgpt")) { if (!url.startsWith("https://api.openai.com/v1/")) throw new IOException(); String tk = Login.token(Main.this); if (tk == null) { js("tbHttp(" + n + ",401,'')"); return; } hv = "Bearer " + tk; } c.setRequestProperty(k, hv); }
          if (!a.isEmpty()) { c.setDoOutput(true); try (OutputStream o = c.getOutputStream()) { o.write(a.getBytes("UTF-8")); if (!b64.isEmpty()) o.write(Base64.decode(b64, 0)); o.write(z.getBytes("UTF-8")); } } st = c.getResponseCode(); InputStream s = st >= 400 ? c.getErrorStream() : c.getInputStream(); if (s != null) { ByteArrayOutputStream o = new ByteArrayOutputStream(); byte[] q = new byte[16384]; int r; while ((r = s.read(q)) > 0) o.write(q, 0, r); tx = o.toString("UTF-8"); } } } catch (Exception e) { st = 0; } finally { if (c != null) c.disconnect(); }
        js("tbHttp(" + n + "," + st + "," + JSONObject.quote(tx) + ")"); }).start(); }
    @JavascriptInterface public void openFile(String b64, String n, String ct) { runOnUiThread(() -> { try { view(Files.put(Main.this, n, Base64.decode(b64, 0)), ct); } catch (Exception e) {} }); }
  }
  void view(File f, String ct) { Uri u = new Uri.Builder().scheme("content").authority("com.davidpomparau.taskboard.files").appendPath(f.getName()).build(); startActivity(Intent.createChooser(new Intent(Intent.ACTION_VIEW).setDataAndType(u, ct).addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION), f.getName())); }
}
