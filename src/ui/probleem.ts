import { html, nothing, type TemplateResult } from 'lit-html';
import { live } from 'lit-html/directives/live.js';
import {
  feitenVan,
  MAXTEKST,
  PROBLEEM,
  STAND,
  VERBORGEN,
  type Feit,
  type MijnProbleem,
  type Probleemsoort,
} from '../spel/probleem';
import type { Incident } from '../spel/sim';
import { ic } from './icons';
import { vraagServer } from './net';
import { keur, samen, st, venster, ververs } from './staat';

/** Een probleem melden. De gegevens van de dienst gaan vanzelf mee, zodat je alleen hoeft te schrijven wat er misging. */
const v = {
    open: false,
    inc: '',
    soort: 'klopt' as Probleemsoort,
    tekst: '',
    fout: '',
    klaar: false,
    bezig: false,
    mijn: null as MijnProbleem[] | null,
  },
  storing: string[] = [],
  gestuurd = new Set<string>();
const noteer = (t: unknown): void => {
  const x = String(t).slice(0, 200);
  if (x && !storing.includes(x)) storing.push(x);
  if (storing.length > 4) storing.shift();
  // Eén keer per soort fout, en hooguit vijf per bezoek. Lukt het niet, dan gaat het spel gewoon door.
  if (!x || gestuurd.has(x) || gestuurd.size >= 5 || import.meta.env.DEV) return;
  gestuurd.add(x);
  void vraagServer('/api/fout', { tekst: x, versie: versie() }).catch(() => {});
};
addEventListener('error', (e) => {
  if (e.message) noteer(`${e.message} (${(e.filename || '').split('/').pop()}:${e.lineno})`);
});
addEventListener('unhandledrejection', (e: PromiseRejectionEvent) =>
  noteer((e.reason as Error | undefined)?.message ?? e.reason),
);
export const probleemOpen = (): boolean => v.open;
export function openProbleem(inc = '', soort: Probleemsoort = 'klopt'): void {
  Object.assign(v, { open: true, inc, soort, tekst: '', fout: '', klaar: false });
  ververs();
  void vraagServer<{ lijst: MijnProbleem[] }>('/api/probleem')
    .then((r) => {
      v.mijn = r.lijst;
      ververs();
    })
    .catch(() => {
      /* zonder lijst kan melden ook */
    });
}
const incident = (): Incident | undefined => st.s?.incidenten.find((i) => i.id === v.inc);
const versie = (): string =>
  /index-([\w-]+)\.js/.exec(document.querySelector<HTMLScriptElement>('script[type="module"][src]')?.src ?? '')?.[1] ??
  'onbekend';
function feiten(): Feit[] {
  const u = navigator.userAgent,
    b =
      /Edg\/[\d]+|OPR\/[\d]+|SamsungBrowser\/[\d]+|Firefox\/[\d]+|Chrome\/[\d]+|Version\/[\d]+/.exec(u)?.[0] ??
      'onbekend';
  return [
    ...feitenVan(st.s, incident()),
    ['Scherm', `${innerWidth} bij ${innerHeight}, layout ${keur.layout || 'klassiek'}`],
    [
      'Browser',
      `${b.replace('Version', 'Safari').replace('/', ' ')}, ${/Android|iPhone|iPad|Windows|Mac|Linux/.exec(u)?.[0] ?? 'onbekend'}`,
    ],
    ['Rol', st.s ? (st.rol === 'gast' ? 'Speelt mee' : samen.code ? 'Leidt, samen' : 'Alleen') : 'Beginscherm'],
    ['Versie', versie()],
    ...(storing.length ? [['Storing', storing.join(' | ')] as Feit] : []),
  ];
}
async function verstuur(): Promise<void> {
  if (v.bezig) return;
  if (v.tekst.trim().length < 5) {
    v.fout = 'Schrijf kort op wat er misging.';
    ververs();
    return;
  }
  v.bezig = true;
  v.fout = '';
  ververs();
  try {
    const r = await vraagServer<{ lijst: MijnProbleem[] }>('/api/probleem', {
      soort: v.soort,
      tekst: v.tekst,
      feiten: feiten(),
    });
    v.mijn = r.lijst;
    v.klaar = true;
    v.tekst = '';
  } catch (e) {
    v.fout = e instanceof Error ? e.message : 'Dit lukt nu even niet.';
  }
  v.bezig = false;
  ververs();
}
const mijn = (): TemplateResult | typeof nothing =>
  v.mijn?.length
    ? html`<h3>Wat je eerder meldde</h3>${v.mijn.map((p) => html`<div class="ererij"><span><b>${PROBLEEM[p.soort] ?? 'Probleem'}</b><small>${new Date(p.op).toLocaleDateString('nl-NL', { day: 'numeric', month: 'long' })}. ${p.tekst.slice(0, 90)}${p.tekst.length > 90 ? '…' : ''}</small>${p.antwoord ? html`<span class="goed">${p.antwoord}</span>` : nothing}</span><em class="probstand ${p.stand}">${STAND[p.stand] ?? ''}</em></div>`)}`
    : nothing;
export function probleemvenster(): TemplateResult | typeof nothing {
  if (!v.open) return nothing;
  const i = incident(),
    dicht = (): void => {
      v.open = false;
    };
  return venster(
    'Probleem melden',
    dicht,
    v.klaar
      ? html`<p class="goed" role="status">Bedankt, het is verstuurd. Je ziet hieronder wat ermee gebeurt.</p>${mijn()}<div class="actierij los"><button class="knop groen" @click=${() => {
          dicht();
          ververs();
        }}>Klaar</button></div>`
      : html`<p>${i ? `Dit gaat over incident ${i.id}.` : 'Vertel wat er misgaat.'} De beheerder leest het en laat hier iets weten.</p><label class="naamveld">Wat is er aan de hand?<select @change=${(
          e: Event,
        ) => {
          v.soort = (e.target as HTMLSelectElement).value as Probleemsoort;
        }}>${Object.entries(PROBLEEM).map(([k, n]) => html`<option value=${k} ?selected=${k === v.soort}>${n}</option>`)}</select></label>
    <label class="naamveld">Wat ging er mis?<textarea maxlength=${MAXTEKST} rows="4" placeholder="Bijvoorbeeld: de ambulance bleef staan terwijl hij onderweg moest zijn" .value=${live(v.tekst)} @input=${(
      e: Event,
    ) => {
      v.tekst = (e.target as HTMLTextAreaElement).value;
    }}></textarea></label>
    <details class="meegaan"><summary><span>Dit gaat vanzelf mee<small>Niet wat er in gesprekken of chats is gezegd</small></span></summary><dl>${feiten().map(([a, b]) => html`<dt>${a}</dt><dd>${VERBORGEN.has(a) ? html`<i>Gaat mee, maar dat verklappen we niet</i>` : b}</dd>`)}</dl></details>
    ${v.fout ? html`<p class="fout" role="alert">${v.fout}</p>` : nothing}<div class="actierij los"><button class="knop groen" ?disabled=${v.bezig} @click=${verstuur}>${v.bezig ? 'Even wachten' : 'Verstuur'}</button></div>${mijn()}`,
  );
}
export const probleemknop = (inc = '', soort: Probleemsoort = 'klopt', tekst = 'Probleem melden'): TemplateResult =>
  html`<button class="knop" @click=${() => openProbleem(inc, soort)}>${ic.vlag} ${tekst}</button>`;
