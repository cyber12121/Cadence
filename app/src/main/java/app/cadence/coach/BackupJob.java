package app.cadence.coach;

import android.app.job.JobParameters;
import android.app.job.JobService;
import android.os.Handler;
import android.os.Looper;

public final class BackupJob extends JobService {
    private JobParameters active;
    @Override public boolean onStartJob(JobParameters params){
        active=params;
        AutoBackup backup=AutoBackup.get(this);
        backup.runJob(()->new Handler(Looper.getMainLooper()).post(()->{
            if(active!=params)return;
            active=null;
            jobFinished(params,backup.pending());
        }));
        return true;
    }
    @Override public boolean onStopJob(JobParameters params){
        if(active==params)active=null;
        return AutoBackup.get(this).pending();
    }
}
