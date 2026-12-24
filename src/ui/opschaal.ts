import { html, nothing, type TemplateResult } from 'lit-html';
import { geleend, GRIP, isOudNieuw, jaagt, LEENROLLEN, leenTip, MAXLEEN, schaalNaam, WEERTEKST } from '../spel/bijzonder';
import { ROLVRAAG, type Rol } from '../spel/eenheden';
import { plek } from '../spel/gebied';
import { soort } from '../spel/meldingen';
import { eenheid, klok, uurNu, type Incident, type Porto, type Spel } from '../spel/sim';
import { ic } from './icons';
import { leidt, naarScherm, stuur, ui, ververs } from './staat';

/* Alles wat een incident groter maakt dan een gewone inzet. Beide layouts tonen dit als tabblad bij het incident. */
const GROOT = ['schaal', 'grip', 'alert'];
/** Een eenheid vraagt om opschalen, GRIP of een NL-Alert en jij hebt nog niets gedaan. */
export const vraagtGroot = (x: Spel, i: Incident): number => x.porto.filter((p) => p.incident === i.id && p.vraag && p.antwoord === undefined && GROOT.includes(p.soort ?? '')).length;
export const kanGroot = (i: Incident): boolean => i.status === 'open' && !!i.plek && i.soort !== 'arrestant' && !(i.soort && soort(i.soort).bel);
export const naarOpschalen = (i: Incident): void => { stuur({ d: 'kies', incident: i.id }); ui.incTab = 'groot'; naarScherm(2); ververs(); };
/** De knop die past bij wat een eenheid over de porto vraagt. */
export function grootknop(p: Porto, i: Incident | undefined): TemplateResult | typeof nothing {
  if (!i || i.status !== 'open' || !p.soort || !GROOT.includes(p.soort)) return nothing; const n = p.x ?? 1;
  return p.soort === 'schaal' ? html`<button class="knop groen" @click=${() => { stuur({ d: 'schaal', incident: i.id, x: n }); stuur({ d: 'kies', incident: i.id }); naarScherm(2); }}>Schaal op naar ${schaalNaam(n, i.soort).toLowerCase()}</button>`
    : p.soort === 'grip' ? html`<button class="knop groen" @click=${() => { stuur({ d: 'grip', incident: i.id, x: n }); stuur({ d: 'kies', incident: i.id }); }}>Kondig GRIP ${n} af</button>` : html`<button class="knop groen" @click=${() => stuur({ d: 'waarschuw', incident: i.id, soort: 'nl' })}>Verstuur NL-Alert</button>`;
}
const knop = (naam: string, uitleg: unknown, doe: () => void, o: { klaar?: boolean; uit?: boolean; wil?: boolean } = {}): TemplateResult => html`<button class="grootknop ${o.klaar ? 'klaar' : ''} ${o.wil ? 'wil' : ''}" ?disabled=${o.klaar || o.uit} @click=${doe}><b>${o.klaar ? ic.ok : nothing}${naam}</b><small>${uitleg}</small></button>`;
const blok = (titel: string, inhoud: unknown, rechts: unknown = nothing): TemplateResult => html`<section class="grootblok"><h3>${titel}<span>${rechts}</span></h3>${inhoud}</section>`;
const KORT: Partial<Record<Rol, string>> = { TS: 'Tankautospuit', HW: 'Hoogwerker', HV: 'Hulpverlening', AMB: 'Ambulance', NH: 'Politie', HG: 'Hondengeleider', WO: 'Duikteam' };

