import { html, nothing, render, type TemplateResult } from 'lit-html';
import { live } from 'lit-html/directives/live.js';
import './style.css';
import { ADRESSEN, plek } from '../spel/gebied';
import { DIENST, STATUS, vast, type Dienst } from '../spel/eenheden';
import { adresTekst, melding, soort, SOORTEN, type SoortId } from '../spel/meldingen';
import { GROEPEN, herken, vraag, VRAGEN, type Groep } from '../spel/vragen';
import { adresKeuzes, antwoordOp, beller, doe, eenheid, gebied, gesprekNu, hint, incidentNu, klok, nieuwSpel, schatting, stap, vrij, type Actie, type Cijfer, type Incident, type Instelling, type Spel, type Voor } from '../spel/sim';
import { ic } from './icons';
import { haalStatus, Opname, opRoute, routes, vraagBeller } from './net';
import * as geluid from './geluid';
import { Kaart } from './kaart';

type Scherm = 1 | 2 | 3;
const vast_scherm = Number(new URLSearchParams(location.search).get('scherm')) as Scherm | 0, HOOFD = !vast_scherm, app = document.getElementById('app')!;
const kanaal = new BroadcastChannel('meldkamer'), BEWAAR = 'meldkamer-spel', KEUR = 'meldkamer-keuzes', BOEK = 'meldkamer-diensten';
const lees = <T>(k: string, d: T): T => { try { return { ...d, ...JSON.parse(localStorage.getItem(k) ?? '{}') as T }; } catch { return d; } };
const schrijf = (k: string, v: unknown): void => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* geen opslag */ } };

let s: Spel | null = null, status = { stem: false };
const keur = lees(KEUR, { geluid: true, voorlezen: false, hulp: true, duur: 3600, drukte: 'rustig' as Instelling['drukte'] });
const ui = { scherm: (vast_scherm || 1) as Scherm, vraaggroep: 'begin' as Groep, porto: '' as Dienst | '', tekst: '', notitie: '', fout: '', neemt: false, hoort: false, instel: false, stop: false, oordeel: null as Cijfer | null, toast: null as Cijfer | null, filter: new Set<string>(), zoek: '', los: 0, geenHoofd: false };
const smal = matchMedia('(max-width: 920px)');
let teken = 0; const ververs = (): void => { if (!teken) teken = requestAnimationFrame(() => { teken = 0; toon(); }); };

/* ---------- Spelregie: alleen het hoofdvenster rekent, de andere vensters kijken mee ---------- */
function stuur(a: Actie): void { if (HOOFD) voerUit(a); else kanaal.postMessage({ t: 'actie', a }); }
function voerUit(a: Actie): void {
  if (!s) return; if (a.d === 'alarmeer' && s.incidenten.find((i) => i.id === a.incident)?.keuze.length) geluid.alarm();
  const voor = gesprekNu(s)?.regels.length ?? 0; doe(s, a, routes); if (a.d === 'zeg') void beantwoord(); spreek(voor); deel(); ververs();
}
async function beantwoord(): Promise<void> {
  const g = s && gesprekNu(s); if (!s || !g?.bezig) return; const z = s.zaken[g.zaak], tekst = g.regels[g.regels.length - 1].t;
  try { const a = await vraagBeller({ m: z.m, w: z.w, dubbel: g.soort === 'dubbel', tekst, regels: g.regels.slice(0, -1).filter((r) => r.w !== 's').map((r) => ({ w: r.w, t: r.t })) }); voerUit({ d: 'antwoord', gesprek: g.id, ...a }); }
  catch { const v = herken(tekst); const a = v ? antwoordOp(s, g, v) : { tekst: 'Sorry, wat zegt u? De lijn is slecht.' }; voerUit({ d: 'antwoord', gesprek: g.id, tekst: a.tekst, vragen: v ? [v] : [] }); }
}
let gezegd = 0;
/** Laat de nieuwste zin van de beller horen. */
function spreek(voor: number): void {
  const g = s && gesprekNu(s); if (!s || !g) { geluid.stil(); gezegd = 0; return; } if (g.regels.length <= voor && gezegd) return;
  const r = g.regels[g.regels.length - 1]; if (r.w !== 'b' || r.id === gezegd) return; gezegd = r.id; if (!keur.geluid) return;
  const m = melding(s.zaken[g.zaak].m), zelf = () => { if (keur.voorlezen) geluid.leesVoor(r.t, beller(s!, g).stem === 'v', m.gemoed === 'paniek' || m.gemoed === 'gehaast'); };
  if (status.stem && r.stem) geluid.zinAf(`/api/stem?zin=${encodeURIComponent(r.stem)}`).catch(zelf); else zelf();
}
const deel = (): void => { if (HOOFD && s) kanaal.postMessage({ t: 'stand', s, status }); };
let vorigePorto = 0, vorigeCijfers = 0, laatst = 0, bewaard = 0, toastTot = 0;
function omgeving(): void {
  if (!s) return; const g = gesprekNu(s), actief = !s.pauze && !s.afgelopen && keur.geluid;
  geluid.bellen(actief && !g && s.gesprekken.some((x) => x.status === 'belt')); geluid.achtergrond(actief && g ? melding(s.zaken[g.zaak].m).geluid : '');
  const p = s.porto[s.porto.length - 1], n = p ? Number(p.id.slice(1)) : 0; if (n > vorigePorto) { if (vorigePorto && keur.geluid) geluid.porto(p.vraag); vorigePorto = n; }
}
function cijferToast(): void { if (!s) return; if (s.cijfers.length > vorigeCijfers) { ui.toast = s.cijfers[s.cijfers.length - 1]; toastTot = Date.now() + 14000; } vorigeCijfers = s.cijfers.length; if (ui.toast && Date.now() > toastTot) ui.toast = null; }
function tik(): void {
  const nu = performance.now(), dt = Math.min(2, (nu - laatst) / 1000); laatst = nu; if (!s) return;
  if (!s.pauze && !s.afgelopen) { let over = dt * (gesprekNu(s) ? 1 : s.tempo); while (over > 0) { const d = Math.min(1, over); stap(s, d, routes); over -= d; } if (s.afgelopen) klaarMelden(); }
  omgeving(); cijferToast(); deel(); ververs(); if (nu - bewaard > 4000) { bewaard = nu; schrijf(BEWAAR, s.afgelopen ? null : s); }
}
function klaarMelden(): void { if (!s) return; geluid.stil(); const b = lees(BOEK, { lijst: [] as { op: number; gem: number; n: number }[] }); if (s.cijfers.length) b.lijst.push({ op: Date.now(), gem: gemiddeld(s), n: s.cijfers.length }); b.lijst = b.lijst.slice(-30); schrijf(BOEK, b); schrijf(BEWAAR, null); }
const gemiddeld = (x: Spel): number => Math.round((x.cijfers.reduce((a, c) => a + c.cijfer, 0) / Math.max(1, x.cijfers.length)) * 10) / 10;
function begin(oud: Spel | null): void { geluid.start(); geluid.zet(keur.geluid); s = oud ?? nieuwSpel({ duur: keur.duur, drukte: keur.drukte }, (Date.now() ^ (Math.random() * 1e9)) | 0); vorigeCijfers = s.cijfers.length; vorigePorto = 0; laatst = performance.now(); ui.scherm = 1; ui.toast = null; schrijf(KEUR, keur); tik(); }

