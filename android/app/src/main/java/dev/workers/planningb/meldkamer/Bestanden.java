package dev.workers.planningb.meldkamer;

import android.content.res.AssetManager;
import android.net.Uri;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import java.io.BufferedReader;
import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.InputStreamReader;
import java.nio.charset.StandardCharsets;
import java.util.HashMap;
import java.util.Map;

/**
 * Levert het spel uit de app zelf. Het draait onder het adres van de server, zodat inloggen en samen spelen
 * gewoon werken, maar alleen wat onder /api staat gaat echt over het internet.
 */
final class Bestanden {
    private final AssetManager map;
    private final String server;
    private final Map<String, String> koppen = new HashMap<>();

    Bestanden(AssetManager map, String server) {
        this.map = map;
        this.server = server;
        leesKoppen();
    }

    /** Dezelfde beveiligingskoppen als op de site: het eerste blok van `_headers`, dat voor alle paden geldt. */
    private void leesKoppen() {
        try (BufferedReader r = new BufferedReader(
                new InputStreamReader(map.open("koppen.txt"), StandardCharsets.UTF_8))) {
            r.readLine();
            for (String l; (l = r.readLine()) != null && l.startsWith("  "); ) {
                int i = l.indexOf(':');
                koppen.put(l.substring(0, i).trim(), l.substring(i + 1).trim());
            }
        } catch (IOException e) {
            throw new IllegalStateException("De app is niet compleet", e);
        }
        koppen.put("Cache-Control", "no-store");
    }

    boolean vanOns(Uri u) {
        return "https".equals(u.getScheme()) && server.equals(u.getHost());
    }

    /** Geeft null als de aanvraag naar het internet moet. */
    WebResourceResponse geef(WebResourceRequest vraag) {
        Uri u = vraag.getUrl();
        String pad = u.getPath() == null ? "/" : u.getPath();
        if (!vanOns(u) || pad.startsWith("/api/")) return null;
        String bestand = bestandVoor(pad);
        try {
            return antwoord(200, "OK", soort(bestand), map.open("web" + bestand));
        } catch (IOException e) {
            return antwoord(404, "Not Found", "text/plain",
                    new ByteArrayInputStream("Niet gevonden".getBytes(StandardCharsets.UTF_8)));
        }
    }

    private static String bestandVoor(String pad) {
        String p = pad.length() > 1 && pad.endsWith("/") ? pad.substring(0, pad.length() - 1) : pad;
        switch (p) {
            case "/":
            case "/beheer":
            case "/meldkamers":
                return "/index.html";
            case "/paneel":
            case "/privacy":
            case "/spelregels":
                return p + ".html";
            default:
                return p;
        }
    }

    private WebResourceResponse antwoord(int code, String reden, String soort, InputStream in) {
        boolean tekst = soort.startsWith("text/") || soort.endsWith("json");
        return new WebResourceResponse(soort, tekst ? "utf-8" : null, code, reden, koppen, in);
    }

    private static String soort(String bestand) {
        switch (bestand.substring(bestand.lastIndexOf('.') + 1)) {
            case "html": return "text/html";
            case "js":
            case "mjs": return "text/javascript";
            case "css": return "text/css";
            case "txt": return "text/plain";
            case "webmanifest": return "application/manifest+json";
            case "json": return "application/json";
            case "wasm": return "application/wasm";
            case "svg": return "image/svg+xml";
            case "png": return "image/png";
            case "webp": return "image/webp";
            case "woff": return "font/woff";
            case "woff2": return "font/woff2";
            default: return "application/octet-stream";
        }
    }
}
