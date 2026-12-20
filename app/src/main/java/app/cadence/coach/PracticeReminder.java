package app.cadence.coach;

import android.app.*;
import android.content.*;
import java.util.Calendar;

/** One optional device-wide reminder. Nothing personal appears on the lock screen. */
public final class PracticeReminder extends BroadcastReceiver {
    private static final String CHANNEL="practice", FIRE="app.cadence.coach.live.REMIND";
    private static final int ID=310;
    private static SharedPreferences options(Context c){return c.getSharedPreferences("practice-alert",0);}
    static int minute(Context c){return options(c).getInt("minute",-1);}
    static boolean available(Context c){
        NotificationManager nm=c.getSystemService(NotificationManager.class);
        NotificationChannel ch=nm.getNotificationChannel(CHANNEL);
        return nm.areNotificationsEnabled()&&(ch==null||ch.getImportance()!=NotificationManager.IMPORTANCE_NONE);
    }
    static boolean configure(Context c,int value){
        if(value< -1||value>=1440)return false;
        if(value>=0&&!available(c))return false;
        if(!options(c).edit().putInt("minute",value).commit())return false;
        c.getSystemService(NotificationManager.class).cancel(ID);
        return schedule(c);
    }
    private static boolean schedule(Context c){
        try{
            AlarmManager alarms=c.getSystemService(AlarmManager.class);
            PendingIntent trigger=PendingIntent.getBroadcast(c,ID,new Intent(c,PracticeReminder.class).setAction(FIRE),PendingIntent.FLAG_IMMUTABLE);
            int m=minute(c);
            if(m<0){alarms.cancel(trigger);return true;}
            Calendar next=Calendar.getInstance();
            next.set(Calendar.HOUR_OF_DAY,m/60);
            next.set(Calendar.MINUTE,m%60);
            next.set(Calendar.SECOND,0);
            next.set(Calendar.MILLISECOND,0);
            if(next.getTimeInMillis()<=System.currentTimeMillis())next.add(Calendar.DATE,1);
            alarms.set(AlarmManager.RTC_WAKEUP,next.getTimeInMillis(),trigger);
            return true;
        }catch(RuntimeException ex){options(c).edit().remove("minute").apply();return false;}
    }
    @Override public void onReceive(Context c,Intent intent){
        if(minute(c)<0)return;
        schedule(c);
        if(!FIRE.equals(intent.getAction())||!available(c))return;
        NotificationManager nm=c.getSystemService(NotificationManager.class);
        nm.createNotificationChannel(new NotificationChannel(CHANNEL,"Daily practice",NotificationManager.IMPORTANCE_DEFAULT));
        PendingIntent open=PendingIntent.getActivity(c,ID,new Intent(c,MainActivity.class),PendingIntent.FLAG_IMMUTABLE);
        try{
            nm.notify(ID,new Notification.Builder(c,CHANNEL).setSmallIcon(android.R.drawable.ic_btn_speak_now)
                .setContentTitle("Cadence").setContentText("Ready for a little English practice?")
                .setAutoCancel(true).setContentIntent(open).build());
        }catch(SecurityException ignored){ /* Permission may have changed. */ }
    }
}