kanaal.onmessage = (e: MessageEvent): void => {
  const d = e.data as { t: string; s?: Spel; a?: Actie; status?: typeof status; n?: number };
  if (HOOFD) { if (d.t === 'actie' && d.a) voerUit(d.a); if (d.t === 'hallo') { ui.los |= 1 << (d.n ?? 0); deel(); ververs(); } if (d.t === 'dag') { ui.los &= ~(1 << (d.n ?? 0)); ververs(); } }
  else if (d.t === 'stand' && d.s) { s = d.s; if (d.status) status = d.status; ui.geenHoofd = false; laatst = performance.now(); if (vast_scherm === 2) cijferToast(); ververs(); }
};

async function drieSchermen(): Promise<void> {
  type Det = { screens: { availLeft: number; availTop: number; availWidth: number; availHeight: number; isPrimary: boolean }[]; currentScreen: unknown };
  let anders: Det['screens'] = []; try { const f = (window as unknown as { getScreenDetails?: () => Promise<Det> }).getScreenDetails; if (f) { const d = await f.call(window); anders = d.screens.filter((x) => x !== d.currentScreen); } } catch { /* geen toestemming, dan sleept de speler zelf */ }
  let mis = false; ([2, 3] as const).forEach((n, k) => { const q = anders[k], plaats = q ? `left=${q.availLeft},top=${q.availTop},width=${q.availWidth},height=${q.availHeight}` : `left=${80 + k * 60},top=${60 + k * 40},width=1200,height=760`; if (!window.open(`/?scherm=${n}`, `meldkamer${n}`, `popup,${plaats}`)) mis = true; });
  ui.scherm = 1; ui.fout = mis ? 'Je browser hield een venster tegen. Sta pop-ups toe voor deze site en probeer het nog eens.' : ''; ververs();
}

/* ---------- Praten ---------- */
const opname = new Opname();
async function praatAan(e: Event): Promise<void> { e.preventDefault(); if (ui.neemt || ui.hoort) return; ui.fout = ''; ui.neemt = true; geluid.stil(); ververs(); try { await opname.begin(); } catch { ui.neemt = false; ui.fout = 'De microfoon mag niet worden gebruikt. Geef toestemming, of typ wat je wilt zeggen.'; ververs(); } }
async function praatUit(): Promise<void> { if (!ui.neemt) return; ui.neemt = false; ui.hoort = true; ververs(); try { const t = await opname.eind(); if (t) stuur({ d: 'zeg', tekst: t }); else ui.fout = 'Ik hoorde niets. Houd de knop vast terwijl je praat.'; } catch (x) { ui.fout = x instanceof Error ? x.message : 'Ik kon je niet verstaan.'; } ui.hoort = false; ververs(); }
function zegTekst(e: Event): void { e.preventDefault(); const t = ui.tekst.trim(); if (!t) return; ui.tekst = ''; ui.fout = ''; stuur({ d: 'zeg', tekst: t }); ververs(); }

