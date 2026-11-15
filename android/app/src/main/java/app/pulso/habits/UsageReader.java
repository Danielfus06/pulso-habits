package app.pulso.habits;

import android.app.AppOpsManager;
import android.app.usage.UsageEvents;
import android.app.usage.UsageStatsManager;
import android.content.Context;
import android.os.Process;
import org.json.JSONObject;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.HashMap;
import java.util.Map;

final class UsageReader {
    static final Map<String, String> PACKAGES = new HashMap<>();
    static { PACKAGES.put("com.instagram.android","instagram"); PACKAGES.put("com.zhiliaoapp.musically","tiktok"); PACKAGES.put("com.ss.android.ugc.trill","tiktok"); PACKAGES.put("com.google.android.youtube","youtube"); }
    static boolean permitted(Context context) {
        AppOpsManager manager = (AppOpsManager) context.getSystemService(Context.APP_OPS_SERVICE);
        return manager.checkOpNoThrow(AppOpsManager.OPSTR_GET_USAGE_STATS, Process.myUid(), context.getPackageName()) == AppOpsManager.MODE_ALLOWED;
    }
    static JSONObject read(Context context) throws Exception {
        JSONObject result = new JSONObject(); if (!permitted(context)) return result;
        Map<String,String> tracked = new HashMap<>(PACKAGES);
        JSONObject config = new JSONObject(context.getSharedPreferences("pulso",Context.MODE_PRIVATE).getString("protection","{}"));
        JSONObject selected = config.optJSONObject("apps");
        if (selected != null) for (String pkg : AppCatalog.selectable(context).keySet()) if (selected.optBoolean(AppCatalog.id(pkg),false)) tracked.put(pkg,AppCatalog.id(pkg));
        UsageStatsManager manager = (UsageStatsManager) context.getSystemService(Context.USAGE_STATS_SERVICE);
        ZoneId zone = ZoneId.systemDefault(); LocalDate today = LocalDate.now();
        for (int days = 6; days >= 0; days--) {
            LocalDate date = today.minusDays(days);
            long start = date.atStartOfDay(zone).toInstant().toEpochMilli();
            long end = Math.min(System.currentTimeMillis(), date.plusDays(1).atStartOfDay(zone).toInstant().toEpochMilli());
            UsageEvents events = manager.queryEvents(date.minusDays(1).atStartOfDay(zone).toInstant().toEpochMilli(), end);
            UsageEvents.Event event = new UsageEvents.Event();
            String foreground = null; long since = start;
            Map<String, Long> totals = new HashMap<>();
            while (events != null && events.hasNextEvent()) {
                events.getNextEvent(event); int type = event.getEventType(); long timestamp = event.getTimeStamp();
                if (type == UsageEvents.Event.ACTIVITY_RESUMED) {
                    if (foreground != null) add(totals, tracked, foreground, Math.max(0, timestamp - Math.max(start, since)));
                    foreground = tracked.containsKey(event.getPackageName()) ? event.getPackageName() : null;
                    since = timestamp;
                } else if ((type == UsageEvents.Event.ACTIVITY_PAUSED && event.getPackageName().equals(foreground)) || type == UsageEvents.Event.SCREEN_NON_INTERACTIVE || type == UsageEvents.Event.DEVICE_SHUTDOWN) {
                    if (foreground != null) add(totals, tracked, foreground, Math.max(0, timestamp - Math.max(start, since)));
                    foreground = null;
                }
            }
            if (foreground != null) add(totals, tracked, foreground, Math.max(0,end - Math.max(start,since)));
            JSONObject daily = new JSONObject();
            for (String id : new java.util.HashSet<>(tracked.values())) daily.put(id, totals.getOrDefault(id,0L) / 60000.0);
            result.put(date.toString(),daily);
        }
        return result;
    }
    private static void add(Map<String,Long> totals, Map<String,String> tracked, String pkg, long milliseconds) {
        String id = tracked.get(pkg); if (id != null) totals.put(id,totals.getOrDefault(id,0L)+milliseconds);
    }
}
