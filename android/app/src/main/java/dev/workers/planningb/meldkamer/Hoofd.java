package dev.workers.planningb.meldkamer;

import android.Manifest;
import android.app.Activity;
import android.app.NotificationManager;
import android.content.ActivityNotFoundException;
import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.media.AudioManager;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.print.PrintAttributes;
import android.print.PrintManager;
import android.speech.SpeechRecognizer;
import android.view.ViewGroup;
import android.view.WindowManager;
import android.webkit.CookieManager;
import android.webkit.JavascriptInterface;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import java.io.IOException;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;

/** Het enige scherm van de app. Het spel staat in de app zelf, zie `Bestanden`. */
public final class Hoofd extends Activity {
    private static final int MICROFOON = 1, KIES = 2, BEWAAR = 3, MELDING = 4;
    /** Waar een bericht heen gaat als je erop tikt: een pad van het spel. */
    static final String NAAR = "naar";
    private WebView web;
    private Spraak spraak;
    private Bestanden bestanden;
    private ValueCallback<Uri[]> gekozen;
    private String teBewaren;
    private boolean wilPraten;
    private Berichten berichten;
    /** Een pad uit een bericht dat het spel nog niet heeft opgehaald. */
    private volatile String wacht = "";

    @Override protected void onCreate(Bundle b) {
        super.onCreate(b);
        setVolumeControlStream(AudioManager.STREAM_MUSIC);
        String server = getString(R.string.server);
        bestanden = new Bestanden(getAssets(), server);
        spraak = new Spraak(getApplicationContext(), this::meld);
        berichten = new Berichten(this);
        berichten.houdVers();
        web = new WebView(this);
        web.setBackgroundColor(getColor(R.color.achter));
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        // Het spel is zelf al groot genoeg opgezet; een grote systeemletter zou knoppen buiten beeld duwen.
        s.setTextZoom(100);
        CookieManager.getInstance().setAcceptThirdPartyCookies(web, false);
        web.setWebViewClient(new Gids());
        web.setWebChromeClient(new Venster());
        web.addJavascriptInterface(new Brug(), "MeldkamerApp");
        setContentView(web);
        if (b == null || web.restoreState(b) == null) web.loadUrl("https://" + server + naar(getIntent()));
    }

    /** Geeft iets door aan het spel, zie `meldkamer-app` in `src/ui/app.ts`. */
    private void meld(Object d) {
        if (web != null)
            web.evaluateJavascript("dispatchEvent(new CustomEvent('meldkamer-app',{detail:" + d + "}))", null);
    }

    /** Het pad uit een bericht, altijd binnen het spel zelf. Wie de app uit de lijst met open apps haalt, begint gewoon. */
    private static String naar(Intent i) {
        boolean oud = (i.getFlags() & Intent.FLAG_ACTIVITY_LAUNCHED_FROM_HISTORY) != 0;
        String n = oud ? null : i.getStringExtra(NAAR);
        return n == null || !n.startsWith("/") || n.startsWith("//") || n.contains("\\") ? "/" : n;
    }

    /** Je tikt op een bericht terwijl de app al open staat. Het spel beslist zelf, want je kunt in een dienst zitten. */
    @Override protected void onNewIntent(Intent i) {
        super.onNewIntent(i);
        if (!i.hasExtra(NAAR)) return;
        wacht = naar(i);
        meld("{t:'naar'}");
    }

    @Override protected void onSaveInstanceState(Bundle b) {
        super.onSaveInstanceState(b);
        web.saveState(b);
    }

    @Override protected void onPause() {
        super.onPause();
        // Anders kan een login die net is gemaakt, verdwijnen als Android de app afsluit.
        CookieManager.getInstance().flush();
    }

    @Override protected void onDestroy() {
        spraak.sluit();
        WebView w = web;
        web = null;
        ((ViewGroup) w.getParent()).removeView(w);
        w.destroy();
        super.onDestroy();
    }

    /** Het spel gaat zelf een stap terug. Op het eerste scherm gaat de app naar de achtergrond, zodat je dienst open blijft. */
    @Override public void onBackPressed() {
        if (web.canGoBack()) web.goBack();
        else moveTaskToBack(true);
    }

    private final class Gids extends WebViewClient {
        @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
            return bestanden.geef(r);
        }

