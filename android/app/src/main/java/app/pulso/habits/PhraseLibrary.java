package app.pulso.habits;

import android.content.Context;
import org.json.JSONArray;
import org.json.JSONObject;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.Collections;

/** Local, session-independent phrase cycles. No network or background work. */
final class PhraseLibrary {
    private JSONObject screen;
    String next(Context context, String tone) {
        if (!tone.equals("amable") && !tone.equals("duro")) tone = "directo";
        try {
            if (screen == null) {
                try (var stream = context.getAssets().open("phrases.json")) {
                    var bytes = new java.io.ByteArrayOutputStream();
                    byte[] buffer = new byte[4096]; int count;
                    while ((count = stream.read(buffer)) != -1) bytes.write(buffer,0,count);
                    screen = new JSONObject(bytes.toString(StandardCharsets.UTF_8.name())).getJSONObject("screen");
                }
            }
            JSONArray phrases = screen.getJSONArray(tone);
            var prefs = context.getSharedPreferences("pulso-phrases-v1",Context.MODE_PRIVATE);
            String key = "screen:"+tone;
            ArrayList<Integer> remaining = new ArrayList<>();
            JSONArray stored;
            try { stored = new JSONArray(prefs.getString(key,"[]")); } catch (Exception ignored) { stored = new JSONArray(); }
            for (int i=0;i<stored.length();i++) {
                int n=stored.optInt(i,-1);
                if (n>=0 && n<phrases.length() && !remaining.contains(n)) remaining.add(n);
            }
            if (remaining.isEmpty()) {
                for (int i=0;i<phrases.length();i++) remaining.add(i);
                Collections.shuffle(remaining);
                if (remaining.size()>1 && remaining.get(remaining.size()-1)==prefs.getInt(key+":last",-1)) Collections.swap(remaining,0,remaining.size()-1);
            }
            int next=remaining.remove(remaining.size()-1);
            prefs.edit().putString(key,new JSONArray(remaining).toString()).putInt(key+":last",next).apply();
            return phrases.getString(next);
        } catch (Exception ignored) {
            return "Tu atención merece un lugar mejor. Regálate un minuto antes de decidir.";
        }
    }
}