export function opschalen(x: Spel, i: Incident): TemplateResult {
  const z = x.zaken[i.zaak], j = jaagt(x, i), s = i.soort ? soort(i.soort) : undefined, leen = geleend(x), wil = (soort: string): boolean => x.porto.some((p) => p.incident === i.id && p.soort === soort && p.vraag && p.antwoord === undefined), b = z.burgernet;
  const mist = i.schaal ? leenTip(x, i) : [], leenknop = (r: Rol, voor = false): TemplateResult => html`<button class="knop ${voor ? 'groen' : ''}" ?disabled=${leen.length >= MAXLEEN} @click=${() => stuur({ d: 'bijstand', incident: i.id, rol: r })}>${voor ? 'Leen ' : ''}${voor ? KORT[r]!.toLowerCase() : KORT[r]}</button>`;
  const bijstand = blok('Bijstand van een ander korps', html`<p>Zij komen van ver en rijden na afloop weer naar huis. Handig als er bij jou niemand vrij is.</p><div class="opdrachten">${LEENROLLEN.filter((r) => !j || r === 'NH' || r === 'HG').map((r) => leenknop(r))}</div>${leen.length ? html`<p class="klein">Nu te leen: ${leen.map((v) => `${v.id} uit ${v.leen}`).join(', ')}.</p>` : nothing}`, `${leen.length} van ${MAXLEEN}`);
  if (j) { const n = i.eenheden.filter((e) => eenheid(x, e).status === 'AV').length, p = plek(j.naar); return html`<div class="groot"><section class="grootblok jacht"><h3>${j.auto}<span class="kenteken">${j.kenteken}</span></h3><p>Rijdt rond de ${j.snel} kilometer per uur richting de ${p.straat} in ${p.plaats}. ${n ? `${n} ${n === 1 ? 'eenheid volgt' : 'eenheden volgen'} hem.` : 'Niemand heeft hem nu in beeld.'}</p><p>Stuur er minstens drie eenheden heen. Wie eerder aankomt dan de auto, kan hem opwachten.</p><button class="knop rood" @click=${() => stuur({ d: 'staak', incident: i.id })}>Staak de achtervolging</button></section>${bijstand}</div>`; }
  return html`<div class="groot">
    ${s?.dienst === 'br' ? blok('Hoe groot is het?', html`<div class="grootrij">${[1, 2, 3].map((n) => knop(schaalNaam(n, i.soort), n === (i.schaal ?? 0) + 1 ? 'Kies meteen wie erbij moet' : n <= (i.schaal ?? 0) ? 'Opgeschaald' : ['', 'Twee tot drie voertuigen', 'Drie tot vier voertuigen', 'Alles wat kan'][n], () => stuur({ d: 'schaal', incident: i.id, x: n }), { klaar: n <= (i.schaal ?? 0), wil: wil('schaal') && n === (i.schaal ?? 0) + 1 }))}</div>${mist.length ? html`<p>Hierbij hoort nog ${mist.map((r) => ROLVRAAG[r]).join(' en ')}. Jij hebt er geen vrij, dus vraag bijstand.</p><div class="opdrachten">${[...new Set(mist)].map((r) => leenknop(r, true))}</div>` : nothing}`, i.keuze.length ? `${i.keuze.length} klaar om te alarmeren` : nothing) : nothing}
    ${blok('Waarschuw de omgeving', html`<div class="grootrij">${knop('NL-Alert', i.alert !== undefined ? `Verstuurd om ${klok(x, i.alert, false)}` : 'Iedereen in de buurt krijgt een bericht: ramen en deuren dicht', () => stuur({ d: 'waarschuw', incident: i.id, soort: 'nl' }), { klaar: i.alert !== undefined, wil: wil('alert') })}
      ${knop('Burgernet', b ? (b.uit === 'tip' ? 'Er kwam een tip binnen' : b.uit ? 'Niemand heeft iets gezien' : `Loopt sinds ${klok(x, b.t, false)}`) : 'Buurtbewoners kijken uit. Werkt alleen met een signalement of voertuig', () => stuur({ d: 'waarschuw', incident: i.id, soort: 'burgernet' }), { klaar: !!b })}
      ${s?.dienst === 'am' || z.aed ? knop('Burgerhulp met AED', z.aed ? (z.aed.er ? 'Is ter plaatse' : 'Onderweg') : 'Buren met een AED bij een reanimatie', () => stuur({ d: 'aed', incident: i.id }), { klaar: !!z.aed }) : nothing}</div>`)}
    ${blok('Overleg (GRIP)', html`<div class="grootrij">${[1, 2, 3].map((n) => knop(`GRIP ${n}`, GRIP[n], () => stuur({ d: 'grip', incident: i.id, x: n }), { klaar: n <= (i.grip ?? 0), wil: wil('grip') && n === 1 }))}</div>`, i.grip ? `GRIP ${i.grip}` : nothing)}
    ${blok('Veilig aanrijden', i.ugs ? html`<p>Brandweer en ambulance wachten bij de ${plek(i.ugs).straat} in ${plek(i.ugs).plaats}. De politie rijdt door.</p><button class="knop groen" @click=${() => stuur({ d: 'ugs', incident: i.id, aan: false })}>Het is veilig, rijd door</button>` : html`<p>Is het nog niet veilig? Laat brandweer en ambulance dan om de hoek wachten. De politie gaat voor.</p><button class="knop" @click=${() => stuur({ d: 'ugs', incident: i.id, aan: true })}>Kies een verzamelplek</button>`)}
    ${bijstand}</div>`;
}

