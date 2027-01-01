package dev.workers.planningb.meldkamer;

import android.content.Context;
import android.content.Intent;
import android.os.Bundle;
import android.speech.RecognitionListener;
import android.speech.RecognizerIntent;
import android.speech.SpeechRecognizer;
import android.speech.tts.TextToSpeech;
import android.speech.tts.Voice;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.function.Consumer;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

/** Verstaan en voorlezen met wat er op het toestel zit. Alles hier draait op de hoofddraad, behalve `stemmen()`. */
final class Spraak implements RecognitionListener {
    private static final Locale NL = new Locale("nl", "NL");
    private final Context app;
    private final Consumer<JSONObject> meld;
    private SpeechRecognizer oor;
    private TextToSpeech mond;
    private volatile String stemmen = "[]";

    Spraak(Context app, Consumer<JSONObject> meld) {
        this.app = app;
        this.meld = meld;
        mond = new TextToSpeech(app, s -> {
            if (s == TextToSpeech.SUCCESS) leesStemmen();
        });
    }

    /* ---------- Voorlezen ---------- */

    private void leesStemmen() {
        if (mond == null) return;
        JSONArray l = new JSONArray();
        try {
            mond.setLanguage(NL);
            for (Voice v : mond.getVoices()) {
                if (v.getLocale().getLanguage().equals("nl") && !v.isNetworkConnectionRequired())
                    l.put(new JSONObject().put("name", v.getName()).put("lang", v.getLocale().toLanguageTag()));
            }
        } catch (JSONException | RuntimeException e) {
            // Sommige toestellen hebben geen lijst. Dan leest de gewone stem voor.
        }
        stemmen = l.toString();
    }

    String stemmen() {
        return stemmen;
    }

    void zeg(String tekst, String stem, float tempo, float toon) {
        if (mond == null) return;
        try {
            if (!stem.isEmpty())
                for (Voice v : mond.getVoices()) if (v.getName().equals(stem)) mond.setVoice(v);
        } catch (RuntimeException e) {
            // Dan met de gewone stem.
        }
        mond.setSpeechRate(tempo);
        mond.setPitch(toon);
        mond.speak(tekst, TextToSpeech.QUEUE_FLUSH, null, "zin");
    }

    void zwijg() {
        if (mond != null) mond.stop();
    }

    /* ---------- Verstaan ---------- */

    void luister() {
        stopLuisteren();
        oor = SpeechRecognizer.createSpeechRecognizer(app);
        oor.setRecognitionListener(this);
        oor.startListening(new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH)
                .putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM)
                .putExtra(RecognizerIntent.EXTRA_LANGUAGE, "nl-NL")
                .putExtra(RecognizerIntent.EXTRA_PARTIAL_RESULTS, true));
    }

    void klaarMetPraten() {
        if (oor != null) oor.stopListening();
        else klaar();
    }

    void stopLuisteren() {
        if (oor == null) return;
        oor.destroy();
        oor = null;
    }

    void sluit() {
        stopLuisteren();
        if (mond != null) mond.shutdown();
        mond = null;
    }

    private void stuur(String t, String naam, Object waarde, boolean af) {
        try {
            JSONObject o = new JSONObject().put("t", t);
            if (naam != null) o.put(naam, waarde).put("af", af);
            meld.accept(o);
        } catch (JSONException e) {
            throw new IllegalStateException(e);
        }
    }

    void fout(String wat) {
        stuur("fout", "fout", wat, true);
        klaar();
    }

    private void klaar() {
        stopLuisteren();
        stuur("klaar", null, null, true);
    }

    private void hoort(Bundle b, boolean af) {
        List<String> l = b.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION);
        if (l == null) l = new ArrayList<>();
        if (!l.isEmpty() && !l.get(0).isEmpty()) stuur("hoort", "tekst", l.get(0), af);
    }

    @Override public void onPartialResults(Bundle b) {
        hoort(b, false);
    }

    @Override public void onResults(Bundle b) {
        hoort(b, true);
        klaar();
    }

    /** Dezelfde namen als de spraakherkenning van een browser; `opname.ts` maakt er een zin van. */
    @Override public void onError(int fout) {
        switch (fout) {
            case SpeechRecognizer.ERROR_NO_MATCH:
            case SpeechRecognizer.ERROR_SPEECH_TIMEOUT:
                fout("no-speech");
                break;
            case SpeechRecognizer.ERROR_INSUFFICIENT_PERMISSIONS:
                fout("not-allowed");
                break;
            case SpeechRecognizer.ERROR_NETWORK:
            case SpeechRecognizer.ERROR_NETWORK_TIMEOUT:
            case SpeechRecognizer.ERROR_SERVER:
                fout("network");
                break;
            case SpeechRecognizer.ERROR_AUDIO:
                fout("audio-capture");
                break;
            case SpeechRecognizer.ERROR_LANGUAGE_NOT_SUPPORTED:
            case SpeechRecognizer.ERROR_LANGUAGE_UNAVAILABLE:
                fout("language-not-supported");
                break;
            default:
                fout("onbekend");
        }
    }

    @Override public void onReadyForSpeech(Bundle b) {}
    @Override public void onBeginningOfSpeech() {}
    @Override public void onRmsChanged(float f) {}
    @Override public void onBufferReceived(byte[] b) {}
    @Override public void onEndOfSpeech() {}
    @Override public void onEvent(int i, Bundle b) {}
}
