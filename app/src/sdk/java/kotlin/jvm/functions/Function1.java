package kotlin.jvm.functions;

/** Minimal Function1 interface for standalone build_apk.py packaging of Kotlin-compiled AARs (sherpa-onnx). */
public interface Function1<P1, R> {
    R invoke(P1 p1);
}
