import { html, nothing, type TemplateResult } from 'lit-html';
import { CAT, CATS } from '../spel/meldingen';
import type { Opties } from '../spel/kamer';
import { STATUS, type Status } from '../spel/eenheden';
import { EINDELOOS, klok, looptAf, perUurNu, VAART, type Spel } from '../spel/sim';
import { accountregel } from './account';
import * as geluid from './geluid';
import { GELUIDSOORT, haalGeluid, zetGeluid, type Geluidsoort } from './opslag';
import { bewaarIndeling, drieSchermen, klaarMelden, openScherm, zetIndeling } from './regie';
import { bewaarKeur, HOOFD, keur, leidt, SCHERMEN, segment, st, stuur, ui, ververs, type Scherm } from './staat';
import { ZORGKEUZE } from './zorg';

export const vink = (aan: boolean, titel: string, uitleg: string, zet: (x: boolean) => void): TemplateResult => html`<label class="vink"><input type="checkbox" .checked=${aan} @change=${(e: Event) => { zet((e.target as HTMLInputElement).checked); ververs(); }} /><span>${titel}<small>${uitleg}</small></span></label>`;
const keurVink = (k: 'geluid' | 'voorlezen' | 'hulp', titel: string, uitleg: string): TemplateResult => vink(keur[k], titel, uitleg, (v) => { keur[k] = v; geluid.zet(keur.geluid); if (!keur.geluid) geluid.stil(); bewaarKeur(); });
export const jouwVinken = (): TemplateResult => html`<div class="instel">${keurVink('geluid', 'Geluid', 'Telefoon, portofoon en geluiden bij de beller')}${keurVink('voorlezen', 'Lees de beller voor', 'Met de Nederlandse stem van dit apparaat')}${keurVink('hulp', 'Geef mij aanwijzingen', 'Een regel bovenin zegt wat je nu kunt doen')}</div>`;

/** Dezelfde keuze als de knoppen bovenin: hoe snel er meldingen komen. De balken laten zien wat dat betekent. */
function druktetab(x: Spel): TemplateResult {
  const v = x.vaart ?? 1, l = CATS.map((c) => ({ c, n: Math.round(perUurNu(x, c) * 10) / 10 })), top = Math.max(1, ...l.map((q) => q.n)), som = Math.round(l.reduce((a, q) => a + q.n, 0));
  return html`${segment<number>('Hoe snel komen er meldingen?', [[0, 'Pauze'], ...VAART.map((q): [number, string] => [q, `${q}x`])], v, (q) => stuur({ d: 'vaart', x: q }))}<p class="klein">Dit zijn dezelfde knoppen als bovenin. Je keuze geldt meteen.</p>
    <h3>${looptAf(x) ? 'Je dienst zit er bijna op, er komt niets nieuws meer' : v ? `Nu ongeveer ${som} ${som === 1 ? 'melding' : 'meldingen'} per uur` : 'Er komen nu geen nieuwe meldingen'}</h3><div class="balken">${l.map(({ c, n }) => html`<div><span>${CAT[c]}</span><i><b style="width:${(n / top) * 100}%"></b></i><strong>${n.toLocaleString('nl-NL')}</strong></div>`)}</div>
    ${segment<number>('Hoe lang duurt je dienst nog?', [[0, 'Tot ik stop'], [1800, 'Half uur erbij'], [3600, 'Uur erbij']], x.inst.duur >= EINDELOOS ? 0 : -1, (q) => stuur({ d: 'langer', x: q }))}${x.inst.duur < EINDELOOS && !looptAf(x) ? html`<p class="klein">Je dienst duurt tot ${klok(x, x.inst.duur, false)}.</p>` : nothing}
    <p class="klein">${x.loon ? 'Heb je meer voertuigen, dan komen er vanzelf meer meldingen.' : 'De verdeling hoort bij deze meldkamer.'}</p>`;
}
export const optieVinken = (o: Opties, zet: (o: Partial<Opties>) => void): TemplateResult => html`${segment('Wie kiest het ziekenhuis?', ZORGKEUZE, o.zorg, (zorg) => zet({ zorg }))}<div class="instel">
  ${vink(o.spraak, 'Eenheden vragen eerst om spraak', 'Uit: berichten komen meteen binnen', (spraak) => zet({ spraak }))}${vink(o.pager, 'Een alarmering kan mislukken', 'Dan moet je de eenheid opnieuw alarmeren', (pager) => zet({ pager }))}${vink(o.uitmelden, 'Eenheden vragen of ze uit dienst mogen', 'Uit: ze stoppen vanzelf aan het eind van hun dienst', (uitmelden) => zet({ uitmelden }))}
  ${vink(o.azMee, 'Kies ook eenheden bij het ziekenhuis', 'Zij breken de overdracht dan af', (azMee) => zet({ azMee }))}${vink(o.buitenMee, 'Kies ook eenheden buiten dienst', 'Zij moeten eerst naar de post', (buitenMee) => zet({ buitenMee }))}</div>
  <label class="schuif"><span>Kans dat een eenheid uit zichzelf iets meldt</span><input type="range" min="0" max="100" step="10" .value=${String(o.meldt)} @change=${(e: Event) => zet({ meldt: Number((e.target as HTMLInputElement).value) })} /><b>${o.meldt}%</b></label>
  <label class="schuif"><span>Rijtijd, hoger is langzamer</span><input type="range" min="50" max="250" step="10" .value=${String(o.rijtijd)} @change=${(e: Event) => zet({ rijtijd: Number((e.target as HTMLInputElement).value) })} /><b>${o.rijtijd}%</b></label>
  <label class="schuif"><span>Drukte in het weekend</span><input type="range" min="0" max="300" step="10" .value=${String(o.weekend)} @change=${(e: Event) => zet({ weekend: Number((e.target as HTMLInputElement).value) })} /><b>${o.weekend}%</b></label>`;

