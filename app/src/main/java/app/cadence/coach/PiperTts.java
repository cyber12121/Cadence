package app.cadence.coach;

import android.content.Context;
import android.content.SharedPreferences;
import android.media.AudioAttributes;
import android.media.AudioFormat;
import android.media.AudioTrack;
import android.util.Log;
import java.io.BufferedInputStream;
import java.io.BufferedOutputStream;
import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.lang.reflect.Constructor;
import java.lang.reflect.Method;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.Collections;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.zip.ZipEntry;
import java.util.zip.ZipInputStream;
import org.json.JSONArray;
import org.json.JSONObject;

/**
 * Offline neural TTS wrapper backed by sherpa-onnx (Piper VITS models) via reflection.
 * Compiles and runs cleanly whether or not sherpa-onnx-*.aar is bundled in app/libs/.
 * When the native AAR or an active voice pack is absent, MainActivity falls back to Android TTS.
 */
final class PiperTts {
    interface Callback {
        void onComplete(String token, boolean ok, byte[] pcm16, int sampleRate);
    }

    static final class CatalogVoice {
        final String id;
        final String name;
        final String accent;
        final String gender;
        final String note;
        final String downloadUrl;

        CatalogVoice(String id, String name, String accent, String gender, String note, String downloadUrl) {
            this.id = id;
            this.name = name;
            this.accent = accent;
            this.gender = gender;
            this.note = note;
            this.downloadUrl = downloadUrl;
        }
    }

    private static final String PREFS = "cadence_piper_tts";
    private static final String KEY_ACTIVE = "active_voice";
    private static final String KEY_USER_SYSTEM = "user_chose_system_tts";
    static final String BUNDLED_VOICE_ID = "en_US-lessac-medium";
    static final String BUNDLED_ASSET = "piper/en_US-lessac-medium.zip";
    private static final String KEY_BUNDLED_EXTRACTED = "bundled_extracted_" + BUNDLED_VOICE_ID;
    private static final long MAX_IMPORT_BYTES = 260L * 1024L * 1024L;
    private static final int MAX_IMPORT_ENTRIES = 6000;
    private static final String RELEASE_BASE = "https://github.com/k2-fsa/sherpa-onnx/releases/download/tts-models/";

    static final List<CatalogVoice> CATALOG = Collections.unmodifiableList(Arrays.asList(
        new CatalogVoice("en_US-lessac-medium", "Lessac", "US", "Female", "Recommended · natural & clear",
            RELEASE_BASE + "vits-piper-en_US-lessac-medium.tar.bz2"),
        new CatalogVoice("en_US-amy-medium", "Amy", "US", "Female", "Warm conversational tone",
            RELEASE_BASE + "vits-piper-en_US-amy-medium.tar.bz2"),
        new CatalogVoice("en_GB-jenny_dioco-medium", "Jenny", "UK", "Female", "Clear British English",
            RELEASE_BASE + "vits-piper-en_GB-jenny_dioco-medium.tar.bz2"),
        new CatalogVoice("en_GB-alba-medium", "Alba", "UK", "Female", "Scottish English",
            RELEASE_BASE + "vits-piper-en_GB-alba-medium.tar.bz2"),
        new CatalogVoice("en_US-ryan-medium", "Ryan", "US", "Male", "Clear US male voice",
            RELEASE_BASE + "vits-piper-en_US-ryan-medium.tar.bz2")
    ));

    private final Context app;
    private final File voicesRoot;
    private final SharedPreferences prefs;
    private final boolean engineBundled;
    private final ExecutorService worker;
    private final AtomicInteger generation = new AtomicInteger();
    private final Runnable onStateChanged;

    private final Object engineLock = new Object();
    private Object loadedEngine;
    private String loadedVoiceId = "";
    private volatile AudioTrack activeTrack;
    private volatile boolean released;
    private volatile boolean installing;
    private volatile String lastError = "";

    PiperTts(Context context) {
        this(context, null);
    }