/* ---------- Onderdelen ---------- */
const duurTekst = (t: number): string => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
const minuten = (t: number): string => (t < 60 ? '1 min' : `${Math.round(t / 60)} min`);
const vak = (naam: string, titel: unknown, inhoud: unknown, extra: unknown = nothing): TemplateResult => html`<section class="vak ${naam}"><h2>${titel}${extra === nothing ? nothing : html`<span>${extra}</span>`}</h2>${inhoud}</section>`;
const cijferKlas = (c: number): string => (c >= 7.5 ? 'g' : c >= 5.5 ? 'm' : 's'), getal = (c: number): string => c.toFixed(1).replace('.', ',');
const diensten = (i: Incident): Dienst[] => [...new Set(i.ingezet.map((x) => vast(x).dienst))];
const waarTekst = (i: { plek?: string; nr?: string }): string => (i.plek ? `${adresTekst(i.plek, i.nr)}, ${plek(i.plek).plaats}` : 'Plaats nog niet ingevuld');
const soortKeuze = (nu: SoortId | undefined, kies: (x: SoortId) => void): TemplateResult => html`<select @change=${(e: Event) => { const v = (e.target as HTMLSelectElement).value as SoortId; if (v) kies(v); }} aria-label="Soort melding"><option value="" ?selected=${!nu}>Kies soort</option>${(['br', 'am', 'po'] as Dienst[]).map((d) => html`<optgroup label=${DIENST[d]}>${(Object.entries(SOORTEN) as [SoortId, (typeof SOORTEN)[SoortId]][]).filter(([, x]) => x.dienst === d).map(([k, x]) => html`<option value=${k} ?selected=${nu === k}>${x.naam}</option>`)}</optgroup>`)}</select>`;
const prioKeuze = (nu: number | undefined, kies: (x: 1 | 2 | 3) => void): TemplateResult => html`<div class="prio" role="group" aria-label="Prioriteit">${([1, 2, 3] as const).map((p) => html`<button type="button" class="p${p}" aria-pressed=${nu === p} @click=${() => kies(p)}>${p}</button>`)}</div>`;
const PLAATSEN = [...new Set(ADRESSEN.map((a) => a.plaats))].sort();
const plekKeuze = (nu: string | undefined, kies: (x: string) => void): TemplateResult => html`<select @change=${(e: Event) => { const v = (e.target as HTMLSelectElement).value; if (v) kies(v); }} aria-label="Straat en plaats"><option value="" ?selected=${!nu}>Kies plaats</option>${PLAATSEN.map((p) => html`<optgroup label=${p}>${ADRESSEN.filter((a) => a.plaats === p).map((a) => html`<option value=${a.id} ?selected=${nu === a.id}>${a.straat}, ${a.plaats}</option>`)}</optgroup>`)}</select>`;

