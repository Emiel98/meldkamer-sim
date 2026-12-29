import { nummerBekend } from '../spel/sim/bellers';
import { html, nothing, type TemplateResult } from 'lit-html';
import { live } from 'lit-html/directives/live.js';
import type { Korps } from '../spel/korps';
import { keurSnel, MAXSNEL, snelVan, STANDAARDSNEL, type Snel } from '../spel/nummers';
import {
  beller,
  gebied,
  gesprekNu,
  incidentNu,
  kanBellen,
  klok,
  nummerVan,
  zoekNummer,
  type Gesprek,
  type Spel,
} from '../spel/sim';
import { soort } from '../spel/meldingen';
import { EXTERN, EXTERNEN } from '../spel/zorg';
import { acc, uitgezet, vraag } from './account';
import * as geluid from './geluid';
import { ic } from './icons';
import { duurTekst, naarScherm, samen, smal, st, stuur, ui, ververs, waarTekst } from './staat';

/* Het telefoontoestel: zelf een nummer intoetsen, snelkiezen, en mensen terugbellen die eerder belden. */
type Tab = 'snel' | 'laatst' | 'toetsen';
const v = { tab: 'snel' as Tab, nr: '', bewerk: null as Snel[] | null, fout: '', bezig: false };
const klik = (f: () => void) => (): void => {
    f();
    ververs();
  },
  dicht = (): void => {
    ui.venster = '';
    v.nr = '';
    v.fout = '';
    v.tab = 'snel';
    naarScherm(1);
  };

export const belSnel = (x: Spel, q: Snel, incident: string): void => {
  if (!kanBellen(x, st.ik)) return;
  stuur({ d: 'bel', wie: q.wie, incident, toets: q.toets });
};
/** Wat er bij een instantie al loopt, over dit incident. */
export function standVan(x: Spel, q: Snel, incident?: string): { sub: string; gebeld: boolean; wil: boolean } {
  const z = incident ? x.incidenten.find((i) => i.id === incident)?.zaak : undefined,
    s = z ? x.zaken[z].extern[q.wie] : undefined;
  return {
    sub: s?.er
      ? 'Ter plaatse'
      : s?.komt
        ? `Komt om ${klok(x, s.komt, false)}`
        : s?.gevraagd && !s.op
          ? 'Gevraagd door eenheid'
          : '',
    gebeld: s?.gebeld !== undefined,
    wil: !!s?.gevraagd && !s.op && !s.gebeld,
  };
}
const open = (x: Spel): string | undefined => {
  const i = incidentNu(x, st.ik);
  return i?.status === 'open' ? i.id : undefined;
};

