package app.cadence.coach;

import android.app.job.JobParameters;
import android.app.job.JobService;
import android.os.Handler;
import android.os.Looper;

public final class BackupJob extends JobService {
    private final android.util.SparseArray<JobParameters> active=new android.util.SparseArray<>();
    @Override public boolean onStartJob(JobParameters params){
        int id=params.getJobId();
        active.put(id,params);
        AutoBackup backup=LearnerSpace.backup(this,id-AutoBackup.BASE_JOB);
        backup.runJob(()->new Handler(Looper.getMainLooper()).post(()->{
            if(active.get(id)!=params)return;
            active.remove(id);
            jobFinished(params,backup.pending());
        }));
        return true;
    }
    @Override public boolean onStopJob(JobParameters params){
        int id=params.getJobId();
        if(active.get(id)==params)active.remove(id);
        return LearnerSpace.backup(this,id-AutoBackup.BASE_JOB).pending();
    }
}