function telefonie(x: Spel): TemplateResult {
  const g = gesprekNu(x), belt = x.gesprekken.filter((q) => q.status === 'belt'), vragen = x.porto.filter((p) => p.vraag && p.antwoord === undefined), berichten = [...x.porto].reverse().filter((p) => !ui.porto || p.dienst === ui.porto).slice(0, 25);
  const inc = g?.incident ? x.incidenten.find((i) => i.id === g.incident) : undefined, veld: Voor = inc ?? g?.voor ?? {}, zet = (v: Voor) => stuur(inc ? { d: 'form', incident: inc.id, veld: v } : { d: 'voor', veld: v }), open = x.incidenten.filter((i) => i.status !== 'gesloten'), keuzes = g ? adresKeuzes(x, g) : [];
  return html`<main class="rooster r1 ${g ? 'belt' : ''}">
    ${vak('wachtrij', '112 in de wacht', html`<div class="rol">${g ? html`<div class="oproep nu"><b>${duurTekst(x.tijd - g.opgenomen!)}</b><div>${gebied(x, g)}<small>${beller(x, g).naam && g.gevraagd.includes('naam') ? beller(x, g).naam : 'Naam onbekend'}</small></div><span>In gesprek</span></div>` : nothing}
      ${belt.map((q) => html`<div class="oproep"><b>${duurTekst(x.tijd - q.begon)}</b><div>${gebied(x, q)}<small>${q.soort === 'terug' ? 'Belt opnieuw' : '112'}</small></div><button ?disabled=${!!g} @click=${() => { ui.vraaggroep = 'begin'; ui.fout = ''; stuur({ d: 'neemop', id: q.id }); }}>${g ? 'Wacht' : 'Neem op'}</button></div>`)}
      ${!g && !belt.length ? html`<p class="leeg">Niemand aan de lijn.</p>` : nothing}</div>`, belt.length || nothing)}
    ${vak('portovak', 'Portofoon', html`<div class="groepen">${(['po', 'br', 'am'] as Dienst[]).map((d) => { const n = vragen.filter((p) => p.dienst === d).length; return html`<button class="groep ${d} ${n ? 'wacht' : ''}" aria-pressed=${ui.porto === d} @click=${() => { ui.porto = ui.porto === d ? '' : d; ververs(); }}><b>${DIENST[d]}</b><small>${n ? `${n} vraagt iets` : 'Rustig'}</small></button>`; })}</div>
      <div class="rol">${berichten.map((p) => { const wacht = p.vraag && p.antwoord === undefined; return html`<article class="bericht ${p.dienst} ${wacht ? 'vraagt' : ''}"><header><b>${p.eenheid}</b>${klok(x, p.t, false)}</header>${p.tekst}${wacht ? html`<div class="knoppen"><button class="knop groen" @click=${() => stuur({ d: 'porto', id: p.id })}>Begrepen</button>${p.incident ? html`<button class="knop" @click=${() => { stuur({ d: 'kies', incident: p.incident! }); stuur({ d: 'porto', id: p.id }); naarScherm(2); }}>Naar incident</button>` : nothing}</div>` : nothing}</article>`; })}${berichten.length ? nothing : html`<p class="leeg">Nog geen berichten van eenheden.</p>`}</div>`, vragen.length ? `${vragen.length} open` : nothing)}
    ${g ? html`<section class="vak gesprek"><div class="lijnkop"><div><strong>${g.gevraagd.includes('naam') ? beller(x, g).naam : '112-beller'}</strong>${inc ? `Incident ${inc.id}` : 'Nog geen incident'}</div><b>${duurTekst(x.tijd - g.opgenomen!)}</b><button class="knop rood" @click=${() => stuur({ d: 'ophangen' })}>${ic.op} Ophangen</button></div>
      <div class="plaatsbalk">Plaats van de telefoon: omgeving ${gebied(x, g)}</div>
      <div class="regels" id="regels" aria-live="polite">${g.regels.map((r) => html`<p class="regel ${r.w}">${r.t}</p>`)}${g.bezig || ui.hoort ? html`<p class="regel ${ui.hoort ? 'j' : 'b typt'}">…</p>` : nothing}</div>
      ${ui.fout ? html`<p class="fout" role="alert">${ui.fout}</p>` : nothing}
      <div class="meld">${keuzes.length && (!veld.plek || (veld.nr ?? '') === '' ) ? html`<div class="heel">Neem over: ${keuzes.map((k) => html`<button class="chip ${veld.plek === k.plek ? 'gekozen' : ''}" @click=${() => zet({ plek: k.plek, nr: k.nr })}>${k.tekst}</button>`)}</div>` : nothing}
        <label>Plaats${plekKeuze(veld.plek, (p) => zet({ plek: p }))}</label><label>Soort${soortKeuze(veld.soort, (k) => zet({ soort: k }))}</label><label>Prioriteit${prioKeuze(veld.prio, (p) => zet({ prio: p }))}</label>
        <div class="heel doe">${inc ? html`<button class="knop aan" @click=${() => naarScherm(2)}>${inc.ingezet.length ? 'Bekijk de inzet' : 'Kies eenheden'}</button>` : html`<button class="knop groen" ?disabled=${!veld.plek || !veld.soort} @click=${() => { stuur({ d: 'maak' }); naarScherm(2); }}>${ic.plus} Maak incident</button>${open.map((i) => html`<button class="knop" @click=${() => stuur({ d: 'koppel', incident: i.id })}>Koppel aan ${i.id}, ${i.soort ? soort(i.soort).naam : 'incident'}</button>`)}`}</div></div>
      <form class="zeg" @submit=${zegTekst}><label class="wis" for="zeg">Wat wil je zeggen?</label><input id="zeg" autocomplete="off" maxlength="300" placeholder="Typ wat je wilt zeggen" .value=${live(ui.tekst)} @input=${(e: Event) => { ui.tekst = (e.target as HTMLInputElement).value; }} /><button class="knop" aria-label="Zeg dit">${ic.stuur}</button><button type="button" class="knop groen praat ${ui.neemt ? 'neemt' : ''}" aria-label="Houd vast en praat" @pointerdown=${(e: PointerEvent) => { (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId); void praatAan(e); }} @pointerup=${praatUit} @pointercancel=${praatUit} @contextmenu=${(e: Event) => e.preventDefault()} @keydown=${(e: KeyboardEvent) => { if (e.key === ' ' && !e.repeat) void praatAan(e); }} @keyup=${(e: KeyboardEvent) => { if (e.key === ' ') void praatUit(); }}>${ic.mic}<span>${ui.neemt ? 'Laat los om te sturen' : 'Houd vast en praat'}</span></button></form></section>`
      : vak('gesprek', 'Gesprek', html`<div class="rol">${belt.length ? html`<p class="leeg">De telefoon gaat. Neem de bovenste beller eerst.</p>` : html`<p class="leeg">Geen gesprek. Nieuwe bellers komen links binnen.</p>`}${[...x.gesprekken].reverse().filter((q) => q.status === 'klaar' || q.status === 'gemist').slice(0, 8).map((q) => html`<div class="oproep"><b>${klok(x, q.begon, false)}</b><div>${gebied(x, q)}<small>${q.status === 'gemist' ? 'Niet opgenomen' : `${beller(x, q).naam}, ${duurTekst(q.einde! - q.opgenomen!)}`}</small></div><span></span></div>`)}</div>`)}
    ${vak('uitvraag', 'Vragen', html`<div class="vraagtabs">${GROEPEN.map(([k, n]) => html`<button class="knop ${ui.vraaggroep === k ? 'aan' : ''}" @click=${() => { ui.vraaggroep = k; ververs(); }}>${n}</button>`)}</div><div class="rol">${GROEPEN.map(([k, n]) => html`<div class="vraaggroep ${ui.vraaggroep === k ? 'nu' : ''}"><h3>${n}</h3><div class="vragen">${VRAGEN.filter((v) => v.groep === k).map((v) => html`<button class="knop ${g?.gevraagd.includes(v.id) ? 'klaar' : ''}" ?disabled=${!g || g.bezig} title=${v.zin} @click=${() => stuur({ d: 'vraag', id: v.id })}>${v.kort}</button>`)}</div></div>`)}</div>`, g ? `${g.gevraagd.length} gevraagd` : nothing)}
  </main>`;
}

const rij = (x: Spel, id: string, i: Incident | undefined, meer: unknown, knop: 'keuze' | 'geen'): TemplateResult => {
  const e = eenheid(x, id), v = vast(id), st = html`<span class="st" style="background:${STATUS[e.status].kleur}" title=${STATUS[e.status].naam}>${e.status}</span><b>${id}</b><small>${v.naam}</small>${meer}`;
  return knop === 'keuze' && i ? html`<button class="een" aria-pressed=${i.keuze.includes(id)} ?disabled=${!vrij(e)} @click=${() => stuur({ d: 'keuze', incident: i.id, eenheid: id })}>${st}</button>` : html`<div class="een">${st}</div>`;
};
const over = (x: Spel, id: string): string => { const e = eenheid(x, id); return e.status === 'AR' && e.rit ? minuten(Math.max(0, e.rit.begon + e.rit.duur - x.tijd)) : e.status === 'AL' ? 'rukt uit' : e.status === 'TP' ? 'ter plaatse' : ''; };