function kies(x: Spel): void {
  const u = zoekNummer(x, v.nr);
  if (u?.snel ? !kanBellen(x, st.ik) : gesprekNu(x, st.ik)) {
    v.fout = u?.snel ? 'Je bent al in gesprek.' : 'Zet je beller eerst in de wacht.';
    return;
  }
  if (!u) {
    v.fout = v.nr ? 'Dit nummer is niet in gebruik.' : 'Toets eerst een nummer in.';
    return;
  }
  if (u.snel) {
    const i = open(x);
    if (!i) {
      v.fout = 'Kies eerst over welk incident je belt.';
      return;
    }
    if (standVan(x, u.snel, i).gebeld) {
      v.fout = `${u.snel.naam} weet het al.`;
      return;
    }
    belSnel(x, u.snel, i);
  } else stuur({ d: 'terugbel', gesprek: u.gesprek!.id });
  dicht();
}
const druk = (c: string) => (): void => {
  geluid.druktoets(c);
  v.fout = '';
  if (v.nr.length < 16) v.nr += c;
  ververs();
};
function toetsenbord(x: Spel): TemplateResult {
  const u = v.nr ? zoekNummer(x, v.nr) : null,
    wie = u?.snel
      ? `${u.snel.naam}, sneltoets ${u.snel.toets}`
      : u?.gesprek
        ? `${naamVan(x, u.gesprek)}, ${gebied(x, u.gesprek)}`
        : v.nr
          ? 'Onbekend nummer'
          : 'Toets een nummer of een sneltoets';
  return html`<div class="hoorn"><label class="cijfers"><span class="wis">Nummer</span><input inputmode="tel" autocomplete="off" maxlength="20" .value=${live(v.nr)} @input=${(
    e: Event,
  ) => {
    v.nr = (e.target as HTMLInputElement).value.replace(/[^\d+*# ]/g, '');
    v.fout = '';
    ververs();
  }} @keydown=${(e: KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      kies(x);
      ververs();
    }
  }} /><button type="button" aria-label="Haal laatste cijfer weg" ?disabled=${!v.nr} @click=${klik(() => {
    v.nr = v.nr.slice(0, -1).trimEnd();
    v.fout = '';
  })}>${ic.terug}</button></label>
    <p class="wiebel" role="status">${v.fout || wie}</p>
    <div class="cijferblok">${[...'123456789*0#'].map((c) => html`<button type="button" @click=${druk(c)}>${c}</button>`)}</div>
    <button type="button" class="knop groen groot" ?disabled=${!v.nr || !kanBellen(x, st.ik)} @click=${klik(() => kies(x))}>${ic.bel} Bel</button></div>`;
}
export const naamVan = (x: Spel, g: Gesprek): string =>
  g.extern ||
  g.gevraagd.includes('naam') ||
  x.incidenten.some((i) => i.zaak === g.zaak && i.melder === beller(x, g).naam)
    ? beller(x, g).naam
    : g.lijn === 'zorg'
      ? 'Zorglijn'
      : g.lijn === 'politie'
        ? 'Politielijn'
        : '112-beller';
