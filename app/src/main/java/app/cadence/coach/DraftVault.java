package app.cadence.coach;

import java.nio.charset.StandardCharsets;
import java.security.GeneralSecurityException;
import javax.crypto.Cipher;
import javax.crypto.SecretKey;
import javax.crypto.spec.GCMParameterSpec;

// Distinguish this payload from credentials and other data held under the device key.
final class DraftVault {
    static final int MAX=640000;
    private static final byte[] PURPOSE="Cadence/LiveDraft/1".getBytes(StandardCharsets.UTF_8);
    static byte[] seal(SecretKey key,String data) throws GeneralSecurityException {
        byte[] text=data.getBytes(StandardCharsets.UTF_8);
        if(text.length==0||text.length>MAX)throw new GeneralSecurityException();
        Cipher cipher=Cipher.getInstance("AES/GCM/NoPadding");
        cipher.init(Cipher.ENCRYPT_MODE,key);
        cipher.updateAAD(PURPOSE);
        byte[] iv=cipher.getIV(),encrypted=cipher.doFinal(text);
        if(iv.length!=12)throw new GeneralSecurityException();
        byte[] result=new byte[12+encrypted.length];
        System.arraycopy(iv,0,result,0,12);
        System.arraycopy(encrypted,0,result,12,encrypted.length);
        return result;
    }
    static String open(SecretKey key,byte[] data) throws GeneralSecurityException {
        if(data.length<=28||data.length>MAX+28)throw new GeneralSecurityException();
        Cipher cipher=Cipher.getInstance("AES/GCM/NoPadding");
        cipher.init(Cipher.DECRYPT_MODE,key,new GCMParameterSpec(128,data,0,12));
        cipher.updateAAD(PURPOSE);
        return new String(cipher.doFinal(data,12,data.length-12),StandardCharsets.UTF_8);
    }
}