    PiperTts(Context context, Runnable onStateChanged) {
        this.app = context.getApplicationContext();
        this.onStateChanged = onStateChanged;
        this.voicesRoot = new File(app.getFilesDir(), "piper-voices");
        this.prefs = app.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
        this.engineBundled = detectEngine();
        this.worker = Executors.newSingleThreadExecutor(r -> {
            Thread t = new Thread(r, "Cadence-PiperTTS");
            t.setDaemon(true);
            return t;
        });
    }

    private void notifyStateChanged() {
        if (onStateChanged != null && !released) {
            try { onStateChanged.run(); } catch (Throwable ex) { Log.w("PiperTts", "State change callback failed", ex); }
        }
    }

    /**
     * One-time background extraction of the bundled Piper female voice pack asset.
     * Activates en_US-lessac-medium automatically on install/upgrade unless the user
     * explicitly switched back to Android system voice in Settings.
     */
    void ensureBundledVoiceAsync() {
        if (released || !engineBundled || installing) return;
        boolean userChoseSystem = prefs.getBoolean(KEY_USER_SYSTEM, false);
        String current = prefs.getString(KEY_ACTIVE, "");
        if (isVoiceInstalled(BUNDLED_VOICE_ID)) {
            if (!prefs.getBoolean(KEY_BUNDLED_EXTRACTED, false)) {
                prefs.edit().putBoolean(KEY_BUNDLED_EXTRACTED, true).apply();
            }
            if ((current == null || current.isEmpty()) && !userChoseSystem) {
                prefs.edit().putString(KEY_ACTIVE, BUNDLED_VOICE_ID).apply();
                notifyStateChanged();
            }
            return;
        }
        if (prefs.getBoolean(KEY_BUNDLED_EXTRACTED, false) && userChoseSystem) return;
        installing = true;
        Thread t = new Thread(() -> {
            boolean changed = false;
            try (InputStream in = app.getAssets().open(BUNDLED_ASSET)) {
                if (released) return;
                String id = importZip(in, BUNDLED_VOICE_ID + ".zip");
                SharedPreferences.Editor ed = prefs.edit().putBoolean(KEY_BUNDLED_EXTRACTED, true);
                String activeNow = prefs.getString(KEY_ACTIVE, "");
                if (!userChoseSystem && (activeNow == null || activeNow.isEmpty() || BUNDLED_VOICE_ID.equals(activeNow))) {
                    ed.putString(KEY_ACTIVE, id);
                }
                ed.apply();
                changed = true;
            } catch (java.io.FileNotFoundException ignored) {
                // Bundled asset not packaged in this build; Android TTS stays active.
            } catch (Throwable err) {
                lastError = err.getClass().getSimpleName() + (err.getMessage() != null ? ": " + err.getMessage() : "");
                android.util.Log.w("PiperTts", "Bundled Piper voice install failed: " + lastError, err);
                changed = true;
            } finally {
                installing = false;
                if (changed) notifyStateChanged();
            }
        }, "Cadence-PiperInstall");
        t.setDaemon(true);
        t.start();
    }

    private static boolean detectEngine() {
        try {
            Class.forName("com.k2fsa.sherpa.onnx.OfflineTts");
            return true;
        } catch (Throwable ignored) {
            return false;
        }
    }

    boolean isEngineBundled() {
        return engineBundled;
    }

    String getActiveVoiceId() {
        String id = prefs.getString(KEY_ACTIVE, "");
        if (id == null || id.isEmpty()) return "";
        return isVoiceInstalled(id) ? id : "";
    }

    boolean isReadyToSpeak() {
        return !released && engineBundled && !getActiveVoiceId().isEmpty();
    }

    boolean setActiveVoice(String voiceId) {
        String clean = voiceId == null ? "" : voiceId.trim();
        if (clean.isEmpty()) {
            prefs.edit().putString(KEY_ACTIVE, "").putBoolean(KEY_USER_SYSTEM, true).apply();
            return true;
        }
        if (!isValidVoiceId(clean) || !isVoiceInstalled(clean)) return false;
        prefs.edit().putString(KEY_ACTIVE, clean).putBoolean(KEY_USER_SYSTEM, false).apply();
        return true;
    }

