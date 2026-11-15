package app.pulso.habits;

import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.content.pm.ResolveInfo;
import android.graphics.Bitmap;
import android.graphics.Canvas;
import android.graphics.drawable.Drawable;
import android.provider.Settings;
import android.util.Base64;
import android.view.inputmethod.InputMethodManager;
import org.json.JSONArray;
import org.json.JSONObject;
import java.io.ByteArrayOutputStream;
import java.util.*;

final class AppCatalog {
    static String id(String pkg) { return UsageReader.PACKAGES.getOrDefault(pkg,pkg); }
    static Map<String,String> selectable(Context context) {
        PackageManager pm = context.getPackageManager();
        Set<String> essential = new HashSet<>(Arrays.asList(context.getPackageName(),"android","com.android.systemui","com.android.settings","com.android.permissioncontroller","com.google.android.permissioncontroller"));
        for (Intent intent : Arrays.asList(new Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_HOME),new Intent(Intent.ACTION_DIAL),new Intent(Settings.ACTION_SETTINGS))) {
            for (ResolveInfo info : pm.queryIntentActivities(intent,0)) if (info.activityInfo != null) essential.add(info.activityInfo.packageName);
        }
        InputMethodManager keyboards = (InputMethodManager)context.getSystemService(Context.INPUT_METHOD_SERVICE);
        if (keyboards != null) for (var keyboard : keyboards.getInputMethodList()) essential.add(keyboard.getPackageName());
        Map<String,String> apps = new LinkedHashMap<>();
        List<ResolveInfo> launchable = pm.queryIntentActivities(new Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_LAUNCHER),0);
        for (ResolveInfo info : launchable) {
            if (info.activityInfo == null || !info.activityInfo.enabled || !info.activityInfo.applicationInfo.enabled) continue;
            String pkg = info.activityInfo.packageName;
            if (!essential.contains(pkg)) apps.put(pkg,info.loadLabel(pm).toString());
        }
        return apps;
    }
    static JSONArray list(Context context) throws Exception {
        List<Map.Entry<String,String>> apps = new ArrayList<>(selectable(context).entrySet());
        apps.sort((a,b)->java.text.Collator.getInstance().compare(a.getValue(),b.getValue()));
        JSONArray result = new JSONArray(); Set<String> seen = new HashSet<>();
        for (var item : apps) {
            String id = id(item.getKey()); if (!seen.add(id)) continue;
            JSONObject app = new JSONObject().put("id",id).put("name",item.getValue()).put("packageName",item.getKey());
            try {
                Drawable drawable = context.getPackageManager().getApplicationIcon(item.getKey());
                Bitmap bitmap = Bitmap.createBitmap(48,48,Bitmap.Config.ARGB_8888); drawable.setBounds(0,0,48,48); drawable.draw(new Canvas(bitmap));
                ByteArrayOutputStream bytes = new ByteArrayOutputStream(); bitmap.compress(Bitmap.CompressFormat.PNG,100,bytes); bitmap.recycle();
                app.put("icon","data:image/png;base64,"+Base64.encodeToString(bytes.toByteArray(),Base64.NO_WRAP));
            } catch (Exception ignored) {}
            result.put(app);
        }
        return result;
    }
}
