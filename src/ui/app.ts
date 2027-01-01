/**
 * De Android-app. Het spel zit daar in de app zelf, en wat Android's webweergave mist, komt via een brug van het toestel:
 * verstaan, voorlezen, delen, kopiëren, printen, berichten en het scherm aan houden. In een browser doet dit bestand niets.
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
  /** is er Google Play-services? */ kanBerichten(): boolean;
  magBerichten(): boolean;
  /** daarna komt `mag` */ vraagBerichten(): void;
  /** als JSON, leeg als berichten uit staan */ abonnement(): string;
  /** daarna komt `abonnee` */ abonneer(sleutel: string): void;
  zegAf(): void;
  /** het pad uit het bericht waarop je tikte, één keer */ naar(): string;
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
    else if (d.t === 'klaar') {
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
/** Wacht tot het toestel iets heeft gedaan. De app antwoordt altijd, ook als het niet lukt. */
const straks = (t: string, doe: () => void): Promise<void> =>
  new Promise((klaar) => {
    const hoor = (e: Event): void => {
      if ((e as CustomEvent<{ t: string }>).detail.t !== t) return;
      removeEventListener('meldkamer-app', hoor);
      klaar();
    };
    addEventListener('meldkamer-app', hoor);
    doe();
  });
/** Zelfde vorm als berichten in een browser, zodat `push.ts` en `account.ts` geen verschil merken. */
function zetBerichten(b: Brug, zet: (o: object, k: string, value: unknown) => void): void {
  const mag = (): string => (b.magBerichten() ? 'granted' : 'default');
  const nu = (): object | null => {
    const s = b.abonnement();
    if (!s) return null;
    const a = JSON.parse(s) as { endpoint: string };
    return { endpoint: a.endpoint, toJSON: () => a, unsubscribe: async () => (b.zegAf(), true) };
  };
  const reg = {
    pushManager: {
      getSubscription: async () => nu(),
      subscribe: async (o: { applicationServerKey: Uint8Array }) => {
        const sleutel = btoa(String.fromCharCode(...o.applicationServerKey));
        await straks('abonnee', () => b.abonneer(sleutel.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')));
        const s = nu();
        if (!s)
          throw new Error('Google Play-services geeft geen adres. Kijk of je internet hebt en probeer het opnieuw.');
        return s;
      },
    },
  };
  zet(window, 'PushManager', class {});
  zet(window, 'Notification', {
    get permission() {
      return mag();
    },
    requestPermission: async () => {
      await straks('mag', () => b.vraagBerichten());
      return b.magBerichten() ? 'granted' : 'denied';
    },
  });
  zet(navigator, 'serviceWorker', {
    ready: Promise.resolve(reg),
    register: async () => reg,
    getRegistration: async () => reg,
    // Je tikte op een bericht. Het pad blijft in de app staan tot het spel zover is.
    addEventListener: (_: 'message', hoor: (e: { data: unknown }) => void) => {
      const haal = (): void => {
        const naar = b.naar();
        if (naar) hoor({ data: { t: 'naar', naar } });
      };
      addEventListener('meldkamer-app', (e) => {
        if ((e as CustomEvent<{ t: string }>).detail.t === 'naar') haal();
      });
      setTimeout(haal);
    },
  });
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
  if (b.kanBerichten()) zetBerichten(b, zet);
}
if (brug) zetBrug(brug);
