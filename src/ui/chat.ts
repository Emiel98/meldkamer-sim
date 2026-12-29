import { jaTekst } from '../spel/eenheden';
import { html, nothing, type TemplateResult } from 'lit-html';
import { live } from 'lit-html/directives/live.js';
import { DIENST, vast, type Eenheid } from '../spel/eenheden';
import { BUITENVRAAG, BUITENVRAGEN, INFO, INFOS, WIL } from '../spel/instantie';
import { incidentNu, klok, STUREND, vrij, type Opdracht, type Porto, type Spel, magAntwoord } from '../spel/sim';
import { soort } from '../spel/meldingen';
import { EXTERN, EXTERNEN, type ExternId } from '../spel/zorg';
import { ic } from './icons';
import { ergerknop, grootknop } from './opschaal';
import { chat } from './regie';
import { over, samen, st, statusVlak, stuur, ui, vanMij, ververs, waarTekst } from './staat';

/** Vaste vragen en opdrachten voor een eenheid. */
const VRAGEN: [Opdracht, string][] = [
  ['sitrep', 'Hoe is het bij jullie?'],
  ['positie', 'Waar zijn jullie?'],
  ['zien', 'Wat zien jullie?'],
  ['gewonden', 'Zijn er gewonden?'],
  ['nodig', 'Hulp nodig?'],
  ['duurt', 'Hoe lang nog?'],
  ['veilig', 'Is het veilig?'],
  ['verdachte', 'Is er een verdachte?'],
  ['code', 'Vraag patiëntcode'],
  ['arts', 'Is de arts vrij?'],
  ['info', 'Vertel wat de melder zei'],
  ['voorzichtig', 'Wees voorzichtig'],
  ['volgrit', 'Er is een volgende melding'],
];
export function vragenknoppen(e: Eenheid): TemplateResult {
  const v = vast(e.id),
    bezig = !!e.incident && e.status !== 'AV',
    mag = (k: Opdracht): boolean =>
      k === 'code'
        ? v.dienst === 'am' && v.rol !== 'MMT'
        : k === 'arts'
          ? v.rol === 'MMT'
          : k === 'verdachte'
            ? v.dienst === 'po' && bezig
            : k === 'volgrit'
              ? ['NZ', 'AZ', 'TP', 'VV', 'OV'].includes(e.status)
              : k === 'sitrep' || k === 'positie'
                ? true
                : bezig;
  return html`<div class="opdrachten">${VRAGEN.filter(([k]) => mag(k) && (!STUREND.includes(k) || !st.s || vanMij(st.s, e.id))).map(([k, n]) => html`<button class="knop" @click=${() => stuur({ d: 'opdracht', eenheid: e.id, wat: k })}>${n}</button>`)}</div>`;
}
/** Het nieuwste bericht van deze eenheid waar je nog niets op zei. Na een kwartier hoeft dat niet meer. */
export { magAntwoord };
export const antwoorden = (p: Porto): TemplateResult =>
  html`<button class="knop groen" @click=${() => stuur({ d: 'porto', id: p.id })}>Begrepen</button><button class="knop" @click=${() => stuur({ d: 'porto', id: p.id, zeg: 'hoogte' })}>Houd me op de hoogte</button><button class="knop" @click=${() => stuur({ d: 'porto', id: p.id, zeg: 'goed' })}>Goed gedaan</button>`;

/** `wie` is een roepnaam, een instantie met `x:` ervoor, of `samen` voor de medespelers. */
export function openChat(wie = ''): void {
  ui.paneel = 'chat';
  ui.chat = wie;
  ui.chattekst = '';
  ui.venster = '';
  if (wie === 'samen') ui.nieuwChat = 0;
  ververs();
}
const veld = (stuurTekst: (t: string) => void, uitleg: string, uit = false): TemplateResult =>
  html`<form class="zeg" @submit=${(e: Event) => {
    e.preventDefault();
    const t = ui.chattekst.trim();
    if (!t || uit) return;
    ui.chattekst = '';
    stuurTekst(t);
    ververs();
  }}><label class="wis" for="chattekst">${uitleg}</label><input id="chattekst" autocomplete="off" maxlength="240" placeholder=${uitleg} .value=${live(ui.chattekst)} @input=${(
    e: Event,
  ) => {
    ui.chattekst = (e.target as HTMLInputElement).value;
  }} /><button class="knop" aria-label="Verstuur" ?disabled=${uit}>${ic.stuur}</button></form>`;

