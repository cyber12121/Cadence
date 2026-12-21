package app.cadence.coach;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.Context;
import android.content.Intent;
import android.widget.RemoteViews;

/** Opens the practice library without displaying learner information or starting capture. */
public final class PracticeWidget extends AppWidgetProvider {
    static final String OPEN = "app.cadence.coach.live.OPEN_PRACTICE";
    @Override public void onUpdate(Context context, AppWidgetManager manager, int[] ids) {
        String pkg = context.getPackageName();
        int layout = context.getResources().getIdentifier("practice_widget", "layout", pkg);
        int button = context.getResources().getIdentifier("open_practice", "id", pkg);
        Intent open = new Intent(context, MainActivity.class).setAction(OPEN);
        PendingIntent action = PendingIntent.getActivity(context, 220, open, PendingIntent.FLAG_IMMUTABLE);
        RemoteViews widget = new RemoteViews(pkg, layout);
        widget.setOnClickPendingIntent(button, action);
        manager.updateAppWidget(ids, widget);
    }
}