function incidenten(x: Spel): TemplateResult {
  const i = incidentNu(x), rang = { afgehandeld: 1, open: 0, gesloten: 2 }, lijst = [...x.incidenten].filter((q) => q.status !== 'gesloten').sort((a, b) => rang[a.status] - rang[b.status] || (a.prio ?? 9) - (b.prio ?? 9) || a.gemaakt - b.gemaakt), zet = (veld: Voor) => i && stuur({ d: 'form', incident: i.id, veld }), dicht = !i || i.status === 'gesloten', bezig = !!i && i.eenheden.length > 0, hoofd = i?.soort && soort(i.soort).dienst;
  return html`<main class="rooster r2">
    ${vak('lijst', 'Openstaande incidenten', html`<div class="rol"><table><thead><tr><th>Prio</th><th>Tijd</th><th>Nummer</th><th>Diensten</th><th>Soort</th><th>Plaats</th><th>Eenheden</th><th>Toestand</th></tr></thead><tbody>${lijst.map((q) => html`<tr class="kies ${q.id === i?.id ? 'nu' : ''} ${q.status === 'afgehandeld' ? 'af' : ''}" tabindex="0" @click=${() => stuur({ d: 'kies', incident: q.id })} @keydown=${(e: KeyboardEvent) => { if (e.key === 'Enter') stuur({ d: 'kies', incident: q.id }); }}><td><span class="pr p${q.prio ?? 0}">${q.prio ?? '?'}</span></td><td class="nietklein">${klok(x, q.gemaakt, false)}</td><td class="nietklein">${q.id}</td><td class="nietklein">${diensten(q).map((d) => html`<span class="dienst ${d}">${DIENST[d][0]}</span>`)}</td><td><b>${q.soort ? soort(q.soort).naam : 'Soort onbekend'}</b></td><td class="nietklein">${waarTekst(q)}</td><td class="nietklein">${q.eenheden.length}</td><td>${toestand(x, q)}</td></tr>`)}</tbody></table>${lijst.length ? nothing : html`<p class="leeg">Er staan geen incidenten open. Een incident maak je tijdens een gesprek.</p>`}</div>`, lijst.length || nothing)}
    ${i && !dicht ? html`${vak('', `Incident ${i.id}`, html`<div class="rol"><div class="velden"><label class="heel">Straat en plaats${plekKeuze(i.plek, (p) => zet({ plek: p }))}</label><label>Nummer of aanwijzing<input .value=${i.nr ?? ''} maxlength="60" @change=${(e: Event) => zet({ nr: (e.target as HTMLInputElement).value.trim() })} /></label><label>Prioriteit${prioKeuze(i.prio, (p) => zet({ prio: p }))}</label><label class="heel">Soort melding${soortKeuze(i.soort, (k) => zet({ soort: k }))}</label></div></div>
        <div class="actierij"><button class="knop" ?disabled=${!i.plek} @click=${() => { naarScherm(3); if (i.plek) grote.naar(i.plek); }}>Toon op kaart</button><button class="knop ${i.status === 'afgehandeld' ? 'groen' : ''}" @click=${() => stuur({ d: 'sluit', incident: i.id })}>Sluit incident</button></div>`, i.melder)}
      ${vak('', 'Inzet', html`<div class="inzetknoppen"><button class="knop" ?disabled=${!i.keuze.length} @click=${() => stuur({ d: 'leeg', incident: i.id })}>Leegmaken</button><button class="knop" ?disabled=${!i.soort || !i.plek || i.status !== 'open'} @click=${() => stuur({ d: 'voorstel', incident: i.id })}>Voorstel</button><button class="knop groen" ?disabled=${!i.keuze.length || !i.plek} @click=${() => stuur({ d: 'alarmeer', incident: i.id })}>Alarmeer${i.keuze.length ? ` (${i.keuze.length})` : ''}</button></div>
        <div class="rol">${bezig ? html`<div class="diensttitel">Ingezet</div>${i.eenheden.map((id) => rij(x, id, i, html`<span>${over(x, id)} <button class="knop" @click=${() => stuur({ d: 'terugroep', incident: i.id, eenheid: id })}>Terug</button></span>`, 'geen'))}` : nothing}
          ${(['br', 'am', 'po'] as Dienst[]).sort((a, b) => Number(b === hoofd) - Number(a === hoofd)).map((d) => { const l = x.eenheden.filter((e) => vast(e.id).dienst === d && (vrij(e) || i.keuze.includes(e.id))).sort((a, b) => Number(i.keuze.includes(b.id)) - Number(i.keuze.includes(a.id)) || (i.plek ? schatting(a, i.plek) - schatting(b, i.plek) : 0)); return html`<div class="diensttitel ${d}">${DIENST[d]}<span>${l.length} vrij</span></div>${l.map((e) => rij(x, e.id, i, html`<span>${i.plek ? `± ${minuten(schatting(e, i.plek))}` : ''}</span>`, 'keuze'))}`; })}</div>`, bezig ? `${i.eenheden.length} ingezet` : nothing)}
      ${vak('', 'Kladblok', html`<div class="rol klad" id="klad">${i.kladblok.map((n) => html`<p class=${n.wie === 'SYS' ? 'sys' : ''}><span>${klok(x, n.t)}</span><span>${n.wie}</span><span>${n.tekst}</span></p>`)}</div><form class="zeg" @submit=${(e: Event) => { e.preventDefault(); if (ui.notitie.trim()) stuur({ d: 'notitie', incident: i.id, tekst: ui.notitie }); ui.notitie = ''; ververs(); }}><label class="wis" for="notitie">Nieuwe regel</label><input id="notitie" autocomplete="off" maxlength="200" placeholder="Typ een regel" .value=${live(ui.notitie)} @input=${(e: Event) => { ui.notitie = (e.target as HTMLInputElement).value; }} /><button class="knop" aria-label="Zet in het kladblok">${ic.stuur}</button></form>`, `${i.kladblok.length} regels`)}` : html`<section class="vak"><h2>Incident</h2><p class="leeg">Kies een incident in de lijst.</p></section><section class="vak"><h2>Inzet</h2></section><section class="vak"><h2>Afgerond</h2><div class="rol">${[...x.cijfers].reverse().map((c) => html`<button class="een" @click=${() => { ui.oordeel = c; ververs(); }}><span class="st" style="background:${c.cijfer >= 7.5 ? '#5fdc8d' : c.cijfer >= 5.5 ? '#ffc35c' : '#ff8d7e'}">${getal(c.cijfer)}</span><b>${c.titel}</b><small>${c.plaats}</small><span></span></button>`)}</div></section>`}
  </main>`;
}
const toestand = (x: Spel, i: Incident): string => { if (i.status === 'afgehandeld') return 'Afgehandeld, sluiten'; const e = i.eenheden.map((q) => eenheid(x, q)); return !i.ingezet.length ? 'Nog geen eenheid' : e.some((q) => q.status === 'TP') ? 'Ter plaatse' : e.some((q) => q.status === 'AR') ? 'Aanrijdend' : e.length ? 'Gealarmeerd' : 'Wacht op eenheid'; };

