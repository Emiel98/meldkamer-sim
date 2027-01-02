import {
  bouwnut,
  BOUWBIJ,
  BOUWUITLEG,
  delenBij,
  doetTekst,
  trap,
  trapMax,
  trapPrijs,
  trapTijd,
  uitrukVast,
  type Bouwplaats,
} from '../spel/bouw';
import { breekbaar, eigenNaam, klein } from '../spel/namen';
import { meeTekst } from '../spel/meenemen';
import { HANG, HANGERS } from '../spel/aanhanger';
import { VAK, VAKKEN } from '../spel/vak';
import { html, nothing, type TemplateResult } from 'lit-html';
import { live } from 'lit-html/directives/live.js';
import { afstandM, type LL } from '../spel/gebied';
import { DIENST, DIENSTEN, ROL, ROLDIENST, type Dienst, type Rol } from '../spel/eenheden';
import { sleepActie, type Gepakt, type Sleepdoel } from '../spel/indelen';
import { zetSlepen, type Keuring } from './slepen';
import { dienstAan, dienstBij, dienstenAan, doetNiet, eigenenAan, ELKE, ELKENAAM } from '../spel/dienstaan';
import { isEigen, EIGEN, type Eigen, EIGENEN, eigenMens, eigenPost, zetEigen } from '../spel/diensten';
import { VAART } from '../spel/sim';
import { eventBekend, eventTekst } from '../spel/event';
import { droneRegels, gebiedRegels, magGratis, plus } from '../spel/regels';
import { schuim, waterTekst } from '../spel/tank';
import {
  type Bak,
  bakNaam,
  BAKKEN,
  eigenVan,
  isHaakarm,
  UITVOERING,
  UITVOERINGEN,
  uitvoeringenVan,
  type Uitvoering,
  tePaard,
} from '../spel/uitvoering';
import { heeft, premiumeinde, topTempo } from './premium';
import {
  bakInruil,
  bakkenVan,
  bakMist,
  bakPrijs,
  vasteBak,
  dronePiloot,
  dronePrijs,
  beurtPrijs,
  moetNaGarage,
  naarRang,
  rangHeet,
  rang,
  rangNaam,
  volgendeRang,
  uitrukVan,
  celVoor,
  gebiedenVan,
  meldkamersVan,
  mkPrijs,
  vakPrijs,
  waaromGeenVak,
  waaromNiet,
  bemanning,
  euro,
  geldstromen,
  nogTot,
  inruil,
  inzetbaar,
  korpsIn,
  werktIn,
  lesDuur,
  lesPrijs,
  gratisPost,
  magOp,
  magWerken,
  pastBij,
  mensPrijs,
  BASIS_AANNAME,
  OPLEIDING,
  postPrijs,
  POSTSOORT,
  schoolVoor,
  schoolPrijs,
  schoolLokalen,
  lokaalPrijs,
  lokaalCapaciteit,
  schoolMaximum,
  schoolBezet,
  SPECS,
  eisVan,
  isVoor,
  kanLanden,
  platformOp,
  bouwMist,
  bouwPrijs,
  bouwt,
  postRuimte,
  postVol,
  platformPrijs,
  klaarTijden,
  lesOpen,
  lessenVoor,
  oefenaars,
  oefenMist,
  oefenPrijs,
  solliciteert,
  wagenEis,
  wagenNaam,
  koopbaar,
  wagenPrijs,
  vol,
  WAGEN,
  werkBij,
  lesEis,
  lesMist,
  lesplek,
  mistLes,
  zonder,
  type Lesplek,
  zitOp,
  type Bezet,
  type Korps,
  type KorpsActie,
  type Mens,
  type Spec,
  type Wagen,
  kanHang,
  mensDienst,
  postDienst,
  postOpen,
  schoolAan,
  hangPrijs,
  hangInruil,
  partnerMist,
} from '../spel/korps';
import type { Kamer } from '../spel/kamer';
import type { Lijst, Rang, Ranglijst } from '../spel/account';
import { vraagServer } from './net';
import type { Nederland, Plaats, Post, Postsoort, Zorgsoort } from '../spel/nederland';
import { loopt, metPosten, regels, type Actie } from '../spel/regels';
import { niveauvak } from './niveau';
import { acc, mijnBoek, open, uitgezet, vraag } from './account';
import { ic } from './icons';
import './overzicht.css';
import { linkknoppen } from './links';
import { STANDAARDSNEL } from '../spel/nummers';
import { beginBewerken, bewerkt, snelbewerken } from './toestel';
import { EIGENTEKEN, POSTTEKEN } from './kaart';
import { vondsttoast } from './vondst';
import { Landkaart, type Merk, type Punt } from './landkaart';
import { cijferKlas, ACCOUNT, bewaarKeur, getal, keur, segment, smal, ui, venster, ververs, type Deel } from './staat';
import { tekening, tekenHang } from './voertuig';
import { koopvak, magKopen, mkLijst, mkRegel, teKoop, werkkeuze } from './gebieden';
import { geldvak } from './geld';
import { groeivak, volregel } from './groei';
import {
  bestelvak,
  creditknop,
  credits,
  creditsaldo,
  creditsOpen,
  creditvenster,
  muntvak,
  vraagCredits,
} from './munten';
import { creditprijs, type Uitgave } from '../spel/krediet';
import { munten, type Beurs } from '../spel/munten';
import { seizoenregel, seizoenvak, weekregel, weekvak } from './weekopdrachten';
import { erevak } from './eretekens';
import { openVoorstel, sluitVoorstel, voorstelbewerken, voorstelOpen, voorstelTitel } from './voorstel';

/** Actuele aankoopprijzen, berekend met dezelfde functies als de aankoopacties. */
function kostenoverzicht(k: Korps, n: Nederland): TemplateResult {
  const nu = Date.now();
  const rij = (naam: string, prijs: number) =>
    html`<div class="doerij"><span>${naam}</span><em>${euro(prijs)}</em></div>`;
  return html`<section class="vak los2"><h2>Wat kost het nu?</h2>
    <p class="in2">Met korting en wat je nog gratis mag kiezen. Na een aankoop kan een prijs veranderen.</p>
    <details><summary class="in2">Voertuigen</summary>${(Object.keys(WAGEN) as Rol[]).filter((r) => koopbaar(r)).map((r) => rij(ROL[r], wagenPrijs(k, r, nu)))}${UITVOERINGEN.filter((u) => koopbaar(UITVOERING[u].rol, u)).map((u) => rij(UITVOERING[u].naam, wagenPrijs(k, UITVOERING[u].rol, nu, u)))}</details>
    <details><summary class="in2">Gebouwen</summary>${(Object.keys(POSTSOORT) as Postsoort[]).filter(postOpen).map((p) => rij(POSTSOORT[p].naam, postPrijs(p, nu, k)))}</details>
    <details><summary class="in2">Personeel</summary>${dienstenAan().map((d) => rij(DIENST[d] + ' – basis', mensPrijs(k, d, { id: '', naam: '' }, nu)))}</details>
    <details><summary class="in2">Opleidingen (per medewerker)</summary>${SPECS.filter(lesOpen).map((sp) => rij(OPLEIDING[sp].naam, lesPrijs(sp, nu, !!lesplek(k, OPLEIDING[sp].d)?.extern)))}</details>
    <details><summary class="in2">Opleidingscentra en uitbreidingen</summary>${DIENSTEN.filter(schoolAan).map((d) => rij(DIENST[d], schoolPrijs(d)))}${rij('Extra leslokaal', lokaalPrijs())}</details>
    ${plus().bouwAan ? html`<details><summary class="in2">Posten uitbreiden (de eerste keer)</summary>${rij('Meer plek voor voertuigen', trapPrijs('stal', 0))}${rij('Een onderdeel, zoals cellen of een werkplaats', trapPrijs('cel', 0))}</details>` : nothing}
    <details><summary class="in2">Voertuigonderhoud</summary>${k.wagens.length ? k.wagens.map((w) => rij(w.id + ' – ' + wagenNaam(w), beurtPrijs(w, k, nu))) : html`<p class="in2">Nog geen voertuigen.</p>`}</details>
    <details><summary class="in2">Extra meldkamers</summary>${n.mk.map((m, i) => (meldkamersVan(k).includes(i) ? html`<div class="doerij"><span>${m.naam}</span><em>In bezit</em></div>` : html`<div class="doerij"><span>${m.naam}<small>${waaromNiet(k, i)}</small></span><em>${euro(mkPrijs(k, i, nu))}</em></div>`))}</details>
    <details><summary class="in2">Overig</summary>${rij('Drone', dronePrijs(nu))}</details>
  </section>`;
}

/* ---------- Gegevens ---------- */
type Tab = 'start' | 'kaart' | 'wagens' | 'mensen' | 'indeling' | 'les';
type Laag = Postsoort | Zorgsoort | 'cel' | 'mk' | Lesplaats | `eig${Dienst | Eigen}`;
/** De opleidingslocaties, per dienst een eigen laag. */
type Lesplaats = `les${Dienst}`;
type Kies =
  | { w: 'post'; id: string }
  | { w: 'zorg'; i: number }
  | { w: 'school'; i: number }
  | { w: 'cel'; i: number }
  | { w: 'mk'; i: number }
  | /** lijst met alle meldkamers */ { w: 'mks' }
  | null;
export const LAAG: Record<Laag, { naam: string; kleur: string; r: number; rand?: string }> = {
  eigpo: { naam: 'Jouw politieposten', kleur: '#2670d8', r: 8 },
  eigbr: { naam: 'Jouw brandweerposten', kleur: '#e0301e', r: 8 },
  eigam: { naam: 'Jouw ambulanceposten', kleur: '#e0a800', r: 8 },
  eigkm: { naam: 'Jouw marechaussee', kleur: '#b3aaff', r: 8 },
  eigrw: { naam: 'Jouw Rijkswaterstaat', kleur: '#5fd0c5', r: 8 },
  eigrd: { naam: 'Jouw waterredding', kleur: '#ff9a4d', r: 8 },
  eigdf: { naam: 'Jouw Defensie', kleur: '#b3bd74', r: 8 },
  po: { naam: 'Politie', kleur: '#2670d8', r: 4 },
  br: { naam: 'Brandweer', kleur: '#e0301e', r: 4 },
  am: { naam: 'Ambulance', kleur: '#e0a800', r: 4 },
  km: { naam: 'Marechaussee', kleur: '#7a68e8', r: 5.5, rand: '#fff' },
  rw: { naam: 'Rijkswaterstaat', kleur: '#5fd0c5', r: 5.5, rand: '#14202b' },
  rd: { naam: 'Waterredding', kleur: '#ff9a4d', r: 5.5, rand: '#14202b' },
  df: { naam: 'Defensie', kleur: '#b3bd74', r: 5.5, rand: '#14202b' },
  he: { naam: 'Traumahelikopter', kleur: '#ffd43b', r: 6.5, rand: '#14202b' },
  zu: { naam: 'Traumacentrum', kleur: '#123a7a', r: 6.5 },
  zs: { naam: 'Ziekenhuis met spoed', kleur: '#123a7a', r: 5 },
  zp: { naam: 'Ziekenhuis zonder spoed', kleur: '#6d84a3', r: 4.5 },
  rv: { naam: 'Revalidatie', kleur: '#8e44ad', r: 4.5 },
  ha: { naam: 'Huisartsenpost', kleur: '#1d8a5b', r: 4.5 },
  wa: { naam: 'Reddingsstation', kleur: '#e67817', r: 4.5 },
  cel: { naam: 'Gevangenis', kleur: '#6b4b2a', r: 5 },
  lespo: { naam: 'Opleiding politie', kleur: '#2670d8', r: 6 },
  lesbr: { naam: 'Opleiding brandweer', kleur: '#e0301e', r: 6 },
  lesam: { naam: 'Opleiding ambulance', kleur: '#e0a800', r: 6 },
  mk: { naam: 'Meldkamer', kleur: '#14202b', r: 7, rand: '#ffd43b' },
};
const LAGEN = Object.keys(LAAG) as Laag[],
  TABS: [Tab, string, TemplateResult][] = [
    ['start', 'Overzicht', ic.huis],
    ['kaart', 'Kaart', ic.kaart],
    ['wagens', 'Voertuigen', ic.wagen],
    ['mensen', 'Personeel', ic.mensen],
    ['indeling', 'Indeling', ic.indeel],
    ['les', 'Opleiding', ic.school],
  ];
const k0 = {
  tab: 'start' as Tab,
  d: 'po' as Dienst,
  post: '',
  lagen: new Set<Laag>(LAGEN),
  toonLagen: false,
  kies: null as Kies,
  wagen: '',
  mens: '',
  /** plek die je invult: het voertuig, en wie er nu zit */ zit: '',
  zitNu: '',
  /** een dienst met eigen mensen staat open, zoals de marechaussee, en niet de dienst `d` waar die onder valt */ eigen:
    undefined as Eigen | undefined,
  koop: false,
  spec: '' as Spec | '',
  lessen: new Set<string>(),
  fout: '',
  goed: '',
  bezig: false,
  /** nieuw roepnummer, terwijl je typt */ roep: '',
  /** voertuig waarvoor je iemand opleidt */ leid: '',
  alle: false,
  /** er leert al iemand voor, en toch nog een kiezen */ nogEen: false,
  zeker: '' as '' | 'verkoop' | 'ontsla' | 'opnieuw' | 'sluit',
  zoek: '',
};
const st = { ...k0 },
  stap = {
    n: 1 as 1 | 2 | 3,
    mk: -1,
    plaats: -1,
    posten: { po: '', br: '', am: '' } as Record<Dienst, string>,
    soort: 'po' as Dienst,
    zoek: '',
  };
let nl: Nederland | null = null,
  laadt = false,
  laadFout = '';
const kaart = new Landkaart();
let vast: Nederland | null = null,
  posten = -1;
/** Nederland, met de posten die de beheerder toevoegde of verborg. */
export function laadNL(): Nederland | null {
  if (vast && posten !== regels().v) {
    posten = regels().v;
    nl = metPosten(vast, regels());
  }
  if (!nl && !laadt && !laadFout) {
    laadt = true;
    void import('../spel/nederland')
      .then((m) => {
        vast = m.NL;
        posten = regels().v;
        nl = metPosten(vast, regels());
      })
      .catch(() => {
        laadFout = 'De kaart van Nederland kon niet worden geladen.';
      })
      .finally(() => {
        laadt = false;
        ververs();
      });
  }
  return nl;
}
/** Het korps zoals het nu is, met opleidingen die intussen klaar zijn. */
export const korpsNu = (): Korps | null => (acc.info?.korps ? werkBij(acc.info.korps, Date.now()) : null);
export const zetKorps = (k: Korps | null): void => {
  if (acc.info) acc.info.korps = k;
};
let naWijziging: () => void = () => {};
export const opKorps = (f: () => void): void => {
  naWijziging = f;
};
/** Rijdt dit voertuig nu op een melding? Dat weet de lopende dienst. */
let bezig: (k: Korps, w: Wagen) => boolean = () => false;
export const opBezig = (f: typeof bezig): void => {
  bezig = f;
};
/** Aanvulling op de laatste melding, bijvoorbeeld dat een nieuw voertuig meteen meerijdt. */
export const meldKorps = (t: string): void => {
  st.goed = st.goed ? `${st.goed} ${t}` : t;
  ververs();
};
async function stuur(a: KorpsActie, goed = ''): Promise<boolean> {
  if (st.bezig) return false;
  st.bezig = true;
  st.fout = '';
  st.goed = '';
  ververs();
  let ok = false;
  try {
    const r = await vraag<{ korps: Korps | null }>('/api/account/korps', { actie: a });
    zetKorps(r.korps);
    st.goed = goed;
    ok = true;
  } catch (e) {
    if (!uitgezet(e)) st.fout = e instanceof Error ? e.message : 'Dit lukt nu even niet.';
  }
  st.bezig = false;
  ververs();
  if (ok) naWijziging();
  return ok;
}
/** Knop om iets voor credits te doen, of niets als dat nu niet kan. */
function metCredits(
  k: Korps,
  u: Uitgave,
  wat: string,
  goed: string,
  knop = 'Koop',
  uit = false,
): TemplateResult | typeof nothing {
  const r = credits(),
    p = r && nl ? creditprijs(r, k, u, nl, Date.now()) : null;
  if (!p || 'fout' in p) return nothing;
  return creditknop(
    p.prijs,
    wat,
    () => {
      st.fout = st.goed = '';
      vraagCredits({
        kop: 'Betalen met credits',
        tekst: `${wat}.`,
        prijs: p.prijs,
        knop,
        doe: async (ref) => {
          const x = await vraag<{ b: Beurs; korps: Korps }>('/api/account/credits', {
            uitgave: u,
            prijs: p.prijs,
            ref,
          });
          zetKorps(x.korps);
          st.goed = goed;
          naWijziging();
          return x.b;
        },
      });
    },
    uit || st.bezig,
  );
}
/** Waar je volgende dienst is, en hoeveel voertuigen daar klaarstaan. */
export function dienstplek(k: Korps): { keuze: TemplateResult | typeof nothing; n: number; bezig: boolean } {
  const land = k.extra?.length ? laadNL() : null;
  if (!land) return { keuze: nothing, n: inzetbaar(k).length, bezig: st.bezig };
  const rijdt = (mk: number): number => inzetbaar(korpsIn(k, land, mk)).length;
  return {
    keuze: werkkeuze(k, land, st.bezig, rijdt, (a) => void stuur(a)),
    n: rijdt(werktIn(k)),
    bezig: st.bezig,
  };
}
export async function kamerVoorDienst(): Promise<{ kamer: Kamer; dienst: string }> {
  const r = await vraag<{ kamer: Kamer; dienst: string; korps: Korps }>('/api/account/start', {});
  zetKorps(r.korps);
  return { kamer: r.kamer, dienst: r.dienst };
}

