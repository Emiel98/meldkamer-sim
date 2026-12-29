import { html, nothing, type TemplateResult } from 'lit-html';
import { lesNu } from '../spel/les';
import { soort } from '../spel/meldingen';
import {
  beller,
  gebied,
  gesprekNu,
  incidentNu,
  nummerTekst,
  rinkelt,
  wachtrij,
  type Gesprek,
  type Incident,
  type Spel,
  type Voor,
} from '../spel/sim';
import { ic } from './icons';
import './gsm.css';
import {
  afgerond,
  gegevens,
  alarmering,
  incidentenlijst,
  incidentknoppen,
  inzetDelen,
  kladblok,
  patientenVan,
  sluit,
  tabsVan,
} from './incident';
import { inLes } from './les';
import { opschalen } from './opschaal';
import {
  buitenlijst,
  invulvelden,
  LIJN,
  op,
  overnemen,
  portolijst,
  portoNu,
  vragenlijst,
  zegbalk,
  vertelknoppen,
  wachtknop,
} from './telefoon';
import {
  duurTekst,
  HOOFD,
  keur,
  mijnTaken,
  naarScherm,
  prioKeuze,
  smal,
  st,
  stuur,
  toestand,
  ui,
  vak,
  ververs,
  waarTekst,
} from './staat';

/** De indeling op een telefoon. Een gesprek en een incident vullen precies het scherm: de knoppen blijven op hun plek en alleen het midden schuift. */
type Beltab = typeof ui.beltab;
const tabs = <T extends string>(
  l: [T, unknown, unknown?][],
  nu: T,
  zet: (x: T) => void,
  naam: string,
): TemplateResult =>
  html`<div class="gtabs" role="tablist" aria-label=${naam}>${l.map(
    ([k, n, t]) =>
      html`<button role="tab" aria-selected=${nu === k} @click=${() => {
        zet(k);
        ververs();
      }}>${n}${t ?? nothing}</button>`,
  )}</div>`;
const telling = (n: number, rustig = false): unknown =>
  n ? html`<span class="tel ${rustig ? 'rustig' : ''}">${n}</span>` : nothing;

/* ---------- Aan de lijn ---------- */
let lesStap = '',
  aan = '';
/** Tijdens de leerdienst staat het deel open waar de knop zit die aan de beurt is. */
function volgLes(x: Spel): void {
  const q = inLes(x) ? lesNu(x).stap : null;
  if (!q || q.id === lesStap) return;
  lesStap = q.id;
  if (q.wijs?.some((k) => k.startsWith('vraag-'))) ui.beltab = 'vraag';
  else if (q.wijs?.some((k) => ['plaats', 'soort', 'prio', 'maak'].includes(k))) ui.beltab = 'vul';
  if (q.wijs?.some((k) => ['voorstel', 'alarmeer'].includes(k))) ui.inctel = 'inzet';
}
/** Wie er intussen ook belt of in de wacht staat. */
const erbij = (x: Spel, g: Gesprek): TemplateResult[] =>
  [...(mijnTaken(x).includes('bel') ? wachtrij(x) : []), ...x.gesprekken.filter((q) => q.status === 'wacht')]
    .filter((q) => q !== g)
    .slice(0, 2)
    .map((q) => {
      const w = q.status === 'wacht';
      return html`<div class="gbij ${w ? 'pauze' : ''}"><b>${duurTekst(x.tijd - (w ? q.wachtOp! : q.begon))}</b><span>${gebied(x, q)}<small>${w ? 'In de wacht' : LIJN[q.lijn]}</small></span><button class="knop ${w ? '' : 'groen'}" @click=${() => op(q.id)}>${w ? 'Haal terug' : q.lijn === 'oms' ? 'Neem aan' : 'Neem op'}</button></div>`;
    });
