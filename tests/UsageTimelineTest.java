package app.pulso.habits;

public class UsageTimelineTest {
    static void eq(long actual,long expected) { if (actual != expected) throw new AssertionError(actual+" != "+expected); }
    public static void main(String[] args) {
        UsageTimeline t = new UsageTimeline(1000,10000);
        t.resume("social",500); t.resume("social",2000); t.resume("other",4000);
        t.pause("social",4500); // Late pause from the previous app must not stop the current app.
        t.pause("other",5000); t.screen(false,6000); t.screen(true,7000);
        t.resume("social",7000); t.lock(true,8000); t.resume("other",8500); t.finish();
        eq(t.deviceMillis,6000); eq(t.apps.get("social"),4000); eq(t.apps.get("other"),1000);
        UsageTimeline midnight = new UsageTimeline(5000,9000);
        midnight.resume("social",1000); midnight.screen(false,6000); midnight.finish();
        eq(midnight.deviceMillis,1000); eq(midnight.apps.get("social"),1000);
        UsageTimeline shutdown = new UsageTimeline(0,10000);
        shutdown.resume("social",1000); shutdown.shutdown(3000); shutdown.finish();
        eq(shutdown.deviceMillis,2000); eq(shutdown.apps.get("social"),2000);
        UsageTimeline startup = new UsageTimeline(0,10000);
        startup.screen(true,500); startup.startup(1000); startup.resume("social",2000); startup.pause("social",4000); startup.screen(false,5000); startup.finish();
        eq(startup.apps.get("social"),2000); eq(startup.deviceMillis,3500);
        UsageTimeline reboot = new UsageTimeline(0,10000);
        reboot.resume("social",1000); reboot.shutdown(2000); reboot.startup(5000); reboot.lock(true,5500); reboot.resume("social",6000); reboot.lock(false,7000); reboot.resume("social",7500); reboot.finish();
        eq(reboot.apps.get("social"),3500); eq(reboot.deviceMillis,4000);
        System.out.println("PASS: foreground, screen-off, midnight, shutdown, startup ordering and reboot while locked.");
    }
}