        /** Alleen het spel zelf draait in de app. Een link naar een bron opent buiten de app. */
        @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
            if (bestanden.vanOns(r.getUrl())) return false;
            if ("https".equals(r.getUrl().getScheme())) open(new Intent(Intent.ACTION_VIEW, r.getUrl()));
            return true;
        }

        /** Te weinig geheugen: begin opnieuw. De dienst staat op het toestel en gaat vanzelf verder. */
        @Override public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) {
            recreate();
            return true;
        }
    }

    private final class Venster extends WebChromeClient {
        @Override public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> klaar, FileChooserParams p) {
            if (gekozen != null) gekozen.onReceiveValue(null);
            gekozen = klaar;
            try {
                startActivityForResult(p.createIntent(), KIES);
                return true;
            } catch (ActivityNotFoundException e) {
                gekozen = null;
                return false;
            }
        }
    }

    private void open(Intent i) {
        try {
            startActivity(i);
        } catch (ActivityNotFoundException e) {
            // Niets op dit toestel kan dit openen.
        }
    }

    @Override protected void onActivityResult(int wat, int uitslag, Intent d) {
        if (wat == KIES && gekozen != null) {
            gekozen.onReceiveValue(WebChromeClient.FileChooserParams.parseResult(uitslag, d));
            gekozen = null;
        }
        if (wat == BEWAAR && uitslag == RESULT_OK && d != null && d.getData() != null && teBewaren != null) {
            try (OutputStream o = getContentResolver().openOutputStream(d.getData(), "wt")) {
                o.write(teBewaren.getBytes(StandardCharsets.UTF_8));
            } catch (IOException | RuntimeException e) {
                android.widget.Toast.makeText(this, "Bewaren lukte niet.", android.widget.Toast.LENGTH_LONG).show();
            }
            teBewaren = null;
        }
    }

    @Override public void onRequestPermissionsResult(int wat, String[] l, int[] uit) {
        if (wat == MELDING) meld("{t:'mag'}");
        if (wat != MICROFOON || !wilPraten) return;
        wilPraten = false;
        if (uit.length > 0 && uit[0] == PackageManager.PERMISSION_GRANTED) spraak.luister();
        else spraak.fout("not-allowed");
    }

    /** Wat het spel van het toestel mag vragen. De namen staan ook in `src/ui/app.ts`. */
    private final class Brug {
        @JavascriptInterface public boolean kanLuisteren() {
            return SpeechRecognizer.isRecognitionAvailable(Hoofd.this);
        }

        @JavascriptInterface public void luister() {
            runOnUiThread(() -> {
                if (checkSelfPermission(Manifest.permission.RECORD_AUDIO) == PackageManager.PERMISSION_GRANTED) {
                    spraak.luister();
                    return;
                }
                wilPraten = true;
                requestPermissions(new String[] {Manifest.permission.RECORD_AUDIO}, MICROFOON);
            });
        }

        @JavascriptInterface public void klaarMetPraten() {
            runOnUiThread(() -> {
                wilPraten = false;
                spraak.klaarMetPraten();
            });
        }

        @JavascriptInterface public void stopLuisteren() {
            runOnUiThread(() -> {
                wilPraten = false;
                spraak.stopLuisteren();
            });
        }

        @JavascriptInterface public String stemmen() {
            return spraak.stemmen();
        }

        @JavascriptInterface public void zeg(String tekst, String stem, float tempo, float toon) {
            runOnUiThread(() -> spraak.zeg(tekst, stem, tempo, toon));
        }

        @JavascriptInterface public void zwijg() {
            runOnUiThread(() -> spraak.zwijg());
        }

        @JavascriptInterface public void wakker(boolean aan) {
            runOnUiThread(() -> {
                if (aan) getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
                else getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
            });
        }

        @JavascriptInterface public void deel(String titel, String tekst) {
            runOnUiThread(() -> open(Intent.createChooser(new Intent(Intent.ACTION_SEND)
                    .setType("text/plain")
                    .putExtra(Intent.EXTRA_SUBJECT, titel)
                    .putExtra(Intent.EXTRA_TEXT, tekst), null)));
        }

        @JavascriptInterface public void kopieer(String tekst) {
            runOnUiThread(() -> getSystemService(ClipboardManager.class)
                    .setPrimaryClip(ClipData.newPlainText("Meldkamer", tekst)));
        }

        @JavascriptInterface public void bewaar(String naam, String tekst) {
            runOnUiThread(() -> {
                teBewaren = tekst;
                try {
                    startActivityForResult(new Intent(Intent.ACTION_CREATE_DOCUMENT)
                            .addCategory(Intent.CATEGORY_OPENABLE)
                            .setType("text/csv")
                            .putExtra(Intent.EXTRA_TITLE, naam), BEWAAR);
                } catch (ActivityNotFoundException e) {
                    teBewaren = null;
                }
            });
        }

        @JavascriptInterface public boolean kanBerichten() {
            return berichten.kan();
        }

        @JavascriptInterface public boolean magBerichten() {
            return getSystemService(NotificationManager.class).areNotificationsEnabled();
        }

        /** Vraagt toestemming. Daarna komt altijd `mag`, ook als Android het niet meer vraagt. */
        @JavascriptInterface public void vraagBerichten() {
            runOnUiThread(() -> {
                if (Build.VERSION.SDK_INT >= 33 && !magBerichten())
                    requestPermissions(new String[] {Manifest.permission.POST_NOTIFICATIONS}, MELDING);
                else meld("{t:'mag'}");
            });
        }

        @JavascriptInterface public String abonnement() {
            return berichten.abonnement();
        }

        @JavascriptInterface public void abonneer(String sleutel) {
            runOnUiThread(() -> berichten.abonneer(sleutel, ok -> meld("{t:'abonnee'}")));
        }

        @JavascriptInterface public void zegAf() {
            berichten.stop();
        }

        /** Het pad uit het bericht waarop je tikte, één keer. */
        @JavascriptInterface public String naar() {
            String n = wacht;
            wacht = "";
            return n;
        }

        @JavascriptInterface public void print() {
            runOnUiThread(() -> getSystemService(PrintManager.class).print("Meldkamer",
                    web.createPrintDocumentAdapter("Meldkamer"), new PrintAttributes.Builder().build()));
        }
    }
}