export function gesprekGsm(x: Spel, g: Gesprek): TemplateResult {
  if (aan !== g.id) {
    aan = g.id;
    ui.beltab = 'vraag';
  }
  volgLes(x);
  const inc = g.incident ? x.incidenten.find((i) => i.id === g.incident) : undefined,
    veld: Voor = inc ?? g.voor,
    n = [veld.plek, veld.soort, veld.prio].filter(Boolean).length,
    { wil, berichten, open } = portoNu(x),
    porto = wil.length + open.length;
  const tab: Beltab = g.extern && ui.beltab === 'vul' ? 'vraag' : ui.beltab,
    neem = g.extern ? nothing : overnemen(x, g),
    wie =
      g.extern || g.gevraagd.includes('naam')
        ? beller(x, g).naam
        : g.lijn === 'zorg' || g.lijn === 'politie'
          ? LIJN[g.lijn]
          : '112-beller';
  return html`<main class="gsm bel">${erbij(x, g)}
    <div class="gkop ${g.lijn}"><div><strong>${wie}</strong><small>${g.extern ? (inc ? `Over ${inc.id}` : '') : `${g.lijn === '112' ? 'Omgeving' : 'Vanuit'} ${gebied(x, g)}, ${nummerTekst(x, g).replace('Nummer', 'nummer')}`}</small></div><b>${duurTekst(x.tijd - g.opgenomen!)}</b>${wachtknop(g)}<button data-les="ophangen" class="knop rood" @click=${() => stuur({ d: 'ophangen' })}>${ic.op} Ophangen</button></div>
    <div class="regels" id="regels" aria-live="polite">${g.regels.map((r) => html`<p class="regel ${r.w}">${r.t}</p>`)}${g.bezig || ui.hoort ? html`<p class="regel ${ui.hoort ? 'j' : 'b typt'}">…</p>` : nothing}</div>
    ${ui.fout ? html`<p class="fout" role="alert">${ui.fout}</p>` : nothing}
    ${vertelknoppen(x, g)}
    ${neem === nothing ? nothing : html`<div class="gneem">${neem}</div>`}
    ${tabs<Beltab>(
      [
        ['vraag', g.extern ? 'Vertel en vraag' : 'Vragen'],
        ...(g.extern
          ? []
          : [
              [
                'vul',
                'Invullen',
                html`<span class="gvul ${n === 3 ? 'vol' : ''}">${inc ? ic.ok : `${n} van 3`}</span>`,
              ] as [Beltab, unknown, unknown],
            ]),
        ['porto', 'Porto', telling(porto)],
      ],
      tab,
      (k) => {
        ui.beltab = k;
      },
      'Tijdens het gesprek',
    )}
    <div class="gvak ${tab}">${tab === 'porto' ? html`<div class="rol">${portolijst(x, wil, berichten)}</div>` : tab === 'vul' ? invulvelden(x, g, true) : g.extern ? buitenlijst(x, g, g.extern) : vragenlijst(x, g)}</div>
    ${zegbalk()}</main>`;
}

/* ---------- Eén incident ---------- */
type Inctel = typeof ui.inctel;
const opent = (x: Spel): Incident[] => x.incidenten.filter((i) => i.status !== 'gesloten');
/** Tik je onderin op Incidenten, dan zie je de lijst. Loopt er maar één, dan staat die meteen open. */
export const naarIncidenten = (x: Spel): void => {
  naarScherm(2);
  const l = opent(x);
  if (l.length === 1 && incidentNu(x, st.ik)?.id !== l[0].id) stuur({ d: 'kies', incident: l[0].id });
  ui.inclijst = l.length !== 1;
  ververs();
};
/** Het incident dat nu het scherm vult. */
export const incidentVol = (x: Spel): Incident | undefined => {
  const i = incidentNu(x, st.ik);
  return i && i.status !== 'gesloten' && !ui.inclijst ? i : undefined;
};
export function incidentenGsm(x: Spel): TemplateResult {
  volgLes(x);
  const i = incidentVol(x),
    l = opent(x);
  if (!i)
    return html`<main class="rooster r2">${incidentenlijst(x, () => {
      ui.inclijst = false;
      ui.inctel = 'inzet';
    })}${x.cijfers.length ? vak('', 'Afgerond', html`<div class="rol">${afgerond(x)}</div>`, x.cijfers.length) : nothing}</main>`;
  if (ui.incvan !== i.id) {
    ui.incvan = i.id;
    ui.inctel = 'inzet';
  }
  const t = tabsVan(x, i),
    tab = ui.inctel || t.tab,
    d = inzetDelen(x, i),
    klaar = i.status === 'afgehandeld';
  return html`<main class="gsm inc"><div class="ikop"><button class="knop" aria-label="Alle incidenten" @click=${() => {
    ui.inclijst = true;
    scrollTo({ top: 0 });
    ververs();
  }}>${ic.terug}${l.length > 1 ? html`<span>${l.length}</span>` : nothing}</button><span class="pr p${i.prio ?? 0}">${i.prio ?? '?'}</span><div><strong>${i.soort ? soort(i.soort).naam : 'Soort onbekend'}</strong><small>${i.plek ? waarTekst(i) : 'Plaats onbekend'}</small></div><em>${toestand(x, i)}</em></div>
    <div class="iknoppen">${incidentknoppen(x, i)}</div>
    ${tabs<Inctel | typeof t.tab>(
      [
        ['inzet', 'Inzet', telling(i.eenheden.length, true)],
        ['klad', 'Kladblok'],
        ...t.tabs.map(([k, n, q]): [typeof t.tab, string, unknown] => [k, n, telling(Math.abs(q), q < 0)]),
      ],
      tab,
      (k) => {
        if (k === 'inzet' || k === 'klad') ui.inctel = k;
        else {
          ui.inctel = '';
          ui.incTab = k as typeof t.tab;
        }
      },
      'Dit incident',
    )}
    ${tab === 'klad' ? kladblok(x, i) : html`<div class="rol ${tab}">${tab === 'inzet' ? html`${d.uitleg}${d.lijst}` : tab === 'patienten' ? patientenVan(x, i) : tab === 'groot' ? opschalen(x, i) : tab === 'alarm' ? alarmering(x, i) : gegevens(x, i)}</div>`}
    ${klaar ? html`<div class="ivoet"><button data-les="sluit" class="knop groen" @click=${() => sluit(i)}>Sluit incident</button></div>` : tab === 'inzet' ? html`${i.prio ? nothing : html`<div class="iprio"><span>Hoe dringend is het?</span>${prioKeuze(undefined, (p) => stuur({ d: 'form', incident: i.id, veld: { prio: p } }))}</div>`}<div class="ivoet">${d.knoppen}${d.alarm}</div>` : nothing}</main>`;
}

