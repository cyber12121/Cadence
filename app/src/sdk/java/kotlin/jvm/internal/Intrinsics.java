package kotlin.jvm.internal;

/** Minimal Intrinsics shim for standalone build_apk.py packaging of Kotlin-compiled AARs (sherpa-onnx). */
public final class Intrinsics {
    private Intrinsics() {}

    public static void checkNotNullParameter(Object value, String paramName) {
        if (value == null) {
            throw new NullPointerException("Parameter specified as non-null is null: " + paramName);
        }
    }

    public static void checkNotNullExpressionValue(Object value, String expression) {
        if (value == null) {
            throw new NullPointerException(expression + " must not be null");
        }
    }

    public static void checkNotNull(Object object) {
        if (object == null) {
            throw new NullPointerException();
        }
    }

    public static void checkNotNull(Object object, String message) {
        if (object == null) {
            throw new NullPointerException(message);
        }
    }

    public static boolean areEqual(Object first, Object second) {
        return first == null ? second == null : first.equals(second);
    }

    public static String stringPlus(String self, Object other) {
        return self + other;
    }
}