const eigen: Partial<Record<Geluidsoort, boolean>> = {}; let gekeken = false;
function geluiden(): TemplateResult {
  if (!gekeken) { gekeken = true; void Promise.all((Object.keys(GELUIDSOORT) as Geluidsoort[]).map(async (k) => { eigen[k] = !!(await haalGeluid(k)); })).then(ververs); }
  return html`<h3>Eigen geluiden</h3>${(Object.entries(GELUIDSOORT) as [Geluidsoort, string][]).map(([k, n]) => html`<div class="spelerrij"><div><b>${n}</b><small>${eigen[k] ? 'Eigen bestand' : 'Standaard'}</small></div><button class="knop" @click=${() => geluid.proef(k)}>Luister</button>${eigen[k] ? html`<button class="knop" @click=${async () => { await zetGeluid(k, null); eigen[k] = false; await geluid.laadEigen(); ververs(); }}>Standaard</button>` : html`<label class="knop">Kies mp3<input class="wis" type="file" accept="audio/*" @change=${async (e: Event) => { const f = (e.target as HTMLInputElement).files?.[0]; if (!f) return; if (f.size > 1_500_000) { ui.fout = 'Kies een bestand kleiner dan 1,5 MB.'; ververs(); return; } await zetGeluid(k, await f.arrayBuffer()); eigen[k] = true; ui.fout = ''; geluid.proef(k); ververs(); }} /></label>`}</div>`)}${ui.fout ? html`<p class="fout">${ui.fout}</p>` : nothing}`;
}
const kleuren = (): TemplateResult => html`<h3>Kleuren van de statussen</h3><div class="kleuren">${(Object.keys(STATUS) as Status[]).map((k) => html`<label><input type="color" .value=${keur.kleuren[k] ?? STATUS[k].kleur} @change=${(e: Event) => { keur.kleuren = { ...keur.kleuren, [k]: (e.target as HTMLInputElement).value }; bewaarKeur(); ververs(); }} />${STATUS[k].naam}</label>`)}</div>${Object.keys(keur.kleuren).length ? html`<button class="knop" @click=${() => { keur.kleuren = {}; bewaarKeur(); ververs(); }}>Zet de kleuren terug</button>` : nothing}`;

export function instellingen(x: Spel): TemplateResult {
  const leid = leidt(), tabs: [typeof ui.instelTab, string][] = [['jij', 'Voor jou'], ...(leid ? [['spel', 'Spelregels'], ['drukte', 'Drukte']] as [typeof ui.instelTab, string][] : [])], tab = leid ? ui.instelTab : 'jij';
  return html`<div class="tabrij" role="tablist">${tabs.map(([k, n]) => html`<button role="tab" aria-selected=${tab === k} @click=${() => { ui.instelTab = k; ververs(); }}>${n}</button>`)}</div>
    ${tab === 'jij' ? html`${HOOFD ? accountregel() : nothing}${jouwVinken()}${geluiden()}${kleuren()}` : tab === 'spel' ? optieVinken(x.opties, (o) => stuur({ d: 'optie', o })) : druktetab(x)}
    ${leid && HOOFD ? html`<div class="actierij"><button class="knop rood" @click=${() => { ui.venster = ''; stuur({ d: 'stop' }); if (st.rol === 'leider') klaarMelden(); }}>Beëindig dienst</button></div>` : nothing}`;
}

/** Schermen verdelen over monitoren, en die indeling bewaren. */
export function schermenvenster(): TemplateResult {
  const los = ([1, 2, 3, 4, 5] as Scherm[]).filter((n) => ui.los & (1 << n)), bewaard = Object.keys(keur.indeling).length;
  return html`<p>Zet elk scherm in een eigen venster en sleep het naar een monitor. Dit venster blijft de baas.</p>${ui.fout ? html`<p class="fout" role="alert">${ui.fout}</p>` : nothing}
    <button class="knop aan" @click=${drieSchermen}>Verdeel over drie monitoren</button>
    <div>${(Object.entries(SCHERMEN) as [string, string][]).map(([k, n]) => { const open = !!(ui.los & (1 << Number(k))); return html`<div class="spelerrij"><div><b>${n}</b><small>${open ? 'In een eigen venster' : 'In dit venster'}</small></div><button class="knop" ?disabled=${open} @click=${() => openScherm(Number(k) as Scherm)}>Eigen venster</button></div>`; })}</div>
    <div class="actierij"><button class="knop" ?disabled=${!los.length} @click=${bewaarIndeling}>Bewaar deze indeling</button><button class="knop" ?disabled=${!bewaard} @click=${zetIndeling}>Zet bewaarde indeling terug${bewaard ? ` (${bewaard})` : ''}</button></div>`;
}
