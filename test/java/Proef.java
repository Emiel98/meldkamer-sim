package dev.workers.planningb.meldkamer;

import java.nio.charset.StandardCharsets;
import java.security.GeneralSecurityException;

/** Alleen voor `test/app.test.ts`: maakt sleutels en opent berichten zoals de app dat doet. Zit niet in de app. */
final class Proef {
    public static void main(String[] a) throws GeneralSecurityException {
        if (a[0].equals("nieuw")) {
            for (int i = 0; i < Integer.parseInt(a[1]); i++) {
                Geheim g = Geheim.nieuw();
                System.out.println(g.prive + " " + g.publiek + " " + g.auth);
            }
            return;
        }
        try {
            String s = new Geheim(a[1], a[2], a[3]).open(Geheim.van64(a[4]));
            System.out.println(Geheim.naar64(s.getBytes(StandardCharsets.UTF_8)));
        } catch (GeneralSecurityException e) {
            System.out.println("fout");
        }
    }
}
