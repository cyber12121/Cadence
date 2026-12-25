package app.cadence.coach;

import java.util.Arrays;
import java.util.Collections;
import java.util.HashSet;
import java.util.Set;

/** Least-privilege allowlist and input validation boundary for the WebView Device bridge. */
final class BridgeGuard {
    private BridgeGuard() {}

    static final int MAX_COMMAND_PAYLOAD = 1_048_576;
    static final int MAX_STAGE_CHARS = 4 * 1024 * 1024;
    static final int MAX_PRUNE_IDS = 10_000;
    static final int MAX_BUNDLE_IDS = 500;

    static final Set<String> ALLOWED_COMMANDS = Collections.unmodifiableSet(new HashSet<>(Arrays.asList(
        // Live session
        "liveStart", "liveReconnectToken", "liveEnd",
        "previewStart", "previewPlay",
        "liveMic", "liveMute", "livePlay", "liveInterrupt",
        // Audio, speech & pronunciation
        "delivery39", "score21", "shadowZipa",
        "chooseClip", "listenClip", "forgetClip", "stopStream20",
        "record", "pause", "resume", "stop", "silence",
        "shadowReference", "paperAudio",
        "eslListen31", "eslStop31",
        "speak", "piperSelect", "piperImport", "piperDelete",
        "play", "speed20", "seek20", "protect20", "delete", "prune",
        // Coach / AI providers
        "nvidiaKey", "forgetNvidia", "opencodeKey", "forgetOpencode", "googleKey", "forgetGoogle",
        "googleModels", "testNvidia", "testOpencode",
        "transcribe20", "liveReview", "analyse", "cancel",
        // Backup & data
        "export", "autoSetup", "packFile", "retention", "localRestore",
        "autoNow", "autoStop", "discardBundle21", "bundle21", "protectedExport", "import",
        // UI / app
        "copy", "copyFeedbackPrompt", "link", "reminder31", "setTheme", "exit"
    )));

    static final Set<String> ALLOWED_COMMIT_ACTIONS = Collections.unmodifiableSet(new HashSet<>(Arrays.asList(
        "", "boot", "change", "save", "merge", "replace"
    )));

    static final Set<String> ALLOWED_CUE_EVENTS = Collections.unmodifiableSet(new HashSet<>(Arrays.asList(
        "tap", "connected", "ended", "correct", "success", "step", "done", "warn"
    )));

    static boolean isAllowedCommand(String action) {
        return action != null && ALLOWED_COMMANDS.contains(action);
    }

    static boolean isAllowedPayload(String payload) {
        return payload == null || payload.length() <= MAX_COMMAND_PAYLOAD;
    }

    static boolean isAllowedCommitAction(String action) {
        return action != null && ALLOWED_COMMIT_ACTIONS.contains(action);
    }

    static boolean isAllowedCueEvent(String event) {
        return event != null && ALLOWED_CUE_EVENTS.contains(event);
    }

    static boolean isVoiceId(String id) {
        return id != null && id.matches("[0-9a-f]{32}");
    }

    static boolean isSafeId(String id) {
        return id != null && !id.isEmpty() && id.length() <= 80
            && !id.contains("..") && id.matches("[A-Za-z0-9._-]+");
    }

    static int clampSeconds(int seconds) {
        return Math.max(1, Math.min(1800, seconds));
    }

    static int clampMinute(int minute) {
        return Math.max(-1, Math.min(1439, minute));
    }

    static int clampRetention(int days) {
        return Math.max(0, Math.min(365, days));
    }
}