/** De laatste gesprekken, met nummer. */
function laatst(x: Spel): TemplateResult {
  const l = [...x.gesprekken]
      .reverse()
      .filter((g) => !g.chat && g.lijn !== 'oms' && (g.status === 'klaar' || g.status === 'gemist'))
      .filter((g, n, a) => a.findIndex((q) => nummerVan(x, q) === nummerVan(x, g)) === n)
      .slice(0, 20),
    bezig = !!gesprekNu(x, st.ik),
    nu = open(x);
  return html`<div class="bellijst">${l.map((g) => {
    const uit = g.soort === 'terugbel' || !!g.extern,
      i = x.incidenten.find((q) => q.zaak === g.zaak),
      sn = g.extern ? snelVan(x.kamer).find((q) => q.wie === g.extern && (!g.naam || q.naam === g.naam)) : undefined;
    return html`<div class="belrij ${g.status === 'gemist' ? 'gemist' : ''}"><div><b>${naamVan(x, g)}</b><span>${nummerBekend(x, g) ? nummerVan(x, g) : 'Nummer onbekend'}</span><small>${klok(x, g.begon, false)}, ${g.status === 'gemist' ? 'niet opgenomen' : `${uit ? 'jij belde, ' : ''}${duurTekst((g.einde ?? g.begon) - (g.opgenomen ?? g.begon))}`}. ${gebied(x, g) === naamVan(x, g) ? '' : `${gebied(x, g)}. `}${i ? `Incident ${i.id}` : ''}</small></div><button class="knop" aria-label="Bel ${naamVan(x, g)}" ?disabled=${(g.extern ? !kanBellen(x, st.ik) : bezig) || !nummerBekend(x, g) || (!!g.extern && (!nu || !sn || standVan(x, sn, nu).gebeld))} @click=${klik(
      () => {
        if (g.extern) belSnel(x, sn!, nu!);
        else stuur({ d: 'terugbel', gesprek: g.id });
        dicht();
      },
    )}>${ic.bel} Bel</button></div>`;
  })}${l.length ? nothing : html`<p class="leeg">Nog geen gesprekken.</p>`}</div>`;
}
const magBewerken = (): boolean => !!acc.info?.korps && samen.baas;
function snelkiezen(x: Spel, chat: () => void): TemplateResult {
  const nu = open(x),
    bezig = !!gesprekNu(x, st.ik),
    i = nu ? x.incidenten.find((q) => q.id === nu) : undefined,
    melders = i
      ? x.gesprekken
          .filter(
            (g) =>
              g.zaak === i.zaak && !g.extern && g.lijn !== 'oms' && g.soort !== 'terugbel' && g.opgenomen !== undefined,
          )
          .filter((g, n, a) => a.findIndex((q) => (q.soort === 'dubbel') === (g.soort === 'dubbel')) === n)
      : [];
  return html`${melders.map(
    (g) =>
      html`<div class="belrij melder"><div><b>${naamVan(x, g)}</b><span>${nummerBekend(x, g) ? nummerVan(x, g) : 'Nummer onbekend'}</span><small>${g.soort === 'dubbel' && !g.weer ? 'Tweede melder' : 'Melder'} van ${nu}</small></div><button class="knop groen" ?disabled=${bezig || !nummerBekend(x, g)} @click=${klik(
        () => {
          stuur({ d: 'terugbel', gesprek: g.id });
          dicht();
        },
      )}>${ic.bel} Bel terug</button></div>`,
  )}
    <div class="belboek">${snelVan(x.kamer).map((q) => {
      const s = standVan(x, q, nu);
      return html`<button class="knop snelknop ${s.gebeld ? 'klaar' : s.wil ? 'aan' : ''}" ?disabled=${!nu || !kanBellen(x, st.ik) || s.gebeld} @click=${klik(
        () => {
          belSnel(x, q, nu!);
          dicht();
        },
      )}><i>${q.toets}</i><span>${q.naam}<small>${s.sub || q.nr}</small></span></button>`;
    })}</div>
    <div class="actierij los">${magBewerken() ? html`<button class="knop" @click=${klik(() => beginBewerken())}>${ic.lijst} Pas snelkiesnummers aan</button>` : nothing}<button class="knop" @click=${chat}>${ic.stuur} Liever typen? Open de chat</button></div>`;
}
/** Het hele toestel, in een venster boven het spel. */
export function toestelvenster(x: Spel, chat: () => void): TemplateResult {
  if (v.bewerk) return snelbewerken();
  const i = incidentNu(x, st.ik),
    l = x.incidenten.filter((q) => q.status === 'open'),
    nu = open(x),
    los = !smal.matches;
  if (los && v.tab === 'toetsen') v.tab = 'snel';
  const tabs: [Tab, string][] = [
    ['snel', 'Snelkiezen'],
    ['laatst', los ? 'Laatste gesprekken' : 'Laatste'],
    ...(los ? [] : [['toetsen', 'Toetsen'] as [Tab, string]]),
  ];
  return html`<div class="toestelvenster">${los ? toetsenbord(x) : nothing}<div class="belkant">
    ${gesprekNu(x, st.ik) && kanBellen(x, st.ik) ? html`<p class="klein">Je beller gaat in de wacht zodra je belt. Daarna haal je die weer terug.</p>` : nothing}${l.length ? html`<label class="los">Over welk incident?<select @change=${(e: Event) => stuur({ d: 'kies', incident: (e.target as HTMLSelectElement).value })}>${nu ? nothing : html`<option value="">Kies een incident</option>`}${l.map((q) => html`<option value=${q.id} ?selected=${q.id === i?.id}>${q.id}, ${q.soort ? soort(q.soort).naam : 'soort onbekend'}, ${waarTekst(q)}</option>`)}</select></label>` : html`<p class="klein">Een instantie bel je over een open incident. Een eerdere beller kun je altijd terugbellen.</p>`}
    <div class="beltabs" role="tablist">${tabs.map(
      ([k, n]) =>
        html`<button role="tab" aria-selected=${v.tab === k} class="knop ${v.tab === k ? 'aan' : ''}" @click=${klik(
          () => {
            v.tab = k;
            v.fout = '';
          },
        )}>${n}</button>`,
    )}</div>
    ${v.tab === 'snel' ? snelkiezen(x, chat) : v.tab === 'laatst' ? laatst(x) : toetsenbord(x)}</div></div>`;
}

