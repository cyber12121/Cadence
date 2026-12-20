package app.cadence.coach;

import android.content.*;
import android.database.DatabaseErrorHandler;
import android.database.sqlite.SQLiteDatabase;
import java.io.File;

/** Single local profile. Slot zero keeps all existing paths and data intact. */
final class LearnerSpace extends ContextWrapper {
    static final int COUNT=1;
    private final String prefix;
    private LearnerSpace(Context app,int slot){
        super(app);
        prefix="learner-"+slot+"-";
    }
    static Context forSlot(Context context,int slot){
        if(slot<0||slot>=COUNT)throw new IllegalArgumentException();
        Context app=context.getApplicationContext();
        return slot==0?app:new LearnerSpace(app,slot);
    }
    private File folder(File root){
        File dir=new File(root,prefix+"data");
        if(!dir.isDirectory()&&!dir.mkdirs()&&!dir.isDirectory())throw new IllegalStateException("Storage unavailable");
        return dir;
    }
    @Override public Context getApplicationContext(){return this;}
    @Override public File getFilesDir(){return folder(super.getFilesDir());}
    @Override public File getNoBackupFilesDir(){return folder(super.getNoBackupFilesDir());}
    @Override public SharedPreferences getSharedPreferences(String name,int mode){
        return super.getSharedPreferences(prefix+name,mode);
    }
    @Override public File getDatabasePath(String name){return super.getDatabasePath(prefix+name);}
    @Override public SQLiteDatabase openOrCreateDatabase(String name,int mode,SQLiteDatabase.CursorFactory factory){
        return super.openOrCreateDatabase(prefix+name,mode,factory);
    }
    @Override public SQLiteDatabase openOrCreateDatabase(String name,int mode,SQLiteDatabase.CursorFactory factory,DatabaseErrorHandler handler){
        return super.openOrCreateDatabase(prefix+name,mode,factory,handler);
    }
    static AutoBackup backup(Context context,int slot){
        return AutoBackup.get(forSlot(context,slot),slot);
    }
    static boolean inUse(Context app,int slot,String uri){
        for(int i=0;i<COUNT;i++)if(i!=slot&&uri.equals(forSlot(app,i).getSharedPreferences("automatic",MODE_PRIVATE).getString("uri",null)))return true;
        return false;
    }
}
