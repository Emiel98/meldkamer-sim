/** Verbinding die zichzelf herstelt. */
export class Lijn<In, Uit> {
  private ws: WebSocket | null = null; private wacht = 1000; private dicht = false; private klok = 0; open = false;
  constructor(private pad: string, private bijOpen: () => void, private bij: (d: In) => void, private bijWeg: () => void = () => {}) { this.verbind(); }
  private verbind(): void {
    if (this.dicht) return; let w: WebSocket; try { w = new WebSocket(`${location.origin.replace(/^http/, 'ws')}${this.pad}`); } catch { return; } this.ws = w;
    w.onopen = () => { this.open = true; this.wacht = 1000; this.bijOpen(); }; w.onmessage = (e) => { try { this.bij(JSON.parse(String(e.data)) as In); } catch { /* onleesbaar bericht */ } };
    w.onclose = (e) => { const was = this.open; this.open = false; if (was) this.bijWeg(); if (this.dicht || e.code === 4001) return; this.klok = window.setTimeout(() => this.verbind(), this.wacht); this.wacht = Math.min(60000, this.wacht * 2); };
  }
  stuur(d: Uit): void { if (this.open) try { this.ws!.send(JSON.stringify(d)); } catch { /* valt zo weg */ } }
  sluit(): void { this.dicht = true; clearTimeout(this.klok); this.ws?.close(); this.ws = null; this.open = false; }
}
