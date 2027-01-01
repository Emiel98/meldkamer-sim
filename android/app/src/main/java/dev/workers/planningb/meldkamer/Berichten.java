package dev.workers.planningb.meldkamer;

import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.ServiceConnection;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.os.Bundle;
import android.os.Handler;
import android.os.IBinder;
import android.os.Looper;
import android.os.Message;
import android.os.Messenger;
import android.os.RemoteException;
import java.security.GeneralSecurityException;
import java.util.UUID;
import java.util.function.Consumer;
import org.json.JSONException;
import org.json.JSONObject;

/**
 * Berichten als de app dicht is. Google Play-services bezorgt ze, net als bij een browser: met de sleutel van onze eigen
 * server, zonder Firebase en zonder kosten. Google ziet alleen versleutelde tekst; lezen kan alleen dit toestel.
 */
final class Berichten {
    static final String GOOGLE = "com.google.android.gms";
    /** Opdrachten die Play-services kent. */
    static final int VRAAG = 1, BINNEN = 2, GELEZEN = 3;
    private static final long WACHT = 10_000, VERS = 7L * 24 * 3600 * 1000;
    private final Context ctx;

    Berichten(Context c) {
        ctx = c.getApplicationContext();
    }

    private SharedPreferences bak() {
        return ctx.getSharedPreferences("berichten", Context.MODE_PRIVATE);
    }

    /** Zonder Play-services kan er niets binnenkomen. */
    boolean kan() {
        try {
            return ctx.getPackageManager().getApplicationInfo(GOOGLE, 0).enabled;
        } catch (PackageManager.NameNotFoundException e) {
            return false;
        }
    }

    /** Het adres en de sleutels van dit toestel, in de vorm die de server kent. Leeg als berichten uit staan. */
    String abonnement() {
        SharedPreferences b = bak();
        String token = b.getString("token", null);
        if (token == null) return "";
        try {
            return new JSONObject()
                    .put("endpoint", "https://fcm.googleapis.com/fcm/send/" + token)
                    .put("keys", new JSONObject()
                            .put("p256dh", b.getString("publiek", ""))
                            .put("auth", b.getString("auth", "")))
                    .toString();
        } catch (JSONException e) {
            return "";
        }
    }

    /** Vraagt een adres aan. `klaar` krijgt `false` als het niet lukt. */
    void abonneer(String server, Consumer<Boolean> klaar) {
        SharedPreferences b = bak();
        String kanaal = b.getString("kanaal", null);
        try {
            if (kanaal == null || !server.equals(b.getString("server", null))) {
                Geheim g = Geheim.nieuw();
                kanaal = UUID.randomUUID().toString();
                b.edit().clear()
                        .putString("kanaal", kanaal)
                        .putString("server", server)
                        .putString("prive", g.prive)
                        .putString("publiek", g.publiek)
                        .putString("auth", g.auth)
                        .apply();
            }
        } catch (GeneralSecurityException e) {
            klaar.accept(false);
            return;
        }
        stuur(VRAAG, aanvraag(kanaal, server, false), uit -> klaar.accept(uit != null && zetToken(uit)));
    }

    /** Google kan een adres vervangen. Eens per week vraagt de app het daarom opnieuw, zonder dat je er iets van merkt. */
    void houdVers() {
        SharedPreferences b = bak();
        if (b.getString("token", null) == null || System.currentTimeMillis() - b.getLong("sinds", 0) < VERS) return;
        abonneer(b.getString("server", ""), ok -> {});
    }

    /** Berichten uit. De sleutels gaan meteen weg, dus wat nog onderweg is, kan niemand meer lezen. */
    void stop() {
        SharedPreferences b = bak();
        String kanaal = b.getString("kanaal", null), server = b.getString("server", "");
        b.edit().clear().apply();
        if (kanaal != null) stuur(VRAAG, aanvraag(kanaal, server, true), uit -> {});
    }