    boolean isVoiceInstalled(String voiceId) {
        if (!isValidVoiceId(voiceId)) return false;
        return resolveVoiceFiles(new File(voicesRoot, voiceId)) != null;
    }

    private static boolean isValidVoiceId(String id) {
        return id != null && id.matches("[a-zA-Z0-9._-]{2,80}") && !id.equals(".") && !id.equals("..");
    }

    private static final class VoiceFiles {
        final File model;
        final File tokens;
        final File dataDir;

        VoiceFiles(File model, File tokens, File dataDir) {
            this.model = model;
            this.tokens = tokens;
            this.dataDir = dataDir;
        }
    }

    private static VoiceFiles resolveVoiceFiles(File dir) {
        if (dir == null || !dir.isDirectory()) return null;
        File tokens = new File(dir, "tokens.txt");
        File dataDir = new File(dir, "espeak-ng-data");
        if (!tokens.isFile() || !dataDir.isDirectory()) return null;
        File[] children = dir.listFiles();
        if (children == null) return null;
        File model = null;
        for (File f : children) {
            if (f.isFile() && f.getName().toLowerCase(Locale.ROOT).endsWith(".onnx")) {
                model = f;
                break;
            }
        }
        return model != null ? new VoiceFiles(model, tokens, dataDir) : null;
    }

    /**
     * Imports a Piper voice pack from a .zip stream into filesDir/piper-voices/<id>/.
     * Accepts zips whose root is either the files directly or a single enclosing folder.
     */
    String importZip(InputStream rawIn, String displayName) throws IOException {
        if (rawIn == null) throw new IOException("Could not open the selected voice pack.");
        if (!voicesRoot.exists() && !voicesRoot.mkdirs()) {
            throw new IOException("Could not create the offline voice storage folder.");
        }
        File staging = new File(voicesRoot, ".import-" + System.currentTimeMillis());
        if (!staging.mkdirs()) throw new IOException("Could not prepare voice import.");
        String canonicalStage = staging.getCanonicalPath() + File.separator;
        long totalBytes = 0;
        int entryCount = 0;
        byte[] buffer = new byte[16384];
        try (ZipInputStream zin = new ZipInputStream(new BufferedInputStream(rawIn, 32768))) {
            ZipEntry entry;
            while ((entry = zin.getNextEntry()) != null) {
                entryCount++;
                if (entryCount > MAX_IMPORT_ENTRIES) {
                    throw new IOException("Voice archive contains too many files.");
                }
                String name = entry.getName().replace('\\', '/');
                while (name.startsWith("/")) name = name.substring(1);
                if (name.isEmpty() || name.contains("..")) continue;
                File out = new File(staging, name);
                String canonicalOut = out.getCanonicalPath();
                if (!canonicalOut.startsWith(canonicalStage)) {
                    throw new IOException("Archive contains an unsafe file path.");
                }
                if (entry.isDirectory()) {
                    out.mkdirs();
                } else {
                    File parent = out.getParentFile();
                    if (parent != null && !parent.exists()) parent.mkdirs();
                    try (BufferedOutputStream bos = new BufferedOutputStream(new FileOutputStream(out), 16384)) {
                        int n;
                        while ((n = zin.read(buffer)) > 0) {
                            totalBytes += n;
                            if (totalBytes > MAX_IMPORT_BYTES) {
                                throw new IOException("Voice pack exceeds the 260 MB limit.");
                            }
                            bos.write(buffer, 0, n);
                        }
                    }
                }
                zin.closeEntry();
            }
            if (entryCount == 0) {
                throw new IOException("Choose a valid .zip Piper voice pack.");
            }
            File payloadRoot = unwrapSingleFolder(staging);
            VoiceFiles vf = resolveVoiceFiles(payloadRoot);
            if (vf == null) {
                throw new IOException("Voice pack must include a .onnx model, tokens.txt, and espeak-ng-data/.");
            }
            String voiceId = deriveVoiceId(vf.model.getName(), displayName);
            File target = new File(voicesRoot, voiceId);
            synchronized (engineLock) {
                if (voiceId.equals(loadedVoiceId)) {
                    releaseEngineLocked();
                }
            }
            if (target.exists()) deleteRecursive(target);
            if (!payloadRoot.renameTo(target)) {
                throw new IOException("Could not finalize voice installation.");
            }
            if (!payloadRoot.equals(staging)) deleteRecursive(staging);
            if (engineBundled || getActiveVoiceId().isEmpty()) {
                prefs.edit().putString(KEY_ACTIVE, voiceId).apply();
            }
            return voiceId;
        } catch (IOException ex) {
            deleteRecursive(staging);
            throw ex;
        }
    }