const grote = new Kaart(false, stuur), kleine = new Kaart(true, stuur);
function kaart(x: Spel): TemplateResult {
  const i = incidentNu(x), volg = { AR: 0, AL: 1, TP: 2, NZ: 3, VR: 4, TR: 5, OP: 6, AZ: 7 }, lijst = x.eenheden.filter((e) => !ui.filter.has(vast(e.id).dienst)).sort((a, b) => volg[a.status] - volg[b.status] || a.id.localeCompare(b.id));
  return html`<main class="rooster r3">
    ${vak('grotekaart', 'Kaart', html`<div class="kaartvlak">${grote.el}<div class="kaartknoppen">${(['po', 'br', 'am'] as Dienst[]).map((d) => html`<button class="knop ${ui.filter.has(d) ? '' : 'aan'}" aria-pressed=${!ui.filter.has(d)} @click=${() => { if (ui.filter.has(d)) ui.filter.delete(d); else ui.filter.add(d); ververs(); }}>${DIENST[d]}</button>`)}<button class="knop" @click=${() => { grote.wissel(); ververs(); }}>${grote.soort === 'topo' ? 'Rustige kaart' : 'Topografisch'}</button><button class="knop" @click=${() => grote.alles()}>Hele regio</button></div></div>`, i?.status === 'open' ? 'Tik op een eenheid om hem te kiezen' : nothing)}
    ${vak('', 'Eenheden', html`<div class="rol">${lijst.map((e) => { const q = x.incidenten.find((z) => z.id === e.incident); return html`<button class="een" aria-pressed=${i?.keuze.includes(e.id) ?? false} ?disabled=${!i || i.status !== 'open' || !vrij(e)} @click=${() => i && stuur({ d: 'keuze', incident: i.id, eenheid: e.id })}><span class="st" style="background:${STATUS[e.status].kleur}" title=${STATUS[e.status].naam}>${e.status}</span><b>${e.id}</b><small>${q ? waarTekst(q) : vast(e.id).naam}</small><span>${over(x, e.id)}</span></button>`; })}</div>${i?.status === 'open' && i.keuze.length ? html`<div class="actierij"><button class="knop groen" ?disabled=${!i.plek} @click=${() => stuur({ d: 'alarmeer', incident: i.id })}>Alarmeer (${i.keuze.length}) voor ${i.id}</button></div>` : nothing}`, `${x.eenheden.filter(vrij).length} vrij`)}
    ${vak('regio', 'Regio', html`<div class="kaartvlak">${kleine.el}</div>`)}
  </main>`;
}

