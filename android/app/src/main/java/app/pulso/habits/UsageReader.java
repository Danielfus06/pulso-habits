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
        Map<String,String> catalog = AppCatalog.selectable(context);
        Map<String,String> tracked = new HashMap<>(PACKAGES);
        java.util.Set<String> social = new java.util.HashSet<>(PACKAGES.keySet());
        java.util.Collections.addAll(social,"com.facebook.katana","com.facebook.lite","com.twitter.android","com.snapchat.android","com.reddit.frontpage","com.pinterest","com.ss.android.ugc.aweme","com.instagram.barcelona","tv.twitch.android.app");
        JSONObject labels = new JSONObject();
        for (String pkg : catalog.keySet()) {
            tracked.put(pkg,AppCatalog.id(pkg));
            try { if (context.getPackageManager().getApplicationInfo(pkg,0).category == android.content.pm.ApplicationInfo.CATEGORY_SOCIAL) social.add(pkg); } catch (Exception ignored) {}
            if (social.contains(pkg)) labels.put(AppCatalog.id(pkg),catalog.get(pkg));
        }
        UsageStatsManager manager = (UsageStatsManager) context.getSystemService(Context.USAGE_STATS_SERVICE);
        ZoneId zone = ZoneId.systemDefault(); LocalDate today = LocalDate.now();
        for (int days = 6; days >= 0; days--) {
            LocalDate date = today.minusDays(days);
            long start = date.atStartOfDay(zone).toInstant().toEpochMilli();
            long end = Math.min(System.currentTimeMillis(), date.plusDays(1).atStartOfDay(zone).toInstant().toEpochMilli());
            UsageEvents events = manager.queryEvents(date.minusDays(1).atStartOfDay(zone).toInstant().toEpochMilli(), end);
            UsageEvents.Event event = new UsageEvents.Event();
            UsageTimeline timeline = new UsageTimeline(start,end);
            while (events != null && events.hasNextEvent()) {
                events.getNextEvent(event); int type=event.getEventType(); long time=event.getTimeStamp();
                if (type == UsageEvents.Event.ACTIVITY_RESUMED) timeline.resume(event.getPackageName(),time);
                else if (type == UsageEvents.Event.ACTIVITY_PAUSED) timeline.pause(event.getPackageName(),time);
                else if (type == UsageEvents.Event.SCREEN_NON_INTERACTIVE) timeline.screen(false,time);
                else if (type == UsageEvents.Event.SCREEN_INTERACTIVE) timeline.screen(true,time);
                else if (type == UsageEvents.Event.KEYGUARD_SHOWN) timeline.lock(true,time);
                else if (type == UsageEvents.Event.KEYGUARD_HIDDEN) timeline.lock(false,time);
                else if (type == UsageEvents.Event.DEVICE_SHUTDOWN) timeline.shutdown(time);
                else if (type == UsageEvents.Event.DEVICE_STARTUP) timeline.startup(time);
            }
            timeline.finish();
            JSONObject daily = new JSONObject(), socialApps = new JSONObject(); long socialMillis=0;
            for (var entry : timeline.apps.entrySet()) {
                String pkg=entry.getKey(), id=AppCatalog.id(pkg); double minutes=entry.getValue()/60000.0;
                if (tracked.containsKey(pkg)) daily.put(id,daily.optDouble(id,0)+minutes);
                if (social.contains(pkg)) { socialApps.put(id,socialApps.optDouble(id,0)+minutes); socialMillis+=entry.getValue(); }
            }
            for (String id : PACKAGES.values()) if (!daily.has(id)) daily.put(id,0);
            daily.put("deviceTotal",timeline.deviceMillis/60000.0);
            daily.put("socialTotal",socialMillis/60000.0);
            daily.put("socialApps",socialApps); daily.put("socialLabels",labels);
            result.put(date.toString(),daily);
        }
        return result;
    }
}