    private static File unwrapSingleFolder(File dir) {
        File current = dir;
        for (int depth = 0; depth < 3; depth++) {
            if (resolveVoiceFiles(current) != null) return current;
            File[] kids = current.listFiles(f -> !f.getName().startsWith(".") && !"__MACOSX".equals(f.getName()));
            if (kids != null && kids.length == 1 && kids[0].isDirectory()) {
                current = kids[0];
            } else {
                break;
            }
        }
        return current;
    }

    private static String deriveVoiceId(String modelFileName, String displayName) {
        String base = modelFileName;
        if (base != null && base.toLowerCase(Locale.ROOT).endsWith(".onnx")) {
            base = base.substring(0, base.length() - 5);
        }
        if (base == null || base.trim().isEmpty()) {
            base = displayName == null ? "piper-voice" : displayName.replaceAll("\\.zip$", "");
        }
        if (base.startsWith("vits-piper-")) base = base.substring("vits-piper-".length());
        base = base.replaceAll("[^a-zA-Z0-9._-]", "_");
        if (base.length() > 80) base = base.substring(0, 80);
        return base.length() >= 2 ? base : "piper-voice";
    }

    boolean deleteVoice(String voiceId) {
        if (!isValidVoiceId(voiceId)) return false;
        stop();
        synchronized (engineLock) {
            if (voiceId.equals(loadedVoiceId)) releaseEngineLocked();
        }
        if (voiceId.equals(prefs.getString(KEY_ACTIVE, ""))) {
            prefs.edit().putString(KEY_ACTIVE, "").apply();
        }
        File target = new File(voicesRoot, voiceId);
        return !target.exists() || deleteRecursive(target);
    }

    String getLastError() {
        return lastError;
    }

    boolean wasCancelled(int gen) {
        return released || generation.get() != gen;
    }

    int speak(String text, float rate, String token, boolean capturePcm, Callback callback) {
        final String voiceId = getActiveVoiceId();
        final int myGen = generation.incrementAndGet();
        if (released || !engineBundled || voiceId.isEmpty() || text == null || text.trim().isEmpty()) {
            if (callback != null) callback.onComplete(token, false, null, 0);
            return myGen;
        }
        stopActiveTrack();
        final float speed = Math.max(0.5f, Math.min(1.5f, rate));
        worker.execute(() -> {
            if (released || generation.get() != myGen) {
                if (callback != null) callback.onComplete(token, false, null, 0);
                return;
            }
            byte[] pcmBytes = null;
            int sampleRate = 22050;
            boolean ok = false;
            try {
                Object engine = ensureEngine(voiceId);
                if (engine == null || released || generation.get() != myGen) {
                    if (engine == null) lastError = "Voice pack files are missing.";
                    if (callback != null) callback.onComplete(token, false, null, 0);
                    return;
                }
                Object audio = invokeGenerate(engine, text, speed);
                if (audio == null || released || generation.get() != myGen) {
                    if (audio == null) lastError = "Piper returned no audio.";
                    if (callback != null) callback.onComplete(token, false, null, 0);
                    return;
                }
                float[] samples = extractSamples(audio);
                sampleRate = extractSampleRate(audio);
                if (samples == null || samples.length == 0 || sampleRate <= 0) {
                    lastError = "Piper produced empty audio.";
                    if (callback != null) callback.onComplete(token, false, null, 0);
                    return;
                }
                pcmBytes = floatToPcm16(samples);
                ok = playPcm(pcmBytes, sampleRate, myGen);
                if (ok) lastError = "";
            } catch (Throwable err) {
                Throwable root = err.getCause() != null ? err.getCause() : err;
                lastError = root.getClass().getSimpleName() + (root.getMessage() != null ? ": " + root.getMessage() : "");
                android.util.Log.w("PiperTts", "Piper speak failed: " + lastError, root);
                ok = false;
            }
            if (callback != null) {
                callback.onComplete(token, ok, capturePcm && ok ? pcmBytes : null, sampleRate);
            }
        });
        return myGen;
    }

