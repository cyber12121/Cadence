package app.cadence.coach;
import android.app.Activity;
import android.webkit.WebView;
import android.widget.FrameLayout;

/** SDK-only host for build_apk.py. Gradle selects the Kotlin Compose host. */
public class CadenceHost extends Activity {
    public void attachCadence(FrameLayout container,WebView engine){
        container.addView(engine,new FrameLayout.LayoutParams(-1,-1));
    }
}
