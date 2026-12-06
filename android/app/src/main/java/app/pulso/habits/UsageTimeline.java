package app.pulso.habits;

import java.util.HashMap;
import java.util.Map;

/** One foreground app at a time; screen time also includes unlocked time between apps. */
final class UsageTimeline {
    final Map<String,Long> apps = new HashMap<>();
    final long start, end;
    long deviceMillis, screenSince = -1, appSince;
    String foreground;
    boolean interactive = true, locked;
    UsageTimeline(long start, long end) { this.start=start; this.end=end; }
    long span(long since,long time) { return Math.max(0,Math.min(time,end)-Math.max(since,start)); }
    void closeApp(long time) {
        if (foreground != null) apps.put(foreground,apps.getOrDefault(foreground,0L)+span(appSince,time));
        foreground=null;
    }
    void closeScreen(long time) {
        closeApp(time);
        if (screenSince >= 0) deviceMillis+=span(screenSince,time);
        screenSince=-1;
    }
    void openScreen(long time) { if (interactive && !locked && screenSince < 0) screenSince=time; }
    void resume(String pkg,long time) {
        closeApp(time);
        if (interactive && !locked && pkg != null) { openScreen(time); foreground=pkg; appSince=time; }
    }
    void pause(String pkg,long time) { if (pkg != null && pkg.equals(foreground)) closeApp(time); }
    void screen(boolean on,long time) { interactive=on; if (on) openScreen(time); else closeScreen(time); }
    void lock(boolean on,long time) { locked=on; if (on) closeScreen(time); else openScreen(time); }
    void shutdown(long time) { closeScreen(time); interactive=false; }
    // Startup is not a shutdown: subsequent activity resumes can establish use
    // even when a device emits SCREEN_INTERACTIVE before DEVICE_STARTUP.
    void startup(long time) { closeScreen(time); interactive=true; locked=false; }
    void finish() { closeScreen(end); }
}