    void stop() {
        generation.incrementAndGet();
        stopActiveTrack();
    }

    void release() {
        released = true;
        stop();
        worker.shutdownNow();
        synchronized (engineLock) {
            releaseEngineLocked();
        }
    }

    private void stopActiveTrack() {
        AudioTrack t = activeTrack;
        activeTrack = null;
        if (t != null) {
            try { t.pause(); } catch (Exception ex) { Log.w("PiperTts", "AudioTrack pause failed", ex); }
            try { t.flush(); } catch (Exception ex) { Log.w("PiperTts", "AudioTrack flush failed", ex); }
            try { t.stop(); } catch (Exception ex) { Log.w("PiperTts", "AudioTrack stop failed", ex); }
            try { t.release(); } catch (Exception ex) { Log.w("PiperTts", "AudioTrack release failed", ex); }
        }
    }

    private boolean playPcm(byte[] pcm, int sampleRate, int myGen) {
        if (released || generation.get() != myGen) return false;
        int minBuf = AudioTrack.getMinBufferSize(sampleRate, AudioFormat.CHANNEL_OUT_MONO, AudioFormat.ENCODING_PCM_16BIT);
        if (minBuf <= 0) { lastError = "AudioTrack buffer unavailable."; return false; }
        int bufSize = Math.max(minBuf * 2, 16384);
        AudioTrack track = new AudioTrack.Builder()
            .setAudioAttributes(new AudioAttributes.Builder()
                .setUsage(AudioAttributes.USAGE_MEDIA)
                .setContentType(AudioAttributes.CONTENT_TYPE_SPEECH)
                .build())
            .setAudioFormat(new AudioFormat.Builder()
                .setEncoding(AudioFormat.ENCODING_PCM_16BIT)
                .setSampleRate(sampleRate)
                .setChannelMask(AudioFormat.CHANNEL_OUT_MONO)
                .build())
            .setBufferSizeInBytes(bufSize)
            .setTransferMode(AudioTrack.MODE_STREAM)
            .build();
        if (track.getState() != AudioTrack.STATE_INITIALIZED) {
            lastError = "AudioTrack failed to initialize.";
            try { track.release(); } catch (Exception ex) { Log.w("PiperTts", "Uninitialized AudioTrack release failed", ex); }
            return false;
        }
        activeTrack = track;
        try {
            track.play();
            int offset = 0;
            int chunk = 4096;
            while (offset < pcm.length) {
                if (released || generation.get() != myGen) return false;
                int len = Math.min(chunk, pcm.length - offset);
                int written = track.write(pcm, offset, len, AudioTrack.WRITE_BLOCKING);
                if (written <= 0) { lastError = "AudioTrack write error " + written; return false; }
                offset += written;
            }
            if (released || generation.get() != myGen) return false;
            // Let MODE_STREAM finish draining all queued frames before releasing.
            long totalFrames = pcm.length / 2L;
            long deadline = android.os.SystemClock.elapsedRealtime() + (totalFrames * 1000L / Math.max(8000, sampleRate)) + 1500L;
            while (!released && generation.get() == myGen && android.os.SystemClock.elapsedRealtime() < deadline) {
                long played = track.getPlaybackHeadPosition() & 0xffffffffL;
                if (played >= totalFrames) return true;
                try { Thread.sleep(25); } catch (InterruptedException ie) { Thread.currentThread().interrupt(); break; }
            }
            if (!released && generation.get() == myGen) lastError = "Audio output stalled";
            return false;
        } catch (Exception err) {
            lastError = "AudioTrack playback error: " + err.getMessage();
            return false;
        } finally {
            if (activeTrack == track) activeTrack = null;
            try { track.stop(); } catch (Exception ex) { Log.w("PiperTts", "AudioTrack stop failed", ex); }
            try { track.release(); } catch (Exception ex) { Log.w("PiperTts", "AudioTrack release failed", ex); }
        }
    }