function naarScherm(n: Scherm): void { if (!HOOFD) return; if (ui.los & (1 << n)) return; ui.scherm = n; if (smal.matches) scrollTo({ top: 0 }); ververs(); }
function balk(x: Spel): TemplateResult {
  const belt = x.gesprekken.filter((g) => g.status === 'belt').length, vr = x.porto.filter((p) => p.vraag && p.antwoord === undefined).length, af = x.incidenten.filter((i) => i.status === 'afgehandeld' || (i.status === 'open' && !i.ingezet.length)).length, g = gesprekNu(x), tabs: [Scherm, string, unknown, number][] = [[1, 'Telefoon', ic.bel, belt + vr], [2, 'Incidenten', ic.lijst, af], [3, 'Kaart', ic.kaart, 0]];
  return html`<header class="balk"><h1>Meldkamer</h1>${HOOFD ? html`<div class="tabs" role="tablist">${tabs.filter(([n]) => !(ui.los & (1 << n))).map(([n, t, icoon, k]) => html`<button role="tab" aria-selected=${ui.scherm === n} @click=${() => naarScherm(n)}>${icoon}${t}${k ? html`<span class="tel">${k}</span>` : nothing}</button>`)}</div>` : html`<div>${tabs[vast_scherm - 1][1]}</div>`}<span class="ruimte"></span>
    <div class="tempo" role="group" aria-label="Snelheid"><button aria-pressed=${x.pauze} aria-label=${x.pauze ? 'Verder' : 'Pauze'} @click=${() => stuur({ d: 'pauze', aan: !x.pauze })}>${x.pauze ? ic.speel : ic.pauze}</button>${[1, 2, 4, 8].map((t) => html`<button aria-pressed=${!x.pauze && (g ? 1 : x.tempo) === t} title=${g ? 'Tijdens een gesprek loopt de tijd gewoon' : nothing} @click=${() => stuur({ d: 'tempo', x: t })}>${t}x</button>`)}</div><time>${klok(x)}</time>
    ${HOOFD ? html`<button class="knop alleenbreed" title="Zet elk scherm op een eigen monitor" @click=${drieSchermen}>${ic.schermen}<span class="tekst">Drie schermen</span></button><button class="knop" aria-label="Instellingen" @click=${() => { ui.instel = true; ververs(); }}>${ic.meer}</button>` : nothing}</header>`;
}
function hintbalk(x: Spel): TemplateResult | typeof nothing { const h = HOOFD && keur.hulp ? hint(x) : null; if (x.pauze) return html`<div class="hint">Het spel staat op pauze.<button @click=${() => stuur({ d: 'pauze', aan: false })}>Verder</button></div>`; if (!h) return html`<div class="wis"></div>`; return html`<div class="hint" role="status">${h.tekst}${h.scherm !== ui.scherm && !(ui.los & (1 << h.scherm)) ? html`<button @click=${() => naarScherm(h.scherm)}>Ga ernaartoe</button>` : nothing}<button class="weg" aria-label="Zet de hulp uit" @click=${() => { keur.hulp = false; schrijf(KEUR, keur); ververs(); }}>${ic.sluit}</button></div>`; }
function belbalk(x: Spel): TemplateResult | typeof nothing {
  if (!HOOFD || ui.scherm === 1) return nothing; const g = gesprekNu(x), b = x.gesprekken.find((q) => q.status === 'belt');
  if (g) { const r = [...g.regels].reverse().find((q) => q.w === 'b'); return html`<div class="belbalk"><b>${duurTekst(x.tijd - g.opgenomen!)}</b><p>${r?.t ?? 'In gesprek'}</p><button class="knop" @click=${() => naarScherm(1)}>Naar gesprek</button><button class="knop rood" aria-label="Ophangen" @click=${() => stuur({ d: 'ophangen' })}>${ic.op}</button></div>`; }
  return b ? html`<div class="belbalk gaat"><b>112</b><p>Beller uit ${gebied(x, b)}</p><button class="knop groen" @click=${() => { stuur({ d: 'neemop', id: b.id }); naarScherm(1); }}>${ic.bel} Neem op</button></div>` : nothing;
}
const oordeel = (c: Cijfer): TemplateResult => html`<div class="oordeel"><span class="cijfer ${cijferKlas(c.cijfer)}">${getal(c.cijfer)}</span><h3>${c.titel}, ${c.plaats}</h3><p>${c.verhaal}</p><ul>${c.goed.map((t) => html`<li class="g">${ic.ok}${t}</li>`)}${c.beter.map((t) => html`<li class="b">${ic.stuur}${t}</li>`)}</ul></div>`;
const venster = (titel: string, dicht: () => void, inhoud: unknown): TemplateResult => html`<dialog @cancel=${(e: Event) => { e.preventDefault(); dicht(); ververs(); }} aria-label=${titel}><div class="kop"><b>${titel}</b><button class="knop" aria-label="Sluit" @click=${() => { dicht(); ververs(); }}>${ic.sluit}</button></div><div class="in">${inhoud}</div></dialog>`;
const vink = (naam: 'geluid' | 'voorlezen' | 'hulp', titel: string, uitleg: string): TemplateResult => html`<label><input type="checkbox" .checked=${keur[naam]} @change=${(e: Event) => { keur[naam] = (e.target as HTMLInputElement).checked; geluid.zet(keur.geluid); if (!keur.geluid) geluid.stil(); schrijf(KEUR, keur); ververs(); }} /><span>${titel}<br /><small>${uitleg}</small></span></label>`;
const instelVakken = (): TemplateResult => html`<div class="instel">${vink('geluid', 'Geluid', 'Telefoon, portofoon en geluiden bij de beller')}${vink('voorlezen', 'Lees de beller voor', 'Met de Nederlandse stem van dit apparaat')}${vink('hulp', 'Geef mij aanwijzingen', 'Een regel bovenin zegt wat je nu kunt doen')}</div>`;

