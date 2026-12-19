"""Exercise the production checkpoint cipher on the host without an Android key."""
import os, subprocess, tempfile
from pathlib import Path

root = Path(__file__).resolve().parents[1]
jdk = Path(os.environ['JAVA_HOME']) / 'bin'
java = root/'app/src/main/java/app/cadence/coach'
with tempfile.TemporaryDirectory(dir=root/'build') as tmp:
    td=Path(tmp)
    test=td/'TestDraft.java'
    test.write_text('''package app.cadence.coach;
import javax.crypto.*;
import java.util.Arrays;
import java.security.GeneralSecurityException;
class TestDraft {
    static void reject(SecretKey key,byte[] bytes) throws Exception {
        try { DraftVault.open(key,bytes); throw new AssertionError(); }
        catch(GeneralSecurityException expected) {}
    }
    public static void main(String[] args) throws Exception {
        KeyGenerator gen=KeyGenerator.getInstance("AES"); gen.init(256);
        SecretKey key=gen.generateKey();
        String text="a private transcript — café ".repeat(10000);
        byte[] a=DraftVault.seal(key,text),b=DraftVault.seal(key,text);
        assert !Arrays.equals(a,b);
        assert text.equals(DraftVault.open(key,a));
        reject(gen.generateKey(),a);
        reject(key,Arrays.copyOf(a,20));
        a[70]^=1; reject(key,a);
        try {DraftVault.seal(key,"x".repeat(640001));throw new AssertionError();}
        catch(GeneralSecurityException expected){}
        System.out.println("PASS: recovery encryption, independent nonces, Unicode, wrong key, tampering and bounds");
    }
}''',encoding='utf8')
    subprocess.run([jdk/'javac','-encoding','UTF-8','-d',td,java/'DraftVault.java',test],check=True)
    subprocess.run([jdk/'java','-ea','-cp',td,'app.cadence.coach.TestDraft'],check=True)