    /** Bewaart het adres uit een antwoord: `soort:kanaal:adres`. Geldt alleen voor het kanaal dat nu aan staat. */
    boolean zetToken(Bundle d) {
        String r = d.getString("registration_id");
        String[] l = r == null ? new String[0] : r.split(":", 3);
        if (l.length != 3 || !l[1].equals(bak().getString("kanaal", null)) || l[2].equals(ctx.getPackageName())) return false;
        bak().edit().putString("token", l[2]).putLong("sinds", System.currentTimeMillis()).apply();
        return true;
    }

    /** De tekst van een bericht, of `null` als het niet voor de speler is die nu is ingelogd. */
    JSONObject lees(Bundle d) {
        SharedPreferences b = bak();
        byte[] in = d.getByteArray("rawData");
        String kanaal = b.getString("kanaal", null);
        if (in == null || kanaal == null || !("wp:" + kanaal).equals(d.getString("subtype"))) return null;
        try {
            return new JSONObject(
                    new Geheim(b.getString("prive", ""), b.getString("publiek", ""), b.getString("auth", "")).open(in));
        } catch (GeneralSecurityException | JSONException | IllegalArgumentException e) {
            return null;
        }
    }

    private static Bundle aanvraag(String kanaal, String server, boolean weg) {
        Bundle d = new Bundle();
        d.putString("scope", "GCM");
        for (String k : new String[] {"sender", "subscription", "X-subscription"}) d.putString(k, server);
        for (String k : new String[] {"subtype", "X-subtype"}) d.putString(k, "wp:" + kanaal);
        d.putString("kid", (weg ? "2:" : "0:") + kanaal);
        if (weg) d.putString("delete", "1");
        return d;
    }

    /** Stuurt iets naar Play-services. `klaar` komt precies één keer, met `null` als er geen goed antwoord was. */
    void stuur(int wat, Bundle data, Consumer<Bundle> klaar) {
        new Gesprek(wat, data, klaar).begin();
    }

    private final class Gesprek implements ServiceConnection {
        private final Handler klok = new Handler(Looper.getMainLooper(), this::hoort);
        private final int wat;
        private final Bundle data;
        private Consumer<Bundle> klaar;
        private boolean vast;

        Gesprek(int wat, Bundle data, Consumer<Bundle> klaar) {
            this.wat = wat;
            this.data = data;
            this.klaar = klaar;
        }

        void begin() {
            klok.postDelayed(() -> eind(null), WACHT);
            try {
                vast = true;
                Intent i = new Intent("com.google.android.c2dm.intent.REGISTER").setPackage(GOOGLE);
                if (!ctx.bindService(i, this, Context.BIND_AUTO_CREATE)) klok.post(() -> eind(null));
            } catch (SecurityException e) {
                klok.post(() -> eind(null));
            }
        }

        private boolean hoort(Message m) {
            Bundle d = m.getData();
            boolean goed = !d.getBoolean("unsupported", false);
            eind(!goed ? null : wat == VRAAG ? d.getBundle("data") : d);
            return true;
        }

        private void eind(Bundle uit) {
            klok.removeCallbacksAndMessages(null);
            if (vast) {
                vast = false;
                try {
                    ctx.unbindService(this);
                } catch (IllegalArgumentException e) {
                    // Was al los.
                }
            }
            Consumer<Bundle> k = klaar;
            klaar = null;
            if (k != null) k.accept(uit);
        }

        @Override public void onServiceConnected(ComponentName n, IBinder b) {
            if (klaar == null) return;
            Bundle d = new Bundle();
            d.putBoolean("oneWay", wat != VRAAG);
            d.putString("pkg", ctx.getPackageName());
            d.putBundle("data", data);
            Message m = Message.obtain(null, wat, 1, 0);
            m.replyTo = new Messenger(klok);
            m.setData(d);
            try {
                if (!"android.os.IMessenger".equals(b.getInterfaceDescriptor())) throw new RemoteException();
                new Messenger(b).send(m);
            } catch (RemoteException e) {
                eind(null);
            }
        }

        @Override public void onServiceDisconnected(ComponentName n) {
            eind(null);
        }

        @Override public void onNullBinding(ComponentName n) {
            eind(null);
        }

        @Override public void onBindingDied(ComponentName n) {
            eind(null);
        }
    }
}