/* ---------- Snelkiesnummers aanpassen ---------- */
export const beginBewerken = (): void => {
  v.fout = '';
  v.bewerk = structuredClone(acc.info?.korps?.nummers ?? STANDAARDSNEL);
};
export const stopBewerken = (): void => {
  v.bewerk = null;
  v.fout = '';
  v.tab = 'snel';
  v.nr = '';
};
export const bewerkt = (): boolean => !!v.bewerk;
async function bewaar(lijst: Snel[] | null): Promise<void> {
  if (lijst) {
    const r = keurSnel(lijst);
    if ('fout' in r) {
      v.fout = r.fout;
      ververs();
      return;
    }
  }
  v.bezig = true;
  v.fout = '';
  ververs();
  try {
    const r = await vraag<{ korps: Korps }>('/api/account/korps', { actie: { d: 'nummers', lijst } });
    if (acc.info) acc.info.korps = r.korps;
    stopBewerken();
    if (st.s?.loon && samen.baas) stuur({ d: 'snel', lijst: r.korps.nummers ?? null });
  } catch (e) {
    if (!uitgezet(e)) v.fout = e instanceof Error ? e.message : 'Dit lukt nu even niet.';
  }
  v.bezig = false;
  ververs();
}
/** De lijst van het korps. Werkt ook buiten een dienst. */
export function snelbewerken(): TemplateResult {
  const l = v.bewerk!,
    zet = (q: Snel, d: Partial<Snel>) => {
      Object.assign(q, d);
      v.fout = '';
      ververs();
    },
    vrij = (): number => {
      let n = 1;
      while (l.some((q) => q.toets === n)) n++;
      return n;
    };
  return html`<div class="snelbewerk"><p>Deze nummers gelden voor je hele korps, ook voor wie met je meespeelt. Het zijn nummers in het spel, er wordt nooit echt gebeld.</p>
    ${l.map(
      (q) =>
        html`<div class="snelrij"><label>Toets<input inputmode="numeric" maxlength="2" .value=${live(String(q.toets || ''))} @change=${(e: Event) => zet(q, { toets: Number((e.target as HTMLInputElement).value) || 0 })} /></label><label>Naam<input maxlength="32" autocomplete="off" .value=${live(q.naam)} @change=${(e: Event) => zet(q, { naam: (e.target as HTMLInputElement).value })} /></label><label>Nummer<input inputmode="tel" maxlength="20" autocomplete="off" .value=${live(q.nr)} @change=${(e: Event) => zet(q, { nr: (e.target as HTMLInputElement).value })} /></label><label>Soort<select @change=${(
          e: Event,
        ) => {
          const w = (e.target as HTMLSelectElement).value as Snel['wie'];
          zet(q, {
            wie: w,
            ...(!q.naam || Object.values(EXTERN).some((z) => z.naam === q.naam) ? { naam: EXTERN[w].naam } : {}),
          });
        }}>${EXTERNEN.map((k) => html`<option value=${k} ?selected=${k === q.wie}>${EXTERN[k].naam}</option>`)}</select></label><button class="knop" aria-label="Haal ${q.naam} weg" title="Haal weg" @click=${() => {
          v.bewerk = l.filter((z) => z !== q);
          ververs();
        }}>${ic.sluit}</button></div>`,
    )}
    ${v.fout ? html`<p class="fout" role="alert">${v.fout}</p>` : nothing}
    <div class="actierij los"><button class="knop groen" ?disabled=${v.bezig} @click=${() => void bewaar(l)}>Bewaar</button><button class="knop" ?disabled=${l.length >= MAXSNEL} @click=${() => {
      const n = vrij();
      l.push({ toets: n, wie: 'berger', naam: '', nr: '' });
      ververs();
    }}>${ic.plus} Nummer erbij</button><button class="knop" ?disabled=${v.bezig} @click=${() => void bewaar(null)}>Zet terug zoals het was</button><button class="knop" @click=${klik(stopBewerken)}>Stop</button></div></div>`;
}
