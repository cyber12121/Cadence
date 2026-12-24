package app.cadence.coach;

import android.media.AudioAttributes;
import android.media.AudioFormat;
import android.media.AudioTrack;
import android.os.Handler;
import android.os.Looper;
import android.view.HapticFeedbackConstants;
import android.view.View;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.Set;

/** Local earcon and haptic feedback player. Never requests audio focus or overrides system haptic settings. */
final class AudioCuePlayer {
    private static short[] tone(int start, int end, int n) {
        short[] pcm = new short[n];
        for (int i = 0; i < n; i++) {
            int hz = i < n / 2 ? start : end;
            double envelope = Math.sin(Math.PI * i * (start == end ? 1 : 2) / n);
            pcm[i] = (short) (1450 * envelope * envelope * Math.sin(2 * Math.PI * hz * i / 16000));
        }
        return pcm;
    }

    private static final short[] CONNECTED = tone(440, 660, 2080);
    private static final short[] ENDED = tone(660, 440, 2080);
    private static final short[] CORRECT = tone(740, 740, 1120);
    private static final short[] STEP = tone(523, 659, 2080);
    private static final short[] DONE = tone(523, 784, 3200);

    private final Handler releases = new Handler(Looper.getMainLooper());
    private final Set<AudioTrack> tracks = new HashSet<>();

    private void releaseTrack(AudioTrack track) {
        if (tracks.remove(track)) {
            try {
                track.release();
            } catch (RuntimeException ignored) {
            }
        }
    }

    void play(View view, String event, boolean sound, boolean touch) {
        if (view == null || event == null) return;
        if (touch) {
            view.performHapticFeedback("tap".equals(event)
                ? HapticFeedbackConstants.VIRTUAL_KEY
                : HapticFeedbackConstants.CONTEXT_CLICK);
        }
        if (!sound) return;
        short[] pcm;
        switch (event) {
            case "connected": pcm = CONNECTED; break;
            case "ended": pcm = ENDED; break;
            case "correct":
            case "success": pcm = CORRECT; break;
            case "step": pcm = STEP; break;
            case "done": pcm = DONE; break;
            default: return;
        }
        try {
            int n = pcm.length;
            AudioTrack track = new AudioTrack.Builder()
                .setAudioAttributes(new AudioAttributes.Builder()
                    .setUsage(AudioAttributes.USAGE_ASSISTANCE_SONIFICATION)
                    .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION).build())
                .setAudioFormat(new AudioFormat.Builder()
                    .setSampleRate(16000)
                    .setChannelMask(AudioFormat.CHANNEL_OUT_MONO)
                    .setEncoding(AudioFormat.ENCODING_PCM_16BIT).build())
                .setTransferMode(AudioTrack.MODE_STATIC)
                .setBufferSizeInBytes(n * 2).build();
            tracks.add(track);
            releases.postDelayed(() -> releaseTrack(track), 500);
            if (track.write(pcm, 0, n) == n) track.play();
        } catch (RuntimeException ignored) {
            // Feedback is optional on devices without a usable audio route.
        }
    }

    void releaseAll() {
        releases.removeCallbacksAndMessages(null);
        for (AudioTrack track : new ArrayList<>(tracks)) releaseTrack(track);
    }
}