/* ---------- Het toestel zelf ---------- */
/** Vult dit scherm precies het beeld? Dan schuift de pagina zelf niet. */
export const vult = (x: Spel): boolean =>
  ui.scherm === 1 ? !!gesprekNu(x, st.ik) : ui.scherm === 2 && !!incidentVol(x);
let slot: WakeLockSentinel | null = null,
  vraagt = false,
  trilde = '';
/** Tijdens een dienst gaat het scherm niet vanzelf uit, en trilt het toestel als er iemand belt. */
export function toestelBij(x: Spel | null): void {
  const speelt = !!x && !x.afgelopen && HOOFD,
    aan = speelt && keur.wakker && document.visibilityState === 'visible';
  if (aan && !slot && !vraagt && 'wakeLock' in navigator) {
    vraagt = true;
    void navigator.wakeLock
      .request('screen')
      .then((s) => {
        slot = s;
        s.addEventListener('release', () => {
          if (slot === s) slot = null;
        });
      })
      .catch(() => {
        /* mag niet, bijvoorbeeld bij een lege accu */
      })
      .finally(() => {
        setTimeout(() => {
          vraagt = false;
        }, 5000);
      });
  }
  if (!aan && slot) {
    void slot.release().catch(() => {
      /* al weg */
    });
    slot = null;
  }
  const b =
    speelt && keur.tril && smal.matches && !gesprekNu(x, st.ik) && mijnTaken(x).includes('bel') && rinkelt(x)
      ? (wachtrij(x)[0]?.id ?? '')
      : '';
  if (b && b !== trilde && navigator.userActivation?.hasBeenActive)
    try {
      navigator.vibrate?.([220, 120, 220]);
    } catch {
      /* dan niet */
    }
  trilde = b;
}
/** De terugknop van de telefoon gaat eerst een stap terug in het spel, en verlaat het pas vanaf het eerste scherm. */
let laag = false;
const stapTerug = (x: Spel | null): (() => void) | null => {
  if (!smal.matches || !HOOFD || !x || x.afgelopen) return null;
  const d = document.querySelector<HTMLDialogElement>('dialog[open]');
  if (d)
    return () => {
      d.dispatchEvent(new Event('cancel', { cancelable: true }));
    };
  if (ui.paneel)
    return () => {
      ui.paneel = '';
      ververs();
    };
  if (ui.korps)
    return () => {
      ui.korps = false;
      ververs();
    };
  if (ui.scherm === 2 && incidentVol(x) && opent(x).length > 1)
    return () => {
      ui.inclijst = true;
      ververs();
    };
  if (ui.scherm !== 1) return () => naarScherm(1);
  return null;
};
export function terugknop(x: Spel | null): void {
  if (laag || !stapTerug(x) || !navigator.userActivation?.hasBeenActive) return;
  laag = true;
  history.pushState({ mk: 1 }, '');
}
export function luisterTerug(): void {
  addEventListener('popstate', () => {
    laag = false;
    stapTerug(st.s)?.();
  });
}