function beginscherm(): TemplateResult {
  const oud = lees<{ versie?: number }>(BEWAAR, {}) as Partial<Spel>, kan = oud.versie === 1 && !oud.afgelopen, boek = lees(BOEK, { lijst: [] as { op: number; gem: number; n: number }[] }).lijst;
  const seg = <T extends string | number>(naam: string, opties: [T, string][], nu: T, zet: (x: T) => void) => html`<fieldset><legend>${naam}</legend><div class="segment">${opties.map(([w, t]) => html`<button class="knop ${nu === w ? 'aan' : ''}" aria-pressed=${nu === w} @click=${() => { zet(w); schrijf(KEUR, keur); ververs(); }}>${t}</button>`)}</div></fieldset>`;
  return html`<div class="begin"><div class="links"><h1>Meldkamer</h1><p>Neem 112 op, praat met de beller en stuur politie, brandweer en ambulance de weg op.</p>
    ${kan ? html`<button class="knop groen groot" @click=${() => begin(oud as Spel)}>Ga verder met je dienst van ${klok(oud as Spel, oud.tijd, false)}</button>` : nothing}
    <div class="keuzes">${seg('Hoe lang duurt je dienst?', [[1800, 'Half uur'], [3600, 'Eén uur'], [7200, 'Twee uur']], keur.duur, (x) => { keur.duur = x; })}${seg('Hoe druk is het?', [['rustig', 'Rustig'], ['normaal', 'Normaal'], ['druk', 'Druk']], keur.drukte, (x) => { keur.drukte = x; })}</div>
    <button class="knop ${kan ? '' : 'groen'} groot" @click=${() => begin(null)}>Begin een nieuwe dienst</button>${instelVakken()}
    ${boek.length ? html`<p>Je laatste dienst kreeg een ${getal(boek[boek.length - 1].gem)}. Je beste is een ${getal(Math.max(...boek.map((b) => b.gem)))}.</p>` : nothing}
    <p class="echt">Dit is een spel. De tijd loopt tussen gesprekken sneller dan in het echt. Heb je echt hulp nodig? Bel 112.</p></div><figure><img src="/werkplek.webp" srcset="/werkplek-klein.webp 960w, /werkplek.webp 1600w" sizes="(max-width: 920px) 100vw, 65vw" alt="Een centralist aan een bureau met drie schermen" /></figure></div>`;
}
const rapport = (x: Spel): TemplateResult => html`<main class="rapport"><h1>Je dienst zit erop</h1>${x.cijfers.length ? html`<div class="som"><span class="cijfer ${cijferKlas(gemiddeld(x))}">${getal(gemiddeld(x))}</span><p>Je handelde ${x.cijfers.length} ${x.cijfers.length === 1 ? 'melding' : 'meldingen'} af tussen ${klok(x, 0, false)} en ${klok(x, x.tijd, false)}.</p></div>${x.cijfers.map(oordeel)}` : html`<p>Er zijn geen meldingen afgerond.</p>`}<button class="knop groen" @click=${() => { s = null; schrijf(BEWAAR, null); ververs(); }}>Terug naar het begin</button></main>`;

let regelTel = '', kladTel = '';
function toon(): void {
  const x = s; if (!x) { render(HOOFD ? beginscherm() : html`<p class="laadt">${ui.geenHoofd ? 'Open eerst het spel in het hoofdvenster en begin een dienst.' : 'Wacht op het hoofdvenster'}</p>`, app); return; }
  if (x.afgelopen) { render(HOOFD ? rapport(x) : html`<p class="laadt">De dienst zit erop. Je rapport staat in het hoofdvenster.</p>`, app); return; }
  const balkje = belbalk(x);
  render(html`<div class="tafel ${balkje === nothing ? '' : 'heeftbel'}">${balk(x)}${hintbalk(x)}${ui.scherm === 1 ? telefonie(x) : ui.scherm === 2 ? incidenten(x) : kaart(x)}${balkje}</div>
    ${ui.toast && !ui.oordeel ? html`<div class="toast" role="status"><span class="cijfer ${cijferKlas(ui.toast.cijfer)}">${getal(ui.toast.cijfer)}</span><div>${ui.toast.verhaal}<br /><button @click=${() => { ui.oordeel = ui.toast; ui.toast = null; ververs(); }}>Bekijk waarom</button></div></div>` : nothing}
    ${ui.oordeel ? venster('Zo ging het', () => { ui.oordeel = null; }, oordeel(ui.oordeel)) : ui.instel ? venster('Instellingen', () => { ui.instel = false; }, html`${instelVakken()}<div class="actierij"><button class="knop rood" @click=${() => { ui.instel = false; stuur({ d: 'stop' }); klaarMelden(); }}>Beëindig dienst</button></div>`) : nothing}`, app);
  const dl = app.querySelector('dialog'); if (dl && !dl.open) dl.showModal();
  if (ui.scherm === 3) { grote.teken(x, ui.filter); if (!smal.matches) kleine.teken(x, ui.filter); }
  const r = document.getElementById('regels'), g = gesprekNu(x), t = g ? `${g.id}${g.regels.length}${g.bezig}` : ''; if (r && t !== regelTel) r.scrollTop = r.scrollHeight; regelTel = t;
  const k = document.getElementById('klad'), i = incidentNu(x), n = i ? `${i.id}${i.kladblok.length}` : ''; if (k && n !== kladTel) k.scrollTop = k.scrollHeight; kladTel = n;
}

app.textContent = ''; opRoute(ververs); toon();
if (HOOFD) { void haalStatus().then((x) => { status = x; }); laatst = performance.now(); setInterval(tik, 250); addEventListener('beforeunload', () => { if (s && !s.afgelopen) schrijf(BEWAAR, s); }); }
else { kanaal.postMessage({ t: 'hallo', n: vast_scherm }); addEventListener('pagehide', () => kanaal.postMessage({ t: 'dag', n: vast_scherm })); setInterval(() => { if (performance.now() - laatst > 3000) { ui.geenHoofd = true; if (!s) ververs(); kanaal.postMessage({ t: 'hallo', n: vast_scherm }); } }, 1500); document.title = `Meldkamer, scherm ${vast_scherm}`; }
if (import.meta.env.DEV || location.hostname === 'localhost') Object.assign(window, { mk: { get s() { return s; }, voerUit, vraag } });
