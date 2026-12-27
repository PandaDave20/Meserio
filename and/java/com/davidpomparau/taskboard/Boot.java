package com.davidpomparau.taskboard;
import android.content.*;
public class Boot extends BroadcastReceiver { @Override public void onReceive(Context c, Intent i) { String a = i.getAction(); if (Intent.ACTION_BOOT_COMPLETED.equals(a) || Intent.ACTION_MY_PACKAGE_REPLACED.equals(a)) Alarm.set(c, c.getSharedPreferences("tb", 0).getString("list", "[]")); if (Intent.ACTION_MY_PACKAGE_REPLACED.equals(a)) Upd.after(c); } }
