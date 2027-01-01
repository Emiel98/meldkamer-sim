package dev.workers.planningb.meldkamer;

import java.io.ByteArrayOutputStream;
import java.math.BigInteger;
import java.nio.ByteBuffer;
import java.nio.charset.StandardCharsets;
import java.security.GeneralSecurityException;
import java.security.KeyFactory;
import java.security.KeyPair;
import java.security.KeyPairGenerator;
import java.security.PrivateKey;
import java.security.PublicKey;
import java.security.SecureRandom;
import java.security.interfaces.ECPrivateKey;
import java.security.interfaces.ECPublicKey;
import java.security.spec.ECGenParameterSpec;
import java.security.spec.ECPoint;
import java.security.spec.ECPublicKeySpec;
import java.security.spec.PKCS8EncodedKeySpec;
import java.util.Arrays;
import java.util.Base64;
import javax.crypto.Cipher;
import javax.crypto.KeyAgreement;
import javax.crypto.Mac;
import javax.crypto.spec.GCMParameterSpec;
import javax.crypto.spec.SecretKeySpec;

/**
 * De sleutels waarmee alleen dit toestel zijn berichten kan lezen (RFC 8291 en 8188). De server versleutelt in
 * `src/worker/push.ts`. Gebruikt niets van Android, zodat `test/app.test.ts` het kan nagaan.
 */
final class Geheim {
    private static final int SLEUTEL = 65, TAG = 16, KOP = 21;
    private final PrivateKey eigen;
    /** Zo bewaart de app ze: allemaal base64url. */
    final String prive, publiek, auth;

    Geheim(String prive, String publiek, String auth) throws GeneralSecurityException {
        this.prive = prive;
        this.publiek = publiek;
        this.auth = auth;
        eigen = KeyFactory.getInstance("EC").generatePrivate(new PKCS8EncodedKeySpec(van64(prive)));
    }

    static Geheim nieuw() throws GeneralSecurityException {
        KeyPairGenerator g = KeyPairGenerator.getInstance("EC");
        g.initialize(new ECGenParameterSpec("secp256r1"));
        KeyPair p = g.generateKeyPair();
        ECPoint w = ((ECPublicKey) p.getPublic()).getW();
        byte[] pub = new byte[SLEUTEL], auth = new byte[16];
        pub[0] = 4;
        zet(w.getAffineX(), pub, 1);
        zet(w.getAffineY(), pub, 33);
        new SecureRandom().nextBytes(auth);
        return new Geheim(naar64(p.getPrivate().getEncoded()), naar64(pub), naar64(auth));
    }

    /** Maakt een bericht leesbaar. Klopt er iets niet, dan volgt een fout en komt er geen melding. */
    String open(byte[] d) throws GeneralSecurityException {
        if (d.length < KOP + SLEUTEL + TAG + 1 || d[KOP - 1] != SLEUTEL || d[KOP] != 4)
            throw new GeneralSecurityException("Geen bericht");
        byte[] zout = Arrays.copyOf(d, 16), van = Arrays.copyOfRange(d, KOP, KOP + SLEUTEL);
        int blok = ByteBuffer.wrap(d, 16, 4).getInt(), lang = d.length - KOP - SLEUTEL;
        // Een bericht is altijd één blok; de server stuurt nooit meer.
        if (blok < lang) throw new GeneralSecurityException("Te lang");
        KeyAgreement k = KeyAgreement.getInstance("ECDH");
        k.init(eigen);
        k.doPhase(punt(van), true);
        byte[] info = plak("WebPush: info\0".getBytes(StandardCharsets.US_ASCII), van64(publiek), van),
                basis = hkdf(van64(auth), k.generateSecret(), info, 32);
        Cipher c = Cipher.getInstance("AES/GCM/NoPadding");
        c.init(
                Cipher.DECRYPT_MODE,
                new SecretKeySpec(hkdf(zout, basis, soort("aes128gcm"), 16), "AES"),
                new GCMParameterSpec(TAG * 8, hkdf(zout, basis, soort("nonce"), 12)));
        byte[] uit = c.doFinal(d, KOP + SLEUTEL, lang);
        int eind = uit.length - 1;
        while (eind >= 0 && uit[eind] == 0) eind--;
        if (eind < 0 || uit[eind] != 2) throw new GeneralSecurityException("Geen einde");
        return new String(uit, 0, eind, StandardCharsets.UTF_8);
    }

    private PublicKey punt(byte[] p) throws GeneralSecurityException {
        ECPoint w = new ECPoint(getal(p, 1), getal(p, 33));
        return KeyFactory.getInstance("EC").generatePublic(new ECPublicKeySpec(w, ((ECPrivateKey) eigen).getParams()));
    }

    private static BigInteger getal(byte[] p, int van) {
        return new BigInteger(1, Arrays.copyOfRange(p, van, van + 32));
    }

    private static byte[] soort(String s) {
        return ("Content-Encoding: " + s + "\0").getBytes(StandardCharsets.US_ASCII);
    }

    private static byte[] hkdf(byte[] zout, byte[] in, byte[] info, int n) throws GeneralSecurityException {
        byte[] prk = hmac(zout, in);
        return Arrays.copyOf(hmac(prk, plak(info, new byte[] {1})), n);
    }

    private static byte[] hmac(byte[] sleutel, byte[] d) throws GeneralSecurityException {
        Mac m = Mac.getInstance("HmacSHA256");
        m.init(new SecretKeySpec(sleutel, "HmacSHA256"));
        return m.doFinal(d);
    }

    private static byte[] plak(byte[]... l) {
        ByteArrayOutputStream o = new ByteArrayOutputStream();
        for (byte[] b : l) o.write(b, 0, b.length);
        return o.toByteArray();
    }

    /** Een getal als precies 32 bytes, met nullen ervoor als het korter is. */
    private static void zet(BigInteger g, byte[] uit, int bij) {
        byte[] b = g.toByteArray();
        int n = Math.min(32, b.length);
        System.arraycopy(b, b.length - n, uit, bij + 32 - n, n);
    }

    static String naar64(byte[] b) {
        return Base64.getUrlEncoder().withoutPadding().encodeToString(b);
    }

    static byte[] van64(String s) {
        return Base64.getUrlDecoder().decode(s);
    }
}
