package app.cadence.coach;

/** Speech timing and signal checks for one pronunciation or shadowing take. */
final class CaptureQuality {
    private static final int MIN_PHONE_SPEECH = 5; // 160 ms over 32 ms model windows
    private static final int MIN_SHADOW_SPEECH = 9; // 288 ms
    private static final int PHONE_TAIL = 29; // 928 ms of trailing silence
    private static final int SHADOW_TAIL = 50; // 1.6 seconds

    private final int minSpeech;
    private final int requiredTail;
    private double highestRms, secondRms;
    private int speechWindows, silentWindows, clippedBlocks, hotSamples, clippedSamples;
    private boolean inSpeech;

    CaptureQuality(boolean shadowing) {
        minSpeech = shadowing ? MIN_SHADOW_SPEECH : MIN_PHONE_SPEECH;
        requiredTail = shadowing ? SHADOW_TAIL : PHONE_TAIL;
    }

    void observe(double rms, int samples, int clipped) {
        if (rms >= highestRms) {
            secondRms = highestRms;
            highestRms = rms;
        } else {
            secondRms = Math.max(secondRms, rms);
        }
        if (rms >= 500) {
            hotSamples += samples;
            clippedSamples += clipped;
            if (clipped >= 40) clippedBlocks++;
        }
    }

    void speech(float probability) {
        inSpeech = probability >= (inSpeech ? .35f : .5f);
        if (inSpeech) {
            speechWindows++;
            silentWindows = 0;
        } else {
            silentWindows++;
        }
    }

    void clearTail() {
        silentWindows = 0;
        inSpeech = false;
    }

    boolean speechDetected() {
        return speechWindows >= minSpeech;
    }

    boolean endpoint() {
        return speechDetected() && silentWindows >= requiredTail;
    }

    String rejection(boolean modelAvailable, int activeBlocks) {
        if (clippedBlocks >= 2 || (clippedSamples >= 80 && clippedSamples * 50L >= hotSamples)) {
            return "clipped";
        }
        if (highestRms < 70) return "no-speech";
        if (secondRms < 230) return "quiet";
        if (modelAvailable ? !speechDetected() : activeBlocks < 3) return "no-speech";
        return "";
    }
}
