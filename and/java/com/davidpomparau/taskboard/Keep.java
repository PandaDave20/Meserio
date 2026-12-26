package com.davidpomparau.taskboard;
import android.app.*; import android.content.*; import android.content.pm.ServiceInfo; import android.os.*;
// Cât omul e în browser la conectare, ține aplicația trează, altfel telefonul o oprește și răspunsul se pierde
public class Keep extends Service {
  static volatile int gen;
  static void on(Context c, String n) { gen++; try { c.startForegroundService(new Intent(c, Keep.class).putExtra("n", n)); } catch (Exception e) {} }
  // oprit puțin mai târziu: Android închide aplicația dacă serviciul e oprit înainte să apuce să pornească
  static void off(Context c) { int g = gen; new Handler(Looper.getMainLooper()).postDelayed(() -> { if (g == gen) try { c.stopService(new Intent(c, Keep.class)); } catch (Exception e) {} }, 4000); }
  @Override public IBinder onBind(Intent i) { return null; }
  @Override public int onStartCommand(Intent i, int f, int id) { NotificationManager m = getSystemService(NotificationManager.class); m.createNotificationChannel(new NotificationChannel("k", "Login", NotificationManager.IMPORTANCE_LOW));
    Notification n = new Notification.Builder(this, "k").setSmallIcon(R.drawable.tick).setContentTitle("TaskBoard").setContentText((i == null ? "" : i.getStringExtra("n")) + " \u2026").setContentIntent(PendingIntent.getActivity(this, 7, new Intent(this, Main.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK), PendingIntent.FLAG_IMMUTABLE)).build();
    try { if (Build.VERSION.SDK_INT >= 29) startForeground(7, n, ServiceInfo.FOREGROUND_SERVICE_TYPE_DATA_SYNC); else startForeground(7, n); } catch (Exception e) { try { startForeground(7, n); } catch (Exception x) {} stopSelf(); } return START_NOT_STICKY; }
  @Override public void onTimeout(int id, int type) { stopSelf(); }
}
