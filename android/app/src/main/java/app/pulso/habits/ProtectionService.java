package app.pulso.habits;


import android.content.Context;
import android.graphics.Color;
import android.graphics.Typeface;
import android.graphics.drawable.GradientDrawable;
import android.os.Handler;
import android.os.Looper;
import android.os.SystemClock;
import android.view.Gravity;
import android.view.View;
import android.view.WindowManager;

import android.widget.*;
import org.json.*;
import java.time.LocalDate;
import java.util.UUID;

public class ProtectionService extends android.app.Service {
    public static volatile ProtectionService instance;
    private final Handler handler = new Handler(Looper.getMainLooper());
    private WindowManager windows;
    private View overlay;
    private TextView countdown, subtitle;
    private Button enter;
    private Button closeButton;
    private ProgressBar progress;
    private final PhraseLibrary phrases = new PhraseLibrary();
    private String foreground = "", blocked = "";
    private long deadline = 0;
    private int queries = 0;
    private JSONObject cachedConfig = new JSONObject();
    private String lastError = "";
    private java.util.Map<String,String> selectableApps = new java.util.HashMap<>();
    public String diagnostics() {
        JSONObject data = new JSONObject();
        try { data.put("queries",queries); data.put("foreground",foreground); data.put("blocked",blocked); data.put("overlay",overlay != null); data.put("error",lastError); data.put("remaining",deadline == 0 ? 60 : Math.max(0,(deadline-SystemClock.elapsedRealtime()+999)/1000));
            if (overlay != null) { data.put("enterEnabled",enter.isEnabled()); data.put("enterText",enter.getText().toString()); data.put("enterBounds",bounds(enter)); data.put("closeBounds",bounds(closeButton)); }
        } catch (Exception ignored) {} return data.toString();
    }
    private JSONArray bounds(View view) { int[] xy = new int[2]; view.getLocationOnScreen(xy); return new JSONArray().put(xy[0]).put(xy[1]).put(xy[0]+view.getWidth()).put(xy[1]+view.getHeight()); }
    private int BLUE = 0xff1259df, INK = 0xff14213b, MUTED = 0xff52617a;
    private final java.util.concurrent.ExecutorService reader = java.util.concurrent.Executors.newSingleThreadExecutor();
    private boolean reading;
    private int generation;
    private volatile boolean destroyed;
    private long cursor;
    @Override public android.os.IBinder onBind(android.content.Intent intent) { return null; }
    @Override public void onCreate() {
        super.onCreate(); instance=this; windows=(WindowManager)getSystemService(WINDOW_SERVICE);
        android.app.NotificationManager nm=getSystemService(android.app.NotificationManager.class);
        nm.createNotificationChannel(new android.app.NotificationChannel("focus","Sesión de enfoque",android.app.NotificationManager.IMPORTANCE_LOW));
        android.app.PendingIntent open=android.app.PendingIntent.getActivity(this,0,new android.content.Intent(this,MainActivity.class),android.app.PendingIntent.FLAG_IMMUTABLE);
        startForeground(1,new android.app.Notification.Builder(this,"focus").setSmallIcon(app.pulso.habits.R.drawable.ic_pulso).setContentTitle("Pulso · Enfoque activo").setContentText("Toca para terminar la sesión").setContentIntent(open).setOngoing(true).build());
        cursor=System.currentTimeMillis(); configurationChanged(); handler.post(tick);
    }
    @Override public int onStartCommand(android.content.Intent intent,int flags,int id) { configurationChanged(); return START_NOT_STICKY; }
    private void poll() {
        if (reading) return;
        reading=true; queries++;
        final int requestGeneration=generation;
        final long end=System.currentTimeMillis(), start=Math.max(cursor,end-5000);
        reader.execute(()->{
            String resumed=null;
            try {
                android.app.usage.UsageEvents events=getSystemService(android.app.usage.UsageStatsManager.class).queryEvents(start,end);
                android.app.usage.UsageEvents.Event e=new android.app.usage.UsageEvents.Event();
                while(events!=null && events.hasNextEvent()) { events.getNextEvent(e); if(e.getEventType()==1) resumed=e.getPackageName(); }
            } catch(Exception ignored) {}
            final String result=resumed;
            handler.post(()->{ reading=false; if(destroyed || requestGeneration!=generation)return; cursor=end; if(result!=null) { if(!result.equals(foreground))removeOverlay(); foreground=result; } });
        });
    }
    private JSONObject config() { return cachedConfig; }
    private boolean shouldProtect(String pkg) {
        if (!selectableApps.containsKey(pkg)) return false;
        String id = AppCatalog.id(pkg);
        JSONObject cfg = config(); long until = cfg.optLong("focusUntil",0);
        if (!cfg.optBoolean("enabled",false) || (until <= System.currentTimeMillis())) return false;
        JSONObject apps = cfg.optJSONObject("apps"); return apps != null && apps.optBoolean(id,false);
    }
    private boolean allowed(String pkg) {
        long remaining = getSharedPreferences("pulso",MODE_PRIVATE).getLong("allow-"+pkg,0) - SystemClock.elapsedRealtime();
        return remaining > 0 && remaining <= 300000;
    }
    public void configurationChanged() { try { cachedConfig=new JSONObject(getSharedPreferences("pulso",MODE_PRIVATE).getString("protection","{}")); } catch(Exception ex) { cachedConfig=new JSONObject(); } selectableApps = AppCatalog.selectable(this); if (overlay != null && !shouldProtect(blocked)) removeOverlay(); }
    private final Runnable tick = new Runnable() {
        @Override public void run() {
            if (!android.provider.Settings.canDrawOverlays(ProtectionService.this) || !UsageReader.permitted(ProtectionService.this) || !config().optBoolean("enabled",false) || config().optLong("focusUntil",0)<=System.currentTimeMillis()) { stopSelf(); return; }
            boolean awake=getSystemService(android.os.PowerManager.class).isInteractive() && !getSystemService(android.app.KeyguardManager.class).isKeyguardLocked();
            if(!awake) { generation++; removeOverlay(); foreground=""; cursor=System.currentTimeMillis(); handler.postDelayed(this,2000); return; }
            poll();
            if (overlay != null) {
                if (!shouldProtect(blocked)) removeOverlay();
                else if (deadline > 0) {
                    long seconds = Math.max(0,(deadline-SystemClock.elapsedRealtime()+999)/1000);
                    countdown.setText(String.format(java.util.Locale.ROOT,"%02d:%02d",seconds/60,seconds%60));
                    progress.setProgress((int)(60-seconds));
                    if (seconds == 0) { enter.setEnabled(true); enter.setAlpha(1f); enter.setText("Entrar durante 5 minutos"); subtitle.setText("El minuto ha pasado. Tú decides qué hacer con el siguiente."); }
                }
            } else if (shouldProtect(foreground) && !allowed(foreground)) showOverlay(foreground);
            handler.postDelayed(this,750);
        }
    };
    private void showOverlay(String pkg) {
        if (overlay != null || windows == null) return;
        blocked = pkg; deadline = 0;
        boolean dark = (getResources().getConfiguration().uiMode & android.content.res.Configuration.UI_MODE_NIGHT_MASK) == android.content.res.Configuration.UI_MODE_NIGHT_YES;
        BLUE = dark ? 0xff8db4ff : 0xff1259df;
        INK = dark ? 0xfff0f4ff : 0xff14213b;
        MUTED = dark ? 0xffb0bfd8 : 0xff52617a;
        int background = dark ? 0xff111a2b : Color.WHITE;
        String name = selectableApps.getOrDefault(pkg,pkg);
        LinearLayout root = new LinearLayout(this); root.setOrientation(LinearLayout.VERTICAL); root.setGravity(Gravity.CENTER); root.setPadding(dp(30),dp(38),dp(30),dp(30)); root.setBackgroundColor(background);
        ScrollView scroll = new ScrollView(this); scroll.setFillViewport(true); scroll.addView(root,new ScrollView.LayoutParams(-1,-1)); scroll.setBackgroundColor(background);
        TextView brand = text("pulso",28,BLUE,true); root.addView(brand,params(0,24));
        TextView label = text("ANTES DE ABRIR "+name.toUpperCase(java.util.Locale.ROOT),13,MUTED,true); label.setLetterSpacing(0); root.addView(label,params(0,18));
        root.addView(text("¿Esto te acerca\na lo que quieres?",32,INK,true),params(0,20));
        String tone = config().optString("tone","directo");
        String phrase = phrases.next(this,tone);
        root.addView(text(phrase,19,INK,false),params(0,18));
        countdown = text("01:00",64,BLUE,true); countdown.setVisibility(View.GONE); root.addView(countdown,params(6,5));
        progress = new ProgressBar(this,null,android.R.attr.progressBarStyleHorizontal); progress.setMax(60); progress.setProgressTintList(android.content.res.ColorStateList.valueOf(BLUE)); progress.setVisibility(View.GONE); LinearLayout.LayoutParams progressParams = new LinearLayout.LayoutParams(-1,dp(5)); progressParams.setMargins(dp(30),dp(10),dp(30),dp(16)); root.addView(progress,progressParams);
        subtitle = text("Una pausa. Una decisión más consciente.",12,MUTED,false); root.addView(subtitle,params(0,24));
        Button close = makeButton("Cerrar y volver a lo mío",true); closeButton = close; root.addView(close,buttonParams());
        close.setOnClickListener(view->{ record("avoided",pkg); foreground = ""; removeOverlay(); generation++; cursor=System.currentTimeMillis(); startActivity(new android.content.Intent(android.content.Intent.ACTION_MAIN).addCategory(android.content.Intent.CATEGORY_HOME).addFlags(android.content.Intent.FLAG_ACTIVITY_NEW_TASK)); });
        enter = makeButton("Quiero entrar · esperar 1 minuto",false); root.addView(enter,buttonParams());
        enter.setOnClickListener(view->{
            if (deadline == 0) {
                deadline = SystemClock.elapsedRealtime()+60000;
                countdown.setVisibility(View.VISIBLE); progress.setVisibility(View.VISIBLE); enter.setEnabled(false); enter.setAlpha(.55f); enter.setText("Espera un momento…"); subtitle.setText("Respira. Puedes cambiar de idea en cualquier momento.");
            } else if (SystemClock.elapsedRealtime() >= deadline) {
                getSharedPreferences("pulso",MODE_PRIVATE).edit().putLong("allow-"+pkg,SystemClock.elapsedRealtime()+300000).commit();
                record("entered",pkg); removeOverlay();
            }
        });
        root.addView(text("Puedes desactivar la protección desde los ajustes de Pulso terminando la sesión.",10,MUTED,false),params(24,0));
        WindowManager.LayoutParams window = new WindowManager.LayoutParams(-1,-1,WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY,WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE,android.graphics.PixelFormat.OPAQUE); window.gravity = Gravity.CENTER;
        try { overlay = scroll; windows.addView(overlay,window); } catch (Exception ex) { lastError = ex.toString(); overlay = null; blocked = ""; }
    }
    private void removeOverlay() { if (overlay != null) { try { windows.removeView(overlay); } catch (Exception ignored) {} } overlay = null; deadline = 0; blocked = ""; }
    private void record(String result, String pkg) {
        if (pkg == null || pkg.isEmpty()) return;
        try {
            var prefs = getSharedPreferences("pulso",MODE_PRIVATE); JSONArray array = new JSONArray(prefs.getString("pauses","[]")); JSONObject item = new JSONObject(); item.put("id",UUID.randomUUID().toString()); item.put("day",LocalDate.now().toString()); item.put("app",AppCatalog.id(pkg)); item.put("result",result); item.put("at",System.currentTimeMillis());
            JSONArray next = new JSONArray(); for (int i=Math.max(0,array.length()-999);i<array.length();i++) next.put(array.get(i)); next.put(item); prefs.edit().putString("pauses",next.toString()).commit();
        } catch (Exception ignored) {}
    }
    private int dp(float value) { return (int)(value*getResources().getDisplayMetrics().density+.5f); }
    private TextView text(String value,int size,int color,boolean bold) { TextView t = new TextView(this); t.setText(value); t.setTextSize(size); t.setTextColor(color); t.setGravity(Gravity.CENTER); t.setLineSpacing(dp(3),1f); t.setFontFeatureSettings("tnum"); if (bold) t.setTypeface(Typeface.create("sans-serif-medium",Typeface.NORMAL)); return t; }
    private LinearLayout.LayoutParams params(int top,int bottom) { LinearLayout.LayoutParams p = new LinearLayout.LayoutParams(-1,-2); p.setMargins(0,dp(top),0,dp(bottom)); return p; }
    private LinearLayout.LayoutParams buttonParams() { LinearLayout.LayoutParams p = new LinearLayout.LayoutParams(-1,-2); p.setMargins(0,dp(5),0,dp(5)); return p; }
    private Button makeButton(String title,boolean primary) { Button b = new Button(this); b.setText(title); b.setAllCaps(false); b.setTextSize(16); b.setTextColor(primary ? Color.WHITE : 0xff14213b); GradientDrawable bg = new GradientDrawable(); bg.setColor(primary ? 0xff1259df : 0xffeaf1ff); bg.setCornerRadius(dp(10)); b.setBackground(bg); b.setElevation(0); b.setMinHeight(dp(56)); b.setPadding(dp(16),dp(14),dp(16),dp(14)); return b; }
    @Override protected void dump(java.io.FileDescriptor fd, java.io.PrintWriter writer, String[] args) {
        if ((getApplicationInfo().flags & android.content.pm.ApplicationInfo.FLAG_DEBUGGABLE) != 0) writer.println(diagnostics());
    }
    @Override public void onDestroy() { destroyed=true; reader.shutdownNow(); handler.removeCallbacksAndMessages(null); removeOverlay(); instance = null; super.onDestroy(); }
}
