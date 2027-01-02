/** Een update van de server verbreekt alle verbindingen. Goed moment om te kijken of er een nieuwe versie is. */
let weggevallen: () => void = () => {};
export const alsWeg = (f: () => void): void => {
  weggevallen = f;
};
/** Vertelt de server of het spel in beeld is, bij het verbinden en telkens als dat verandert. */
export const meldtZicht = (lijn: () => { stuur(d: { t: 'zicht'; aan: boolean }): void } | null): (() => void) => {
  const zeg = (): void => lijn()?.stuur({ t: 'zicht', aan: document.visibilityState === 'visible' });
  document.addEventListener('visibilitychange', zeg);
  return zeg;
};
/** Verbinding die zichzelf herstelt. Codes vanaf 4000 zijn een bewust afscheid van de server. */
export class Lijn<In, Uit> {
  private ws: WebSocket | null = null;
  private wacht = 1000;
  private dicht = false;
  private klok = 0;
  open = false;
  constructor(
    private pad: string,
    private bijOpen: () => void,
    private bij: (d: In) => void,
    private bijWeg: (code: number) => void = () => {},
  ) {
    queueMicrotask(() => this.verbind());
  }
  private verbind(): void {
    if (this.dicht) return;
    let w: WebSocket;
    try {
      w = new WebSocket(`${location.origin.replace(/^http/, 'ws')}${this.pad}`);
    } catch {
      return;
    }
    this.ws = w;
    w.onopen = () => {
      this.open = true;
      this.wacht = 1000;
      this.bijOpen();
    };
    w.onmessage = (e) => {
      try {
        this.bij(JSON.parse(String(e.data)) as In);
      } catch (x) {
        console.warn('Bericht overgeslagen', x);
      }
    };
    w.onclose = (e) => {
      this.open = false;
      if (!this.dicht) setTimeout(() => weggevallen(), 5000);
      if (this.dicht) return;
      const eind = e.code >= 4000 && e.code < 5000;
      if (eind) this.dicht = true;
      this.bijWeg(e.code);
      if (eind) return;
      this.klok = window.setTimeout(() => this.verbind(), this.wacht);
      this.wacht = Math.min(60000, this.wacht * 2);
    };
  }
  stuur(d: Uit): void {
    if (this.open)
      try {
        this.ws!.send(JSON.stringify(d));
      } catch {
        /* valt zo weg */
      }
  }
  sluit(): void {
    this.dicht = true;
    clearTimeout(this.klok);
    this.ws?.close();
    this.ws = null;
    this.open = false;
  }
}
