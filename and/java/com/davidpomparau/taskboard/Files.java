package com.davidpomparau.taskboard;
import android.content.*; import android.database.*; import android.net.Uri; import android.os.ParcelFileDescriptor; import android.provider.OpenableColumns; import android.webkit.MimeTypeMap; import java.io.*;
public class Files extends ContentProvider {
  static File dir(Context c) { File d = new File(c.getCacheDir(), "open"); d.mkdirs(); return d; }
  static File put(Context c, String n, byte[] b) throws IOException { File f = new File(dir(c), n.replaceAll("[^\\p{L}\\p{N}._ -]", "_").replaceAll("^\\.+", "")); try (FileOutputStream o = new FileOutputStream(f)) { o.write(b); } return f; }
  File at(Uri u) { return new File(dir(getContext()), new File(u.getLastPathSegment()).getName()); }
  public boolean onCreate() { return true; }
  public ParcelFileDescriptor openFile(Uri u, String m) throws FileNotFoundException { return ParcelFileDescriptor.open(at(u), ParcelFileDescriptor.MODE_READ_ONLY); }
  public Cursor query(Uri u, String[] p, String s, String[] a, String o) { File f = at(u); MatrixCursor c = new MatrixCursor(new String[]{OpenableColumns.DISPLAY_NAME, OpenableColumns.SIZE}); c.addRow(new Object[]{f.getName(), f.length()}); return c; }
  public String getType(Uri u) { String n = at(u).getName(), e = n.substring(n.lastIndexOf('.') + 1).toLowerCase(); if (e.equals("ics")) return "text/calendar"; String t = MimeTypeMap.getSingleton().getMimeTypeFromExtension(e); return t == null ? "application/octet-stream" : t; }
  public Uri insert(Uri u, ContentValues v) { return null; } public int delete(Uri u, String s, String[] a) { return 0; } public int update(Uri u, ContentValues v, String s, String[] a) { return 0; }
}
