package app.cadence.coach;

import android.content.Context;
import android.database.Cursor;
import android.database.sqlite.SQLiteDatabase;
import android.database.sqlite.SQLiteOpenHelper;
import android.util.AtomicFile;
import org.json.*;
import java.io.*;
import javax.crypto.*;
import javax.crypto.spec.*;
import java.nio.charset.StandardCharsets;

/** A lightweight history for the dashboard, full sessions on demand. */
final class Journal extends SQLiteOpenHelper {
    private final AtomicFile legacy;
    private static final String ROW = "(id TEXT PRIMARY KEY, stamp INTEGER NOT NULL, data BLOB NOT NULL, summary BLOB NOT NULL)";
    private int staged;
    private volatile String lastError="";
    private final java.util.Map<String,String> ledgerCache=new java.util.HashMap<>();
    private boolean ledgerCached;
    String lastError(){return lastError;}

    Journal(Context context){
        super(context,"journal.db",null,3);
        legacy=new AtomicFile(new File(context.getFilesDir(),"learning.json"));
    }
    @Override public void onConfigure(SQLiteDatabase db){
        super.onConfigure(db);
        db.enableWriteAheadLogging();
        try(Cursor c=db.rawQuery("PRAGMA busy_timeout = 3000",null)){c.moveToFirst();}
        catch(Exception ignored){}
    }
    @Override public void onCreate(SQLiteDatabase db){
        ledgerCache.clear();ledgerCached=false;
        provision(db);
        db.execSQL("CREATE TABLE profile(part INTEGER PRIMARY KEY, data BLOB NOT NULL)");
        db.execSQL("CREATE TABLE ledger(k TEXT PRIMARY KEY, data BLOB NOT NULL)");
        db.execSQL("CREATE TABLE sessions"+ROW);
        db.execSQL("CREATE INDEX timeline ON sessions(stamp DESC)");
        db.execSQL("CREATE TABLE pending"+ROW);
    }
    @Override public void onUpgrade(SQLiteDatabase db,int before,int after){
        if(before<1||before>=after||after>3)throw new IllegalStateException("Unknown journal version");
        ledgerCache.clear();ledgerCached=false;
        if(before==1){
        // SQLiteOpenHelper runs this migration inside one transaction. Copy into a
        // separate table so a moving cursor never sees partially migrated rows.
        provision(db);
        db.execSQL("CREATE TABLE secured"+ROW);
        try(Cursor c=db.rawQuery("SELECT id,stamp,CAST(data AS BLOB) FROM sessions ORDER BY rowid",null)){
            while(c.moveToNext()){
                String id=c.getString(0);
                try(Cursor s=db.rawQuery("SELECT CAST(summary AS BLOB) FROM sessions WHERE id=?",new String[]{id})){
                    if(!s.moveToFirst())throw new IllegalStateException();
                    db.execSQL("INSERT INTO secured VALUES(?,?,?,?)",new Object[]{id,parseStamp(c.getString(1)),
                        seal(db,"data/"+id,c.getBlob(2)),seal(db,"summary/"+id,s.getBlob(0))});
                }
            }
        }
        byte[] profile=parts(db);
        if(profile.length>0)saveProfileBytes(db,profile);
        db.execSQL("DROP TABLE sessions");
        db.execSQL("ALTER TABLE secured RENAME TO sessions");
        db.execSQL("CREATE INDEX timeline ON sessions(stamp DESC)");
        db.execSQL("DROP TABLE pending");
        db.execSQL("CREATE TABLE pending"+ROW);
        }
        if(before<3&&after>=3){
            db.execSQL("CREATE TABLE IF NOT EXISTS ledger(k TEXT PRIMARY KEY, data BLOB NOT NULL)");
            byte[] raw=parts(db);
            if(raw.length>0){
                String meta=open(db,"profile",raw);
                try{saveMeta(db,meta);}catch(Exception e){throw new IllegalStateException(e);}
            }
        }
    }
    private static long parseStamp(String raw){
        if(raw==null)throw new IllegalStateException("Invalid journal timestamp");
        String trimmed=raw.trim();
        try{return Long.parseLong(trimmed);}
        catch(NumberFormatException ignored){
            double parsed=Double.parseDouble(trimmed);
            if(!Double.isFinite(parsed))throw new IllegalStateException("Invalid journal timestamp");
            return Math.round(parsed);
        }
    }
    private SecretKey dataKey;
    private static byte[] crypt(SecretKey k,String label,byte[] data,boolean encrypt){
        try{
            Cipher c=Cipher.getInstance("AES/GCM/NoPadding");
            if(encrypt)c.init(Cipher.ENCRYPT_MODE,k);
            else c.init(Cipher.DECRYPT_MODE,k,new GCMParameterSpec(128,data,0,12));
            c.updateAAD(("Cadence/journal/2/"+label).getBytes(StandardCharsets.UTF_8));
            if(!encrypt)return c.doFinal(data,12,data.length-12);
            if(c.getIV().length!=12)throw new IOException();
            return java.nio.ByteBuffer.allocate(data.length+28).put(c.getIV()).put(c.doFinal(data)).array();
        }catch(Exception e){throw new IllegalStateException("Journal authentication failed",e);}
    }
    private void provision(SQLiteDatabase db){
        try{
            db.execSQL("CREATE TABLE envelope(wrapped BLOB NOT NULL)");
            KeyGenerator gen=KeyGenerator.getInstance("AES");
            gen.init(256);
            dataKey=gen.generateKey();
            db.execSQL("INSERT INTO envelope VALUES(?)",new Object[]{crypt(JournalKey.get(true),"key",dataKey.getEncoded(),true)});
        }catch(Exception e){throw new IllegalStateException(e);}
    }
    private SecretKey key(SQLiteDatabase db){
        if(dataKey==null)try(Cursor c=db.rawQuery("SELECT wrapped FROM envelope",null)){
            if(!c.moveToFirst())throw new IOException();
            dataKey=new SecretKeySpec(crypt(JournalKey.get(false),"key",c.getBlob(0),false),"AES");
        }catch(Exception e){throw new IllegalStateException(e);}
        return dataKey;
    }
    private byte[] seal(SQLiteDatabase db,String label,byte[] bytes){
        return crypt(key(db),label,bytes,true);
    }
    private String open(SQLiteDatabase db,String label,byte[] data){
        return new String(crypt(key(db),label,data,false),StandardCharsets.UTF_8);
    }
    private static String errorKind(Throwable e,String fallback){
        for(Throwable t=e;t!=null;t=t.getCause()){
            if(t.getMessage()!=null&&t.getMessage().contains("Journal authentication failed"))return "auth_failed";
        }
        return fallback;
    }
    private void saveProfileBytes(SQLiteDatabase db,byte[] raw){
        byte[] bytes=seal(db,"profile",raw);
        db.delete("profile",null,null);
        for(int i=0;i<bytes.length;i+=131072){
            byte[] part=java.util.Arrays.copyOfRange(bytes,i,Math.min(i+131072,bytes.length));
            db.execSQL("INSERT INTO profile VALUES(?,?)",new Object[]{i,part});
        }
    }
    private static java.util.Map<String,String> flattenLedger(JSONObject ledger)throws JSONException{
        java.util.Map<String,String> rows=new java.util.HashMap<>();
        if(ledger==null)return rows;
        JSONObject objs=ledger.optJSONObject("objectives");
        if(objs!=null){
            java.util.Iterator<String> it=objs.keys();
            while(it.hasNext()){
                String id=it.next();
                Object v=objs.opt(id);
                if(v!=null&&v!=JSONObject.NULL)rows.put("o/"+id,v.toString());
            }
        }
        JSONArray lessons=ledger.optJSONArray("lessons");
        if(lessons!=null){
            for(int i=0;i<lessons.length();i++){
                JSONObject l=lessons.optJSONObject(i);
                if(l==null)continue;
                String d=l.optString("date","");
                if(!d.isEmpty())rows.put("l/"+d,l.toString());
            }
        }
        JSONObject mistakes=ledger.optJSONObject("mistakes");
        if(mistakes!=null){
            java.util.Iterator<String> it=mistakes.keys();
            while(it.hasNext()){
                String id=it.next();
                Object v=mistakes.opt(id);
                if(v!=null&&v!=JSONObject.NULL)rows.put("m/"+id,v.toString());
            }
        }
        java.util.Iterator<String> top=ledger.keys();
        while(top.hasNext()){
            String k=top.next();
            if("objectives".equals(k)||"lessons".equals(k)||"mistakes".equals(k))continue;
            Object v=ledger.opt(k);
            if(v!=null&&v!=JSONObject.NULL)rows.put("x/"+k,v.toString());
        }
        return rows;
    }
    private java.util.Map<String,String> readLedgerRows(SQLiteDatabase db){
        java.util.Map<String,String> rows=new java.util.HashMap<>();
        try(Cursor c=db.rawQuery("SELECT k,data FROM ledger",null)){
            while(c.moveToNext()){
                String k=c.getString(0);
                rows.put(k,open(db,"ledger/"+k,c.getBlob(1)));
            }
        }
        ledgerCache.clear();
        ledgerCache.putAll(rows);
        ledgerCached=true;
        return rows;
    }
    private static JSONObject buildLedger(java.util.Map<String,String> rows)throws JSONException{
        JSONObject ledger=new JSONObject();
        JSONObject objs=new JSONObject();
        JSONObject mistakes=new JSONObject();
        java.util.List<String> dates=new java.util.ArrayList<>();
        for(java.util.Map.Entry<String,String> e:rows.entrySet()){
            String k=e.getKey(),v=e.getValue();
            if(k.startsWith("o/"))objs.put(k.substring(2),new JSONObject(v));
            else if(k.startsWith("l/"))dates.add(k);
            else if(k.startsWith("m/"))mistakes.put(k.substring(2),new JSONObject(v));
            else if(k.startsWith("x/"))ledger.put(k.substring(2),new JSONTokener(v).nextValue());
        }
        java.util.Collections.sort(dates,java.util.Collections.reverseOrder());
        JSONArray lessons=new JSONArray();
        for(String k:dates)lessons.put(new JSONObject(rows.get(k)));
        ledger.put("objectives",objs);
        ledger.put("lessons",lessons);
        ledger.put("mistakes",mistakes);
        return ledger;
    }
    private void saveMeta(SQLiteDatabase db,String meta)throws Exception{
        JSONObject root=new JSONObject(meta);
        JSONObject journalObj=root.optJSONObject("journal");
        JSONObject ledgerObj=journalObj!=null?journalObj.optJSONObject("ledger"):null;
        if(ledgerObj!=null){
            journalObj.remove("ledger");
            java.util.Map<String,String> next=flattenLedger(ledgerObj);
            if(!ledgerCached)readLedgerRows(db);
            for(java.util.Map.Entry<String,String> e:next.entrySet()){
                String k=e.getKey(),v=e.getValue();
                if(!v.equals(ledgerCache.get(k))){
                    db.execSQL("INSERT OR REPLACE INTO ledger VALUES(?,?)",
                        new Object[]{k,seal(db,"ledger/"+k,v.getBytes(StandardCharsets.UTF_8))});
                }
            }
            for(String oldKey:new java.util.ArrayList<>(ledgerCache.keySet())){
                if(!next.containsKey(oldKey))db.delete("ledger","k=?",new String[]{oldKey});
            }
            saveProfileBytes(db,root.toString().getBytes(StandardCharsets.UTF_8));
            ledgerCache.clear();
            ledgerCache.putAll(next);
            ledgerCached=true;
        }else{
            db.delete("ledger",null,null);
            saveProfileBytes(db,meta.getBytes(StandardCharsets.UTF_8));
            ledgerCache.clear();
            ledgerCached=true;
        }
    }
    private byte[] parts(SQLiteDatabase db){
        try{return readParts(db);}catch(IOException ex){throw new IllegalStateException(ex);}
    }
    private String metadata(SQLiteDatabase db){
        byte[] raw=parts(db);
        if(raw.length==0)return "";
        String meta=open(db,"profile",raw);
        java.util.Map<String,String> rows=readLedgerRows(db);
        if(rows.isEmpty())return meta;
        try{
            JSONObject root=new JSONObject(meta);
            JSONObject journalObj=root.optJSONObject("journal");
            if(journalObj==null){journalObj=new JSONObject();root.put("journal",journalObj);}
            journalObj.put("ledger",buildLedger(rows));
            return root.toString();
        }catch(Exception e){throw new IllegalStateException(e);}
    }
    private byte[] readParts(SQLiteDatabase db)throws IOException{
        // Keep each row small enough for the Android cursor window.
        ByteArrayOutputStream bytes=new ByteArrayOutputStream();
        try(Cursor c=db.rawQuery("SELECT data FROM profile ORDER BY part",null)){
            while(c.moveToNext())bytes.write(c.getBlob(0));
        }
        return bytes.toByteArray();
    }
    synchronized String load() throws Exception {
        return load(false);
    }
    synchronized String load(boolean paged) throws Exception {
        try{
            SQLiteDatabase db=getWritableDatabase();
            db.delete("pending",null,null);
            staged=0;
            String meta=metadata(db);
            if(meta.isEmpty()){
                try{
                    String out=new String(legacy.readFully(),StandardCharsets.UTF_8);
                    lastError="";
                    return out;
                }catch(FileNotFoundException ex){
                    if(legacy.getBaseFile().exists()){lastError="load_failed";throw ex;}
                    lastError="";
                    return "";
                }
            }
            // Legacy files above contain full sessions and must bypass summary paging.
            if(paged){
                JSONObject header=new JSONObject(meta);
                header.remove("log");
                lastError="";
                return header.put("indexed",true).toString();
            }
            StringWriter out=new StringWriter();
            write(db,meta,out,true);
            lastError="";
            return out.toString();
        }catch(Exception e){
            lastError=errorKind(e,"load_failed");
            throw e;
        }
    }
    synchronized String loadPage(int limit,int offset)throws Exception{
        if(limit<=0){lastError="";return "[]";}
        try{
            SQLiteDatabase db=getReadableDatabase();
            StringWriter out=new StringWriter();
            writeRows(db,out,true,limit,Math.max(0,offset));
            lastError="";
            return out.toString();
        }catch(Exception e){
            lastError=errorKind(e,"page_failed");
            throw e;
        }
    }
    synchronized String session(String id){
        try(Cursor c=getReadableDatabase().rawQuery("SELECT data FROM sessions WHERE id=?",new String[]{id})){
            if(c.moveToFirst()){
                String out=open(getReadableDatabase(),"data/"+id,c.getBlob(0));
                lastError="";
                return out;
            }
        }catch(RuntimeException e){
            lastError=errorKind(e,"session_failed");
            throw e;
        }
        lastError="session_missing";
        throw new IllegalStateException("Missing session");
    }
    synchronized void export(Writer out)throws Exception{
        SQLiteDatabase db=getReadableDatabase();
        write(db,metadata(db),out,false);
    }
    private void write(SQLiteDatabase db,String meta,Writer out,boolean compact)throws Exception{
        JSONObject head=new JSONObject(meta);
        head.remove("log");
        if(compact)head.put("indexed",true);
        else {head.remove("sharing");head.put("allowCredits",false);}
        String prefix=head.toString();
        out.write(prefix,0,prefix.length()-1);
        out.write(",\"log\":");
        writeRows(db,out,compact,-1,0);
        out.write('}');
    }
    private void writeRows(SQLiteDatabase db,Writer out,boolean compact,int limit,int offset)throws Exception{
        out.write('[');
        String field=compact?"summary":"data";
        String sql="SELECT id,"+field+" FROM sessions ORDER BY stamp DESC,rowid DESC"
            +(limit>0?" LIMIT "+limit+" OFFSET "+offset:"");
        try(Cursor c=db.rawQuery(sql,null)){
            int count=0;
            while(c.moveToNext()){
                if(!compact&&++count>50000)throw new IOException("Too many sessions");
                if(!c.isFirst())out.write(',');
                String data=open(db,field+"/"+c.getString(0),c.getBlob(1));
                if(!compact)data=new JSONObject(data).put("audio",false).put("keep",false).toString();
                out.write(data);
            }
        }
        out.write(']');
    }
    private int insert(SQLiteDatabase db,String table,String changes)throws Exception{
        JSONArray rows=new JSONArray(changes);
        for(int i=0;i<rows.length();i++){
            JSONArray r=rows.getJSONArray(i);
            String id=r.getString(0);
            byte[] dataBytes=r.getString(2).getBytes(StandardCharsets.UTF_8);
            byte[] summaryBytes=r.getString(3).getBytes(StandardCharsets.UTF_8);
            if(dataBytes.length>1000000||summaryBytes.length>1000000)
                throw new IOException("Session too large");
            db.execSQL("INSERT OR REPLACE INTO "+table+" VALUES(?,?,?,?)",
                new Object[]{id,r.getLong(1),
                    seal(db,"data/"+id,dataBytes),
                    seal(db,"summary/"+id,summaryBytes)});
        }
        return rows.length();
    }
    // Large restores stage bounded batches. No staged session is visible before commit.
    synchronized boolean stage(String rows,boolean first){
        try{
            SQLiteDatabase db=getWritableDatabase();
            db.beginTransaction();
            int count;
            try{
                if(first)db.delete("pending",null,null);
                count=insert(db,"pending",rows);
                db.setTransactionSuccessful();
            }finally{db.endTransaction();}
            staged=(first?0:staged)+count;
            lastError="";
            return true;
        }catch(Exception e){lastError="stage_failed";discard();return false;}
    }
    synchronized void discard(){
        staged=0;
        try{getWritableDatabase().delete("pending",null,null);}catch(Exception ignored){}
    }
    synchronized boolean commit(String meta,String changes,String removed,int count){
        try{
            if(count!=staged){lastError="count_mismatch";discard();return false;}
            SQLiteDatabase db=getWritableDatabase();
            JSONArray ids=new JSONArray(removed);
            db.beginTransaction();
            try{
                saveMeta(db,meta);
                for(int i=0;i<ids.length();i++)db.delete("sessions","id=?",new String[]{ids.getString(i)});
                if(staged!=0){
                    db.execSQL("INSERT OR REPLACE INTO sessions SELECT * FROM pending");
                    db.delete("pending",null,null);
                }
                insert(db,"sessions",changes);
                db.setTransactionSuccessful();
            }finally{db.endTransaction();}
            staged=0;
            lastError="";
            legacy.delete(); // The old JSON remains intact until the first successful transaction.
            return true;
        }catch(Exception e){ledgerCache.clear();ledgerCached=false;lastError=errorKind(e,"commit_failed");discard();return false;}
    }
}
