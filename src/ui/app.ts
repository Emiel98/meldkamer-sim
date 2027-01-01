/**
 * De Android-app. Het spel zit daar in de app zelf, en wat Android's webweergave mist, komt via een brug van het toestel:
 * verstaan, voorlezen, delen, kopiëren, printen en het scherm aan houden. In een browser doet dit bestand niets.
 * De andere kant staat in `android/app/src/main/java`. Verander je hier een naam, doe dat dan ook daar.
 */
interface Brug {
  kanLuisteren(): boolean;
  luister(): void;
  klaarMetPraten(): void;
  stopLuisteren(): void;
  /** de Nederlandse stemmen, als JSON */ stemmen(): string;
  zeg(tekst: string, stem: string, tempo: number, toon: number): void;
  zwijg(): void;
  wakker(aan: boolean): void;
  deel(titel: string, tekst: string): void;
  kopieer(tekst: string): void;
  bewaar(naam: string, tekst: string): void;
  print(): void;
}
type Hoort = { t: 'hoort'; tekst: string; af: boolean } | { t: 'fout'; fout: string } | { t: 'klaar' };
const brug = (globalThis as unknown as { MeldkamerApp?: Brug }).MeldkamerApp;
/** Draait het spel in de app? */
export const APP = !!brug;
/** Bewaart een tekstbestand op het toestel. Geeft `false` in een browser, want die downloadt zelf. */
export function bewaarBestand(naam: string, tekst: string): boolean {
  brug?.bewaar(naam, tekst);
  return !!brug;
}

/** Zelfde vorm als de spraakherkenning van een browser, zodat `opname.ts` geen verschil merkt. */
class Luisteraar {
  static nu: Luisteraar | null = null;
  lang = '';
  continuous = false;
  interimResults = true;
  onresult: ((e: unknown) => void) | null = null;
  onerror: ((e: { error: string }) => void) | null = null;
  onend: (() => void) | null = null;
  onstart: (() => void) | null = null;
  start(): void {
    Luisteraar.nu = this;
    brug!.luister();
  }
  stop(): void {
    if (Luisteraar.nu === this) brug!.klaarMetPraten();
  }
  abort(): void {
    if (Luisteraar.nu !== this) return;
    Luisteraar.nu = null;
    brug!.stopLuisteren();
    this.onend?.();
  }
  bij(d: Hoort): void {
    if (d.t === 'hoort') this.onresult?.({ results: [{ isFinal: d.af, 0: { transcript: d.tekst } }] });
    else if (d.t === 'fout') this.onerror?.({ error: d.fout });
    else {
      Luisteraar.nu = null;
      this.onend?.();
    }
  }
}
class Uitspraak {
  lang = '';
  rate = 1;
  pitch = 1;
  voice: { name: string } | null = null;
  constructor(readonly text: string) {}
}
function zetBrug(b: Brug): void {
  const zet = (o: object, k: string, value: unknown): void => {
    Object.defineProperty(o, k, { value, configurable: true });
  };
  if (b.kanLuisteren()) zet(window, 'SpeechRecognition', Luisteraar);
  addEventListener('meldkamer-app', (e) => Luisteraar.nu?.bij((e as CustomEvent<Hoort>).detail));
  zet(window, 'SpeechSynthesisUtterance', Uitspraak);
  zet(window, 'speechSynthesis', {
    cancel: () => b.zwijg(),
    getVoices: () => JSON.parse(b.stemmen()) as { name: string; lang: string }[],
    speak: (u: Uitspraak) => b.zeg(u.text, u.voice?.name ?? '', u.rate, u.pitch),
  });
  zet(navigator, 'wakeLock', {
    request: async () => {
      b.wakker(true);
      return Object.assign(new EventTarget(), { release: async () => b.wakker(false) });
    },
  });
  zet(navigator, 'share', async (d: { title?: string; text?: string; url?: string }) =>
    b.deel(d.title ?? '', [d.text, d.url].filter(Boolean).join(' ')),
  );
  zet(navigator, 'clipboard', { writeText: async (t: string) => b.kopieer(t) });
  zet(window, 'print', () => b.print());
}
if (brug) zetBrug(brug);
