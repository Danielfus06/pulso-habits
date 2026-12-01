package app.pulso.habits;

import android.accessibilityservice.AccessibilityService;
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
import android.view.accessibility.AccessibilityEvent;
import android.widget.*;
import org.json.*;
import java.time.LocalDate;
import java.util.UUID;

public class ProtectionService extends AccessibilityService {
    public static volatile ProtectionService instance;
    private final Handler handler = new Handler(Looper.getMainLooper());
    private WindowManager windows;
    private View overlay;
    private TextView countdown, subtitle;
    private Button enter;
    private Button closeButton;
    private ProgressBar progress;
    private String foreground = "", blocked = "";
    private long lastWindowEventTime = 0;
    private final java.util.Map<String,Boolean> activityClasses = new java.util.HashMap<>();
    private long deadline = 0;
    private int eventsReceived = 0;
    private String lastError = "";
    private java.util.Map<String,String> selectableApps = new java.util.HashMap<>();
    public String diagnostics() {
        JSONObject data = new JSONObject();
        try { data.put("events",eventsReceived); data.put("foreground",foreground); data.put("blocked",blocked); data.put("overlay",overlay != null); data.put("error",lastError); data.put("remaining",deadline == 0 ? 60 : Math.max(0,(deadline-SystemClock.elapsedRealtime()+999)/1000));
            if (overlay != null) { data.put("enterEnabled",enter.isEnabled()); data.put("enterText",enter.getText().toString()); data.put("enterBounds",bounds(enter)); data.put("closeBounds",bounds(closeButton)); }
        } catch (Exception ignored) {} return data.toString();
    }
    private JSONArray bounds(View view) { int[] xy = new int[2]; view.getLocationOnScreen(xy); return new JSONArray().put(xy[0]).put(xy[1]).put(xy[0]+view.getWidth()).put(xy[1]+view.getHeight()); }
    private static final int BLUE = 0xff1765f5, INK = 0xff17212f, MUTED = 0xff7d8b9f;
    @Override protected void onServiceConnected() {
        super.onServiceConnected(); instance = this; windows = (WindowManager)getSystemService(WINDOW_SERVICE); configurationChanged(); handler.post(tick);
    }
    @Override public void onAccessibilityEvent(AccessibilityEvent event) {
        eventsReceived++;
        if (event.getEventType() != AccessibilityEvent.TYPE_WINDOW_STATE_CHANGED || event.getPackageName() == null) return;
        String pkg = event.getPackageName().toString();
        // Widgets (including a background app's FrameLayout) also emit window events.
        // Only declared activities identify a foreground screen; no screen content is read.
        if (event.getClassName() == null || !isActivity(pkg,event.getClassName().toString())) return;
        if (event.getEventTime() <= lastWindowEventTime) return;
        lastWindowEventTime = event.getEventTime();
        if (!pkg.equals(foreground)) {
            if (overlay != null && !pkg.equals(blocked)) { record("avoided",blocked); removeOverlay(); }
            foreground = pkg;
        }
        if (shouldProtect(pkg) && !allowed(pkg) && overlay == null) showOverlay(pkg);
    }
    private boolean isActivity(String pkg, String className) {
        String key = pkg+"/"+className;
        Boolean cached = activityClasses.get(key);
        if (cached != null) return cached;
        boolean result;
        try { getPackageManager().getActivityInfo(new android.content.ComponentName(pkg,className),0); result = true; }
        catch (android.content.pm.PackageManager.NameNotFoundException ex) { result = false; }
        // Bound negative entries from arbitrary window class names.
        if (activityClasses.size() >= 512) activityClasses.clear();
        activityClasses.put(key,result);
        return result;
    }
    private JSONObject config() {
        try { return new JSONObject(getSharedPreferences("pulso",MODE_PRIVATE).getString("protection","{}")); } catch (Exception ex) { return new JSONObject(); }
    }
    private boolean shouldProtect(String pkg) {
        if (!selectableApps.containsKey(pkg)) return false;
        String id = AppCatalog.id(pkg);
        JSONObject cfg = config(); long until = cfg.optLong("focusUntil",0);
        if (!cfg.optBoolean("enabled",false) || (until > 0 && System.currentTimeMillis() >= until)) return false;
        JSONObject apps = cfg.optJSONObject("apps"); return apps != null && apps.optBoolean(id,false);
    }
    private boolean allowed(String pkg) {
        long remaining = getSharedPreferences("pulso",MODE_PRIVATE).getLong("allow-"+pkg,0) - SystemClock.elapsedRealtime();
        return remaining > 0 && remaining <= 300000;
    }
    public void configurationChanged() { selectableApps = AppCatalog.selectable(this); if (overlay != null && !shouldProtect(blocked)) removeOverlay(); }
    private final Runnable tick = new Runnable() {
        @Override public void run() {
            if (overlay != null) {
                if (!shouldProtect(blocked)) removeOverlay();
                else if (deadline > 0) {
                    long seconds = Math.max(0,(deadline-SystemClock.elapsedRealtime()+999)/1000);
                    countdown.setText(String.format(java.util.Locale.ROOT,"%02d:%02d",seconds/60,seconds%60));
                    progress.setProgress((int)(60-seconds));
                    if (seconds == 0) { enter.setEnabled(true); enter.setAlpha(1f); enter.setText("Entrar durante 5 minutos"); subtitle.setText("El minuto ha pasado. Tú decides qué hacer con el siguiente."); }
                }
            } else if (shouldProtect(foreground) && !allowed(foreground)) showOverlay(foreground);
            handler.postDelayed(this,250);
        }
    };
    private void showOverlay(String pkg) {
        if (overlay != null || windows == null) return;
        blocked = pkg; deadline = 0;
        String name = selectableApps.getOrDefault(pkg,pkg);
        LinearLayout root = new LinearLayout(this); root.setOrientation(LinearLayout.VERTICAL); root.setGravity(Gravity.CENTER); root.setPadding(dp(30),dp(38),dp(30),dp(30)); root.setBackgroundColor(Color.WHITE);
        ScrollView scroll = new ScrollView(this); scroll.setFillViewport(true); scroll.addView(root,new ScrollView.LayoutParams(-1,-1)); scroll.setBackgroundColor(Color.WHITE);
        TextView brand = text("pulso",24,BLUE,true); root.addView(brand,params(0,24));
        TextView label = text("ANTES DE ABRIR "+name.toUpperCase(java.util.Locale.ROOT),11,MUTED,true); label.setLetterSpacing(.12f); root.addView(label,params(0,18));
        root.addView(text("¿Esto te acerca\na lo que quieres?",32,INK,true),params(0,20));
        String tone = config().optString("tone","directo");
        String phrase = "duro".equals(tone) ? "¿Quieres seguir perdiendo tu vida en el scroll o ir a por tus sueños? Cierra esto. Empieza ahora." : "amable".equals(tone) ? "Tu atención merece un lugar mejor. Regálate un minuto antes de decidir." : "Tu vida no está en el siguiente vídeo. Está en lo que haces al cerrar la pantalla.";
        root.addView(text(phrase,17,MUTED,false),params(0,18));
        countdown = text("01:00",58,BLUE,true); countdown.setVisibility(View.GONE); root.addView(countdown,params(6,5));
        progress = new ProgressBar(this,null,android.R.attr.progressBarStyleHorizontal); progress.setMax(60); progress.setProgressTintList(android.content.res.ColorStateList.valueOf(BLUE)); progress.setVisibility(View.GONE); LinearLayout.LayoutParams progressParams = new LinearLayout.LayoutParams(-1,dp(5)); progressParams.setMargins(dp(30),dp(10),dp(30),dp(16)); root.addView(progress,progressParams);
        subtitle = text("Una pausa. Una decisión más consciente.",12,MUTED,false); root.addView(subtitle,params(0,24));
        Button close = makeButton("Cerrar y volver a lo mío",true); closeButton = close; root.addView(close,buttonParams());
        close.setOnClickListener(view->{ record("avoided",pkg); lastWindowEventTime = SystemClock.uptimeMillis(); foreground = ""; removeOverlay(); performGlobalAction(GLOBAL_ACTION_HOME); });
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
        root.addView(text("Puedes desactivar la protección desde los ajustes de Pulso o la accesibilidad de Android.",10,MUTED,false),params(24,0));
        WindowManager.LayoutParams window = new WindowManager.LayoutParams(-1,-1,WindowManager.LayoutParams.TYPE_ACCESSIBILITY_OVERLAY,WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE,android.graphics.PixelFormat.OPAQUE); window.gravity = Gravity.CENTER;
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
    private LinearLayout.LayoutParams buttonParams() { LinearLayout.LayoutParams p = new LinearLayout.LayoutParams(-1,dp(53)); p.setMargins(0,dp(5),0,dp(5)); return p; }
    private Button makeButton(String title,boolean primary) { Button b = new Button(this); b.setText(title); b.setAllCaps(false); b.setTextSize(14); b.setTextColor(primary ? Color.WHITE : INK); GradientDrawable bg = new GradientDrawable(); bg.setColor(primary ? BLUE : 0xfff1f5fb); bg.setCornerRadius(dp(13)); b.setBackground(bg); b.setElevation(0); return b; }
    @Override public void onInterrupt() { removeOverlay(); }
    @Override protected void dump(java.io.FileDescriptor fd, java.io.PrintWriter writer, String[] args) {
        if ((getApplicationInfo().flags & android.content.pm.ApplicationInfo.FLAG_DEBUGGABLE) != 0) writer.println(diagnostics());
    }
    @Override public void onDestroy() { handler.removeCallbacksAndMessages(null); removeOverlay(); instance = null; super.onDestroy(); }
}
