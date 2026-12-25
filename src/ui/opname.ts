/** Praten in plaats van typen. De browser zet je stem zelf om in tekst. Dat is gratis, en er gaat niets naar onze server. */
interface Uitslag {
  isFinal: boolean;
  0: { transcript: string };
}
interface Luisteraar {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((e: { results: ArrayLike<Uitslag> }) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
  onstart: (() => void) | null;
  start(): void;
  stop(): void;
  abort(): void;
}
const Soort = ((): (new () => Luisteraar) | undefined => {
  const w = globalThis as unknown as Record<string, unknown>;
  return (w.SpeechRecognition ?? w.webkitSpeechRecognition) as (new () => Luisteraar) | undefined;
})();
/** Niet elke browser kan dit. Dan is er alleen het tekstvak. */
export const kanPraten = !!Soort;
const FOUT: Record<string, string> = {
  'not-allowed': 'De microfoon mag niet worden gebruikt. Geef toestemming, of typ wat je wilt zeggen.',
  'service-not-allowed': 'Deze browser staat praten hier niet toe. Typ wat je wilt zeggen.',
  'audio-capture': 'Er is geen microfoon gevonden. Typ wat je wilt zeggen.',
  network: 'Praten lukt nu niet, omdat de browser geen verbinding krijgt. Typ wat je wilt zeggen.',
  'language-not-supported': 'Deze browser verstaat geen Nederlands. Typ wat je wilt zeggen.',
};
/** Voegt samen wat de browser hoorde. Op Android komt dezelfde zin soms een paar keer, steeds iets langer. */
export function samen(l: string[]): string {
  const uit: string[] = [];
  for (const x of l.map((t) => t.replace(/\s+/g, ' ').trim()).filter(Boolean)) {
    const v = uit.at(-1);
    if (v && x.toLowerCase().startsWith(v.toLowerCase())) uit[uit.length - 1] = x;
    else if (!v || !v.toLowerCase().startsWith(x.toLowerCase())) uit.push(x);
  }
  return uit.join(' ').slice(0, 300);
}
export class Opname {
  private l: Luisteraar | null = null;
  private tekst = '';
  private fout = '';
  private af: Promise<void> = Promise.resolve();
  begin(): void {
    if (!Soort) throw new Error('Deze browser kan niet meeluisteren. Typ wat je wilt zeggen.');
    this.l?.abort();
    const l = (this.l = new Soort());
    this.tekst = this.fout = '';
    l.lang = 'nl-NL';
    l.interimResults = true;
    l.continuous = !/Android/i.test(navigator.userAgent);
    l.onresult = (e) => {
      this.tekst = samen(Array.from(e.results, (r) => r[0].transcript));
    };
    l.onerror = (e) => {
      if (e.error !== 'no-speech' && e.error !== 'aborted')
        this.fout = FOUT[e.error] ?? 'Ik kon je niet verstaan. Typ wat je wilt zeggen.';
    };
    this.af = new Promise((k) => {
      l.onend = () => k();
    });
    l.start();
  }
  /** Wat er is gezegd. De browser rondt het laatste stukje nog af. */
  async eind(): Promise<string> {
    const l = this.l;
    this.l = null;
    if (!l) return '';
    l.stop();
    await Promise.race([
      this.af,
      new Promise<void>((k) => {
        setTimeout(k, 4000);
      }),
    ]);
    l.onresult = null;
    l.abort();
    if (!this.tekst && this.fout) throw new Error(this.fout);
    return this.tekst;
  }
}