export function chatvak(x: Spel): TemplateResult {
  const wie = ui.chat;
  if (wie === 'samen' && samen.code)
    return html`${kop('Medespelers', `${samen.leden.length} in deze dienst`)}<div class="rol chat" id="chat">${samen.praat.map((p) => (p.systeem ? html`<p class="regel s">${p.tekst}</p>` : html`<p class="regel ${p.wie === st.ik ? 'j' : 'b'}"><small>${p.naam}</small>${p.tekst}</p>`))}${samen.praat.length ? nothing : html`<p class="leeg">Nog geen berichten.</p>`}</div>${veld(chat, 'Bericht aan de anderen')}`;
  if (wie.startsWith('x:')) return instantie(x, wie.slice(2) as ExternId);
  const e = x.eenheden.find((q) => q.id === wie);
  return e ? eenheid(x, e) : lijst(x);
}
const kop = (naam: string, sub: unknown, extra: unknown = nothing): TemplateResult =>
  html`<div class="chatkop"><button class="knop" aria-label="Alle chats" @click=${() => openChat()}>${ic.terug}</button>${extra}<div><b>${naam}</b><small>${sub}</small></div></div>`;

function lijst(x: Spel): TemplateResult {
  const rang = (e: Eenheid): number =>
      e.sa
        ? 0
        : x.porto.some((p) => p.eenheid === e.id && (p.vraag ? p.antwoord === undefined : magAntwoord(x, p)))
          ? 1
          : e.incident
            ? 2
            : vrij(e)
              ? 4
              : 3,
    l = x.eenheden.filter((e) => e.status !== 'BD').sort((a, b) => rang(a) - rang(b) || a.id.localeCompare(b.id)),
    i = incidentNu(x, st.ik),
    z = i && i.status !== 'gesloten' ? x.zaken[i.zaak] : undefined;
  return html`<div class="rol chatlijst">${samen.code ? html`<button class="chatwie" @click=${() => openChat('samen')}><span class="st leegst">${ic.mensen}</span><b>Medespelers</b><small>${samen.praat.at(-1)?.tekst ?? 'Nog geen berichten'}</small>${ui.nieuwChat ? html`<span class="tel">${ui.nieuwChat}</span>` : html`<span></span>`}</button>` : nothing}
    <div class="diensttitel grijs">Instanties<span>${z ? `over ${i!.id}` : ''}</span></div>${EXTERNEN.map((k) => {
      const s = z?.extern[k],
        open = s?.gevraagd !== undefined && s.gebeld === undefined && !s.op;
      return html`<button class="chatwie ${open ? 'wacht' : ''}" @click=${() => openChat(`x:${k}`)}><span class="st leegst">${ic.bel}</span><b>${EXTERN[k].naam}</b><small>${s?.er !== undefined ? 'Ter plaatse' : s?.komt !== undefined ? `Komt om ${klok(x, s.komt, false)}` : open ? 'Een eenheid vraagt om hen' : s?.af ? 'Afgezegd' : s?.info?.length ? 'Wil meer weten' : ''}</small><span></span></button>`;
    })}
    <div class="diensttitel grijs">Eenheden<span>${l.length} in dienst</span></div>${l.map((e) => {
      const p = x.porto.findLast((q) => q.eenheid === e.id),
        r = rang(e),
        bij = x.incidenten.find((q) => q.id === e.incident),
        // Een bericht over de vorige melding zegt niets over waar hij nu mee bezig is.
        oud = !!p && !!bij && p.incident !== bij.id && r > 1,
        tekst =
          p && !oud
            ? `${p.van === 'm' ? 'Jij: ' : ''}${p.tekst}`
            : bij?.soort
              ? soort(bij.soort).naam
              : vast(e.id).naam;
      return html`<button class="chatwie ${r < 2 ? 'wacht' : ''}" @click=${() => openChat(e.id)}>${statusVlak(e.status, e.id)}<b>${e.id}</b><small>${e.sa ? 'Wil iets zeggen' : tekst}</small><span>${over(x, e.id)}</span></button>`;
    })}</div>`;
}
function eenheid(x: Spel, e: Eenheid): TemplateResult {
  const i = x.incidenten.find((q) => q.id === e.incident),
    l = x.porto.filter((p) => p.eenheid === e.id).slice(-40),
    laatst = l.at(-1),
    vraagt = l.find((p) => p.vraag && p.antwoord === undefined);
  return html`${kop(e.id, i ? `${i.soort ? soort(i.soort).naam : 'Incident'}, ${waarTekst(i)}` : `${DIENST[vast(e.id).dienst]}, ${vast(e.id).naam}`, statusVlak(e.status, e.id))}
    <div class="rol chat" id="chatregels">${l.map((p) => html`<p class="regel ${p.van === 'm' ? 'j' : 'b'}"><small>${klok(x, p.t, false)}</small>${p.tekst}</p>`)}${laatst?.open ? html`<p class="regel b typt">…</p>` : nothing}${l.length ? nothing : html`<p class="leeg">Nog niets gezegd. Stel een vraag of typ zelf iets.</p>`}</div>
    <div class="chatknoppen">${e.sa ? html`<div class="opdrachten"><button class="knop groen" @click=${() => stuur({ d: 'kom', eenheid: e.id })}>Kom maar</button></div>` : vraagt && vraagt.soort !== 'bestemming' ? html`<div class="opdrachten">${ergerknop(vraagt, i)}${grootknop(vraagt, i)}<button class="knop ${grootknop(vraagt, i) === nothing ? 'groen' : ''}" @click=${() => stuur({ d: 'porto', id: vraagt.id })}>${jaTekst(vraagt)}</button></div>` : laatst && magAntwoord(x, laatst) ? html`<div class="opdrachten">${antwoorden(laatst)}</div>` : nothing}${vragenknoppen(e)}</div>
    ${veld((t) => stuur({ d: 'vrijuit', eenheid: e.id, tekst: t }), `Typ iets aan ${e.id}`, !!laatst?.open)}`;
}
function instantie(x: Spel, k: ExternId): TemplateResult {
  const open = x.incidenten.filter((q) => q.status !== 'gesloten'),
    nu = incidentNu(x, st.ik),
    i = nu && nu.status !== 'gesloten' ? nu : undefined,
    z = i && x.zaken[i.zaak],
    s = z?.extern[k],
    l = i
      ? x.gesprekken
          .filter((g) => g.extern === k && g.incident === i.id)
          .flatMap((g) => g.regels)
          .filter((r) => r.w !== 's')
          .sort((a, b) => a.id - b.id)
      : [],
    typt = !!i && x.gesprekken.some((g) => g.chat && g.extern === k && g.incident === i.id && g.bezig),
    mist = s?.af ? [] : WIL[k].filter((q) => !s?.info?.includes(q));
  return html`${kop(EXTERN[k].naam, s?.er !== undefined ? 'Ter plaatse' : s?.komt !== undefined ? `Komt om ${klok(x, s.komt, false)}` : s?.af ? 'Afgezegd, er komt niemand' : 'Nog niet onderweg')}
    <label class="los chatover">Over welk incident?<select @change=${(e: Event) => {
      const v = (e.target as HTMLSelectElement).value;
      if (v) stuur({ d: 'kies', incident: v });
    }}>${i ? nothing : html`<option value="">${open.length ? 'Kies een incident' : 'Er is geen open incident'}</option>`}${open.map((q) => html`<option value=${q.id} ?selected=${q.id === i?.id}>${q.id}, ${q.soort ? soort(q.soort).naam : 'soort onbekend'}, ${waarTekst(q)}</option>`)}</select></label>
    <div class="rol chat" id="chatregels">${l.map((r) => html`<p class="regel ${r.w}">${r.t}</p>`)}${typt ? html`<p class="regel b typt">…</p>` : nothing}${l.length ? nothing : html`<p class="leeg">${i ? 'Vertel waar het is en wat er aan de hand is. Zij vragen vanzelf wat ze nog missen.' : 'Kies eerst een incident.'}</p>`}</div>
    ${i ? html`<div class="chatknoppen"><h3>Geef door</h3><div class="opdrachten">${INFOS.map((q) => html`<button class="knop ${s?.info?.includes(q) ? 'klaar' : mist[0] === q ? 'aan' : ''}" ?disabled=${typt} @click=${() => stuur({ d: 'chat', wie: k, incident: i.id, wat: q })}>${INFO[q].kort}</button>`)}</div><h3>Vraag</h3><div class="opdrachten">${BUITENVRAGEN.map((q) => html`<button class="knop" ?disabled=${typt} @click=${() => stuur({ d: 'chat', wie: k, incident: i.id, vraag: q })}>${BUITENVRAAG[q].kort}</button>`)}</div></div>${veld((t) => stuur({ d: 'chat', wie: k, incident: i.id, tekst: t }), `Typ iets aan ${EXTERN[k].bel}`, typt)}` : nothing}`;
}