/* ---------- Tekst ---------- */
const duur = (s: number): string => {
    const m = Math.max(1, Math.round(s / 60));
    return m < 60
      ? `${m} ${m === 1 ? 'minuut' : 'minuten'}`
      : m % 60 === 0
        ? `${m / 60} uur`
        : m % 60 === 30
          ? `${Math.floor(m / 60)},5 uur`
          : `${Math.floor(m / 60)} uur en ${m % 60} min`;
  },
  klaarOm = (t: number): string => {
    const d = new Date(t),
      m = Math.max(1, Math.ceil((t - Date.now()) / 60000));
    return m < 60
      ? `nog ${m} min`
      : `klaar om ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  };
const kmTekst = (m: number): string => {
    const d = m / 1000;
    return d < 10 ? `${d.toFixed(1).replace('.', ',')} km` : `${Math.round(d)} km`;
  },
  km = (a: LL, b: LL): string => kmTekst(afstandM(a, b)),
  adres = (p: { straat: string; plaats: string }): string => [p.straat, p.plaats].filter(Boolean).join(', '),
  regios = (m: { regios: number[] }): string => m.regios.map((r) => nl!.regio[r]).join(', '),
  plaatsnaam = (p: Plaats): string =>
    p.gemeente && p.gemeente.replace(/ \(.*\)$/, '') !== p.naam ? `${p.naam} (${p.gemeente})` : p.naam;
const vlak = (l: Laag): TemplateResult =>
  html`<i class="stip ${l.startsWith('les') ? 'vierkant' : l.startsWith('eig') ? 'eigen' : ''}" style="background:${LAAG[l].kleur};border-color:${LAAG[l].rand ?? '#fff'}"></i>`;
export const mensen = (n: number): string => `${n} ${n === 1 ? 'persoon' : 'mensen'}`,
  norm = (t: string): string =>
    t
      .normalize('NFD')
      .replace(/\p{M}/gu, '')
      .toLowerCase()
      .replace(/[^a-z0-9]/g, '');
const melding = (): TemplateResult =>
  html`${st.fout ? html`<p class="fout" role="alert">${st.fout}</p>` : nothing}${st.goed ? html`<p class="goed" role="status">${st.goed}</p>` : nothing}`;
const klik = (f: () => void) => (): void => {
  f();
  ververs();
};
/** De meeste inwoners eerst, en een naam die met je zoekwoord begint boven een naam waar het midden in staat. */
const OOK: Record<string, string> = { shertogenbosch: 'denbosch', sgravenhage: 'denhaag' };
function zoekPlaats(l: Plaats[], t: string, n: number): Plaats[] {
  const v = norm(t),
    q = (v.length > 3 && Object.entries(OOK).find(([k]) => k.startsWith(v))?.[1]) || v;
  if (!q) return l.slice(0, n);
  const a = l.filter((p) => norm(p.naam).startsWith(q)),
    b = l.filter((p) => !a.includes(p) && norm(p.naam).includes(q));
  return [...a, ...b].slice(0, n);
}

/* ---------- Kaart ---------- */
const regiosVan = (mk: number): number[] | null => (mk >= 0 ? nl!.mk[mk].regios : null);
function tekenLand(
  bij: number[] | null,
  lagen: Set<Laag>,
  op: (k: Kies) => void,
  merken: Merk[],
  extra: Punt[] | null,
  extraSleutel = '',
): void {
  if (!nl) return;
  const n = nl,
    buiten = (r: number): boolean => !!bij && !bij.includes(r);
  // Waar een teken van je eigen post staat, hoort geen punt meer onder.
  const eigen = new Set(merken.filter((m) => m.klas.split(' ').includes('mijn')).map((m) => `${m.ll}`));
  const punten = (): Punt[] => {
    if (extra) return extra;
    const uit: Punt[] = [];
    n.zorg.forEach((z, i) => {
      if (lagen.has(z.soort) && (z.soort !== 'wa' || !postOpen('rd'))) {
        const l = LAAG[z.soort];
        uit.push({
          ll: z.ll,
          kleur: l.kleur,
          r: l.r,
          gelijk: true,
          rand: l.rand,
          licht: buiten(z.regio),
          titel: `${z.naam}, ${z.plaats}`,
          klik: () => op({ w: 'zorg', i }),
        });
      }
    });
    n.post.forEach((p) => {
      if (lagen.has(p.soort)) {
        const l = LAAG[p.soort];
        uit.push({
          ll: p.ll,
          kleur: l.kleur,
          r: l.r,
          gelijk: true,
          rand: l.rand,
          licht: p.soort !== 'he' && buiten(p.regio),
          titel: `${p.naam}, ${p.plaats}`,
          klik: () => op({ w: 'post', id: p.id }),
        });
      }
    });
    if (lagen.has('cel'))
      n.cel.forEach((c, i) =>
        uit.push({
          ll: c.ll,
          kleur: LAAG.cel.kleur,
          r: LAAG.cel.r,
          gelijk: true,
          titel: c.naam,
          klik: () => op({ w: 'cel', i }),
        }),
      );
    if (lagen.has('mk'))
      n.mk.forEach((m, i) =>
        uit.push({
          ll: m.ll,
          kleur: LAAG.mk.kleur,
          r: LAAG.mk.r,
          gelijk: true,
          rand: LAAG.mk.rand,
          titel: `Meldkamer ${m.naam}`,
          klik: () => op({ w: 'mk', i }),
        }),
      );
    return uit.filter((p) => !eigen.has(`${p.ll}`)).sort((a, b) => Number(!!b.licht) - Number(!!a.licht));
  };
  kaart.zet(
    extra ? extraSleutel : `${bij ?? ''}|${regels().v}|${[...lagen].sort().join()}|${[...eigen].join()}`,
    punten,
    merken.map((m) => `${m.klas}${m.tekst}${m.ll}`).join('|'),
    () => merken,
  );
}

/* ---------- Beginnen: meldkamer, stad of dorp, eerste posten ---------- */
const postenVan = (d: Dienst): Post[] => {
  const p = nl!.plaats[stap.plaats],
    r = nl!.mk[stap.mk].regios;
  return nl!.post
    .filter((x) => x.soort === d && r.includes(x.regio))
    .sort((a, b) => afstandM(a.ll, p.ll) - afstandM(b.ll, p.ll));
};
function kiesMk(i: number): void {
  stap.mk = i;
  stap.plaats = -1;
  stap.zoek = '';
  kaart.pas(nl!.plaats.filter((p) => nl!.mk[i].regios.includes(p.regio)).map((p) => p.ll));
  ververs();
}
function kiesPlaats(p: Plaats): void {
  stap.plaats = p.nr;
  stap.zoek = '';
  for (const d of DIENSTEN) stap.posten[d] = postenVan(d)[0].id;
  kaart.naar(p.ll, 11);
  ververs();
}
/** Zo zitten de namen elkaar op een klein scherm niet in de weg. */
const LABEL: Record<string, string> = {
  'Noord-Nederland': 'links',
  'Noord-Holland': 'links',
  'Den Haag': 'links',
  Rotterdam: 'links',
  'Midden-Nederland': 'onder',
  'Zeeland-West-Brabant': 'onder',
};
export function kiesscherm(boven: TemplateResult | typeof nothing): TemplateResult {
  const n = laadNL();
  if (!n)
    return html`<p class="laadt">${laadFout || 'De kaart van Nederland wordt geladen'}${
      laadFout
        ? html` <button class="knop" @click=${klik(() => {
            laadFout = '';
            laadNL();
          })}>Probeer het nog eens</button>`
        : nothing
    }</p>`;
  const mk = n.mk[stap.mk],
    pl = n.plaats[stap.plaats],
    s = stap.n;
  queueMicrotask(() => {
    if (s === 1)
      tekenLand(
        regiosVan(stap.mk),
        new Set<Laag>(['po', 'br', 'am']),
        () => {},
        n.mk.map((m, i) => ({
          ll: m.ll,
          klas: `mk ${LABEL[m.naam] ?? ''} ${stap.mk === i ? 'nu' : ''}`,
          tekst: m.naam,
          klik: () => kiesMk(i),
        })),
        null,
      );
    if (s === 2) {
      const l = n.plaats.filter((p) => mk.regios.includes(p.regio));
      tekenLand(
        regiosVan(stap.mk),
        new Set(),
        () => {},
        pl ? [{ ll: pl.ll, klas: 'basis', tekst: pl.naam }] : [],
        [...l].reverse().map((p) => ({
          ll: p.ll,
          kleur: '#1d6fb8',
          r: p.inwoners > 100_000 ? 8 : p.inwoners > 30_000 ? 6 : p.inwoners > 8000 ? 4.5 : 3.2,
          titel: plaatsnaam(p),
          klik: () => kiesPlaats(p),
        })),
        `plaats${stap.mk}`,
      );
    }
    if (s === 3)
      tekenLand(
        regiosVan(stap.mk),
        new Set<Laag>([stap.soort]),
        (k) => {
          const p = k?.w === 'post' ? n.opPost.get(k.id) : null;
          if (p && mk.regios.includes(p.regio)) {
            stap.posten[p.soort as Dienst] = p.id;
            ververs();
          }
        },
        [
          { ll: pl.ll, klas: 'basis', tekst: pl.naam },
          ...dienstenAan().map((d) => {
            const p = n.opPost.get(stap.posten[d])!;
            return { ll: p.ll, klas: `mijn ${d}`, tekst: p.naam };
          }),
        ],
        null,
      );
  });
  const kop = (t: string, u: string) => html`<p class="stapnr">Stap ${s} van 3</p><h2>${t}</h2><p>${u}</p>`,
    voet = (kan: boolean, tekst: string, verder: () => void) =>
      html`<div class="stapvoet">${
        s > 1
          ? html`<button class="knop" ?disabled=${st.bezig} @click=${klik(() => {
              st.fout = '';
              stap.n = (s - 1) as 1 | 2;
              if (s === 3) kaart.pas(n.plaats.filter((p) => mk.regios.includes(p.regio)).map((p) => p.ll));
              else kaart.heelNederland();
            })}>${ic.terug} Terug</button>`
          : nothing
      }<button class="knop groen" ?disabled=${!kan || st.bezig} @click=${verder}>${st.bezig ? 'Even wachten' : tekst}</button></div>`;
  return html`<div class="kiezer"><section class="kiespaneel">${boven}<div class="kiesin">
    ${
      s === 1
        ? html`${kop('Kies je meldkamer', 'Nederland heeft tien meldkamers. Jij begint op één daarvan en bouwt in dat gebied je korps op.')}<div class="keuslijst" role="radiogroup" aria-label="Meldkamer">${n.mk.map((m, i) => html`<button role="radio" aria-checked=${stap.mk === i} @click=${() => kiesMk(i)}><b>${m.naam}</b><small>In ${m.plaats}. ${regios(m)}</small></button>`)}</div>`
        : s === 2
          ? html`${kop('Waar komt je basis?', `Kies een stad of dorp in het gebied van ${mk.naam}. Tik op de kaart of zoek op naam.`)}<label class="zoekveld">${ic.zoek}<span class="wis">Zoek een stad of dorp</span><input type="search" autocomplete="off" placeholder="Zoek een stad of dorp" .value=${live(stap.zoek)} @input=${(
              e: Event,
            ) => {
              stap.zoek = (e.target as HTMLInputElement).value;
              ververs();
            }} /></label>
        ${pl && !stap.zoek ? html`<div class="gekozen"><b>${plaatsnaam(pl)}</b><small>${n.regio[pl.regio]}${pl.inwoners ? `, ${pl.inwoners.toLocaleString('nl-NL')} inwoners` : ''}</small></div>` : nothing}
        <div class="keuslijst" role="radiogroup" aria-label="Stad of dorp">${zoekPlaats(
          n.plaats.filter((p) => mk.regios.includes(p.regio)),
          stap.zoek,
          12,
        ).map(
          (p) =>
            html`<button role="radio" aria-checked=${stap.plaats === p.nr} @click=${() => kiesPlaats(p)}><b>${plaatsnaam(p)}</b><small>${n.regio[p.regio]}</small></button>`,
        )}${
          stap.zoek &&
          !zoekPlaats(
            n.plaats.filter((p) => mk.regios.includes(p.regio)),
            stap.zoek,
            1,
          ).length
            ? html`<p>Niets gevonden in dit gebied.</p>`
            : nothing
        }</div>`
          : html`${kop(`Je eerste ${['post', 'twee posten', 'drie posten'][dienstenAan().length - 1]}`, 'Deze krijg je gratis. Ze zijn nog leeg: voertuigen en mensen kies je straks zelf.')}${segment(
              'Tik op de kaart voor een andere post',
              dienstenAan().map((d) => [d, DIENST[d]] as [Dienst, string]),
              stap.soort,
              (d) => {
                stap.soort = d;
                const p = n.opPost.get(stap.posten[d])!;
                kaart.naar(p.ll, 12);
              },
            )}
        ${dienstenAan().map((d) => {
          const l = postenVan(d).slice(0, 25),
            nu = n.opPost.get(stap.posten[d])!;
          return html`<label class="naamveld ${d}">${POSTSOORT[d].naam}<select @change=${(e: Event) => {
            stap.posten[d] = (e.target as HTMLSelectElement).value;
            stap.soort = d;
            kaart.naar(n.opPost.get(stap.posten[d])!.ll, 12);
            ververs();
          }}>${(l.includes(nu) ? l : [nu, ...l]).map((p) => html`<option value=${p.id} ?selected=${p.id === nu.id}>${p.naam}, ${adres(p)}, ${km(pl.ll, p.ll)}</option>`)}</select></label>`;
        })}`
    }
    ${melding()}</div>${
      s === 1
        ? voet(
            stap.mk >= 0,
            'Verder',
            klik(() => {
              stap.n = 2;
            }),
          )
        : s === 2
          ? voet(
              stap.plaats >= 0,
              'Verder',
              klik(() => {
                stap.n = 3;
                stap.soort = dienstenAan()[0];
              }),
            )
          : voet(
              true,
              'Begin mijn korps',
              () =>
                void stuur({
                  d: 'begin',
                  mk: stap.mk,
                  plaats: stap.plaats,
                  // Ook voor een dienst die nu niet meedoet. Die staat dan klaar als hij aan gaat.
                  posten: DIENSTEN.map((d) => stap.posten[d]),
                }).then((ok) => {
                  if (ok) {
                    Object.assign(st, k0, { lagen: new Set<Laag>(LAGEN), lessen: new Set<string>() });
                    stap.n = 1;
                  }
                }),
            )
    }</section><div class="kaartvlak">${kaart.el}</div></div>`;
}

/* ---------- Je korps ---------- */
/** Wat het begin of een lopende dienst zelf in het overzicht zet. */
export interface Inhoud {
  begin: TemplateResult;
  /** wat voor avond het is */ avond?: unknown;
  mee?: TemplateResult;
  instel?: TemplateResult;
  voet?: TemplateResult;
  /** hoeveel er bij Samen op je wacht */ wacht?: number;
}
const DELEN: [Deel, string][] = [
  ['dienst', 'Dienst'],
  ['samen', 'Samen'],
  ['voortgang', 'Voortgang'],
  ['geld', 'Geld'],
  ['instel', 'Instellingen'],
];
const naarDeel = (d: Deel): void => {
  ui.deel = d;
  st.fout = st.goed = '';
  scrollTo({ top: 0 });
  ververs();
};
/** Naar Samen op het overzicht, vanaf elk tabblad. */
export const naarSamen = (): void => {
  st.tab = 'start';
  naarDeel('samen');
};
export const isBijSamen = (): boolean => st.tab === 'start' && ui.deel === 'samen';
const naarTab = (t: Tab): void => {
  st.tab = t;
  ui.deel = 'dienst';
  st.fout = st.goed = '';
  st.koop = false;
  st.eigen = undefined;
  if (t === 'kaart' && nl) {
    const k = korpsNu();
    if (k) kaart.pas([k.basis.ll, ...k.posten.map((id) => nl!.opPost.get(id)!.ll)], 13);
  }
  scrollTo({ top: 0 });
  ververs();
};
const postNaam = (id: string): string => {
  const p = nl!.opPost.get(id)!;
  return p.naam;
};
export function korpsscherm(k: Korps, wat: Inhoud, terug?: () => void): TemplateResult {
  const n = laadNL();
  if (!n) return html`<p class="laadt">${laadFout || 'De kaart van Nederland wordt geladen'}</p>`;
  const aandacht: Partial<Record<Tab, number>> = {
    wagens: k.gratis.w,
    mensen: k.gratis.po + k.gratis.br + k.gratis.am,
  };
  // Het beheer kan een dienst uitzetten terwijl die hier openstaat.
  if (st.eigen && !dienstAan(st.eigen)) st.eigen = undefined;
  if (!st.eigen && !(st.tab === 'les' ? schoolAan(st.d) : dienstAan(st.d))) st.d = dienstenAan()[0];
  return html`<div class="korps ${terug ? 'indienst' : ''}"><header class="balk">${terug ? html`<button class="knop terugknop" @click=${terug}>${ic.terug} Terug naar je dienst</button>` : html`<h1><img class="logo" src="/logo.webp" alt="" width="36" height="36" /><span>Meldkamer</span></h1>`}<div class="tabs" role="tablist">${TABS.map(([t, naam, i]) => html`<button role="tab" aria-selected=${st.tab === t} @click=${() => naarTab(t)}>${i}<span class="naamtab">${naam}</span>${aandacht[t] ? html`<span class="tel gratis" title="Nog gratis te kiezen">${aandacht[t]}</span>` : nothing}</button>`)}</div><span class="ruimte"></span><span class="geld" title="Wat je korps te besteden heeft">${ic.geld}<b>${euro(k.geld)}</b></span>${creditsaldo(
    () => {
      naarTab('start');
      naarDeel('geld');
    },
  )}${terug ? nothing : html`${linkknoppen(regels().links)}<button class="knop" aria-label="Account van ${ACCOUNT}" @click=${() => open('ik')}>${ic.mens}<span class="tekst">${ACCOUNT}</span></button>`}</header>
    ${st.tab === 'kaart' ? kaarttab(k, n) : html`<main class="korpsin ${st.tab === 'start' ? '' : 'lijsten'}">${melding()}${st.tab === 'start' ? overzicht(k, n, wat) : st.tab === 'wagens' ? wagentab(k, n) : st.tab === 'mensen' ? menstab(k, n) : st.tab === 'indeling' ? indeeltab(k, n) : lestab(k, n)}</main>`}</div>${dialoog(k, n)}${vondsttoast()}`;
}
const totTekst = (t: number): string => {
  const d = new Date(t),
    v = new Date(),
    uur = d.toLocaleTimeString('nl-NL', { hour: '2-digit', minute: '2-digit' });
  return d.toDateString() === v.toDateString()
    ? `vandaag ${uur}`
    : `${d.toLocaleDateString('nl-NL', { weekday: 'long', day: 'numeric', month: 'long' })} ${uur}`;
};
const actieTekst = (a: Actie): string =>
  a.soort === 'salaris'
    ? `Je verdient ${a.x === 200 ? 'twee keer' : a.x === 300 ? 'drie keer' : `${a.x}%`} ${a.x === 200 || a.x === 300 ? 'zoveel' : 'van je gewone salaris'}`
    : a.soort === 'opleiding'
      ? `Opleidingen duren ${a.x}% van de gewone tijd`
      : a.soort === 'korting'
        ? `${a.x}% korting op alles`
        : a.soort === 'ramp'
          ? 'In je dienst krijg je een grote melding, als je er genoeg voertuigen voor hebt'
          : `${euro(a.x)} voor elk korps`;
/** Mededeling van de beheerder, lopende acties, en wat er aan jouw korps is veranderd. */
function berichten(k: Korps): TemplateResult {
  const r = regels(),
    nu = Date.now(),
    b = r.bericht && r.bericht.tot > nu ? r.bericht : null;
  return html`${premiumeinde()}${b ? html`<p class="mededeling" role="status">${b.tekst}</p>` : nothing}${r.acties.filter((a) => loopt(a, nu) && !(a.soort === 'cadeau' && k.gehad?.includes(a.id))).map((a) => html`<p class="actiestrook"><b>${a.naam}</b><span>${actieTekst(a)}, tot ${totTekst(a.tot)}.</span></p>`)}
    ${(r.events ?? []).filter((e) => eventBekend(e, nu)).map((e) => html`<p class="actiestrook avond"><b>${e.naam}</b><span>${e.tekst ? `${e.tekst} ` : ''}${eventTekst(e)}. ${e.van > nu ? `Begint ${totTekst(e.van)}, tot ${totTekst(e.tot)}` : `Bezig tot ${totTekst(e.tot)}`}.</span></p>`)}
    ${k.nieuws?.length ? html`<section class="vak los2 nieuws"><h2>${k.nieuws.every((n) => n.buur) ? 'Van andere spelers' : k.nieuws.some((n) => n.buur || n.spel) ? 'Nieuws' : 'Van de beheerder'}</h2>${k.nieuws.map((n) => html`<div class="doerij"><span>${n.tekst}</span></div>`)}<div class="actierij"><button class="knop" ?disabled=${st.bezig} @click=${() => stuur({ d: 'gelezen' })}>Gelezen</button></div></section>` : nothing}`;
}
/** Per dienst hoeveel voertuigen er klaarstaan. Tikken brengt je naar die voertuigen. */
function vlootvak(k: Korps): TemplateResult | typeof nothing {
  const klaar = new Set(inzetbaar(k).map((w) => w.id)),
    rijen = ELKE.filter(dienstAan).flatMap((d) => {
      const l = k.wagens.filter((w) => dienstBij(w) === d);
      return l.length ? [{ d, al: l.length, n: l.filter((w) => klaar.has(w.id)).length }] : [];
    });
  if (!rijen.length) return nothing;
  return html`<section class="vak los2 vlootvak"><h2>Je voertuigen</h2>${rijen.map(
    ({ d, al, n }) =>
      html`<button class="doerij" @click=${klik(() => {
        naarTab('wagens');
        st.eigen = isEigen(d) ? d : undefined;
        st.d = isEigen(d) ? EIGEN[d].d : d;
      })}><span>${ELKENAAM[d]}</span><i class="meter" aria-hidden="true"><b style="width:${(n / al) * 100}%"></b></i><em>${n} van ${al} klaar</em>${ic.verder}</button>`,
  )}</section>`;
}
function overzicht(k: Korps, n: Nederland, wat: Inhoud): TemplateResult {
  const rijdt = inzetbaar(k).length,
    les = k.mensen.filter((m) => m.les),
    gratis = dienstenAan().reduce((a, d) => a + k.gratis[d], 0),
    leeg = !k.wagens.length && !k.mensen.length && k.gratis.w > 0 && gratis > 0,
    stil = k.wagens.filter((w) => !w.uit && dienstAan(dienstBij(w))).length - rijdt,
    b = mijnBoek(),
    kapot = moetNaGarage(k).filter((w) => dienstAan(dienstBij(w)));
  const doen: [string, () => void][] = [
    ...(k.gratis.w
      ? [
          [
            `Kies nog ${k.gratis.w} gratis ${k.gratis.w === 1 ? 'voertuig' : 'voertuigen'}`,
            () => {
              naarTab('wagens');
              st.koop = true;
            },
          ] as [string, () => void],
        ]
      : []),
    ...(k.gratis.mk
      ? [
          [
            `Kies nog ${k.gratis.mk} gratis ${k.gratis.mk === 1 ? 'meldkamer' : 'meldkamers'} op de kaart`,
            () => {
              naarTab('kaart');
              st.kies = { w: 'mks' };
            },
          ] as [string, () => void],
        ]
      : []),
    ...(k.gratis.p
      ? [
          [
            `Kies nog ${k.gratis.p} gratis ${k.gratis.p === 1 ? 'post' : 'posten'} op de kaart`,
            () => naarTab('kaart'),
          ] as [string, () => void],
        ]
      : []),
    ...dienstenAan()
      .filter((d) => k.gratis[d])
      .map(
        (d) =>
          [
            `Neem nog ${mensen(k.gratis[d])} gratis aan bij ${DIENST[d].toLowerCase()}`,
            () => {
              st.d = d;
              naarTab('mensen');
            },
          ] as [string, () => void],
      ),
    ...(stil > 0 && !leeg
      ? [
          [
            `${stil} ${stil === 1 ? 'voertuig heeft' : 'voertuigen hebben'} niet genoeg bemanning`,
            () => naarTab('wagens'),
          ] as [string, () => void],
        ]
      : []),
    ...(kapot.length
      ? [
          [
            `${kapot.length === 1 ? `${kapot[0].id} heeft` : `${kapot.length} voertuigen hebben`} onderhoud nodig`,
            () => {
              st.d = ROLDIENST[kapot[0].rol];
              naarTab('wagens');
            },
          ] as [string, () => void],
        ]
      : []),
  ];
  const deel = leeg && (ui.deel === 'voortgang' || ui.deel === 'geld') ? 'dienst' : ui.deel;
  return html`<div class="korpskop"><div><h2>Korps ${k.basis.naam}</h2><p>${mkRegel(k, n)}</p></div>${deel === 'dienst' ? html`<section class="stand kort"><div><b>${rijdt}</b><small>${rijdt === 1 ? 'voertuig klaar' : 'voertuigen klaar'}</small></div><div><b>${k.mensen.length}</b><small>mensen</small></div><div><b>${k.posten.length}</b><small>${k.posten.length === 1 ? 'post' : 'posten'}</small></div><div><b>${k.missies}</b><small>meldingen betaald</small></div></section>` : nothing}</div>
    <div class="deeltabs" role="tablist" aria-label="Overzicht">${DELEN.filter(([d]) => !leeg || (d !== 'voortgang' && d !== 'geld')).map(([d, naam]) => html`<button role="tab" aria-selected=${deel === d} @click=${() => naarDeel(d)}>${naam}${d === 'samen' && wat.wacht ? html`<span class="tel">${wat.wacht}</span>` : nothing}</button>`)}</div>
    ${
      deel === 'dienst'
        ? html`${berichten(k)}<div class="overzicht drie"><div><section class="startvak">${
            leeg
              ? html`<h3>Vul eerst je posten</h3><p>Je mag ${k.gratis.w} ${k.gratis.w === 1 ? 'voertuig' : 'voertuigen'} gratis kiezen, en ${
                  dienstenAan().every((d, _, l) => k.gratis[d] === k.gratis[l[0]])
                    ? `${mensen(k.gratis[dienstenAan()[0]])} per dienst`
                    : dienstenAan()
                        .map((d) => `${mensen(k.gratis[d])} bij de ${DIENST[d].toLowerCase()}`)
                        .join(' en ')
                }. Doe het zelf, of begin met een korps dat meteen kan rijden.</p><div class="actierij los"><button class="knop groen groot" @click=${() => {
                  naarTab('wagens');
                  st.koop = true;
                }}>Kies zelf</button><button class="knop groot" ?disabled=${st.bezig} @click=${() => stuur({ d: 'snel' }, k.gratis.w > 8 && dienstenAan().length === DIENSTEN.length ? `Je posten zijn gevuld. Je hebt nog ${k.gratis.w - 8} gratis ${k.gratis.w === 9 ? 'voertuig' : 'voertuigen'} over.` : 'Je posten zijn gevuld.')}>Kies voor mij</button></div>`
              : wat.begin
          }</section></div><div>
      ${wat.avond ?? nothing}${doen.length && !leeg ? html`<section class="vak los2"><h2>Nog te doen</h2>${doen.map(([t, f]) => html`<button class="doerij" @click=${klik(f)}>${t}${ic.verder}</button>`)}</section>` : nothing}
      ${les.length ? html`<section class="vak los2"><h2>Op opleiding</h2>${les.map((m) => html`<div class="doerij"><span>${m.naam}<small>${OPLEIDING[m.les!.spec].naam}</small></span><em>${klaarOm(m.les!.klaar)}</em></div>`)}</section>` : nothing}</div><div>${leeg ? nothing : html`${seizoenregel(k, () => naarDeel('voortgang'))}${weekregel(k, () => naarDeel('voortgang'))}${vlootvak(k)}`}${b.length && !leeg ? html`<section class="vak los2"><h2>Je laatste dienst</h2><div class="doerij"><span>Gemiddeld cijfer<small>Je beste is een ${getal(Math.max(...b.map((x) => x.gem)))}</small></span><em class="cijfer ${cijferKlas(b[b.length - 1].gem)}">${getal(b[b.length - 1].gem)}</em></div></section>` : nothing}</div></div>`
        : deel === 'samen'
          ? html`<div class="overzicht">${wat.mee ? html`<div>${wat.mee}</div>` : nothing}<div>${ranglijstvak()}</div></div>`
          : deel === 'voortgang'
            ? html`<div class="overzicht"><div>${groeivak(k)}${seizoenvak(k, () => naarTab('kaart'))}${weekvak(k)}
      ${b.length ? html`<p class="in2 cijferregel">Je laatste dienst kreeg een ${getal(b[b.length - 1].gem)}. Je beste is een ${getal(Math.max(...b.map((x) => x.gem)))}.</p>` : nothing}</div><div>${niveauvak()}${erevak(k)}</div></div>`
            : deel === 'geld'
              ? html`<div class="overzicht"><div>${geldvak(k)}${muntvak()}${bestelvak()}</div><div>${kostenoverzicht(k, n)}<section class="vak los2"><h2>Laatste boekingen</h2><details><summary class="in2">Bekijk de laatste ${k.boek.length || ''}</summary>${k.boek.length ? k.boek.map((x) => html`<div class="doerij"><span>${x.wat}<small>${new Date(x.t).toLocaleDateString('nl-NL', { day: 'numeric', month: 'short' })}, ${new Date(x.t).toLocaleTimeString('nl-NL', { hour: '2-digit', minute: '2-digit' })}</small></span><em class=${x.b > 0 ? 'plus' : ''}>${x.b > 0 ? '+' : '−'}${euro(Math.abs(x.b))}</em></div>`) : html`<p class="in2">Je krijgt salaris voor elke melding die je afrondt. Hoe beter je cijfer, hoe meer je verdient.</p>`}</details><div class="doerij"><span>Alles wat je verdiende</span><em>${euro(geldstromen(k, Date.now()).inkomsten)}</em></div><div class="doerij"><span>Alles wat je uitgaf</span><em>${euro(geldstromen(k, Date.now()).uitgaven)}</em></div></section></div></div>`
              : html`<div class="overzicht">${wat.instel ? html`<div>${wat.instel}</div>` : nothing}<div><section class="vak los2"><h2>Eigen inzetvoorstel</h2><button class="doerij" @click=${() => openVoorstel()}><span>Bepaal zelf wat je standaard stuurt<small>${Object.keys(k.inzet ?? {}).length ? `Bij ${Object.keys(k.inzet!).length} ${Object.keys(k.inzet!).length === 1 ? 'soort' : 'soorten'} aangepast` : 'Bijvoorbeeld bij een woningbrand'}</small></span>${ic.verder}</button></section>
      <section class="vak los2"><h2>Snelkiesnummers</h2>${bewerkt() ? html`<div class="in2">${snelbewerken()}</div>` : html`<div class="snelkort">${(k.nummers ?? STANDAARDSNEL).map((q) => html`<span><i>${q.toets}</i>${q.naam}</span>`)}</div><button class="doerij" @click=${klik(beginBewerken)}>Pas je nummers aan${ic.verder}</button>`}</section></div></div>`
    }${wat.voet ?? nothing}`;
}

/** Hoe ver iets van je dichtstbijzijnde basis ligt. */
const dichtbij = (k: Korps, ll: LL): number =>
  Math.min(...[k.basis, ...(k.extra ?? []).map((x) => x.basis)].map((b) => afstandM(b.ll, ll)));
const mkBij = (n: Nederland, regio: number): number => n.mk.findIndex((m) => m.regios.includes(regio));
/** Eén regel over kopen: wat de goedkoopste kost, of wanneer het mag. */
function mkKort(k: Korps): string {
  if (k.gratis.mk) return `Je mag er ${k.gratis.mk === 1 ? 'één' : k.gratis.mk} gratis kiezen`;
  if (!gebiedRegels().aan) return `${meldkamersVan(k).length} van jou`;
  const over = nl!.mk
    .map((_, i) => i)
    .filter((i) => !meldkamersVan(k).includes(i) && !gebiedRegels().dicht.includes(i));
  if (!over.length) return 'Ze zijn allemaal van jou';
  return waaromNiet(k, over[0]) || `Vanaf ${euro(Math.min(...over.map((i) => mkPrijs(k, i))))}`;
}
/** De opleidingslocaties op de kaart. De drie die je kunt kopen zijn groot, met een vinkje als ze van jou zijn. */
function scholen(k: Korps, n: Nederland): Merk[] {
  // Zonder eigen centrum kun je elke plek van een dienst kopen. Daarna is alleen die van jou nog groot.
  const koop = new Set(n.school.filter((s) => !schoolLokalen(k, s.d) || schoolVoor(k, n, s.d) === s));
  return n.school.flatMap((s, i): Merk[] => {
    if (!plus().kaartAan || !schoolAan(s.d) || !st.lagen.has(`les${s.d}`)) return [];
    const groot = koop.has(s),
      eigen = groot && !!schoolLokalen(k, s.d);
    return [
      {
        ll: s.ll,
        klas: `lesplaats ${s.d} ${groot ? 'groot' : ''} ${eigen ? 'eigen' : ''} ${st.kies?.w === 'school' && st.kies.i === i ? 'nu' : ''}`,
        tekst: `${s.naam}${eigen ? ', van jou' : groot ? `, te koop voor ${euro(schoolPrijs(s.d))}` : ''}`,
        beeld: html`${ic.school}${eigen ? html`<i>${ic.ok}</i>` : nothing}`,
        hoog: groot ? 500 : -500,
        klik: () => {
          st.kies = { w: 'school', i };
          ververs();
        },
      },
    ];
  });
}
/** Voertuigen die nu naar een andere post rijden, op de plek waar ze ongeveer zijn. */
const onderweg = (k: Korps, n: Nederland): Merk[] =>
  k.wagens.flatMap((w): Merk[] => {
    const van = w.reis && n.opPost.get(w.reis.van),
      naar = n.opPost.get(w.post);
    if (!w.reis || !van || !naar) return [];
    const deel = Math.min(1, Math.max(0, (Date.now() - w.reis.start) / (w.reis.klaar - w.reis.start)));
    return [
      {
        ll: [van.ll[0] + (naar.ll[0] - van.ll[0]) * deel, van.ll[1] + (naar.ll[1] - van.ll[1]) * deel],
        klas: `rijdt ${ROLDIENST[w.rol]}`,
        tekst: `${w.id} rijdt naar ${naar.naam}`,
        beeld: ic.wagen,
        hoog: 900,
        klik: () => {
          st.wagen = w.id;
          ververs();
        },
      },
    ];
  });
/** Zet de kaart op de plek waar deze dienst opleidt. */
function toonSchool(k: Korps, n: Nederland, d: Dienst): void {
  const s = schoolVoor(k, n, d);
  st.lagen.add(`les${d}`);
  st.kies = { w: 'school', i: n.school.indexOf(s) };
  st.toonLagen = false;
  naarTab('kaart');
  kaart.naar(s.ll, 11);
}
/** Hoort deze laag bij een dienst die meedoet? */
const laagAan = (l: Laag): boolean =>
  l.startsWith('eig')
    ? dienstAan(l.slice(3) as Dienst | Eigen)
    : l.startsWith('les')
      ? schoolAan(l.slice(3) as Dienst)
      : !Object.hasOwn(POSTSOORT, l) || dienstAan(postDienst(l as Postsoort));
function kaarttab(k: Korps, n: Nederland): TemplateResult {
  const q = st.zoek,
    pl = q ? zoekPlaats(n.plaats, q, 6) : [],
    s = st.kies;
  queueMicrotask(() =>
    tekenLand(
      gebiedenVan(k, n),
      new Set([...st.lagen].filter(laagAan)),
      (x) => {
        st.kies = x;
        ververs();
      },
      [
        ...scholen(k, n),
        ...[k.basis, ...(k.extra ?? []).map((x) => x.basis)].map((b) => ({
          ll: b.ll,
          klas: 'basis',
          tekst: `Jouw basis: ${b.naam}`,
          beeld: ic.huis,
          hoog: -100,
        })),
        ...onderweg(k, n),
        ...k.posten.flatMap((id): Merk[] => {
          const p = n.opPost.get(id)!,
            d = postKlas(p);
          if (!dienstAan(d)) return [];
          const // Een kazerne is helemaal van de marechaussee. Een bureau kan er nog een oud voertuig van hebben.
            km = d !== 'km' && st.lagen.has('eigkm') && k.wagens.some((w) => w.post === id && isKmar(w.type));
          if (!km && !st.lagen.has(`eig${d}`)) return [];
          return [
            {
              ll: p.ll,
              beeld: html`${ic[p.soort === 'he' ? 'drone' : (isEigen(p.soort) ? EIGENTEKEN[p.soort] : POSTTEKEN[POSTSOORT[p.soort].d])[0]]}<i>${k.wagens.filter((w) => w.post === id && !w.reis).length}</i>`,
              hoog: 700,
              klas: `mijn ${st.lagen.has(`eig${d}`) ? d : 'km'} ${km ? 'metkm' : ''} ${s?.w === 'post' && s.id === id ? 'nu' : ''}`,
              tekst: `${p.naam}${km ? ', met marechaussee' : ''}`,
              klik: () => {
                st.kies = { w: 'post', id };
                ververs();
              },
            },
          ];
        }),
      ],
      null,
    ),
  );
  return html`<main class="kaarttab"><div class="kaartvlak">${kaart.el}<div class="kaartzoek"><label class="zoekveld">${ic.zoek}<span class="wis">Zoek een plaats</span><input type="search" autocomplete="off" placeholder="Zoek een plaats" .value=${live(q)} @input=${(
    e: Event,
  ) => {
    st.zoek = (e.target as HTMLInputElement).value;
    ververs();
  }} /></label>${pl.map(
    (p) =>
      html`<button @click=${klik(() => {
        st.zoek = '';
        kaart.naar(p.ll, 12);
      })}><b>${plaatsnaam(p)}</b> <small>${n.regio[p.regio]}</small></button>`,
  )}</div>
      <div class="lagen ${st.toonLagen ? 'open' : ''}"><button class="knop" aria-expanded=${st.toonLagen} @click=${klik(
        () => {
          st.toonLagen = !st.toonLagen;
        },
      )}>${ic.lijst} Wat zie je?</button>${
        st.toonLagen || !smal.matches
          ? html`<div class="laaglijst">${LAGEN.filter(
              (l) =>
                laagAan(l) &&
                EIGENEN.every((e) => (l !== `eig${e}` || kent(k, e)) && (l !== e || postOpen(e))) &&
                (plus().kaartAan || !l.startsWith('les')) &&
                // Kun je ze openen, dan staan ze er al als waterredding.
                (l !== 'wa' || !postOpen('rd')),
            ).map(
              (l) =>
                html`<label><input type="checkbox" .checked=${live(st.lagen.has(l))} @change=${klik(() => {
                  if (st.lagen.has(l)) st.lagen.delete(l);
                  else st.lagen.add(l);
                })} />${vlak(l)}${LAAG[l].naam}</label>`,
            )}<p class="basisregel"><i class="basisteken">${ic.huis}</i>Jouw basis</p></div>`
          : nothing
      }</div></div>
    <aside class="kaartpaneel">${melding()}${
      s
        ? kaartkeuze(k, n, s)
        : html`<h2>Posten van heel Nederland</h2><p>Tik op een punt om te zien wat het is. In het gebied van ${mkRegel(k, n).replace(/^M/, 'm')} kun je posten openen. Lichte punten liggen in een ander gebied.</p>${
            magKopen(k)
              ? html`<button class="doerij mkerbij" @click=${klik(() => {
                  st.kies = { w: 'mks' };
                })}><span>${k.extra?.length ? 'Jouw meldkamers' : k.gratis.mk ? 'Gratis meldkamer kiezen' : 'Meldkamer erbij kopen'}<small>${mkKort(k)}</small></span>${ic.verder}</button>`
              : nothing
          }<h3>Jouw posten</h3>${k.posten
            .filter((id) => dienstAan(postDienst(postSoort(id))))
            .map((id) => {
              const p = n.opPost.get(id)!;
              return html`<button class="doerij" @click=${klik(() => {
                st.kies = { w: 'post', id };
                kaart.naar(p.ll, 13);
              })}><span>${p.naam}<small>${k.vak?.[id] ? `${VAK[k.vak[id]].naam}, ` : ''}${adres(p)}</small></span>${ic.verder}</button>`;
            })}${teOpenen(k, n)}`
    }</aside></main>`;
}
/** De dichtstbijzijnde posten die je nog kunt openen, met de prijs. */
function teOpenen(k: Korps, n: Nederland): TemplateResult {
  const gebied = gebiedenVan(k, n),
    wat: Postsoort = st.eigen && postOpen(st.eigen) ? st.eigen : st.d,
    l = n.post
      .filter((p) => p.soort === wat && !k.posten.includes(p.id) && gebied.includes(p.regio))
      .map((p) => ({ p, d: dichtbij(k, p.ll) }))
      .sort((a, b) => a.d - b.d)
      .slice(0, 8),
    prijs = postPrijs(wat, undefined, k);
  return html`<h3>Nog te openen</h3><p>${POSTSOORT[wat].naam} kost nu ${prijs ? euro(prijs) : 'niets'}, en jij hebt ${euro(k.geld)}. Elke volgende post is duurder.</p>${wat === 'km' && !heeft('kazerne') ? html`<p class="klein">Een kazerne openen hoort bij premium.</p>` : volregel(k, 'post')}${dienstkeuze(
    () => 0,
    EIGENEN.filter((e) => postOpen(e)),
  )}${l.length ? nothing : html`<p>Hier is er geen meer te openen.</p>`}${l.map(
    ({ p }) =>
      html`<button class="doerij" @click=${klik(() => {
        st.kies = { w: 'post', id: p.id };
        st.fout = st.goed = '';
        kaart.naar(p.ll, 13);
      })}><span>${p.naam}<small>${adres(p)}, ${kmTekst(dichtbij(k, p.ll))}</small></span><em>${prijs ? euro(prijs) : 'Gratis'}</em></button>`,
  )}`;
}
/** Samenwerken met een ziekenhuis: één keer betalen, daarna gaat overdragen sneller en houden ze bedden vrij. */
function partnervak(k: Korps, n: Nederland, z: Nederland['zorg'][number]): TemplateResult | typeof nothing {
  if (!plus().partnerAan || (z.soort !== 'zs' && z.soort !== 'zu')) return nothing;
  const { partnerSnel: snel, partnerBed: bed, partnerPrijs: b } = plus(),
    wat = [
      ...(snel ? [`dragen jouw ambulances hier ${snel}% sneller over`] : []),
      ...(bed ? [`zijn er op elke afdeling ${bed} bedden meer`] : []),
    ].join(' en ');
  if (k.partner?.includes(z.id)) return html`<p class="goed">Je werkt samen met dit ziekenhuis. Daardoor ${wat}.</p>`;
  const nee = partnerMist(k, n, z.id);
  return html`<h3>Samenwerken</h3><p>${nee || `Werk je samen, dan ${wat}.`}</p>${
    nee
      ? nothing
      : html`<button class="knop groen groot" ?disabled=${st.bezig || k.geld < b} @click=${() => stuur({ d: 'partner', id: z.id }, `Je werkt nu samen met ${z.naam}.`)}>${b ? `Werk samen voor ${euro(b)}` : 'Werk gratis samen'}</button>${k.geld < b ? html`<p class="klein">Je hebt nog ${euro(b - k.geld)} te weinig.</p>` : nothing}`
  }`;
}
function kaartkeuze(k: Korps, n: Nederland, s: NonNullable<Kies>): TemplateResult {
  const kiesMkOpKaart = (i: number): void => {
    st.kies = { w: 'mk', i };
    st.fout = st.goed = '';
    kaart.pas(n.plaats.filter((p) => n.mk[i].regios.includes(p.regio)).map((p) => p.ll));
    ververs();
  };
  if (s.w === 'mks')
    return html`<h2>Meldkamers</h2><p>${k.gratis.mk ? `Je mag er ${k.gratis.mk === 1 ? 'één' : k.gratis.mk} gratis kiezen.` : gebiedRegels().aan ? `Koop er een gebied bij en bouw daar verder. Je hebt ${euro(k.geld)}.` : 'Dit zijn de meldkamers van Nederland.'}</p>${mkLijst(k, n, kiesMkOpKaart)}<button class="knop dof" @click=${klik(
      () => {
        st.kies = null;
      },
    )}>${ic.terug} Terug</button>`;
  const terug = html`<button class="knop dof" @click=${klik(() => {
      st.kies = null;
      st.fout = st.goed = '';
    })}>${ic.terug} Terug</button>`,
    kop = (l: Laag, naam: string, a: string) =>
      html`<p class="soortregel">${vlak(l)}${LAAG[l].naam}</p><h2>${naam}</h2>${a ? html`<p>${a}, op ${km(k.basis.ll, s.w === 'post' ? n.opPost.get(s.id)!.ll : s.w === 'zorg' ? n.zorg[s.i].ll : s.w === 'school' ? n.school[s.i].ll : s.w === 'cel' ? n.cel[s.i].ll : n.mk[s.i].ll)} van je basis</p>` : nothing}`;
  if (s.w === 'mk') {
    const m = n.mk[s.i];
    return html`${kop('mk', `Meldkamer ${m.naam}`, m.plaats)}<p>${m.regios.length > 1 ? 'Gebieden' : 'Gebied'}: ${regios(m)}.</p>${koopvak(k, n, s.i, st.bezig, (a, goed) => void stuur(a, goed))}${terug}`;
  }
  if (s.w === 'cel') {
    const x = n.cel[s.i];
    return html`${kop('cel', x.naam, adres(x))}<p>${
      celVoor(k, n).includes(x)
        ? 'Hier brengen jouw eenheden verdachten heen. Zit een bureau vol, stuur dan tijdens je dienst een voertuig om cellen leeg te maken. Dat doe je bij Zorg, onder Cellen en arrestanten.'
        : `Jouw eenheden rijden naar ${celVoor(k, n)
            .map((c) => c.naam)
            .join(' of ')}, dat is dichterbij.`
    }</p>${terug}`;
  }
  if (s.w === 'school') {
    const x = n.school[s.i],
      d = x.d,
      eigen = schoolLokalen(k, d),
      dichtbij = schoolVoor(k, n, d);
    const open = () => {
      st.d = d;
      naarTab('les');
    };
    const waar = lesplek(k, d);
    if (eigen && x !== dichtbij)
      return html`${kop(`les${d}`, x.naam, x.plaats)}<p>Je hebt al een opleidingscentrum voor ${DIENST[d].toLowerCase()}: ${dichtbij.naam}. Je hebt er één per dienst nodig.</p><div class="opdrachten"><button class="knop groen" @click=${() => toonSchool(k, n, d)}>Toon mijn centrum</button></div>${terug}`;
    return html`${kop(`les${d}`, x.naam, x.plaats)}
      ${
        eigen
          ? html`<p class="goed">Dit opleidingscentrum is van jou.</p><p>Leslokalen: ${eigen} van ${schoolMaximum()}. Bezette plaatsen: ${schoolBezet(k, d)} van ${eigen * lokaalCapaciteit()}.</p>
        <div class="opdrachten"><button class="knop groen" @click=${open}>Bekijk opleidingen</button>${eigen < schoolMaximum() ? html`<button class="knop" ?disabled=${st.bezig || k.geld < lokaalPrijs()} @click=${() => stuur({ d: 'schooluitbreid', dienst: d }, 'Leslokaal toegevoegd.')}>Extra leslokaal, ${euro(lokaalPrijs())}</button>` : nothing}</div>`
          : html`<p>Koop je dit centrum, dan heb je ${lokaalCapaciteit()} opleidingsplaatsen. De opleiding zelf betaal je per persoon.${waar ? ' Je hebt er één per dienst nodig, dus kies de plek die jij wilt.' : ''}</p>
        <div class="opdrachten"><button class="knop groen" ?disabled=${st.bezig || k.geld < schoolPrijs(d)} @click=${() => stuur({ d: 'school', dienst: d, plek: x.naam }, 'Opleidingscentrum gekocht.')}>Koop voor ${euro(schoolPrijs(d))}</button><button class="knop" @click=${open}>Bekijk opleidingen</button></div>
        ${k.geld < schoolPrijs(d) ? html`<p class="klein">Je hebt nog ${euro(schoolPrijs(d) - k.geld)} te weinig.</p>` : nothing}`
      }
      ${terug}`;
  }
  if (s.w === 'zorg') {
    const z = n.zorg[s.i],
      u: Record<Zorgsoort, string> = {
        zu: 'Neemt ook de zwaarste ongevallen aan.',
        zs: 'Heeft een spoedeisende hulp.',
        zp: 'Voor opname en vervoer, en om te herstellen. Geen spoedeisende hulp.',
        rv: 'Hier herstellen patiënten. Stuur tijdens je dienst bij Zorg een ambulance, dan komt er een bed vrij in het ziekenhuis.',
        ha: 'Alleen op de kaart. Hier rijden je eenheden niet heen.',
        wa: 'Alleen op de kaart. Hier rijden je eenheden niet heen.',
      };
    return html`${kop(z.soort, z.naam, adres(z))}<p>${u[z.soort]}</p>${partnervak(k, n, z)}${terug}`;
  }
  const p = n.opPost.get(s.id)!,
    mijn = k.posten.includes(p.id),
    prijs = postPrijs(p.soort, undefined, k),
    mag = p.soort === 'he' || gebiedenVan(k, n).includes(p.regio);
  if (!mijn && p.soort === 'km' && mag && dienstAan('km') && (!plus().kmAan || !heeft('kazerne')))
    return html`${kop(p.soort, p.naam, adres(p))}<p>${plus().kmAan ? 'Een marechausseekazerne openen hoort bij premium.' : 'Een marechausseekazerne openen kan nu niet.'}</p>${terug}`;
  const eigen = eigenPost(p.soort);
  if (!mijn && !postOpen(p.soort))
    return html`${kop(p.soort, p.naam, adres(p))}<p>${eigen && dienstAan(eigen) ? `Een ${EIGEN[eigen].post} openen kan nu niet.` : doetNiet(postDienst(p.soort))}</p>${terug}`;
  if (!mijn)
    return html`${kop(p.soort, p.naam, adres(p))}${mag && eigen ? html`<p>${EIGEN[eigen].uitleg}</p>${eigen === 'km' && k.wagens.some((w) => isKmar(w.type) && n.opPost.get(w.post)?.soort === 'po') ? html`<p>Jouw voertuigen van de marechaussee rijden met hun ploeg vanzelf naar je eerste kazerne in dit gebied.</p>` : nothing}` : nothing}${mag ? html`<p>Een nieuwe post is leeg. Zet er daarna zelf voertuigen en mensen neer.</p>${volregel(k, 'post')}${vol(k, 'post') && boven('post') ? html`<p>Met credits kun je deze post nu al openen.</p>` : nothing}<div class="koopknoppen"><button class="knop groen groot" ?disabled=${st.bezig || k.geld < prijs || !!vol(k, 'post')} @click=${() => stuur({ d: 'post', id: p.id }, 'Deze post is nu van jou.')}>${prijs ? `Open deze post voor ${euro(prijs)}` : 'Open deze post gratis'}</button>${metCredits(k, { d: 'post', id: p.id }, `Post ${p.naam}`, 'Deze post is nu van jou.', 'Open', !!vol(k, 'post') && !boven('post'))}</div>${k.geld < prijs ? html`<p class="klein">Je hebt nog ${euro(prijs - k.geld)} te weinig.</p>` : nothing}` : html`<p>Deze post hoort bij meldkamer ${n.mk[mkBij(n, p.regio)].naam}. Je kunt hem niet openen.</p>${teKoop(k) ? html`<button class="knop" @click=${() => kiesMkOpKaart(mkBij(n, p.regio))}>Bekijk deze meldkamer</button>` : nothing}`}${terug}`;
  const w = k.wagens.filter((x) => x.post === p.id),
    m = k.mensen.filter((x) => x.post === p.id);
  return html`${kop(p.soort, p.naam, adres(p))}<p>${w.length} ${w.length === 1 ? 'voertuig' : 'voertuigen'} en ${mensen(m.length)}.</p><div class="opdrachten"><button class="knop groen" @click=${() => {
    st.post = p.id;
    st.d = POSTSOORT[p.soort].d;
    st.eigen = eigen;
    naarTab('wagens');
  }}>Voertuigen</button><button class="knop groen" @click=${() => {
    st.post = p.id;
    st.d = POSTSOORT[p.soort].d;
    st.eigen = eigen;
    naarTab('mensen');
  }}>Personeel</button>${
    !w.length && !m.length && k.posten.length > 1
      ? html`<button class="knop" @click=${klik(() => {
          st.zeker = 'sluit';
        })}>Sluit post</button>`
      : nothing
  }</div>${uitbreidvak(k, p)}${platformblok(k, p)}${vakkeuze(k, p)}${terug}`;
}
const nogTijd = (klaar: number): string => `nog ${duur((klaar - Date.now()) / 1000)}`;
/** Waar nu wordt gebouwd, met hoe ver het is en wat afkopen kost. */
function bouwrij(k: Korps, p: Post, b: Bouwplaats, metPost = true): TemplateResult {
  const naam = BOUWBIJ[p.soort][b.deel] ?? 'Uitbreiding',
    deel = Math.min(100, Math.max(2, Math.round(((Date.now() - b.start) / Math.max(1, b.klaar - b.start)) * 100)));
  return html`<div class="bouwbezig"><div class="doerij"><span><b>${metPost ? p.naam : `${naam} in aanbouw`}</b><small>${metPost ? `${naam}, ` : ''}${nogTijd(b.klaar)}</small></span>${metCredits(k, { d: 'bouw', id: p.id }, `${naam} op ${p.naam} is dan meteen klaar`, `${naam} op ${p.naam} is klaar.`, 'Bouw af')}</div><div class="slijt"><span class="wis">Bouw</span><i><b class="xp" style="width:${deel}%"></b></i><strong>${deel}%</strong></div></div>`;
}
/** Een post van jezelf groter of beter maken. */
function uitbreidvak(k: Korps, p: Post): TemplateResult | typeof nothing {
  const l = delenBij(p.soort),
    nu = k.bouw?.[p.id]?.bezig,
    { n, max } = postRuimte(k, p);
  if (!l.length) return nothing;
  return html`<h3 id="uitbreiden">Uitbreiden</h3>${Number.isFinite(max) ? html`<p class=${n >= max ? 'mist' : ''}>${n > max ? `Er staan ${n} voertuigen, en er is plek voor ${max}. Wat er staat, mag blijven. Er past pas iets bij als er meer plek is.` : `${n} van ${max} plekken voor voertuigen bezet.`}</p>` : nothing}${
    nu ? bouwrij(k, p, nu, false) : nothing
  }<div class="bouwlijst">${l.map((d) => {
    const al = trap(k, p.id, d),
      top = trapMax(d),
      b = bouwPrijs(k, p.id, d),
      nee = bouwMist(k, p, d);
    return html`<article><div><b>${BOUWBIJ[p.soort][d]}</b><em>Stap ${al} van ${top}</em></div><p>${d === 'cel' ? html`<b>Nu ${klein(doetTekst(d, al))}.</b> ${BOUWUITLEG[d]}` : al ? `${doetTekst(d, al)}.` : d === 'stal' ? `${doetTekst(d, 0)}.` : BOUWUITLEG[d]}${al < top ? html`<small>Hierna: ${doetTekst(d, al + 1).replace(/^./, (c) => c.toLowerCase())}</small>` : nothing}</p>${
      al >= top
        ? html`<p class="goed">Helemaal uitgebreid.</p>`
        : html`<button class="knop ${!nee && k.geld >= b ? 'groen' : ''}" ?disabled=${st.bezig || !!nee || k.geld < b} @click=${() => stuur({ d: 'bouw', id: p.id, deel: d }, `De bouw is begonnen: ${klein(BOUWBIJ[p.soort][d]!)} op ${p.naam}.`)}><span>Bouw${b ? ` voor ${euro(b)}` : ' gratis'}</span><small>${duur(trapTijd(d, al) * 60)}</small></button>`
    }</article>`;
  })}</div>${((): TemplateResult | typeof nothing => {
    // Eén reden onder de lijst is genoeg; wat helemaal klaar is, zegt dat zelf al.
    const open = l.filter((d) => trap(k, p.id, d) < trapMax(d)),
      nee = open.length && !nu ? bouwMist(k, p, open[0]) : '',
      goedkoop = Math.min(...open.map((d) => bouwPrijs(k, p.id, d)));
    return nee
      ? html`<p class="klein">${nee}</p>`
      : open.length && !nu && k.geld < goedkoop
        ? html`<p class="klein">Je hebt nog ${euro(goedkoop - k.geld)} te weinig.</p>`
        : nothing;
  })()}`;
}
/** Alle posten waar nu wordt gebouwd, bovenaan bij Voertuigen. */
function inAanbouw(k: Korps, n: Nederland): TemplateResult | typeof nothing {
  const l = plus().bouwAan ? bouwt(k) : [];
  return l.length
    ? html`<section class="vak"><h2>In aanbouw</h2>${l.map((x) => bouwrij(k, n.opPost.get(x.id)!, x.b))}</section>`
    : nothing;
}
/** Hoeveel er op deze post past, met een knop om hem groter te maken. */
const plekregel = (k: Korps, p: Post): TemplateResult | typeof nothing => {
  const { n, max } = postRuimte(k, p);
  return delenBij(p.soort).length
    ? html`<div class="plekregel"><span class=${n >= max ? 'mist' : ''}>${!Number.isFinite(max) ? '' : n > max ? `${n} voertuigen, plek voor ${max}` : `${n} van ${max} plekken bezet`}</span><button class="knop klein2" @click=${() => naarUitbreiden(p)}>Uitbreiden</button></div>`
    : nothing;
};
/** In de winkel: de gekozen post is vol. */
const volpost = (k: Korps, p: Post | undefined): TemplateResult | typeof nothing =>
  p && postVol(k, p)
    ? html`<div class="plekregel vol"><span class="mist">${postVol(k, p)}</span><button class="knop klein2" @click=${() => naarUitbreiden(p)}>Uitbreiden</button></div>`
    : nothing;
/** Opent de post op de kaart, bij de uitbreidingen. */
const naarUitbreiden = (p: Post): void => {
  st.kies = { w: 'post', id: p.id };
  st.koop = false;
  naarTab('kaart');
  kaart.naar(p.ll, 13);
  setTimeout(() => document.getElementById('uitbreiden')?.scrollIntoView({ block: 'start', behavior: 'smooth' }), 250);
};
/** Plek voor een politiehelikopter of een blushelikopter. */
function platformblok(k: Korps, p: Post): TemplateResult | typeof nothing {
  if (!platformOp(p.soort) || !plus().platformAan) return nothing;
  const wat = p.soort === 'po' ? 'politiehelikopter' : p.soort === 'rd' ? 'SAR-helikopter' : 'blushelikopter';
  if (k.platform?.includes(p.id))
    return html`<h3>Helikopterplatform</h3><p class="goed">Hier kan een ${wat} opstijgen.</p>`;
  const b = platformPrijs();
  return html`<h3>Helikopterplatform</h3><p>Met een platform kan hier een ${wat} staan.</p><button class="knop" ?disabled=${st.bezig || k.geld < b} @click=${() => stuur({ d: 'platform', id: p.id }, 'Het helikopterplatform is klaar.')}>Bouw een platform${b ? ` voor ${euro(b)}` : ''}</button>${k.geld < b ? html`<p class="klein">Je hebt nog ${euro(b - k.geld)} te weinig.</p>` : nothing}`;
}
/** Waar deze post zich op toelegt. */
function vakkeuze(k: Korps, p: Post): TemplateResult | typeof nothing {
  const nu = k.vak?.[p.id],
    b = vakPrijs(),
    nee = waaromGeenVak(k, p);
  if (!gratisPost(p.soort) || (!plus().vakAan && !nu)) return nothing;
  return html`<h3>Specialisatie</h3><p>${
    !plus().vakAan
      ? 'Specialisaties staan nu uit. Je keuze blijft bewaard.'
      : `${nu ? 'Dit levert' : 'Dat levert'} op, als de melding op zo’n plek is:`
  }</p>${
    plus().vakAan
      ? html`<ul class="vakwinst">${[
          [plus().vakKans, 'Je krijgt vaker zulke meldingen'],
          [plus().vakSnel, `Voertuigen van deze post zijn ${plus().vakSnel}% sneller weg`],
          [plus().vakWerk, `Het werk ter plaatse gaat ${plus().vakWerk}% sneller`],
          [plus().vakLoon, `Je verdient ${plus().vakLoon}% meer`],
        ].map(([n, t]) => (n ? html`<li>${t}</li>` : nothing))}</ul>`
      : nothing
  }<div class="vakkeuze">${VAKKEN.map((v) => {
    const aan = nu === v;
    return html`<button class="knop ${aan ? 'aan' : ''}" aria-pressed=${aan} ?disabled=${st.bezig || (!aan && (!!nee || k.geld < b))} @click=${() =>
      aan
        ? undefined
        : stuur(
            { d: 'vak', id: p.id, vak: v },
            `Dit is nu een ${VAK[v].naam.toLowerCase()}. Het telt vanaf je volgende dienst.`,
          )}><span>${VAK[v].naam}<small>${VAK[v].waar.replace(/^./, (c) => c.toUpperCase())}</small></span><b>${aan ? 'Gekozen' : b ? euro(b) : 'Gratis'}</b></button>`;
  })}</div>${
    nu
      ? html`<button class="knop kaal links" ?disabled=${st.bezig} @click=${() => stuur({ d: 'vak', id: p.id, vak: null }, 'Dit is weer een gewone post.')}>Maak er weer een gewone post van</button>`
      : nee
        ? html`<p class="klein">${nee}</p>`
        : k.geld < b
          ? html`<p class="klein">Je hebt nog ${euro(b - k.geld)} te weinig.</p>`
          : nothing
  }`;
}

/** Diensten met eigen mensen krijgen een eigen knop, naast politie, brandweer en ambulance. */
const dienstkeuze = (
  extra: (d: Dienst) => number,
  eigen: Eigen[] = [],
  hoofd: Dienst[] = dienstenAan(),
  naam: (d: Dienst) => string = (d) => DIENST[d],
): TemplateResult => {
  const nu = st.eigen && eigen.includes(st.eigen) ? st.eigen : undefined,
    kies = (d: Dienst, e?: Eigen): ((x: Event) => void) =>
      klik(() => {
        st.d = d;
        st.eigen = e;
        st.fout = st.goed = '';
        st.spec = '';
        st.lessen.clear();
      });
  return html`<div class="segment dienstrij ${eigen.length ? 'meer' : ''}" role="group" aria-label="Dienst">${hoofd.map(
    (d) =>
      html`<button class="knop ${d} ${st.d === d && !nu ? 'aan' : ''}" aria-pressed=${st.d === d && !nu} @click=${kies(d)}>${naam(d)}${extra(d) ? html` <span class="tel gratis" title="Nog gratis">${extra(d)}</span>` : nothing}</button>`,
  )}${eigen.map(
    (e) =>
      html`<button class="knop ${e} ${nu === e ? 'aan' : ''}" aria-pressed=${nu === e} @click=${kies(EIGEN[e].d, e)}>${EIGEN[e].naam}</button>`,
  )}</div>`;
};
/** Mag er met credits meer bij dan de trede van het korps toelaat? */
const boven = (wat: 'post' | 'wagen'): boolean => {
  const r = credits();
  return !!r?.artikel[wat === 'post' ? 'post' : 'voertuig'].aan && !!r.veld[`${wat}Boven`];
};
/** Is dit voertuig van de marechaussee? */
const isKmar = (type?: Uitvoering): boolean => !!(type && UITVOERING[type].kmar);
/** Kleur en teken van een post of van iemand die er werkt. */
const postKlas = (p: Post): Dienst | Eigen => eigenPost(p.soort) ?? POSTSOORT[p.soort].d;
const mensKlas = (m: Mens): Dienst | Eigen => eigenMens(m) ?? m.d;
/** Is er niets van deze dienst te koop en heb je er niets van, dan is er ook geen knop. Voor de marechaussee telt een voertuig op een bureau ook. */
const kent = (k: Korps, e: Eigen): boolean =>
  dienstAan(e) &&
  (k.posten.some((x) => postSoort(x) === e) ||
    k.wagens.some((w) => eigenVan(w) === e) ||
    ((e === 'km' || postOpen(e)) && UITVOERINGEN.some((u) => eigenType(u) === e && !!plus()[`${u}Aan`])));
const eigenType = (u?: Uitvoering): Eigen | undefined => u && eigenVan({ rol: UITVOERING[u].rol, type: u });
const kentEigen = (k: Korps): Eigen[] => EIGENEN.filter((e) => kent(k, e));
/** De dienst met eigen mensen die openstaat, als die er in dit korps ook is. */
const eigenNu = (l: Eigen[]): Eigen | undefined => (st.eigen && l.includes(st.eigen) ? st.eigen : undefined);
/** De posten van een dienst. `e` geeft die van een dienst met eigen mensen. Bij de marechaussee tellen ook bureaus waar nog een voertuig van hen staat. */
const postenVoor = (k: Korps, n: Nederland, d: Dienst, e?: Eigen): Post[] =>
  k.posten
    .map((x) => n.opPost.get(x)!)
    .filter((p) =>
      e
        ? p.soort === e || (e === 'km' && p.soort === 'po' && k.wagens.some((w) => w.post === p.id && isKmar(w.type)))
        : POSTSOORT[p.soort].d === d && !eigenPost(p.soort),
    );
const postSoort = (id: string): Postsoort => nl!.opPost.get(id)!.soort;
/** Nog geen eigen post: dan is er ook geen plek voor deze dienst. */
const geenEigenPost = (e: Eigen): TemplateResult => {
  const mag = postOpen(e) && (e !== 'km' || heeft('kazerne'));
  return html`<p class="in2">Je hebt nog geen ${EIGEN[e].post}. ${mag ? 'Open er één op de kaart.' : e === 'km' ? 'Een kazerne openen hoort bij premium.' : 'Openen kan nu niet.'}</p>${
    mag
      ? html`<div class="actierij los"><button class="knop groen" @click=${klik(() => {
          st.kies = null;
          naarTab('kaart');
          st.eigen = e;
          st.d = EIGEN[e].d;
        })}>Naar de kaart</button></div>`
      : nothing
  }`;
};
/** De post waar iets nieuws heen gaat. Blijft staan tot je een andere kiest. */
function doelpost(l: Post[], mag: (p: Post) => boolean = () => true): Post | undefined {
  l = l.filter(mag);
  const k = acc.info?.korps;
  return l.find((p) => p.id === st.post) ?? l.find((p) => !k || !postVol(k, p)) ?? l[0];
}
const postveld = (l: Post[], nu: string | undefined, zet: (id: string) => void, naam = 'Post'): TemplateResult =>
  html`<label class="naamveld">${naam}<select @change=${(e: Event) => {
    zet((e.target as HTMLSelectElement).value);
    ververs();
  }}>${l.map((p) => html`<option value=${p.id} ?selected=${p.id === nu}>${p.naam}, ${p.plaats}</option>`)}</select></label>`;
/* ---------- Ranglijst ---------- */
const LIJST: [Lijst, string][] = [
    ['week', 'Deze week'],
    ['altijd', 'Altijd'],
    ['cijfer', 'Cijfer'],
  ],
  rl = { r: null as Ranglijst | null, op: 0, tab: 'week' as Lijst, alles: false };
function haalLijst(): void {
  if (Date.now() - rl.op < 60_000) return;
  rl.op = Date.now();
  void vraagServer<Ranglijst>('/api/ranglijst')
    .then((r) => {
      rl.r = r;
      ververs();
    })
    .catch(() => {
      rl.op = Date.now() - 45_000;
    });
}
/** De beste korpsen. Je ziet altijd op welke plaats je zelf staat. */
function ranglijstvak(): TemplateResult | typeof nothing {
  haalLijst();
  const r = rl.r;
  if (!r) return nothing;
  const l = r.lijst[rl.tab],
    ik = r.ik[rl.tab],
    toon = rl.alles ? l : l.slice(0, 5),
    waarde = (x: Rang): string => (rl.tab === 'cijfer' ? getal(x.x) : euro(x.x));
  return html`<section class="vak los2 rang"><h2>Ranglijst<span>${ik ? `Jij staat op ${ik}` : r.nagekeken ? 'We kijken je diensten na' : r.stil ? 'Je doet niet mee' : ''}</span></h2><div class="in2">${segment(
    'Ranglijst',
    LIJST,
    rl.tab,
    (t) => {
      rl.tab = t;
      rl.alles = false;
    },
    true,
  )}</div>
    ${toon.map((x, n) => html`<div class="doerij ${x.naam === ACCOUNT ? 'ik' : ''}"><b class="nr">${n + 1}</b><span>${x.naam}<small>${x.basis}, ${x.n} ${rl.tab === 'cijfer' ? (x.n === 1 ? 'dienst' : 'diensten') : x.n === 1 ? 'melding' : 'meldingen'}</small></span><em>${waarde(x)}</em></div>`)}${l.length ? nothing : html`<p class="in2">${rl.tab === 'week' ? 'Deze week heeft nog niemand iets verdiend.' : rl.tab === 'cijfer' ? 'Hier staat wie minstens drie diensten speelde.' : 'Nog niemand op de lijst.'}</p>`}
    <div class="actierij">${
      l.length > 5
        ? html`<button class="knop" @click=${klik(() => {
            rl.alles = !rl.alles;
          })}>${rl.alles ? 'Toon minder' : `Toon alle ${l.length}`}</button>`
        : nothing
    }<button class="knop dof" @click=${() =>
      void vraagServer<Ranglijst>('/api/ranglijst', { stil: !r.stil })
        .then((q) => {
          rl.r = q;
          ververs();
        })
        .catch((e: unknown) => {
          st.fout = e instanceof Error ? e.message : '';
          ververs();
        })}>${r.stil ? 'Doe weer mee' : 'Haal mij van de lijst'}</button></div></section>`;
}

/* ---------- Voertuigen ---------- */
/** Alles in één keer nakijken, of het onderhoud vanzelf laten doen. */
function garage(k: Korps): TemplateResult | typeof nothing {
  const l = k.wagens.filter((w) => (w.slijt ?? 0) >= 25),
    som = l.reduce((a, w) => a + beurtPrijs(w, k), 0),
    nodig = moetNaGarage(k).length;
  if (!k.wagens.some((w) => w.slijt) && !k.auto) return nothing;
  return html`<section class="garage ${nodig ? 'nodig' : ''}"><div><b>${nodig ? `${nodig} ${nodig === 1 ? 'voertuig heeft' : 'voertuigen hebben'} onderhoud nodig` : 'Onderhoud'}</b><small>${nodig ? 'Ze vertrekken trager, en vallen op den duur onderweg stil.' : 'Voertuigen slijten van elke melding. Vanaf 70% vertrekken ze trager.'}</small></div>${l.length ? html`<button class="knop ${nodig ? 'groen' : ''}" ?disabled=${st.bezig || k.geld < som} @click=${() => stuur({ d: 'beurt', ids: l.map((w) => w.id) }, 'De voertuigen zijn nagekeken.')}>Kijk ${l.length === 1 ? l[0].id : `alle ${l.length}`} na voor ${euro(som)}</button>` : nothing}
    <label class="vink"><input type="checkbox" .checked=${live(!!k.auto && heeft('onderhoud'))} ?disabled=${st.bezig || !heeft('onderhoud')} @change=${(e: Event) => void stuur({ d: 'auto', aan: (e.target as HTMLInputElement).checked })} /><span>Doe het onderhoud vanzelf<small>${heeft('onderhoud') ? 'Na elke melding, zodra een voertuig op 70% zit en er genoeg geld is' : 'Dit hoort bij premium. Je stuurt voertuigen nu zelf naar het onderhoud'}</small></span></label></section>`;
}
const slijtbalk = (w: Wagen): TemplateResult => {
  const s = w.slijt ?? 0;
  return html`<div class="slijt"><span>Slijtage</span><i><b class=${s >= plus().pechNa ? 'rood' : s >= plus().beurtNa ? 'oranje' : ''} style="width:${s}%"></b></i><strong>${s}%</strong></div>`;
};
/** Rang van iemand, met hoe ver hij is naar de volgende. */
const rangregel = (m: Mens): TemplateResult => {
  const v = naarRang(m);
  return html`<div class="slijt rangrij"><span>${rangNaam(m)}</span><i><b class="xp" style="width:${Math.round(v * 100)}%"></b></i><strong>${volgendeRang(m) || 'Hoogste rang'}</strong></div>`;
};
/** De eigen drone: kopen, en wat er nog mist voordat hij vliegt. */
function dronevak(k: Korps): TemplateResult | typeof nothing {
  const r = droneRegels();
  if (!r.aan) return nothing;
  if (!heeft('drone'))
    return html`<section class="vak los2"><h2 class="d po">Drone<span>Premium</span></h2><div class="lesrij"><i class="dronebeeld">${ic.drone}</i><span><b>De drone hoort bij premium</b><small>${k.drone ? 'Jouw drone blijft van jou. Zonder premium blijft hij aan de grond.' : 'Zonder premium komt er geen drone. Het werk duurt daardoor niet langer.'}</small></span></div></section>`;
  const p = dronePiloot(k),
    les = k.mensen.find((m) => m.les?.spec === 'drone'),
    prijs = dronePrijs();
  return html`<section class="vak los2"><h2 class="d po">Drone<span>${k.drone ? (p ? 'Klaar om te vliegen' : 'Nog geen piloot') : 'Niet gekocht'}</span></h2><div class="lesrij"><i class="dronebeeld">${ic.drone}</i><span><b>Eigen drone</b><small>${!k.drone ? `Zonder eigen drone komt die van de regio, na ${duurKort(r.regio)}. Je eigen drone is er na ${duurKort(r.eigen)}.` : p ? `${p.naam} vliegt hem. Hij is er ${duurKort(r.eigen)} nadat je eerste eenheid aankomt.` : les ? `${les.naam} leert ervoor. ${klaarOm(les.les!.klaar)}.` : 'Stuur iemand van de politie naar de opleiding Vliegen met een drone.'}</small></span>${
    !k.drone
      ? html`<button class="knop ${prijs <= k.geld ? 'groen' : ''}" ?disabled=${st.bezig || prijs > k.geld} @click=${() => stuur({ d: 'drone' }, 'Je hebt nu een eigen drone.')}>${prijs ? euro(prijs) : 'Gratis'}</button>`
      : !p && !les
        ? html`<button class="knop groen" @click=${klik(() => {
            st.d = 'po';
            naarTab('les');
          })}>Naar opleiding</button>`
        : nothing
  }</div></section>`;
}
/** In de winkel staat bij de standaard tankautospuit ook hoeveel mensen erin passen, net als bij de andere. */
const winkelnaam = (r: Rol, type?: Uitvoering): string =>
  `${wagenEis(r, type).naam}${r === 'TS' && !type && !eigenNaam('TS') ? ' 6/7' : ''}`;
const duurKort = (s: number): string => (s < 90 ? `${s} seconden` : `${Math.round(s / 60)} minuten`);
function wagentab(k: Korps, n: Nederland): TemplateResult {
  const bez = bemanning(k),
    rollen = (Object.keys(WAGEN) as Rol[]).filter((r) => ROLDIENST[r] === st.d),
    eigenen = kentEigen(k),
    eigen = eigenNu(eigenen),
    l = postenVoor(k, n, st.d, eigen),
    // Staan er geen kazernes in het spel, dan koopt een speler de marechaussee voor zijn bureau.
    koopop = eigen
      ? k.posten
          .map((x) => n.opPost.get(x)!)
          .filter((q) => q.soort === eigen || (eigen === 'km' && q.soort === 'po' && !plus().kmAan))
      : l;
  return html`<div class="tabkop"><h2>Voertuigen</h2><button class="knop ${st.koop ? '' : 'groen'}" @click=${klik(
    () => {
      st.koop = !st.koop;
      st.fout = st.goed = '';
    },
  )}>${st.koop ? 'Klaar met kopen' : html`${ic.plus} ${k.gratis.w ? `Kies nog ${k.gratis.w} gratis` : 'Koop een voertuig'}`}</button></div>${dienstkeuze(() => 0, eigenen)}
    ${
      eigen && !(st.koop ? koopop : l).length
        ? geenEigenPost(eigen)
        : !eigen && !l.length
          ? html`<p class="in2">Je hebt nog geen post van deze dienst. Open er één op de kaart.</p>`
          : st.koop
            ? html`${
                koopop.length > 1
                  ? postveld(
                      koopop,
                      doelpost(koopop)?.id,
                      (id) => {
                        st.post = id;
                      },
                      'Komt te staan op',
                    )
                  : nothing
              }<p class="in2">${k.gratis.w ? `De volgende ${k.gratis.w === 1 ? 'is' : `${k.gratis.w} zijn`} gratis. Staat er toch een prijs bij, dan hoort dat voertuig er niet bij. Een gratis voertuig levert bij verkoop niets op.` : 'Elk voertuig van hetzelfde type heeft dezelfde prijs. Verkoop je er later een, dan krijg je een deel van de prijs terug.'}</p>${volregel(k, 'wagen')}${volpost(k, doelpost(koopop))}
      ${((): TemplateResult => {
        const soorten = rollen
          .flatMap((r): [Rol, Uitvoering | undefined][] => [
            // Bij de tankautospuiten staat de kleinste vooraan.
            ...(r === 'TS' ? ([[r, 'TK']] as [Rol, Uitvoering][]) : []),
            [r, undefined],
            ...uitvoeringenVan(r)
              .filter((u) => u !== 'TK')
              .map((u): [Rol, Uitvoering] => [r, u]),
          ])
          .filter(([r, u]) => koopbaar(r, u) && eigenType(u) === eigen);
        if (!soorten.length) return html`<p class="in2">Er is nu niets te koop.</p>`;
        return html`${eigen ? html`<p class="in2">${eigen !== 'km' || plus().kmAan ? EIGEN[eigen].winkel : 'De Koninklijke Marechaussee rijdt vanaf een politiebureau en doet daar politiewerk.'}</p>` : nothing}<div class="winkel">${soorten.map(
          ([r, type]) => {
            const x = wagenEis(r, type),
              wat = { rol: r, ...(type ? { type } : {}) },
              water = waterTekst(wat),
              mee = meeTekst(wat),
              p =
                doelpost(koopop, (q) => magOp(wat, q.soort) && kanLanden(k, wat, q.id)) ??
                doelpost(koopop, (q) => magOp(wat, q.soort)),
              bouw = p && !kanLanden(k, wat, p.id) ? platformPrijs() : undefined,
              prijs = wagenPrijs(k, r, Date.now(), type),
              al = k.wagens.filter((w) => w.rol === r && w.type === type).length,
              wacht = nogTot(k, r, type),
              volPost = p ? postVol(k, p) : '',
              nee = vol(k, 'wagen', !magGratis(r, type)) || volPost;
            return html`<article>${al ? html`<b class="albezit">${ic.ok}Je hebt er ${al}</b>` : nothing}${tekening(r, type)}<h3>${breekbaar(winkelnaam(r, type))}</h3><p>${ploegTekst(x, type)}${x.spec ? html`, ${x.met === x.bemand ? '' : `${x.met} `}met de opleiding ${klein(OPLEIDING[x.spec].naam)}` : nothing}.${type ? ` ${UITVOERING[type].uitleg}` : r === 'TS' ? ' De standaard voor elke brand.' : ''}${bouw === undefined ? '' : ' Heeft een helikopterplatform nodig.'}${water ? html`<b class="water">${ic.water}${water}</b>` : nothing}${mee ? html`<b class="water">${ic.mens}${mee}</b>` : nothing}</p>${
              wacht
                ? html`<p class="klein">Vrij na nog ${wacht} betaalde ${wacht === 1 ? 'melding' : 'meldingen'}.</p>`
                : p && bouw !== undefined
                  ? html`<button class="knop" ?disabled=${st.bezig || k.geld < bouw} @click=${() => stuur({ d: 'platform', id: p.id }, `Het platform op ${p.naam} is klaar. Nu kun je een helikopter kopen.`)}>Bouw platform${bouw ? html` <span class="heel">${euro(bouw)}</span>` : nothing}</button>`
                  : p
                    ? html`${/* met gratis keuzes over staat de reden niet boven de lijst */ nee && nee !== volPost && k.gratis.w ? html`<p class="klein">${nee}</p>` : nothing}<div class="koopknoppen"><button class="knop ${prijs <= k.geld && !nee ? 'groen' : ''}" ?disabled=${st.bezig || prijs > k.geld || !!nee} aria-label="${x.naam}, ${prijs ? euro(prijs) : 'gratis'}" @click=${() => stuur({ d: 'wagen', rol: r, ...(type ? { type } : {}), post: p.id }, `Nieuw op ${p.naam}: ${klein(x.naam)}.`)}>${prijs ? euro(prijs) : 'Gratis'}</button>${metCredits(k, { d: 'wagen', rol: r, ...(type ? { type } : {}), post: p.id }, `${x.naam} op ${p.naam}`, `Nieuw op ${p.naam}: ${klein(x.naam)}.`, 'Koop', !!volPost || (!!nee && !boven('wagen')))}</div>`
                    : html`<button class="knop" @click=${() => {
                        st.lagen.add('he');
                        naarTab('kaart');
                        kaart.heelNederland();
                      }}>Open eerst een basis</button>`
            }</article>`;
          },
        )}</div>`;
      })()}`
            : html`${inAanbouw(k, n)}${garage(k)}${st.d === 'po' && !eigen ? dronevak(k) : nothing}${l.map((p) => {
                const hier = k.wagens.filter((x) => x.post === p.id),
                  w = hier.filter((x) => eigenType(x.type) === eigen);
                return html`<section class="vak los2"><h2 class="d ${postKlas(p)}">${p.naam}<span>${p.plaats}</span></h2>${plekregel(k, p)}${
                  w.length
                    ? w.map((x) => {
                        const b = bez.get(x.id)!;
                        return html`<button class="wagenrij" @click=${klik(() => {
                          st.wagen = x.id;
                          st.roep = '';
                          st.fout = '';
                        })}>${tekening(x.rol, x.type)}<span><b>${x.id}</b> ${wagenNaam(x)}${x.hang ? ` met ${klein(HANG[x.hang].naam)}` : ''}<small class=${b.mist ? 'mist' : 'klaar'}>${
                          (x.oefen ? `Oefent, ${klaarOm(x.oefen.klaar)}` : x.reis ? reisTekst(x.reis.klaar) : b.mist) ||
                          `Klaar, met ${b.mensen
                            .map((m) => m.naam.split(' ')[0])
                            .join(', ')
                            .replace(/, ([^,]*)$/, ' en $1')}`
                        }</small>${(x.slijt ?? 0) >= plus().beurtNa ? html`<small class="mist">Onderhoud nodig, ${x.slijt}% versleten</small>` : nothing}</span>${ic.verder}</button>`;
                      })
                    : html`<p class="in2">${hier.length ? 'Hier staat alleen de marechaussee.' : 'Hier staat nog niets.'}</p>`
                }</section>`;
              })}`
    }`;
}
const specs = (m: { spec: Spec[] }): TemplateResult | typeof nothing =>
  m.spec.length ? html`${m.spec.map((s) => html`<span class="kan">${OPLEIDING[s].titel}</span>`)}` : nothing;
/** Een blok dat open en dicht kan. De keuze blijft bewaard en geldt voor elke dienst. Dicht blijft het belangrijkste staan. */
const isOpen = (id: string, eerst = false): boolean => keur.klap[id] ?? eerst;
const klapkop = (id: string, naam: string, rechts: string, eerst = false, klas = ''): TemplateResult => {
  const open = isOpen(id, eerst);
  return html`<h2 class="klapkop ${klas}"><button aria-expanded=${open} title=${open ? 'Inklappen' : 'Uitklappen'} @click=${klik(
    () => {
      keur.klap = { ...keur.klap, [id]: !open };
      bewaarKeur();
    },
  )}>${naam}<span>${rechts}</span>${ic.verder}</button></h2>`;
};
/** Meteen iemand die de opleiding al heeft, voor credits. */
function specialisten(k: Korps, p: Post): TemplateResult | typeof nothing {
  const r = credits();
  if (!r?.veld.mensAan || !nl) return nothing;
  const l = lessenVoor(st.d, eigenPost(p.soort)).filter((s) => s !== 'drone' || heeft('drone')),
    prijzen = l.flatMap((s) => {
      const q = creditprijs(r, k, { d: 'mens', spec: s, post: p.id }, nl!, Date.now());
      return 'fout' in q ? [] : [q.prijs];
    });
  if (!prijzen.length) return nothing;
  return html`<section class="vak los2">${klapkop('credits', 'Meteen met opleiding', 'Voor credits')}${
    isOpen('credits')
      ? l.map(
          (s) =>
            html`<div class="mensrij"><i class="hoofd ${postKlas(p)}">${ic.school}</i><span><b>${OPLEIDING[s].titel}</b><small>${OPLEIDING[s].naam}</small></span>${metCredits(k, { d: 'mens', spec: s, post: p.id }, `${OPLEIDING[s].titel} op ${p.naam}`, `${OPLEIDING[s].titel} aangenomen op ${p.naam}.`, 'Neem aan', k.mensen.length >= 300)}</div>`,
        )
      : html`<p class="in2">${prijzen.length === 1 ? 'Eén opleiding' : `${prijzen.length} opleidingen`}, vanaf ${munten(Math.min(...prijzen))}.</p>`
  }</section>`;
}
function menstab(k: Korps, n: Nederland): TemplateResult {
  const eigenen = eigenenAan().filter(
      (e) => postOpen(e) || k.mensen.some((m) => eigenMens(m) === e) || k.posten.some((x) => postSoort(x) === e),
    ),
    eigen = eigenNu(eigenen),
    l = postenVoor(k, n, st.d, eigen).filter((q) => !eigen || q.soort === eigen),
    p = doelpost(l),
    kl = eigen ?? st.d,
    g = k.gratis[st.d],
    bez = bemanning(k),
    oefent = oefenaars(k),
    waar = new Map([...bez].flatMap(([id, b]) => b.mensen.map((m) => [m.id, id] as const))),
    ploeg = k.mensen.filter((m) => m.d === st.d && eigenMens(m) === eigen),
    soorten: (Spec | undefined)[] = [undefined, ...lessenVoor(st.d, eigen).filter(solliciteert)],
    erIs = (x: Spec | undefined): boolean => !x || k.soll[st.d].some((q) => q.spec === x),
    /** Hoe een post ervoor staat, in één regel. */ kort = (l: Mens[]): string => {
      const rijdt = l.filter((x) => waar.has(x.id)).length,
        les = l.filter((x) => x.les).length,
        weg = l.filter((x) => oefent.has(x.id)).length,
        vrij = l.length - rijdt - les - weg;
      return [
        `${rijdt} op een voertuig`,
        vrij ? `${vrij} vrij` : '',
        les ? `${les} op opleiding` : '',
        weg ? `${weg} aan het oefenen` : '',
      ]
        .filter(Boolean)
        .join(', ');
    };
  return html`<div class="tabkop"><h2>Personeel</h2></div>${dienstkeuze((d) => k.gratis[d], eigenen)}${
    eigen && !l.length
      ? geenEigenPost(eigen)
      : !l.length || !p
        ? html`<p class="in2">Je hebt nog geen post van deze dienst. Open er één op de kaart.</p>`
        : html`
    <section class="vak los2">${klapkop('aannemen', 'Personeel aannemen', g ? `Nog ${g} gratis` : 'Specialisten wisselen elke drie uur')}${
      l.length > 1
        ? html`<div class="in2">${postveld(
            l,
            p.id,
            (id) => {
              st.post = id;
            },
            'Gaat werken op',
          )}</div>`
        : nothing
    }${soorten
      .filter((x) => isOpen('aannemen') || erIs(x))
      .map((spec) => {
        const kandidaten = k.soll[st.d].filter((s) => s.spec === spec),
          s = kandidaten[0],
          titel = spec ? OPLEIDING[spec].titel : 'Basispersoneel',
          prijs = mensPrijs(k, st.d, s ?? { id: '', naam: '', ...(spec ? { spec } : {}) }),
          beschikbaar = !spec || !!s,
          kan = beschikbaar && k.mensen.length < 300 && prijs <= k.geld && !st.bezig;
        return html`<div class="mensrij"><i class="hoofd ${kl}">${ic.mens}</i><span><b>${titel}</b><small>${spec ? `${OPLEIDING[spec].naam} · ${kandidaten.length} beschikbaar` : 'Basisopleiding · Altijd beschikbaar'}</small></span><button class="knop ${kan ? 'groen' : ''}" ?disabled=${!kan} aria-label="Neem ${klein(titel)} aan" @click=${() => {
          if (!spec)
            stuur(
              { d: 'aanname', dienst: st.d, id: BASIS_AANNAME, post: p.id },
              `Basispersoneel aangenomen op ${p.naam}.`,
            );
          else if (s) stuur({ d: 'aanname', dienst: st.d, id: s.id, post: p.id }, `${s.naam} werkt nu op ${p.naam}.`);
        }}>${prijs ? euro(prijs) : 'Gratis'}</button></div>`;
      })}${
      !isOpen('aannemen') && soorten.some((x) => !erIs(x))
        ? html`<p class="in2 klein">Nu niet beschikbaar: ${soorten
            .filter((x) => !erIs(x))
            .map((x) => klein(OPLEIDING[x!].titel))
            .join(', ')}.</p>`
        : nothing
    }</section>
    ${specialisten(k, p)}<section class="vak los2">${klapkop('indienst', 'Opleidingen in dienst', mensen(ploeg.length))}${(
      [undefined, ...lessenVoor(st.d, eigen)] as (Spec | undefined)[]
    ).map((s) => {
      const aantal = ploeg.filter((m) => (s ? m.spec.includes(s) : !m.spec.length)).length;
      // Dicht zie je alleen wat je echt in dienst hebt.
      if (!aantal && !isOpen('indienst')) return nothing;
      return html`<div class="mensrij"><i class="hoofd ${kl}">${ic.school}</i><span><b>${s ? OPLEIDING[s].titel : 'Basisopleiding'}</b><small>${s ? OPLEIDING[s].naam : 'Geen specialisatie'}</small></span><b>${aantal}</b></div>`;
    })}</section>
    ${l.map((q) => {
      const m = k.mensen.filter((x) => x.post === q.id);
      return html`<section class="vak los2">${klapkop(`mensen-${q.id}`, q.naam, mensen(m.length), true, `d ${postKlas(q)}`)}${
        m.length && !isOpen(`mensen-${q.id}`, true)
          ? html`<p class="in2">${kort(m)}.</p>`
          : m.length
            ? m.map(
                (x) =>
                  html`<button class="mensrij" @click=${klik(() => {
                    st.mens = x.id;
                    st.fout = '';
                  })}><i class="hoofd ${kl}">${x.naam[0]}</i><span><b>${x.naam}</b><small>${x.les ? `Op opleiding, ${klaarOm(x.les.klaar)}` : html`${waar.has(x.id) ? `Rijdt op ${waar.get(x.id)}` : oefent.has(x.id) ? `Oefent met ${oefent.get(x.id)!.id}` : 'Vrij'}, ${rangNaam(x).toLowerCase()} ${specs(x)}`}</small></span>${ic.verder}</button>`,
              )
            : html`<p class="in2">Hier werkt nog niemand.</p>`
      }</section>`;
    })}`
  }`;
}
/** `4 tot 6 mensen`, `2 mensen` of `Eén persoon`. */
const ploegTekst = (x: { bemand: number; plek: number }, type?: Uitvoering): string => {
  const wie = tePaard(type) ? 'ruiters' : 'mensen';
  return x.plek > x.bemand ? `${x.bemand} tot ${x.plek} ${wie}` : x.bemand === 1 ? 'Eén persoon' : `${x.bemand} ${wie}`;
};
/** De plekken op een voertuig. Tik op een plek om te kiezen wie er rijdt. */
function plekken(k: Korps, w: Wagen, bez: Map<string, Bezet>): TemplateResult {
  const x = eisVan(w),
    zit = zitOp(k, w, bez),
    kies = (nu: string) =>
      klik(() => {
        st.zit = w.id;
        st.zitNu = nu;
        st.wagen = st.mens = st.fout = st.goed = '';
      });
  return html`<div class="plekken">${zit.map((m) => html`<button class="plek" data-sleepmens=${m.id} data-naam=${m.naam} ?disabled=${!!w.oefen} aria-label="${m.naam} rijdt op ${w.id}, tik om te wijzigen" @click=${kies(m.id)}><i class="hoofd ${mensKlas(m)}">${m.naam[0]}</i><span>${m.naam}<small>${w.oefen ? 'Oefent nog' : m.wagen === w.id ? 'Vaste plek' : 'Vanzelf'}${m.spec.length ? `, ${m.spec.map((s) => klein(OPLEIDING[s].titel)).join(', ')}` : ''}</small></span></button>`)}${Array.from({ length: w.oefen ? 0 : Math.max(0, x.bemand - zit.length) }, () => html`<button class="plek leeg" @click=${kies('')}><i class="hoofd">${ic.plus}</i><span>Vrije plek<small>Kies iemand</small></span></button>`)}${Array.from({ length: w.oefen ? 0 : Math.max(0, x.plek - Math.max(x.bemand, zit.length)) }, () => html`<button class="plek leeg extra" @click=${kies('')}><i class="hoofd">${ic.plus}</i><span>Extra plek<small>Hoeft niet</small></span></button>`)}</div>`;
}
/** Slepen in de indeling: dezelfde regels als tikken, en de reden staat erbij als iets niet kan. */
const sleepregie = {
  keur: (wat: Gepakt, doel: Sleepdoel): Keuring => {
    const k = korpsNu();
    if (!k || !nl || st.bezig) return null;
    const r = sleepActie(k, nl, wat, doel);
    return r && ('fout' in r ? { kan: false, tekst: r.fout } : { kan: true, tekst: r.kort });
  },
  los: (wat: Gepakt, doel: Sleepdoel): void => {
    const k = korpsNu(),
      r = k && nl && !st.bezig ? sleepActie(k, nl, wat, doel) : null;
    if (!r) return;
    if (!('fout' in r)) return void stuur(r.a, r.goed);
    st.fout = r.fout;
    st.goed = '';
    ververs();
  },
};
function indeeltab(k: Korps, n: Nederland): TemplateResult {
  zetSlepen(sleepregie);
  const eigenen = eigenenAan().filter((e) => kent(k, e) || postOpen(e)),
    eigen = eigenNu(eigenen),
    l = postenVoor(k, n, st.d, eigen),
    bez = bemanning(k),
    rijdt = new Set(k.wagens.flatMap((w) => zitOp(k, w, bez).map((m) => m.id)));
  return html`<div class="tabkop"><h2>Indeling</h2></div>${dienstkeuze(() => 0, eigenen)}<p class="in2">Kies zelf wie waar rijdt en op welke post een voertuig staat. Doe je niets, dan verdeelt het spel je mensen. Verplaats je een voertuig, dan verhuist de bemanning mee.</p><p class="in2 klein">Sleep iemand naar een plek, een ander voertuig of een andere post. Een voertuig sleep je naar een andere post. Op een telefoon houd je eerst even vast. Tikken kan ook.</p>${eigen && !l.length ? geenEigenPost(eigen) : nothing}
    ${l.map((p) => {
      const hier = k.wagens.filter((x) => x.post === p.id),
        w = hier.filter((x) => eigenType(x.type) === eigen),
        los = k.mensen.filter((m) => m.post === p.id && !rijdt.has(m.id));
      return html`<section class="vak los2" data-opost=${p.id}><h2 class="d ${postKlas(p)}">${p.naam}<span>${p.plaats}</span></h2>
      ${w.map((x) => {
        const b = bez.get(x.id)!,
          mag = k.posten
            .map((q) => n.opPost.get(q)!)
            .filter((q) => q.id === x.post || (magOp(x, q.soort) && kanLanden(k, x, q.id) && !postVol(k, q)));
        return html`<div class="indeel" data-owagen=${x.id}><div class="wagenkop" data-sleepwagen=${x.id} data-naam=${x.id}>${tekening(x.rol, x.type)}<span><b>${x.id}</b> ${wagenNaam(x)}${x.hang ? ` met ${klein(HANG[x.hang].naam)}` : ''}<small class=${b.mist ? 'mist' : 'klaar'}>${b.mist || klaarTekst(x)}</small></span>${
          mag.length > 1
            ? html`<label>Staat op<select .value=${live(x.post)} ?disabled=${st.bezig} @change=${(e: Event) => {
                const q = (e.target as HTMLSelectElement).value;
                void stuur({ d: 'zet', wat: 'wagen', id: x.id, post: q }, `${x.id} staat voortaan op ${postNaam(q)}.`);
              }}>${mag.map((q) => html`<option value=${q.id} ?selected=${q.id === x.post}>${q.naam}, ${q.plaats}</option>`)}</select></label>`
            : nothing
        }</div>${plekken(k, x, bez)}${mistLes(x, b) ? html`<div class="actierij">${leidknop(k, x, b)}</div>` : nothing}</div>`;
      })}${w.length ? nothing : html`<p class="in2">${hier.length ? 'Hier staat alleen de marechaussee.' : 'Hier staat nog geen voertuig.'}</p>`}
      ${
        los.length
          ? html`<h3 class="tussenkop">Niet op een voertuig</h3><div class="plekken">${los.map(
              (m) =>
                html`<button class="plek" data-sleepmens=${m.id} data-naam=${m.naam} @click=${klik(() => {
                  st.mens = m.id;
                  st.fout = '';
                })}><i class="hoofd ${mensKlas(m)}">${m.naam[0]}</i><span>${m.naam}<small>${m.les ? `Op opleiding, ${klaarOm(m.les.klaar)}` : m.wagen === '-' ? 'Op reserve' : 'Vrij'}</small></span></button>`,
            )}</div>`
          : nothing
      }</section>`;
    })}
    <div class="actierij los"><button class="knop" @click=${klik(() => naarTab('kaart'))}>${l.length > 1 ? 'Open nog een post' : l.length ? 'Open een tweede post, dan kun je voertuigen verplaatsen' : 'Open een post'}</button><button class="knop" @click=${klik(() => naarTab('mensen'))}>Neem mensen aan</button></div>`;
}
/** Kiezen wie er op een plek komt. Rijdt die persoon al ergens, dan wisselen de twee. */
function zitvenster(k: Korps, w: Wagen): TemplateResult {
  const x = eisVan(w),
    bez = bemanning(k),
    op = zitOp(k, w, bez),
    nu = op.find((m) => m.id === st.zitNu),
    ander = op.filter((m) => m !== nu),
    oefent = oefenaars(k),
    kan = (m: Mens) => !x.spec || m.spec.includes(x.spec),
    nodig = !!x.spec && x.met - ander.filter(kan).length >= x.bemand - ander.length,
    waar = new Map(k.wagens.flatMap((q) => zitOp(k, q, bez).map((m) => [m.id, q.id] as const)));
  const doe = (a: KorpsActie, t: string) => () =>
      void stuur(a, t).then((ok) => {
        if (ok) {
          st.zit = st.zitNu = '';
          ververs();
        }
      }),
    rang = (m: Mens): number => (nodig && !kan(m) ? 8 : 0) + (waar.has(m.id) ? 4 : 0) + (m.post === w.post ? 0 : 1),
    l = k.mensen
      .filter(
        (m) =>
          m.d === ROLDIENST[w.rol] && magWerken(m, postSoort(w.post)) && !op.includes(m) && !m.les && !oefent.has(m.id),
      )
      .sort((a, b) => rang(a) - rang(b) || a.naam.localeCompare(b.naam));
  return html`${st.fout ? html`<p class="fout" role="alert">${st.fout}</p>` : nothing}${nu ? html`<p>Hier zit nu ${nu.naam}. Kies wie de plek overneemt.</p><div class="opdrachten"><button class="knop" ?disabled=${st.bezig} @click=${doe({ d: 'plaats', id: nu.id, wagen: '-' }, `${nu.naam} staat op reserve.`)}>Zet op reserve</button>${nu.wagen === w.id ? html`<button class="knop" ?disabled=${st.bezig} @click=${doe({ d: 'plaats', id: nu.id, wagen: '' }, `Het spel kiest weer waar ${nu.naam} rijdt.`)}>Laat het spel kiezen</button>` : html`<button class="knop" ?disabled=${st.bezig} @click=${doe({ d: 'plaats', id: nu.id, wagen: w.id }, `${nu.naam} rijdt voortaan vast op ${w.id}.`)}>Maak dit een vaste plek</button>`}</div>` : html`<p>Kies wie hier gaat rijden.</p>`}${nodig ? html`<p class="klein">Op deze plek is de opleiding ${klein(OPLEIDING[x.spec!].naam)} nodig.</p>` : nothing}
    <div class="kieslijst">${l.map((m) => html`<button class="mensrij" ?disabled=${st.bezig || (nodig && !kan(m))} @click=${doe({ d: 'plaats', id: m.id, wagen: w.id, ...(nu ? { voor: nu.id } : {}) }, `${m.naam} rijdt nu op ${w.id}.`)}><i class="hoofd ${mensKlas(m)}">${m.naam[0]}</i><span><b>${m.naam}</b><small>${waar.has(m.id) ? `${nu ? 'Wisselt met' : 'Komt van'} ${waar.get(m.id)}` : m.wagen === '-' ? 'Op reserve' : 'Vrij'}${m.post === w.post ? '' : `, ${postNaam(m.post)}`} ${specs(m)}</small></span>${ic.verder}</button>`)}${l.length ? nothing : html`<p>Er is niemand anders van deze dienst. Neem eerst iemand aan.</p>`}</div>`;
}
/** `2` of `1,5`, uit een percentage. */
const maal = (procent: number): string => (procent / 100).toLocaleString('nl-NL');
/** Waar deze dienst leert: het eigen centrum, een landelijke school, of nog nergens. */
function centrum(k: Korps, n: Nederland): TemplateResult {
  const d = st.d,
    waar = lesplek(k, d),
    p = plus(),
    lokalen = schoolLokalen(k, d),
    kost = lokalen ? lokaalPrijs() : schoolPrijs(d),
    vol = lokalen >= schoolMaximum(),
    kaartknop = plus().kaartAan
      ? html`<button class="knop" @click=${() => toonSchool(k, n, d)}>${ic.kaart} Toon op de kaart</button>`
      : nothing;
  return html`<section class="vak"><h2>Opleidingscentrum ${DIENST[d].toLowerCase()}<span>${lokalen ? 'Van jou' : 'Niet gekocht'}</span></h2>
    ${
      lokalen
        ? html`<div class="doerij"><span>Leslokalen</span><em>${lokalen} van ${schoolMaximum()}</em></div><div class="doerij"><span>Opleidingsplaatsen bezet</span><em>${schoolBezet(k, d)} van ${waar!.plekken}</em></div>`
        : waar
          ? html`<p class="in2">Zonder eigen centrum leren je mensen bij ${schoolVoor(k, n, d).naam}. Dat kost ${maal(p.externPrijs)} keer zoveel en duurt ${maal(p.externTijd)} keer zo lang.</p><div class="doerij"><span>Nu op deze school</span><em>${schoolBezet(k, d, true)} van ${waar.plekken}</em></div>`
          : html`<p class="in2">Koop eerst een eigen centrum. Daarna kun je mensen opleiden.</p>`
    }
    <div class="actierij centrumknoppen">${
      lokalen && vol
        ? nothing
        : html`<button class="knop groen" ?disabled=${st.bezig || k.geld < kost} @click=${() =>
            lokalen
              ? stuur({ d: 'schooluitbreid', dienst: d }, 'Leslokaal toegevoegd.')
              : stuur(
                  { d: 'school', dienst: d },
                  'Opleidingscentrum gekocht.',
                )}>${lokalen ? 'Extra leslokaal' : 'Koop een eigen centrum'}<b>${euro(kost)}</b></button>`
    }${kaartknop}</div>
    ${lokalen && vol ? nothing : html`<p class="in2 klein">${lokalen ? `Een leslokaal geeft ${lokaalCapaciteit()} plaatsen erbij.` : `Je begint met ${lokaalCapaciteit()} plaatsen. De opleiding zelf betaal je per persoon.`}${k.geld < kost ? ` Je komt nog ${euro(kost - k.geld)} tekort.` : ''}</p>`}</section>`;
}
/** Het voertuig dat bij een opleiding staat. */
const voorWat = (s: Spec, d: Dienst): [Rol, Uitvoering?] =>
  s === 'ic'
    ? ['AMB', 'IC']
    : s === 'groot'
      ? ['AMB', 'GB']
      : OPLEIDING[s].zelf
        ? [UITVOERING[OPLEIDING[s].zelf].rol, OPLEIDING[s].zelf]
        : [OPLEIDING[s].alle ? ({ po: 'NH', br: 'TS', am: 'AMB' } as const)[d] : OPLEIDING[s].voor];
/** Waar een opleiding goed voor is. */
const lesTekst = (s: Spec): string => {
  const p = plus();
  if (s === 'rij') return `Je voertuig is ${p.rijSnel}% sneller ter plaatse.`;
  if (s === 'praat') return `${p.praatMin}% minder kans dat een melding uit de hand loopt.`;
  if (s === 'rea') return `Een patiënt is ${p.reaSnel}% sneller stabiel.`;
  if (s === 'groot')
    return `Nodig voor: ${(['GB', 'GG'] as const).map((type) => klein(wagenNaam({ rol: UITVOERING[type].rol, type }))).join(' en ')}.`;
  const eigen = OPLEIDING[s].zelf && UITVOERINGEN.filter((u) => UITVOERING[u].spec === s && !UITVOERING[u].bak);
  if (eigen)
    return `Nodig voor: ${eigen
      .map((type) => klein(wagenNaam({ rol: UITVOERING[type].rol, type })))
      .join(', ')
      .replace(/, ([^,]*)$/, ' en $1')}.`;
  return `Nodig voor: ${s === 'drone' ? 'je eigen drone' : klein(wagenNaam({ rol: voorWat(s, 'am')[0], type: voorWat(s, 'am')[1] }))}.`;
};
/** Wat een opleiding eerst vraagt, in één regel. */
const eisTekst = (s: Spec, km: boolean): string => {
  const e = lesEis(s),
    d = isVoor(s, st.d) ? st.d : OPLEIDING[s].d,
    bij = zetEigen(OPLEIDING[s].bij),
    l = [
      e.les ? klein(OPLEIDING[e.les].naam) : '',
      e.rang
        ? `de rang ${rangHeet({ d, ...bij }, e.rang).toLowerCase()}${km && d === 'po' && pastBij(s, 'km') ? ` of ${rangHeet({ d, km }, e.rang).toLowerCase()}` : ''}`
        : '',
    ].filter(Boolean);
  return l.length ? ` Eerst ${l.join(' en ')}.` : '';
};
/** Wat iemand nog mist, met zijn rang erbij als het daarom gaat. */
const nogTekst = (m: Mens, s: Spec): string => {
  const t = lesMist(m, s);
  return t && rang(m) < lesEis(s).rang ? `${t}. Nu ${rangNaam(m).toLowerCase()}` : t;
};
/** Waarom er niemand meer bij kan, of leeg. */
const lesVol = (w: Lesplek | null, n: number): string =>
  !w || n <= w.vrij
    ? ''
    : w.vrij
      ? `Er ${w.vrij === 1 ? 'is nog 1 plaats' : `zijn nog ${w.vrij} plaatsen`} vrij.`
      : w.extern
        ? `Er leren al ${mensen(w.plekken)} extern. Wacht tot er iemand klaar is, of koop een eigen centrum.`
        : 'Alle opleidingsplaatsen zijn bezet.';
/** Doet de politie niet mee en de marechaussee wel, dan staat hier de marechaussee. */
const lesNaam = (d: Dienst): string => {
  const l = eigenenAan().filter((e) => EIGEN[e].d === d);
  return dienstAan(d) ? DIENST[d] : l.length === 1 ? EIGEN[l[0]].naam : 'Overige diensten';
};
function lestab(k: Korps, n: Nederland): TemplateResult {
  const eigen = k.mensen.filter((m) => m.d === st.d && dienstAan(mensDienst(m))),
    onder = kentEigen(k).filter((e) => EIGEN[e].d === st.d),
    oefent = oefenaars(k),
    ploegen = k.wagens.filter((w) => w.oefen && ROLDIENST[w.rol] === st.d && dienstAan(dienstBij(w))),
    waar = lesplek(k, st.d),
    extern = !!waar?.extern;
  return html`<div class="tabkop"><h2>Opleiding</h2></div>${dienstkeuze(() => 0, [], DIENSTEN.filter(schoolAan), lesNaam)}${centrum(k, n)}<p class="in2">De tijd loopt door als je het spel sluit. Wie leert, rijdt zolang niet mee. Een bericht als het klaar is, zet je aan bij Overzicht, onder Instellingen.</p>
    <section class="vak"><h2>Nu op opleiding</h2>
      ${
        eigen.some((m) => m.les)
          ? eigen
              .filter((m) => m.les)
              .sort((a, b) => a.les!.klaar - b.les!.klaar)
              .map(
                (m) =>
                  html`<div class="doerij"><span><b>${m.naam}</b><small>${OPLEIDING[m.les!.spec].naam}, bij ${m.les!.extern ? m.les!.school : 'je eigen centrum'}</small></span><em>${klaarOm(m.les!.klaar)}</em>${metCredits(k, { d: 'les', id: m.id }, `De opleiding van ${m.naam} is dan meteen klaar`, `${m.naam} is klaar met de opleiding.`, 'Maak af')}</div>`,
              )
          : html`<p class="in2">Er is nu niemand op opleiding.</p>`
      }
    </section>
    ${ploegen.length ? html`<section class="vak"><h2>Nu aan het oefenen</h2>${ploegen.map((w) => html`<div class="doerij"><span><b>${w.id}</b><small>${wagenNaam(w)}, met ${mensen(w.oefen!.wie.length)}</small></span><em>${klaarOm(w.oefen!.klaar)}</em>${metCredits(k, { d: 'oefen', id: w.id }, `De oefening van ${w.id} is dan meteen klaar`, `${w.id} is klaar met oefenen.`, 'Maak af')}</div>`)}</section>` : nothing}
    ${[
      ...new Set([
        ...(dienstAan(st.d) ? lessenVoor(st.d) : []),
        ...onder.flatMap((e) => lessenVoor(st.d, e).filter((x) => !dienstAan(st.d) || OPLEIDING[x].bij === e)),
      ]),
    ]
      .filter((x) => x !== 'drone' || heeft('drone'))
      .map((x) => {
        const o = OPLEIDING[x],
          aan = st.spec === x,
          zonderles = eigen.filter(
            (m) => pastBij(x, eigenMens(m)) && !m.les && !oefent.has(m.id) && !m.spec.includes(x),
          ),
          kan = zonderles.filter((m) => !lesMist(m, x)),
          niet = zonderles.filter((m) => lesMist(m, x)),
          al = eigen.filter((m) => m.spec.includes(x)).length,
          gek = kan.filter((m) => st.lessen.has(m.id)),
          per = lesPrijs(x, undefined, extern),
          prijs = per * gek.length,
          vol = lesVol(waar, gek.length || 1);
        return html`<section class="vak les ${aan ? 'open' : ''}"><div class="lesrij">${tekening(...voorWat(x, st.d))}<span><b>${o.naam}</b><small>${lesTekst(x)} Duurt ${duur(lesDuur(x, undefined, extern))}.${eisTekst(
          x,
          eigen.some((m) => m.km),
        )}${al ? ` ${mensen(al)} ${al === 1 ? 'kan' : 'kunnen'} dit al.` : ''}</small></span>${
          waar
            ? html`<button class="knop ${aan ? '' : 'groen'}" ?disabled=${!zonderles.length} aria-expanded=${aan} aria-label="${o.naam}, ${per ? `${euro(per)} per persoon` : 'gratis'}" @click=${klik(
                () => {
                  st.spec = aan ? '' : x;
                  st.lessen.clear();
                  st.fout = st.goed = '';
                },
              )}>${aan ? 'Sluit' : per ? euro(per) : 'Gratis'}</button>`
            : html`<em class="slot">${euro(per)} per persoon</em>`
        }</div>
      ${
        aan
          ? html`<div class="leskeus">${kan.map(
              (m) =>
                html`<label class="vink"><input type="checkbox" .checked=${live(st.lessen.has(m.id))} @change=${klik(
                  () => {
                    if (st.lessen.has(m.id)) st.lessen.delete(m.id);
                    else st.lessen.add(m.id);
                  },
                )} /><span>${m.naam}<small>${postNaam(m.post)} ${specs(m)}</small></span></label>`,
            )}${niet.length ? html`<details class="nogniet" ?open=${!kan.length}><summary>${mensen(niet.length)} ${niet.length === 1 ? 'kan' : 'kunnen'} dit nog niet volgen</summary>${niet.map((m) => html`<div class="doerij"><span>${m.naam}<small>${nogTekst(m, x)}.</small></span></div>`)}</details>` : nothing}${
              kan.length
                ? html`<button class="knop groen groot" ?disabled=${!gek.length || st.bezig || prijs > k.geld || !!vol} @click=${() => {
                    const ids = gek.map((m) => m.id);
                    void stuur({ d: 'les', ids, spec: x }, `${mensen(ids.length)} op weg naar de opleiding.`).then(
                      (ok) => {
                        if (ok) {
                          st.spec = '';
                          st.lessen.clear();
                          ververs();
                        }
                      },
                    );
                  }}>${gek.length ? `Stuur ${mensen(gek.length)}, ${euro(prijs)}` : 'Kies wie er gaat'}</button>`
                : nothing
            }${vol && kan.length ? html`<p class="klein">${vol}</p>` : nothing}${prijs > k.geld ? html`<p class="klein">Je hebt nog ${euro(prijs - k.geld)} te weinig.</p>` : nothing}</div>`
          : nothing
      }</section>`;
      })}`;
}
/** Iemand opleiden voor een voertuig dat nog niet kan rijden. */
function leidvenster(k: Korps, n: Nederland, w: Wagen): TemplateResult {
  const bez = bemanning(k),
    s = mistLes(w, bez.get(w.id)),
    d = ROLDIENST[w.rol],
    terug = html`<button class="knop" @click=${klik(() => {
      st.leid = '';
      st.wagen = w.id;
      st.fout = st.goed = '';
    })}>${ic.terug} Terug naar ${w.id}</button>`;
  if (!s) return html`${melding()}<p>${w.id} mist nu geen opleiding meer.</p><div class="opdrachten">${terug}</div>`;
  const waar = lesplek(k, d),
    extern = !!waar?.extern,
    prijs = lesPrijs(s, undefined, extern),
    leert = k.mensen.filter((m) => m.les?.spec === s && m.post === w.post),
    x = eisVan(w),
    genoeg = leert.length + zitOp(k, w, bez).filter((m) => m.spec.includes(s) && !m.les).length >= x.met && !st.nogEen,
    vol = lesVol(waar, 1),
    rijdt = new Set([...bez.values()].flatMap((b) => b.mensen)),
    oefent = oefenaars(k),
    rij = (m: Mens): number => (lesMist(m, s) ? 4 : 0) + (m.post === w.post ? 0 : 2) + (rijdt.has(m) ? 1 : 0),
    l = k.mensen
      .filter((m) => m.d === d && magWerken(m, postSoort(w.post)) && !m.les && !oefent.has(m.id) && !m.spec.includes(s))
      .sort((a, b) => rij(a) - rij(b) || a.naam.localeCompare(b.naam)),
    stil = new Map(l.slice(0, 30).map((m) => [m, zonder(k, m, bez)])),
    // Wie gemist kan worden, staat bovenaan.
    volg = [...l].sort((a, b) => rij(a) - rij(b) || (stil.get(a)?.mist.length ?? 9) - (stil.get(b)?.mist.length ?? 9)),
    toon = st.alle ? volg : volg.slice(0, 6),
    al = k.mensen.filter(
      (m) =>
        m.d === d &&
        magWerken(m, postSoort(w.post)) &&
        !m.les &&
        !oefent.has(m.id) &&
        m.spec.includes(s) &&
        !zitOp(k, w, bez).includes(m),
    ),
    mist = (m: Mens): string => {
      const { op, mist } = stil.get(m) ?? zonder(k, m, bez),
        plek = m.post === w.post ? '' : ` Verhuist van ${postNaam(m.post)}.`;
      return `${
        !op
          ? 'Rijdt nu nergens op.'
          : mist.length
            ? `${mist.map((x) => `${x.id}, ${klein(wagenNaam(x))},`).join(' en ')} staat dan stil.`
            : `Rijdt op ${op.id}. Dat blijft rijden.`
      }${plek}`;
    };
  if (genoeg)
    return html`${melding()}${leert.map((m) => html`<div class="doerij"><span><b>${m.naam}</b><small>Leert ${klein(OPLEIDING[s].naam)}</small></span><em>${klaarOm(m.les!.klaar)}</em></div>`)}<p>Daarna heeft ${w.id} iedereen met de juiste opleiding.</p><div class="opdrachten">${terug}<button class="knop" @click=${klik(
      () => {
        st.nogEen = true;
        st.goed = '';
      },
    )}>Leid nog iemand op</button></div>`;
  return html`${melding()}<p>${w.id} mist iemand met de opleiding <b>${klein(OPLEIDING[s].naam)}</b>. Wie je kiest, rijdt daarna vast op ${w.id}.</p>
    ${
      al.length
        ? html`<h3>Kan dit al</h3><div class="kieslijst">${al.slice(0, 3).map((m) => html`<button class="mensrij" ?disabled=${st.bezig} @click=${() => stuur({ d: 'plaats', id: m.id, wagen: w.id }, `${m.naam} rijdt nu op ${w.id}.`)}><i class="hoofd ${mensKlas(m)}">${m.naam[0]}</i><span><b>${m.naam}</b><small>${mist(m)} Zet op ${w.id}.</small></span>${ic.verder}</button>`)}</div><h3>Of leid iemand op</h3>`
        : nothing
    }
    <div class="leidkop"><span>Kost<b>${prijs ? euro(prijs) : 'Niets'}</b></span><span>Duurt<b>${duur(lesDuur(s, undefined, extern))}</b></span><span>Waar<b>${extern ? schoolVoor(k, n, d).naam : 'Eigen centrum'}</b></span></div>
    ${leert.map((m) => html`<p class="goed">${m.naam} leert dit al, ${klaarOm(m.les!.klaar)}.</p>`)}
    ${waar ? nothing : html`<p>Koop eerst een eigen opleidingscentrum.</p>`}${vol ? html`<p>${vol}</p>` : nothing}${waar && prijs > k.geld ? html`<p>Je hebt nog ${euro(prijs - k.geld)} te weinig.</p>` : nothing}
    <div class="kieslijst">${toon.map((m) => {
      const nog = lesMist(m, s);
      return html`<button class="mensrij" ?disabled=${st.bezig || !!nog || !waar || !!vol || prijs > k.geld} @click=${() => stuur({ d: 'les', ids: [m.id], spec: s, wagen: w.id }, `${m.naam} is op weg naar de opleiding.`)}><i class="hoofd ${mensKlas(m)}">${m.naam[0]}</i><span><b>${m.naam}</b><small>${nog ? `${nogTekst(m, s)}.` : mist(m)}</small></span>${nog ? nothing : ic.verder}</button>`;
    })}${l.length ? nothing : html`<p>Er is niemand die dit nog kan leren. Neem eerst iemand aan.</p>`}</div>
    <div class="opdrachten">${
      l.length > toon.length
        ? html`<button class="knop" @click=${klik(() => {
            st.alle = true;
          })}>Toon alle ${l.length}</button>`
        : nothing
    }${terug}</div>`;
}
/** Knop bij een voertuig dat iemand met een opleiding mist. */
const leidknop = (k: Korps, w: Wagen, b: Bezet): TemplateResult | typeof nothing =>
  plus().leidAan && mistLes(w, b) && k.mensen.some((m) => m.d === ROLDIENST[w.rol] && magWerken(m, postSoort(w.post)))
    ? html`<button class="knop groen" @click=${klik(() => {
        st.leid = w.id;
        st.wagen = '';
        st.alle = st.nogEen = false;
        st.fout = st.goed = '';
      })}>${ic.school} Leid iemand op</button>`
    : nothing;

/* ---------- Vensters ---------- */
function dialoog(k: Korps, n: Nederland): TemplateResult | typeof nothing {
  const dicht = () => {
      st.wagen = st.mens = st.zit = st.zitNu = st.zeker = st.leid = st.roep = '';
      st.alle = st.nogEen = false;
      st.fout = '';
    },
    zeker = (tekst: string, knop: string, a: KorpsActie, goed: string) =>
      html`<p>${tekst}</p>${st.fout ? html`<p class="fout" role="alert">${st.fout}</p>` : nothing}<div class="opdrachten"><button class="knop rood" ?disabled=${st.bezig} @click=${() =>
        void stuur(a, goed).then((ok) => {
          if (ok) {
            dicht();
            ververs();
          }
        })}>${knop}</button><button class="knop" @click=${klik(() => {
        st.zeker = '';
      })}>Toch niet</button></div>`;
  if (creditsOpen()) return creditvenster();
  if (voorstelOpen()) return venster(voorstelTitel(), sluitVoorstel, voorstelbewerken());
  if (st.zeker === 'opnieuw')
    return venster(
      'Opnieuw beginnen',
      dicht,
      zeker(
        'Je posten, voertuigen, mensen en geld gaan verloren. Daarna kies je weer een meldkamer en een basis. Je account en cijfers blijven bestaan.',
        'Begin opnieuw',
        { d: 'opnieuw' },
        '',
      ),
    );
  if (st.zeker === 'sluit' && st.kies?.w === 'post') {
    const p = n.opPost.get(st.kies.id)!;
    return venster(
      `Sluit ${p.naam}`,
      dicht,
      zeker(
        `Je krijgt er geen geld voor terug.${k.bouw?.[p.id] ? ' Ook wat je erbij bouwde, is dan weg.' : ''}`,
        'Sluit deze post',
        { d: 'sluit', id: p.id },
        'De post is gesloten.',
      ),
    );
  }
  const z = st.zit ? k.wagens.find((x) => x.id === st.zit) : undefined;
  if (z) return venster(`${z.id}, ${klein(wagenNaam(z))}`, dicht, zitvenster(k, z));
  const w = st.wagen ? k.wagens.find((x) => x.id === st.wagen) : undefined,
    m = st.mens ? k.mensen.find((x) => x.id === st.mens) : undefined;
  const leid = st.leid ? k.wagens.find((x) => x.id === st.leid) : undefined;
  if (leid) return venster(`${leid.id}: leid iemand op`, dicht, leidvenster(k, n, leid));
  if (w)
    return venster(
      w.id,
      dicht,
      st.zeker === 'verkoop'
        ? zeker(
            inruil(w)
              ? `Je krijgt er ${euro(inruil(w))} voor terug.`
              : 'Dit voertuig kreeg je gratis. Je krijgt er niets voor terug.',
            'Verkoop',
            { d: 'verkoop', id: w.id },
            `${w.id} is verkocht.`,
          )
        : wagenvenster(k, n, w),
    );
  if (m)
    return venster(
      m.naam,
      dicht,
      st.zeker === 'ontsla'
        ? zeker(
            'Deze persoon gaat weg en komt niet terug.',
            'Neem afscheid',
            { d: 'ontsla', id: m.id },
            `${m.naam} werkt hier niet meer.`,
          )
        : mensvenster(k, n, m),
    );
  return nothing;
}
/** Wanneer een voertuig rijdt. De vaste keuzes zijn de gewone diensten. */
const DIENSTTIJD: [string, [number, number] | null][] = [
  ['Hele dag', null],
  ['Dag, 7:00 tot 19:00', [7, 19]],
  ['Avond, 15:00 tot 23:00', [15, 23]],
  ['Nacht, 19:00 tot 7:00', [19, 7]],
];
export const urenTekst = (u?: [number, number]): string => (u ? `van ${u[0]}:00 tot ${u[1]}:00` : 'de hele dag');
const klaarTekst = (w: Wagen): string => (w.uren ? `Rijdt ${urenTekst(w.uren)}` : 'Klaar om te rijden');
function diensttijd(w: Wagen): TemplateResult {
  const nu = JSON.stringify(w.uren ?? null),
    eigen = !!w.uren && !DIENSTTIJD.some(([, u]) => JSON.stringify(u) === nu),
    kies = (u: [number, number] | null): void => {
      void stuur({ d: 'uren', id: w.id, uren: u }, `${w.id} rijdt nu ${urenTekst(u ?? undefined)}.`);
    },
    uur = (n: 0 | 1, naam: string): TemplateResult =>
      html`<label class="naamveld">${naam}<select .value=${live(String(w.uren![n]))} ?disabled=${st.bezig} @change=${(
        e: Event,
      ) => {
        const u: [number, number] = [...w.uren!];
        u[n] = Number((e.target as HTMLSelectElement).value);
        kies(u);
      }}>${Array.from({ length: 24 }, (_, i) => i + n).map((i) => html`<option value=${i} ?selected=${i === w.uren![n]}>${i}:00</option>`)}</select></label>`;
  return html`<label class="naamveld">Rijdt<select .value=${live(eigen ? 'eigen' : nu)} ?disabled=${st.bezig} @change=${(
    e: Event,
  ) => {
    const v = (e.target as HTMLSelectElement).value;
    kies(v === 'eigen' ? [8, 18] : (JSON.parse(v) as [number, number] | null));
  }}>${DIENSTTIJD.map(([naam, u]) => html`<option value=${JSON.stringify(u)} ?selected=${!eigen && JSON.stringify(u) === nu}>${naam}</option>`)}<option value="eigen" ?selected=${eigen}>Zelf kiezen</option></select></label>${eigen ? html`<div class="tweevelden">${uur(0, 'Van')}${uur(1, 'Tot')}</div>` : nothing}`;
}
/** Een eigen roepnummer voor dit voertuig. */
function naamblok(w: Wagen): TemplateResult | typeof nothing {
  if (!plus().naamAan) return nothing;
  const nieuw = (st.roep || w.id).trim();
  return html`<form class="naamveld roepveld" @submit=${(e: Event) => {
    e.preventDefault();
    void stuur({ d: 'noem', id: w.id, naam: nieuw }, `Dit voertuig heet nu ${nieuw}.`).then((ok) => {
      if (!ok) return;
      st.wagen = nieuw;
      st.roep = '';
      ververs();
    });
  }}><label for="roepnummer">Roepnummer</label><div class="roeprij"><input id="roepnummer" maxlength="14" autocomplete="off" .value=${live(st.roep || w.id)} @input=${(
    e: Event,
  ) => {
    st.roep = (e.target as HTMLInputElement).value;
    ververs();
  }} /><button class="knop" ?disabled=${st.bezig || !nieuw || nieuw === w.id}>Bewaar</button></div><small>Met minstens één cijfer. Loopt er een dienst, dan geldt het vanaf de volgende.</small></form>`;
}
/** Kopen, verplaatsen of verkopen van een aanhanger. */
function hangblok(k: Korps, w: Wagen): TemplateResult | typeof nothing {
  const nu = Date.now();
  if (w.hang) {
    const h = w.hang,
      l = k.wagens.filter((q) => q !== w && !q.hang && q.post === w.post && kanHang(q, h));
    return html`<section class="hangblok"><h3>Aanhanger</h3><div class="hangrij heeft">${tekenHang(h)}<span><b>${HANG[h].naam}</b><small>${HANG[h].uitleg}</small></span><button class="knop" ?disabled=${st.bezig} @click=${() => stuur({ d: 'hang', id: w.id, hang: null }, `${HANG[h].naam} verkocht.`)}>Verkoop voor ${euro(hangInruil(w))}</button></div>${
      l.length
        ? html`<label class="naamveld">Hang achter een ander voertuig<select .value=${live('')} ?disabled=${st.bezig} @change=${(
            e: Event,
          ) => {
            const naar = (e.target as HTMLSelectElement).value;
            if (naar) void stuur({ d: 'hangnaar', id: w.id, naar }, `${HANG[h].naam} hangt nu achter ${naar}.`);
          }}><option value="">Blijft achter ${w.id}</option>${l.map((q) => html`<option value=${q.id}>${q.id}, ${klein(wagenNaam(q))}</option>`)}</select></label>`
        : nothing
    }</section>`;
  }
  const kan = HANGERS.filter((h) => kanHang(w, h) && plus()[`${h}Koop`]);
  if (!kan.length) return nothing;
  return html`<section class="hangblok"><h3>Aanhanger kopen</h3>${kan.map((h) => {
    const b = hangPrijs(h, nu),
      x = HANG[h],
      m = plus()[`${h}Extra`];
    return html`<div class="hangrij">${tekenHang(h)}<span><b>${x.naam}</b><small>${x.uitleg}${m ? ` ${m}% meer water.` : ''}${h === 'SA' ? ` ${plus().SASchuim.toLocaleString('nl-NL')} liter.` : ''}${x.spec ? ` Vraagt ${x.met === 1 ? 'één persoon' : `${x.met} mensen`} met de opleiding ${klein(OPLEIDING[x.spec].naam)}.` : ''}</small></span><button class="knop ${b <= k.geld ? 'groen' : ''}" ?disabled=${st.bezig || b > k.geld} aria-label="${x.naam} voor ${euro(b)}" @click=${() => stuur({ d: 'hang', id: w.id, hang: h }, `${x.naam} hangt achter ${w.id}. In een dienst die al loopt rijdt hij nog niet mee.`)}>${euro(b)}</button></div>`;
  })}</section>`;
}
/** De bakken van een haakarmvoertuig: kiezen, kopen, verplaatsen en verkopen. */
function bakblok(k: Korps, w: Wagen, bezet: Bezet): TemplateResult | typeof nothing {
  if (!isHaakarm(w)) return nothing;
  const nu = Date.now(),
    heb = bakkenVan(w),
    // Vaste volgorde, zodat een rij niet verspringt als je wisselt.
    eigen = BAKKEN.filter((b) => heb.includes(b)),
    koop = BAKKEN.filter((b) => !heb.includes(b) && plus()[`${b}Aan`]),
    ploeg = bezet.mensen.length ? bezet.mensen : (bezet.deel ?? []),
    plaatje = (b: Bak): TemplateResult => tekening(UITVOERING[b].rol, b),
    eis = (b: Bak): string => {
      const x = wagenEis(UITVOERING[b].rol, b);
      return x.spec
        ? ` Vraagt ${x.met === 1 ? 'één persoon' : `${x.met} mensen`} met de opleiding ${klein(OPLEIDING[x.spec].naam)}.`
        : '';
    };
  return html`${
    eigen.length
      ? html`<section class="hangblok bakblok"><h3>Bakken</h3><p class="klein">${plus().HAWissel && eigen.length > 1 ? 'Kies wat er standaard op staat. In een dienst kun je op de post wisselen, als de ploeg de opleiding heeft.' : 'Koop er een bak bij, dan kun je wisselen.'}</p>${eigen.map(
          (b) => {
            const op = w.type === b,
              mist = bakMist(w, b, ploeg),
              naar = k.wagens.filter((q) => q !== w && q.post === w.post && isHaakarm(q) && !bakkenVan(q).includes(b));
            return html`<div class="hangrij heeft">${plaatje(b)}<span><b>${bakNaam(b)}</b><small>${op ? 'Staat erop.' : 'Staat op de post.'}${mist ? html` <span class="mist">${mist}.</span>` : nothing}</small></span><div class="opdrachten">${op ? nothing : html`<button class="knop groen" ?disabled=${st.bezig || !!w.oefen} @click=${() => stuur({ d: 'bak', id: w.id, bak: b, wat: 'zet' }, `${UITVOERING[b].naam} staat erop. In een dienst die al loopt, wissel je bij het voertuig zelf.`)}>Zet erop</button>`}${
              vasteBak(w, b)
                ? nothing
                : html`<button class="knop" ?disabled=${st.bezig || !!w.oefen} @click=${() => stuur({ d: 'bak', id: w.id, bak: b, wat: 'verkoop' }, `${UITVOERING[b].naam} verkocht.`)}>Verkoop voor ${euro(bakInruil(w, b))}</button>${naar.map((q) => html`<button class="knop" ?disabled=${st.bezig || !!w.oefen} @click=${() => stuur({ d: 'baknaar', id: w.id, bak: b, naar: q.id }, `${UITVOERING[b].naam} hoort nu bij ${q.id}.`)}>Naar ${q.id}</button>`)}`
            }</div></div>`;
          },
        )}</section>`
      : nothing
  }${
    koop.length
      ? html`<section class="hangblok bakblok"><h3>Bak kopen</h3>${koop.map((b) => {
          const prijs = bakPrijs(b, nu),
            wacht = nogTot(k, UITVOERING[b].rol),
            water = waterTekst({ rol: UITVOERING[b].rol, type: b });
          return html`<div class="hangrij">${plaatje(b)}<span><b>${bakNaam(b)}</b><small>${BAKUITLEG[b]}${water ? ` ${water[0].toUpperCase()}${water.slice(1)}.` : ''}${eis(b)}${wacht ? ` Vrij na nog ${wacht} betaalde ${wacht === 1 ? 'melding' : 'meldingen'}.` : ''}</small></span><button class="knop ${prijs <= k.geld && !wacht ? 'groen' : ''}" ?disabled=${st.bezig || prijs > k.geld || !!wacht} aria-label="${UITVOERING[b].naam} voor ${euro(prijs)}" @click=${() => stuur({ d: 'bak', id: w.id, bak: b, wat: 'koop' }, `${UITVOERING[b].naam} hoort nu bij ${w.id}. In een dienst die al loopt, doet hij nog niet mee.`)}>${euro(prijs)}</button></div>`;
        })}</section>`
      : nothing
  }`;
}
/** Bij een losse bak gaat het alleen over de bak. */
const BAKUITLEG: Record<Bak, string> = {
  WB: 'Een grote tank met water.',
  SH: 'Veel schuim, voor een lange brand.',
  BS: UITVOERING.BS.uitleg,
  BP: UITVOERING.BP.uitleg,
  BH: UITVOERING.BH.uitleg,
  BA: UITVOERING.BA.uitleg,
  BC: UITVOERING.BC.uitleg,
  BN: UITVOERING.BN.uitleg,
  BK: UITVOERING.BK.uitleg,
  HS: UITVOERING.HS.uitleg,
};
/** Met de hele ploeg oefenen, voor ervaring. */
function oefenblok(k: Korps, w: Wagen, bez: Map<string, Bezet>): TemplateResult | typeof nothing {
  const p = plus();
  if (w.oefen)
    return html`<section class="oefenblok"><h3>Oefenen</h3><div class="doerij"><span>De ploeg krijgt er ${w.oefen.xp} ervaring voor<small>Het voertuig is ${klaarOm(
      w.oefen.klaar,
    )
      .replace('klaar om', 'weer inzetbaar om')
      .replace(
        /^nog (.*)$/,
        'over $1 weer inzetbaar',
      )}</small></span>${metCredits(k, { d: 'oefen', id: w.id }, `De oefening van ${w.id} is dan meteen klaar`, `${w.id} is klaar met oefenen.`, 'Maak af')}</div></section>`;
  const nu = Date.now(),
    nee = oefenMist(k, w, nu, bez),
    prijs = oefenPrijs(nu),
    druk = bezig(k, w);
  if (!p.oefenAan || (nee && !w.geoefend) || w.uit) return nothing;
  return html`<section class="oefenblok"><h3>Oefenen</h3><div class="doerij"><span>${duur(p.oefenMin * 60)[0].toUpperCase()}${duur(p.oefenMin * 60).slice(1)}, voor ${p.oefenXp} ervaring per persoon<small>${nee || (druk ? 'Dit voertuig is nu bezig met een melding.' : k.geld < prijs ? `Je hebt nog ${euro(prijs - k.geld)} te weinig.` : 'Het voertuig is dan niet inzetbaar.')}</small></span><button class="knop ${nee || druk ? '' : 'groen'}" ?disabled=${st.bezig || !!nee || druk || k.geld < prijs} @click=${() => {
    if (!bezig(k, w)) void stuur({ d: 'oefen', id: w.id }, `${w.id} is aan het oefenen.`);
    else ververs();
  }}>Ga oefenen${prijs ? `, ${euro(prijs)}` : ''}</button></div></section>`;
}
const reisTekst = (klaar: number): string => {
  const m = Math.max(1, Math.ceil((klaar - Date.now()) / 60_000));
  return `Onderweg, nog ${m} ${m === 1 ? 'minuut' : 'minuten'}`;
};
function wagenvenster(k: Korps, n: Nederland, w: Wagen): TemplateResult {
  const bez = bemanning(k),
    b = bez.get(w.id)!,
    l = k.posten
      .map((id) => n.opPost.get(id)!)
      .filter((p) => p.id === w.post || (magOp(w, p.soort) && kanLanden(k, w, p.id) && !postVol(k, p))),
    x = eisVan(w);
  return html`<div class="grootwagen">${tekening(w.rol, w.type)}<div><b>${breekbaar(wagenNaam(w))}</b><small class=${b.mist ? 'mist' : 'klaar'}>${w.oefen ? `Oefent, ${klaarOm(w.oefen.klaar)}` : w.reis ? reisTekst(w.reis.klaar) : b.mist || klaarTekst(w)}</small></div></div>${mistLes(w, b) ? html`<div class="leidbalk">${leidknop(k, w, b)}</div>` : nothing}${st.fout ? html`<p class="fout" role="alert">${st.fout}</p>` : nothing}<p>Hierop ${x.plek === 1 ? 'rijdt één persoon' : `rijden ${ploegTekst(x, w.type)}`}${x.spec ? `, met de opleiding ${klein(OPLEIDING[x.spec].naam)}${x.met < x.bemand ? ` voor ${x.met} van hen` : ''}` : ''}. ${w.oefen ? 'De ploeg oefent nu.' : 'Tik op een plek om te kiezen wie er rijdt.'}</p>${waterTekst(w) ? html`<p>${plus().stofAan && schuim(w) ? 'Water en schuim' : 'Water'}: ${waterTekst(w)}.</p>` : nothing}${plekken(k, w, bez)}
    ${slijtbalk(w)}${b.mist ? nothing : html`<p class="klein">Vertrekt na ongeveer ${uitrukVast({ uitruk: uitrukVan(w, b.mensen), bouw: bouwnut(k, w.post) })} seconden. Met ervaren mensen gaat het sneller${(w.slijt ?? 0) >= plus().beurtNa ? ', na onderhoud ook' : ''}.</p>`}
    ${oefenblok(k, w, bez)}
    ${l.length > 1 && !w.oefen && !w.reis ? postveld(l, w.post, (id) => void stuur({ d: 'zet', wat: 'wagen', id: w.id, post: id }, plus().verhuisAan ? `${w.id} rijdt naar ${postNaam(id)}.` : ''), 'Staat op') : html`<p>${w.reis ? 'Rijdt naar' : 'Staat op'} ${postNaam(w.post)}.</p>`}
    ${diensttijd(w)}
    ${naamblok(w)}
    ${bakblok(k, w, b)}${hangblok(k, w)}
    <div class="opdrachten"><button class="knop" ?disabled=${st.bezig || !!w.oefen} @click=${() => stuur({ d: 'uit', id: w.id, uit: !w.uit })}>${w.uit ? 'Zet weer in dienst' : 'Zet uit dienst'}</button>${
      b.mist && !w.uit && !w.oefen && !w.reis
        ? html`<button class="knop ${mistLes(w, b) ? '' : 'groen'}" @click=${() => {
            st.wagen = '';
            st.d = ROLDIENST[w.rol];
            st.eigen = eigenPost(postSoort(w.post));
            st.post = w.post;
            naarTab('mensen');
          }}>Neem mensen aan</button>`
        : nothing
    }${w.slijt ? html`<button class="knop ${w.slijt >= plus().beurtNa ? 'groen' : ''}" ?disabled=${st.bezig || k.geld < beurtPrijs(w, k)} @click=${() => stuur({ d: 'beurt', ids: [w.id] }, `${w.id} is nagekeken.`)}>Kijk na voor ${euro(beurtPrijs(w, k))}</button>` : nothing}<button class="knop" ?disabled=${!!w.oefen} @click=${klik(
      () => {
        st.zeker = 'verkoop';
      },
    )}>Verkoop</button></div>`;
}
function rijdtOp(k: Korps, m: Mens): TemplateResult {
  const bez = bemanning(k),
    nu = k.wagens.find((w) => zitOp(k, w, bez).includes(m)),
    l = k.wagens.filter((w) => ROLDIENST[w.rol] === m.d && magWerken(m, postSoort(w.post))),
    keus = m.wagen === '-' ? '-' : m.wagen && l.some((w) => w.id === m.wagen) ? m.wagen : '';
  return html`<label class="naamveld">Rijdt op<select .value=${live(keus)} ?disabled=${st.bezig} @change=${(
    e: Event,
  ) => {
    const v = (e.target as HTMLSelectElement).value;
    void stuur({ d: 'plaats', id: m.id, wagen: v });
  }}><option value="" ?selected=${!keus}>${nu && !keus ? `Het spel kiest, nu ${nu.id}` : 'Het spel kiest'}</option><option value="-" ?selected=${keus === '-'}>Reserve, niet op een voertuig</option>${l.map(
    (w) => {
      const vol = zitOp(k, w, bez).filter((q) => q !== m).length >= eisVan(w).plek;
      return html`<option value=${w.id} ?selected=${keus === w.id} ?disabled=${vol}>${w.id}, ${klein(wagenNaam(w))}${vol ? ', vol' : ''}</option>`;
    },
  )}</select></label>${l.length ? html`<p class="klein">Is een voertuig vol? Wissel dan bij Indeling.</p>` : nothing}`;
}
function mensvenster(k: Korps, n: Nederland, m: Mens): TemplateResult {
  const l = k.posten.map((id) => n.opPost.get(id)!).filter((p) => magWerken(m, p.soort)),
    kan = lessenVoor(m.d, eigenMens(m))
      .filter((s) => !m.spec.includes(s) && (s !== 'drone' || heeft('drone')))
      .sort((a, b) => Number(!!lesMist(m, a)) - Number(!!lesMist(m, b))),
    waar = lesplek(k, m.d),
    oef = oefenaars(k).get(m.id),
    vol = lesVol(waar, 1);
  return html`${st.fout ? html`<p class="fout" role="alert">${st.fout}</p>` : nothing}<p>${eigenMens(m) ? EIGEN[eigenMens(m)!].naam : DIENST[m.d]}. ${m.spec.length ? specs(m) : 'Heeft de basisopleiding.'}</p>${rangregel(m)}<p class="klein">Elke melding geeft ervaring. Hoe hoger de rang, hoe sneller de ploeg vertrekt.</p>${m.les ? html`<p>Volgt nu ${klein(OPLEIDING[m.les.spec].naam)} bij ${m.les.school}, ${klaarOm(m.les.klaar)}.</p>` : nothing}${l.length > 1 && !oef ? postveld(l, m.post, (id) => void stuur({ d: 'zet', wat: 'mens', id: m.id, post: id }), 'Werkt op') : html`<p>Werkt op ${postNaam(m.post)}.</p>`}${oef ? html`<p>Oefent nu met ${oef.id}, ${klaarOm(oef.oefen!.klaar)}.</p>` : m.les ? nothing : rijdtOp(k, m)}
    ${
      !m.les && !oef && kan.length
        ? html`<h3>Stuur naar een opleiding</h3><p class="klein">${!waar ? 'Koop eerst een eigen opleidingscentrum.' : vol || (waar.extern ? `Bij ${schoolVoor(k, n, m.d).naam}. Met een eigen centrum is het goedkoper en sneller.` : 'In je eigen opleidingscentrum.')}</p><div class="lijstknoppen">${kan.map(
            (s) => {
              const nog = lesMist(m, s),
                prijs = lesPrijs(s, undefined, waar?.extern);
              return html`<button class="knop tussen" ?disabled=${st.bezig || k.geld < prijs || !waar || !!vol || !!nog} @click=${() => stuur({ d: 'les', ids: [m.id], spec: s }, `${m.naam} is op weg naar de opleiding.`)}><span>${OPLEIDING[s].naam}<small>${nog ? nogTekst(m, s) : duur(lesDuur(s, undefined, waar?.extern))}</small></span><b>${euro(prijs)}</b></button>`;
            },
          )}</div>`
        : nothing
    }<div class="opdrachten"><button class="knop" @click=${klik(() => {
      st.zeker = 'ontsla';
    })}>Neem afscheid</button></div>`;
}
export const korpsnaam = (): string => (acc.info?.korps ? `korps ${acc.info.korps.basis.naam}` : 'het begin');
/** Open het korps tijdens een dienst, meteen bij de voertuigen. */
export const openWagens = (): void => {
  st.tab = 'wagens';
  st.koop = true;
  st.fout = st.goed = '';
  ui.korps = true;
  scrollTo({ top: 0 });
  ververs();
};
export const vraagOpnieuw = (): void => {
  st.zeker = 'opnieuw';
  ververs();
};
/** Hoe snel er meldingen komen. Tijdens de dienst kun je dat bovenin veranderen. */
export const snelheid = (): TemplateResult =>
  segment<number>(
    'Hoe snel komen er meldingen?',
    VAART.filter((q) => q <= topTempo()).map((q): [number, string] => [q, `${q}x`]),
    Math.min(keur.vaart, topTempo()),
    (x) => {
      keur.vaart = x;
      bewaarKeur();
    },
  );
setInterval(() => {
  const k = acc.info?.korps;
  if (k && (klaarTijden(k).length || k.wagens.some((w) => w.reis))) ververs();
}, 15_000);
