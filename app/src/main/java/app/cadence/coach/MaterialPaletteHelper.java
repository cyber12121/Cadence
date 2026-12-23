package app.cadence.coach;

import android.content.Context;
import android.os.Build;
import org.json.JSONObject;
import java.util.Locale;

/** Reads Android 12+ Material You dynamic system accent tokens without accessing wallpaper bytes. */
final class MaterialPaletteHelper {
    private MaterialPaletteHelper() {}

    private static String tone(Context context, int resource) {
        return String.format(Locale.ROOT, "#%06x", context.getColor(resource) & 0xffffff);
    }

    static String paletteJson(Context context, boolean night) {
        if (Build.VERSION.SDK_INT < 31 || context == null) return "";
        try {
            return new JSONObject()
                .put("primary", tone(context, night ? android.R.color.system_accent1_200 : android.R.color.system_accent1_700))
                .put("on-primary", tone(context, night ? android.R.color.system_accent1_900 : android.R.color.system_accent1_0))
                .put("teal", tone(context, night ? android.R.color.system_accent1_100 : android.R.color.system_accent1_800))
                .put("pale", tone(context, night ? android.R.color.system_accent1_800 : android.R.color.system_accent1_100))
                .put("dark", tone(context, android.R.color.system_accent1_900))
                .put("lime", tone(context, android.R.color.system_accent1_100))
                .put("secondary", tone(context, night ? android.R.color.system_accent3_800 : android.R.color.system_accent3_100))
                .put("on-secondary", tone(context, night ? android.R.color.system_accent3_100 : android.R.color.system_accent3_900))
                .toString();
        } catch (Exception unavailable) {
            return "";
        }
    }
}