    private static byte[] floatToPcm16(float[] samples) {
        byte[] out = new byte[samples.length * 2];
        for (int i = 0; i < samples.length; i++) {
            float v = samples[i];
            if (v > 1.0f) v = 1.0f;
            else if (v < -1.0f) v = -1.0f;
            short s = (short) (v * 32767.0f);
            out[i * 2] = (byte) (s & 0xff);
            out[i * 2 + 1] = (byte) ((s >>> 8) & 0xff);
        }
        return out;
    }

    private Object ensureEngine(String voiceId) throws Exception {
        synchronized (engineLock) {
            if (loadedEngine != null && voiceId.equals(loadedVoiceId)) {
                return loadedEngine;
            }
            releaseEngineLocked();
            VoiceFiles vf = resolveVoiceFiles(new File(voicesRoot, voiceId));
            if (vf == null) return null;
            Object vits = newInstanceDefault("com.k2fsa.sherpa.onnx.OfflineTtsVitsModelConfig");
            setProp(vits, "setModel", String.class, vf.model.getAbsolutePath());
            setProp(vits, "setTokens", String.class, vf.tokens.getAbsolutePath());
            setProp(vits, "setDataDir", String.class, vf.dataDir.getAbsolutePath());

            Object modelCfg = newInstanceDefault("com.k2fsa.sherpa.onnx.OfflineTtsModelConfig");
            setProp(modelCfg, "setVits", vits.getClass(), vits);
            setProp(modelCfg, "setNumThreads", int.class, 2);
            setProp(modelCfg, "setProvider", String.class, "cpu");
            setProp(modelCfg, "setDebug", boolean.class, false);

            Object ttsCfg = newInstanceDefault("com.k2fsa.sherpa.onnx.OfflineTtsConfig");
            setProp(ttsCfg, "setModel", modelCfg.getClass(), modelCfg);

            Class<?> ttsCls = Class.forName("com.k2fsa.sherpa.onnx.OfflineTts");
            Constructor<?> ctor = ttsCls.getConstructor(android.content.res.AssetManager.class, ttsCfg.getClass());
            Object engine = ctor.newInstance(null, ttsCfg);
            loadedEngine = engine;
            loadedVoiceId = voiceId;
            return engine;
        }
    }

    private static Object newInstanceDefault(String className) throws Exception {
        Class<?> cls = Class.forName(className);
        try {
            return cls.getDeclaredConstructor().newInstance();
        } catch (NoSuchMethodException ignored) {
            // Kotlin data classes emit a synthetic (..., int mask, DefaultConstructorMarker) constructor
            // where setting every bit selects each field's Kotlin default value.
            for (Constructor<?> c : cls.getConstructors()) {
                Class<?>[] params = c.getParameterTypes();
                if (params.length >= 2
                        && params[params.length - 2] == int.class
                        && "kotlin.jvm.internal.DefaultConstructorMarker".equals(params[params.length - 1].getName())) {
                    int valueCount = params.length - 2;
                    Object[] args = new Object[params.length];
                    for (int i = 0; i < valueCount; i++) {
                        Class<?> p = params[i];
                        if (!p.isPrimitive()) args[i] = null;
                        else if (p == boolean.class) args[i] = Boolean.FALSE;
                        else if (p == float.class) args[i] = 0f;
                        else if (p == double.class) args[i] = 0d;
                        else if (p == long.class) args[i] = 0L;
                        else if (p == int.class) args[i] = 0;
                        else if (p == short.class) args[i] = (short) 0;
                        else if (p == byte.class) args[i] = (byte) 0;
                        else if (p == char.class) args[i] = '\0';
                    }
                    args[params.length - 2] = valueCount >= 31 ? -1 : (1 << valueCount) - 1;
                    args[params.length - 1] = null;
                    return c.newInstance(args);
                }
            }
            throw new NoSuchMethodException(className + " has no default or Kotlin-default constructor");
        }
    }

