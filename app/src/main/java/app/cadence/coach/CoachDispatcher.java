package app.cadence.coach;

import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;
import java.io.File;
import java.util.ArrayList;
import java.util.List;
import javax.crypto.SecretKey;

/** Coordinates background Coach AI requests, provider fallbacks, and cancellation for MainActivity. */
final class CoachDispatcher {
    interface Host {
        boolean isDead();
        boolean submitWorker(Runnable task);
        void runOnUi(Runnable task);
        void send(String event, Object data);
        void warn(String message);
        String secretFor(Coach.Service service);
        File audioFile(String id);
        SecretKey masterKey() throws Exception;
        byte[] samplePcm() throws Exception;
    }

    private final Host host;
    private volatile Coach active;

    CoachDispatcher(Host host) {
        this.host = host;
    }

    static Coach.Service serviceFor(String provider) {
        if ("google".equals(provider)) return Coach.Service.GOOGLE;
        if ("nvidia".equals(provider)) return Coach.Service.NVIDIA;
        if ("opencode".equals(provider)) return Coach.Service.OPENCODE;
        return null;
    }

    static String providerKey(Coach.Service service) {
        if (service == Coach.Service.OPENCODE) return "opencode";
        return service == Coach.Service.GOOGLE ? "google" : "nvidia";
    }

    static String errorMessage(Exception e) {
        return e instanceof Coach.Issue
            ? e.getMessage()
            : e instanceof JSONException
                ? "Could not read the reply. Please try again."
                : "Network error. Check your connection and try again.";
    }

    void ask(JSONObject job, boolean test, boolean audioAnalyse, Coach.Service service) {
        if (active != null) {
            host.warn("Finish the current request first.");
            return;
        }
        boolean review = !audioAnalyse;
        List<Coach.Service> services = new ArrayList<>();
        List<String> models = new ArrayList<>();
        services.add(service);
        models.add(job.optString("model"));
        if (review && !test && !job.optBoolean("upgrade37") && job.has("fallbacks")) {
            JSONArray fb = job.optJSONArray("fallbacks");
            if (fb != null) {
                for (int i = 0; i < fb.length() && services.size() < 9; i++) {
                    JSONObject row = fb.optJSONObject(i);
                    if (row == null) continue;
                    Coach.Service fs = serviceFor(row.optString("provider"));
                    String fm = row.optString("model", "");
                    String fkey = fs == null ? "" : host.secretFor(fs);
                    if (fs != null && fkey != null && !fkey.isEmpty()) {
                        services.add(fs);
                        models.add(fm);
                    }
                }
            }
        }
        Coach initial = new Coach(services.get(0), host.secretFor(services.get(0)), models.get(0),
            text -> host.runOnUi(() -> {
                if (active == null || host.isDead()) return;
                host.send("status", text);
            }));
        synchronized (this) {
            active = initial;
        }
        boolean started = host.submitWorker(() -> {
            Coach c = initial;
            Exception lastError = null;
            for (int i = 0; i < services.size(); i++) {
                Coach.Service s = services.get(i);
                String m = models.get(i);
                if (i > 0) {
                    final Coach prev = c;
                    final Coach next = new Coach(s, host.secretFor(s), m,
                        text -> host.runOnUi(() -> {
                            if (active == null || host.isDead()) return;
                            host.send("status", text);
                        }));
                    synchronized (this) {
                        if (host.isDead() || prev.stopped || active != prev) return;
                        active = next;
                        c = next;
                    }
                    host.runOnUi(() -> {
                        if (!host.isDead() && active == next) {
                            host.send("status", "Primary failed. Trying " + s.label);
                        }
                    });
                }
                final Coach current = c;
                try {
                    JSONObject result = new JSONObject();
                    boolean sample = test && s == Coach.Service.GOOGLE && job.optBoolean("captionSample");
                    boolean list = test && job.optBoolean("catalog");
                    boolean probe = sample || (test && job.has("prompt"));
                    if (list) {
                        result = current.models();
                    } else if (sample) {
                        result = current.probeTranscription(host.samplePcm());
                    } else if (probe) {
                        result = current.probe(job.getString("prompt"));
                    } else if (test) {
                        current.test();
                    } else if (audioAnalyse) {
                        result = current.analyse(host.audioFile(job.getString("id")), job, host.masterKey());
                        result.put("_provider", providerKey(s));
                        result.put("_model", m == null || m.isEmpty() ? s.model : m);
                    } else if (job.optBoolean("captionJob")) {
                        if (s != Coach.Service.GOOGLE) throw new Coach.Issue("Choose a Gemini audio model.");
                        result = current.transcribe(host.audioFile(job.getString("id")), host.masterKey());
                        result.put("id", job.getString("id"));
                    } else {
                        final String attempted = providerKey(s);
                        host.runOnUi(() -> host.send("providerAttempt", attempted));
                        result = current.review(job);
                        result.put("_provider", providerKey(s));
                        result.put("_model", m == null || m.isEmpty() ? s.model : m);
                    }
                    current.check();
                    final JSONObject response = result;
                    host.runOnUi(() -> {
                        synchronized (CoachDispatcher.this) {
                            if (host.isDead() || active != current || current.stopped) return;
                            active = null;
                        }
                        if (list) host.send("modelList", response);
                        else if (probe) host.send("modelAnswer", response);
                        else if (test) host.send("testOK", s.label);
                        else host.send(audioAnalyse ? "result" : job.optBoolean("captionJob") ? "transcript20" : "liveReport", response);
                    });
                    return;
                } catch (Exception e) {
                    if (e instanceof java.util.concurrent.CancellationException || current.stopped || host.isDead() || active != current) {
                        return;
                    }
                    lastError = e;
                }
            }
            final Coach failed = c;
            final String msg = services.size() > 1
                ? "All " + services.size() + " models failed. Last error: " + errorMessage(lastError)
                : errorMessage(lastError);
            host.runOnUi(() -> {
                synchronized (CoachDispatcher.this) {
                    if (host.isDead() || active != failed || failed.stopped) return;
                    active = null;
                }
                host.warn(msg);
            });
        });
        if (!started) {
            synchronized (this) {
                if (active == initial) active = null;
            }
            host.warn("Could not start the request. Please try again.");
        }
    }

    void cancel() {
        Coach c;
        synchronized (this) {
            c = active;
            active = null;
        }
        if (c != null) c.cancel();
    }
}