/* ---------- Weer en bijzondere avond ---------- */
const aftel = (x: Spel): TemplateResult | string => { const u = uurNu(x); if (u < 6) return 'Nieuwjaarsnacht'; const m = Math.ceil((24 - u) * 60); return m > 360 ? 'Oud en nieuw' : html`Nog ${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}<i> tot middernacht</i>`; };
/** Klein knopje bij de klok: het echte weer, en op oudejaarsavond hoe lang het nog duurt. */
export const weerknop = (x: Spel): TemplateResult | typeof nothing => (x.weer && x.opties.weer !== false) || x.feest ? html`<button class="weerknop ${x.weer?.soort ? 'let' : ''} ${x.feest ? 'feest' : ''}" title="Weer en avond" @click=${() => { ui.venster = 'weer'; ververs(); }}>${x.feest ? html`<b>${aftel(x)}</b>` : nothing}${x.weer && x.opties.weer !== false ? html`<span>${x.weer.temp}°<i> ${x.weer.tekst}</i></span>` : nothing}</button>` : nothing;
const vink = (aan: boolean, titel: string, uitleg: string, zet: (v: boolean) => void): TemplateResult => html`<label class="vink"><input type="checkbox" .checked=${aan} ?disabled=${!leidt()} @change=${(e: Event) => { zet((e.target as HTMLInputElement).checked); ververs(); }} /><span>${titel}<small>${uitleg}</small></span></label>`;
/** Aan of uit, tijdens de dienst. Alleen wie de dienst leidt, kan dit veranderen. */
export const avondVinken = (x: Spel): TemplateResult => html`<div class="instel">${vink(x.opties.weer !== false, 'Het echte weer telt mee', 'Gladheid, mist, storm of regen maakt ritten langer en geeft andere meldingen', (v) => stuur({ d: 'optie', o: { weer: v } }))}${vink(!!x.feest, 'Oud en nieuw', isOudNieuw(new Date()) ? 'Vuurwerk, autobranden en vreugdevuren. Stopt vanzelf om zes uur' : 'Vuurwerk, autobranden en vreugdevuren, veel drukker rond middernacht', (v) => stuur({ d: 'feest', aan: v }))}</div>`;
export function weervenster(x: Spel): TemplateResult {
  const w = x.opties.weer !== false ? x.weer : undefined; return html`${w ? html`<div class="weer"><b>${w.temp}°</b><div><strong>${w.tekst}</strong><small>Windstoten tot ${w.wind} kilometer per uur${w.regen ? `, ${w.regen.toLocaleString('nl-NL')} millimeter regen per uur` : ''}</small></div></div><p>${WEERTEKST[w.soort] || 'Dit weer verandert niets aan je dienst.'}${WEERTEKST[w.soort] ? '.' : ''}</p>` : nothing}${x.feest ? html`<p>Het is oud en nieuw. Er komen meldingen over vuurwerk, branden op straat en ruzies. Tussen middernacht en twee uur is het het drukst.</p>` : nothing}${avondVinken(x)}${w ? html`<p class="klein">Weer: <a class="koppeling" href="https://open-meteo.com/" target="_blank" rel="noopener noreferrer">Open-Meteo.com</a>, elk kwartier bijgewerkt.</p>` : nothing}`;
}

/* ---------- Wat er nieuw is ---------- */
export const NIEUWS = '2026-12-24';
const NIEUW: [string, string][] = [['Achtervolgingen', 'Een auto kan doorrijden bij een stopteken. Je ziet hem live op de kaart en stuurt er eenheden bij.'], ['Opschalen', 'Bij elk incident staat een tabblad Opschalen: middelbrand tot zeer grote brand, GRIP, NL-Alert, Burgernet, een verzamelplek en bijstand van een ander korps.'], ['Echt weer', 'Het weer buiten telt mee. Bij gladheid duren ritten langer en gebeuren er meer ongelukken.'], ['Oud en nieuw', 'Op 31 december vanaf zes uur \'s avonds gaat het vanzelf los. Je kunt het nu al proberen, bij het begin van je dienst.'], ['Surveilleren', 'Laat de politie rondjes rijden in de buurt. Tik op een politiewagen, of gebruik de knop bij Eenheden.'], ['Twee keer zoveel meldingen', 'Van een gaslucht en een vastzittende lift tot een vermist kind en een schietpartij.']];
export const nieuwvenster = (dicht: () => void): TemplateResult => html`<div class="nieuw">${NIEUW.map(([n, t]) => html`<p><b>${n}</b><br />${t}</p>`)}</div><button class="knop groen groot" @click=${dicht}>Aan de slag</button>`;
