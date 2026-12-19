package app.cadence.coach;

import android.security.keystore.*;
import java.security.KeyStore;
import javax.crypto.*;

/** Device-only wrapping key. Never silently replace a missing key for an existing journal. */
final class JournalKey {
    private static final String ALIAS="cadence-history-wrap-v1";
    static SecretKey get(boolean create)throws Exception{
        KeyStore store=KeyStore.getInstance("AndroidKeyStore");
        store.load(null);
        if(store.containsAlias(ALIAS))return (SecretKey)store.getKey(ALIAS,null);
        if(!create)throw new java.io.IOException("Missing journal key");
        KeyGenerator gen=KeyGenerator.getInstance("AES","AndroidKeyStore");
        gen.init(new KeyGenParameterSpec.Builder(ALIAS,KeyProperties.PURPOSE_ENCRYPT|KeyProperties.PURPOSE_DECRYPT)
            .setBlockModes(KeyProperties.BLOCK_MODE_GCM)
            .setEncryptionPaddings(KeyProperties.ENCRYPTION_PADDING_NONE).build());
        return gen.generateKey();
    }
}
