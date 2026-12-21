package app.cadence.coach;

import ai.onnxruntime.OnnxTensor;
import ai.onnxruntime.OrtEnvironment;
import ai.onnxruntime.OrtException;
import ai.onnxruntime.OrtSession;
import android.content.res.AssetFileDescriptor;
import android.content.res.AssetManager;
import java.io.FileInputStream;
import java.io.IOException;
import java.nio.ByteBuffer;
import java.nio.LongBuffer;
import java.nio.channels.FileChannel;
import java.util.Arrays;
import java.util.HashMap;
import java.util.Map;

/** One streaming Silero session. Context and recurrent state belong to this take. */
final class SileroVad implements AutoCloseable {
    static final int WINDOW = 512;
    private static final int CONTEXT = 64;
    private final OrtEnvironment environment;
    private final OrtSession session;
    private final float[][] audio = new float[1][CONTEXT + WINDOW];
    private float[][][] state = new float[2][1][128];
    private int used;

    SileroVad(AssetManager assets) throws IOException, OrtException {
        environment = OrtEnvironment.getEnvironment();
        try (AssetFileDescriptor descriptor = assets.openFd("silero/silero_vad.onnx");
             FileInputStream input = descriptor.createInputStream();
             OrtSession.SessionOptions options = new OrtSession.SessionOptions()) {
            ByteBuffer model = input.getChannel().map(FileChannel.MapMode.READ_ONLY,
                descriptor.getStartOffset(), descriptor.getLength());
            options.setIntraOpNumThreads(1);
            options.setInterOpNumThreads(1);
            session = environment.createSession(model, options);
        }
    }

    void accept(short[] pcm, CaptureQuality quality) throws OrtException {
        for (short sample : pcm) {
            audio[0][CONTEXT + used++] = sample / 32768f;
            if (used == WINDOW) predict(quality);
        }
    }

    void flush(CaptureQuality quality) throws OrtException {
        if (used == 0) return;
        Arrays.fill(audio[0], CONTEXT + used, CONTEXT + WINDOW, 0f);
        predict(quality);
    }

    void reset() {
        used = 0;
        Arrays.fill(audio[0], 0f);
        state = new float[2][1][128];
    }

    private void predict(CaptureQuality quality) throws OrtException {
        try (OnnxTensor input = OnnxTensor.createTensor(environment, audio);
             OnnxTensor memory = OnnxTensor.createTensor(environment, state);
             OnnxTensor rate = OnnxTensor.createTensor(environment,
                 LongBuffer.wrap(new long[]{Take.RATE}), new long[0])) {
            Map<String, OnnxTensor> inputs = new HashMap<>();
            inputs.put("input", input);
            inputs.put("state", memory);
            inputs.put("sr", rate);
            try (OrtSession.Result result = session.run(inputs)) {
                float probability = ((float[][]) result.get("output").get().getValue())[0][0];
                state = (float[][][]) result.get("stateN").get().getValue();
                quality.speech(probability);
            }
        }
        System.arraycopy(audio[0], WINDOW, audio[0], 0, CONTEXT);
        used = 0;
    }

    @Override public void close() {
        try {
            session.close();
        } catch (OrtException ignored) {
            // Recording and its WAV header do not depend on session cleanup.
        }
    }
}