    private static void setProp(Object target, String setter, Class<?> argType, Object value) throws Exception {
        Method m = target.getClass().getMethod(setter, argType);
        m.invoke(target, value);
    }

    private static Object invokeGenerate(Object engine, String text, float speed) throws Exception {
        Class<?> cls = engine.getClass();
        try {
            Method m = cls.getMethod("generate", String.class, int.class, float.class);
            return m.invoke(engine, text, 0, speed);
        } catch (NoSuchMethodException ignored) {
            Method m = cls.getMethod("generate", String.class);
            return m.invoke(engine, text);
        }
    }

    private static float[] extractSamples(Object audio) throws Exception {
        Method m = audio.getClass().getMethod("getSamples");
        return (float[]) m.invoke(audio);
    }

    private static int extractSampleRate(Object audio) throws Exception {
        Method m = audio.getClass().getMethod("getSampleRate");
        Object val = m.invoke(audio);
        return val instanceof Integer ? (Integer) val : 22050;
    }

    private void releaseEngineLocked() {
        if (loadedEngine != null) {
            try {
                Method m = loadedEngine.getClass().getMethod("release");
                m.invoke(loadedEngine);
            } catch (Throwable ex) { Log.w("PiperTts", "Failed to release Piper engine", ex); }
            loadedEngine = null;
            loadedVoiceId = "";
        }
    }

    String statusJson() {
        try {
            String active = getActiveVoiceId();
            Map<String, CatalogVoice> catalogMap = new LinkedHashMap<>();
            for (CatalogVoice v : CATALOG) catalogMap.put(v.id, v);

            JSONArray arr = new JSONArray();
            List<String> seen = new ArrayList<>();
            for (CatalogVoice v : CATALOG) {
                File dir = new File(voicesRoot, v.id);
                VoiceFiles vf = resolveVoiceFiles(dir);
                boolean installed = vf != null;
                JSONObject o = new JSONObject();
                o.put("id", v.id);
                o.put("name", v.name);
                o.put("accent", v.accent);
                o.put("gender", v.gender);
                o.put("note", v.note);
                o.put("url", v.downloadUrl);
                o.put("installed", installed);
                o.put("active", installed && v.id.equals(active));
                o.put("bytes", installed ? dirSize(dir) : 0L);
                arr.put(o);
                seen.add(v.id);
            }
            File[] dirs = voicesRoot.listFiles();
            if (dirs != null) {
                Arrays.sort(dirs);
                for (File d : dirs) {
                    if (!d.isDirectory() || d.getName().startsWith(".") || seen.contains(d.getName())) continue;
                    if (resolveVoiceFiles(d) == null) continue;
                    String id = d.getName();
                    JSONObject o = new JSONObject();
                    o.put("id", id);
                    o.put("name", id);
                    o.put("accent", "Custom");
                    o.put("gender", "");
                    o.put("note", "Imported voice pack");
                    o.put("url", "");
                    o.put("installed", true);
                    o.put("active", id.equals(active));
                    o.put("bytes", dirSize(d));
                    arr.put(o);
                }
            }
            return new JSONObject()
                .put("engineBundled", engineBundled)
                .put("installing", installing)
                .put("ready", isReadyToSpeak())
                .put("active", active)
                .put("lastError", lastError)
                .put("voices", arr)
                .toString();
        } catch (Exception e) {
            return "{\"engineBundled\":false,\"ready\":false,\"active\":\"\",\"voices\":[]}";
        }
    }

    private static long dirSize(File f) {
        if (f == null || !f.exists()) return 0L;
        if (f.isFile()) return f.length();
        long total = 0L;
        File[] kids = f.listFiles();
        if (kids != null) {
            for (File k : kids) total += dirSize(k);
        }
        return total;
    }

    private static boolean deleteRecursive(File f) {
        if (f == null || !f.exists()) return true;
        if (f.isDirectory()) {
            File[] kids = f.listFiles();
            if (kids != null) {
                for (File k : kids) deleteRecursive(k);
            }
        }
        return f.delete();
    }
}
