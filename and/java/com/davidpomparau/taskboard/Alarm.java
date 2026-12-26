package com.davidpomparau.taskboard;
import android.app.*; import android.content.*; import android.os.Build; import org.json.*;
// The phone keeps the reminders: they arrive with the app closed and without internet
public class Alarm extends BroadcastReceiver {
  static PendingIntent pi(Context c, int n, JSONObject o) { Intent i = new Intent(c, Alarm.class); if (o != null) i.putExtra("id", o.optString("id")).putExtra("t", o.optString("t")).putExtra("b", o.optString("b")); return PendingIntent.getBroadcast(c, n, i, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE); }
  static synchronized void set(Context c, String j) {
    SharedPreferences p = c.getSharedPreferences("tb", 0); AlarmManager m = c.getSystemService(AlarmManager.class); int old = p.getInt("n", 0);
    try { JSONArray a = new JSONArray(j); for (int i = 0; i < Math.max(old, a.length()); i++) { if (i >= a.length()) { m.cancel(pi(c, i, null)); continue; } JSONObject o = a.getJSONObject(i); long at = o.getLong("at"); PendingIntent x = pi(c, i, o); if (at < System.currentTimeMillis() - 86400000L) { m.cancel(x); continue; }
        try { if (Build.VERSION.SDK_INT < 31 || m.canScheduleExactAlarms()) m.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, x); else m.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, x); } catch (SecurityException e) { m.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, x); } }
      p.edit().putString("list", j).putInt("n", a.length()).apply(); } catch (JSONException e) {} }
  static void show(Context c, String id, String t, String b) { Intent i = new Intent(c, Main.class).putExtra("open", id).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK); int n = id.hashCode(); NotificationManager m = c.getSystemService(NotificationManager.class); m.createNotificationChannel(new NotificationChannel("r", "TaskBoard", NotificationManager.IMPORTANCE_HIGH));
    m.notify(n, new Notification.Builder(c, "r").setSmallIcon(R.drawable.tick).setContentTitle(t).setContentText(b).setAutoCancel(true).setContentIntent(PendingIntent.getActivity(c, n, i, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE)).build()); }
  @Override public void onReceive(Context c, Intent i) { String id = i.getStringExtra("id"), t = i.getStringExtra("t"); if (id == null || t == null) return; show(c, id, t, i.getStringExtra("b"));
    SharedPreferences p = c.getSharedPreferences("tb", 0); try { JSONArray a = new JSONArray(p.getString("list", "[]")), o = new JSONArray(); long now = System.currentTimeMillis(); for (int k = 0; k < a.length(); k++) if (a.getJSONObject(k).getLong("at") > now) o.put(a.getJSONObject(k)); p.edit().putString("list", o.toString()).apply(); } catch (JSONException e) {} }
}
