package dev.workers.planningb.meldkamer;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.os.Bundle;
import org.json.JSONObject;

/** Android start dit als er een bericht binnenkomt, ook als de app dicht is. Alleen Play-services mag het aanroepen. */
public final class Ontvanger extends BroadcastReceiver {
    /** Vanaf deze versie wil Play-services ook horen dat een bericht is verwerkt. */
    private static final int MET_GELEZEN = 233700000;
    /** Android onthoudt hoe opvallend een kanaal is. Wie dat wil veranderen, heeft dus een nieuw kanaal nodig. */
    private static final String KANAAL = "berichten2", OUD = "berichten";

    @Override public void onReceive(Context c, Intent i) {
        Bundle d = i.getExtras();
        if (d == null || i.getAction() == null) return;
        Berichten b = new Berichten(c);
        if (i.getAction().endsWith(".REGISTRATION")) {
            b.zetToken(d);
            return;
        }
        JSONObject j = b.lees(d);
        if (j != null) toon(c, j);
        bevestig(c, b, d);
    }

    /** Zonder bevestiging stuurt Play-services hetzelfde bericht later nog eens. */
    private void bevestig(Context c, Berichten b, Bundle d) {
        PendingResult klaar = goAsync();
        b.stuur(Berichten.BINNEN, bewijs(d, true), a -> {
            if (versie(c) < MET_GELEZEN) klaar.finish();
            else b.stuur(Berichten.GELEZEN, bewijs(d, false), x -> klaar.finish());
        });
    }

    private static Bundle bewijs(Bundle d, boolean binnen) {
        Bundle b = new Bundle();
        b.putString("google.message_id", d.getString("google.message_id"));
        if (d.containsKey("google.product_id")) b.putInt("google.product_id", d.getInt("google.product_id"));
        if (binnen) b.putBoolean("supports_message_handled", true);
        return b;
    }

    private static long versie(Context c) {
        try {
            return c.getPackageManager().getPackageInfo(Berichten.GOOGLE, 0).versionCode;
        } catch (PackageManager.NameNotFoundException e) {
            return 0;
        }
    }

    static void toon(Context c, JSONObject j) {
        NotificationManager m = c.getSystemService(NotificationManager.class);
        // Hoog: dan schuift het bericht bovenaan in beeld, ook als je aan het spelen bent.
        m.createNotificationChannel(
                new NotificationChannel(KANAAL, "Berichten", NotificationManager.IMPORTANCE_HIGH));
        m.deleteNotificationChannel(OUD);
        String tag = j.optString("tag", "meldkamer"), tekst = j.optString("tekst");
        Intent open = new Intent(c, Hoofd.class)
                .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                .putExtra(Hoofd.NAAR, j.optString("naar", "/"));
        // Een nieuw bericht met dezelfde tag komt in de plaats van het vorige.
        m.notify(tag, 1, new Notification.Builder(c, KANAAL)
                .setSmallIcon(R.drawable.bericht)
                .setColor(c.getColor(R.color.icoonachter))
                .setContentTitle(j.optString("titel", "Meldkamer"))
                .setContentText(tekst)
                .setStyle(new Notification.BigTextStyle().bigText(tekst))
                .setAutoCancel(true)
                .setContentIntent(PendingIntent.getActivity(
                        c, tag.hashCode(), open, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE))
                .build());
    }
}
