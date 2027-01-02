import { credits } from './munten';
import { html, nothing, type TemplateResult } from 'lit-html';
import { avondInDienst } from './avond';
import { GRIP, gevaarBij, jaagt, schaalNaam, WEERTEKST } from '../spel/bijzonder';
import { type Rol, vast } from '../spel/eenheden';
import { plus } from '../spel/regels';
import { literSom } from '../spel/tank';
import { plek } from '../spel/gebied';
import { soort } from '../spel/meldingen';
import {
  aanwezigen,
  eenheid,
  kanTerug,
  klok,
  uurNu,
  type Incident,
  type Porto,
  type Spel,
  type Zaak,
} from '../spel/sim';
import { ic } from './icons';
import { leidt, mijnTaken, naarScherm, st, stuur, ui, ververs } from './staat';

/* Alles wat een incident groter maakt dan een gewone inzet. Beide layouts tonen dit als tabblad bij het incident. */
const GROOT = ['schaal', 'grip', 'alert'];
/** Een eenheid vraagt om opschalen, GRIP of een NL-Alert en jij hebt nog niets gedaan. */
export const vraagtGroot = (x: Spel, i: Incident): number =>
  x.porto.filter((p) => p.incident === i.id && p.vraag && p.antwoord === undefined && GROOT.includes(p.soort ?? ''))
    .length;
export const kanGroot = (i: Incident): boolean =>
  i.status === 'open' && !!i.plek && i.soort !== 'arrestant' && !(i.soort && soort(i.soort).bel);
export const naarOpschalen = (i: Incident): void => {
  stuur({ d: 'kies', incident: i.id });
  ui.incTab = 'groot';
  ui.inctel = '';
  ui.incvan = i.id;
  naarScherm(2);
  ververs();
};
/** De knop die past bij wat een eenheid over de porto vraagt. */
export function grootknop(p: Porto, i: Incident | undefined): TemplateResult | typeof nothing {
  if (!i || i.status !== 'open' || !p.soort || !GROOT.includes(p.soort)) return nothing;
  const n = p.x ?? 1;
  return p.soort === 'schaal'
    ? html`<button class="knop groen" @click=${() => {
        stuur({ d: 'schaal', incident: i.id, x: n });
        stuur({ d: 'kies', incident: i.id });
        naarScherm(2);
      }}>Schaal op naar ${schaalNaam(n, i.soort).toLowerCase()}</button>`
    : p.soort === 'grip'
      ? html`<button class="knop groen" @click=${() => {
          stuur({ d: 'grip', incident: i.id, x: n });
          stuur({ d: 'kies', incident: i.id });
        }}>Kondig GRIP ${n} af</button>`
      : html`<button class="knop groen" @click=${() => stuur({ d: 'waarschuw', incident: i.id, soort: 'nl' })}>Verstuur NL-Alert</button>`;
}
/** Wordt het erger, dan vraagt de eenheid om meer haast. Valt het mee, dan kan er iemand terug. */
export const ergerknop = (p: Porto, i: Incident | undefined): TemplateResult | typeof nothing =>
  p.soort === 'erger' && p.x && i?.status === 'open' && i.prio && i.prio > p.x
    ? html`<button class="knop groen" @click=${() => stuur({ d: 'form', incident: i.id, veld: { prio: p.x as 1 | 2 } })}>Zet op prioriteit ${p.x}</button>`
    : p.soort === 'mee' && i?.status === 'open' && st.s && kanTerug(st.s, st.s.zaken[i.zaak]).length
      ? html`<button class="knop groen" @click=${() => {
          stuur({ d: 'mee', incident: i.id });
          stuur({ d: 'porto', id: p.id });
        }}>Stuur terug</button>`
      : p.soort === 'jacht' && i && st.s && jaagt(st.s, i) && magStaken(st.s)
        ? html`<button class="knop rood" @click=${() => stuur({ d: 'staak', incident: i.id })}>Stop de achtervolging</button>`
        : nothing;
/** Een achtervolging stopt wie de politie of de marechaussee stuurt. */
const magStaken = (x: Spel): boolean => mijnTaken(x).some((t) => t === 'po' || t === 'km');
const knop = (
  naam: string,
  uitleg: unknown,
  doe: () => void,
  o: { klaar?: boolean; uit?: boolean; wil?: boolean } = {},
): TemplateResult =>
  html`<button class="grootknop ${o.klaar ? 'klaar' : ''} ${o.wil ? 'wil' : ''}" ?disabled=${o.klaar || o.uit} @click=${doe}><b>${o.klaar ? ic.ok : nothing}${naam}</b><small>${uitleg}</small></button>`;
const blok = (titel: string, inhoud: unknown, rechts: unknown = nothing): TemplateResult =>
  html`<section class="grootblok"><h3>${titel}<span>${rechts}</span></h3>${inhoud}</section>`;
export const KORT: Partial<Record<Rol, string>> = {
  TS: 'Tankautospuit',
  HW: 'Hoogwerker',
  HV: 'Hulpverlening',
  AMB: 'Ambulance',
  NH: 'Politie',
  HG: 'Hondengeleider',
  WO: 'Duikteam',
  WT: 'Watertank',
  SB: 'Schuimblusser',
  GS: 'Verkenner',
  HEP: 'Helikopter',
};

/** Hoeveel water er is, hoeveel er komt en hoeveel deze brand vraagt. */
function waterblok(x: Spel, z: Zaak): TemplateResult | typeof nothing {
  const wil = z.water?.wil;
  if (!wil || !plus().waterAan) return nothing;
  const l = (n: number): string => n.toLocaleString('nl-NL'),
    er = literSom(aanwezigen(x, z)),
    // Slangen en pompen maken ook van het water dat er al is meer, dus alles samen telt.
    komt =
      literSom([
        ...aanwezigen(x, z),
        ...x.incidenten
          .filter((q) => q.zaak === z.id && q.status === 'open')
          .flatMap((q) => q.eenheden)
          .filter((id) => ['AL', 'AR', 'UG'].includes(eenheid(x, id).status))
          .map(vast),
      ]) - er,
    deel = (n: number): string => `${Math.min(100, Math.round((n / wil) * 100))}%`;
  return blok(
    'Water',
    html`<div class="waterbalk" role="img" aria-label="${l(er)} van ${l(wil)} liter water is er"><i style="width:${deel(er + komt)}"></i><b style="width:${deel(er)}"></b></div><p>${er >= wil ? 'Er is genoeg water.' : er + komt >= wil ? `Er is genoeg water onderweg: ${l(komt)} liter.` : `Nog ${l(wil - er - komt)} liter te weinig. Het blussen duurt zo langer.`}</p>`,
    `${l(er)} van ${l(wil)} liter`,
  );
}

export function opschalen(x: Spel, i: Incident): TemplateResult {
  const z = x.zaken[i.zaak],
    j = jaagt(x, i),
    s = i.soort ? soort(i.soort) : undefined,
    wil = (soort: string, n?: number): boolean =>
      x.porto.some(
        (p) =>
          p.incident === i.id &&
          p.soort === soort &&
          p.vraag &&
          p.antwoord === undefined &&
          (n === undefined || (p.x ?? 1) === n),
      ),
    b = z.burgernet;
  if (j) {
    const n = [...new Set(i.eenheden)].filter((id) => {
        const e = eenheid(x, id);
        return e.status === 'AV' && e.incident === i.id;
      }).length,
      p = plek(j.naar),
      gevaar = gevaarBij(x, i, j);
    return html`<div class="groot"><section class="grootblok jacht"><h3>${j.auto}<span class="kenteken">${j.kenteken}</span></h3><p>Rijdt rond de ${j.snel} kilometer per uur richting de ${p.straat} in ${p.plaats}. ${n ? `${n} ${n === 1 ? 'eenheid volgt' : 'eenheden volgen'} hem.` : 'Niemand heeft hem nu in beeld.'}</p><p><b>Actief sinds:</b> ${Math.floor(Math.max(0, x.tijd - j.begon) / 60)} min ${Math.floor(Math.max(0, x.tijd - j.begon) % 60)} sec</p>${gevaar.length ? html`<p role="status"><b>Let op:</b> ${gevaar.join(', ')}. Weeg af of doorgaan nog veilig is.</p>` : nothing}<p>Beoordeel of extra ondersteuning nodig is en houd rekening met de veiligheid.</p>${magStaken(x) ? html`<button class="knop rood" @click=${() => stuur({ d: 'staak', incident: i.id })}>Staak de achtervolging</button>` : nothing}</section></div>`;
  }
  return html`<div class="groot">
    ${s?.dienst === 'br' ? blok('Hoe groot is het?', html`<div class="grootrij">${[1, 2, 3].map((n) => knop(schaalNaam(n, i.soort), n === (i.schaal ?? 0) + 1 ? 'Kies meteen wie erbij moet' : n <= (i.schaal ?? 0) ? 'Opgeschaald' : ['', 'Twee tot drie voertuigen', 'Drie tot vier voertuigen', 'Alles wat kan'][n], () => stuur({ d: 'schaal', incident: i.id, x: n }), { klaar: n <= (i.schaal ?? 0), wil: wil('schaal') && n === (i.schaal ?? 0) + 1 }))}</div>`, i.keuze.length ? `${i.keuze.length} klaar om te alarmeren` : nothing) : nothing}
    ${waterblok(x, z)}
    ${blok(
      'Waarschuw de omgeving',
      html`<div class="grootrij">${knop('NL-Alert', i.alert !== undefined ? `Verstuurd om ${klok(x, i.alert, false)}` : 'Iedereen in de buurt krijgt een bericht met wat ze moeten doen', () => stuur({ d: 'waarschuw', incident: i.id, soort: 'nl' }), { klaar: i.alert !== undefined, wil: wil('alert') })}
      ${knop('Burgernet', b ? (b.uit === 'tip' ? 'Er kwam een tip binnen' : b.uit ? 'Niemand heeft iets gezien' : `Loopt sinds ${klok(x, b.t, false)}`) : 'Buurtbewoners kijken uit. Werkt alleen met een signalement of voertuig', () => stuur({ d: 'waarschuw', incident: i.id, soort: 'burgernet' }), { klaar: !!b })}
      ${s?.dienst === 'am' || z.aed ? knop('Burgerhulp met AED', z.aed ? (z.aed.er ? 'Is ter plaatse' : 'Onderweg') : 'Buren met een AED bij een reanimatie', () => stuur({ d: 'aed', incident: i.id }), { klaar: !!z.aed }) : nothing}</div>`,
    )}
    ${blok('Overleg (GRIP)', html`<div class="grootrij">${[1, 2, 3].map((n) => knop(`GRIP ${n}`, GRIP[n], () => stuur({ d: 'grip', incident: i.id, x: n }), { klaar: n <= (i.grip ?? 0), wil: wil('grip', n) }))}</div>`, i.grip ? `GRIP ${i.grip}` : nothing)}
    ${blok('Veilig aanrijden', i.ugs ? html`<p>Brandweer en ambulance wachten bij de ${plek(i.ugs).straat} in ${plek(i.ugs).plaats}. De politie rijdt door.</p><button class="knop groen" @click=${() => stuur({ d: 'ugs', incident: i.id, aan: false })}>Het is veilig, rijd door</button>` : html`<p>Is het nog niet veilig? Laat brandweer en ambulance dan om de hoek wachten. De politie gaat voor.</p><button class="knop" @click=${() => stuur({ d: 'ugs', incident: i.id, aan: true })}>Kies een verzamelplek</button>`)}</div>`;
}

/* ---------- Weer en bijzondere avond ---------- */
const aftel = (x: Spel): TemplateResult | string => {
  const u = uurNu(x);
  if (u < 6) return 'Nieuwjaarsnacht';
  const m = Math.ceil((24 - u) * 60);
  return m > 360
    ? 'Oud en nieuw'
    : html`Nog ${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}<i> tot middernacht</i>`;
};
/** Klein knopje bij de klok: het echte weer, en op oudejaarsavond hoe lang het nog duurt. */
export const weerknop = (x: Spel): TemplateResult | typeof nothing =>
  (x.weer && x.opties.weer !== false) || x.feest || x.avond
    ? html`<button class="weerknop ${x.weer?.soort ? 'let' : ''} ${x.feest || x.avond ? 'feest' : ''}" title="Weer en avond" aria-label="Weer en avond" @click=${() => {
        ui.venster = 'weer';
        ververs();
      }}>${x.feest || x.avond ? html`<b class="avond">${ic.maan}<span>${x.feest ? aftel(x) : x.avond!.naam}</span></b>` : nothing}${x.weer && x.opties.weer !== false ? html`<span>${x.weer.temp}°<i> ${x.weer.tekst}</i></span>` : nothing}</button>`
    : nothing;
const vink = (aan: boolean, titel: string, uitleg: string, zet: (v: boolean) => void): TemplateResult =>
  html`<label class="vink"><input type="checkbox" .checked=${aan} ?disabled=${!leidt()} @change=${(e: Event) => {
    zet((e.target as HTMLInputElement).checked);
    ververs();
  }} /><span>${titel}<small>${uitleg}</small></span></label>`;
/** Aan of uit, tijdens de dienst. Alleen wie de dienst leidt, kan dit veranderen. */
export const avondVinken = (x: Spel): TemplateResult =>
  html`<div class="instel">${vink(x.opties.weer !== false, 'Het echte weer telt mee', 'Gladheid, mist, storm of regen maakt ritten langer en geeft andere meldingen', (v) => stuur({ d: 'optie', o: { weer: v } }))}</div>${avondInDienst(x)}`;
export function weervenster(x: Spel): TemplateResult {
  const w = x.opties.weer !== false ? x.weer : undefined;
  return html`${w ? html`<div class="weer"><b>${w.temp}°</b><div><strong>${w.tekst}</strong><small>Windstoten tot ongeveer ${w.wind} kilometer per uur${w.regen ? `, ${w.regen.toLocaleString('nl-NL')} millimeter regen per uur` : ''}</small></div></div><p>${WEERTEKST[w.soort] || 'Dit weer verandert niets aan je dienst.'}${WEERTEKST[w.soort] ? '.' : ''}</p>` : nothing}${avondVinken(x)}${w ? html`<p class="klein">Weer: <a class="koppeling" href="https://api.met.no/" target="_blank" rel="noopener noreferrer">MET Norway</a>, CC BY 4.0. Windstoten zijn een schatting.</p>` : nothing}`;
}

/* ---------- Wat er nieuw is ---------- */
export const NIEUWS = '2027-01-02c';
/** Voor spelers: vertel wat zij merken, en nooit iets over het beheer. */
const CREDITNIEUWS: [string, string] = [
  'Credits verdienen en gebruiken',
  'Je krijgt credits voor weekopdrachten en als je korps groeit. Neem er meteen iemand met opleiding mee aan, koop een voertuig of rond een melding eerder af. Je vindt ze bij Overzicht, onder Geld.',
];
export const NIEUW: [string, string][] = [
  [
    'Chat met je vrienden',
    'Je kunt een vriend nu los een bericht sturen. Tik bij Samen op Chat achter zijn naam. Tijdens een dienst vind je het bij Samen spelen.',
  ],
  [
    'Altijd een bericht op je telefoon',
    'Schrijft een vriend, iemand in je team of iemand in je gezamenlijke dienst, dan krijg je een bericht op je telefoon. Ook als je het spel open hebt. Zet het aan of uit bij Instellingen, onder Berichten op je telefoon.',
  ],
  [
    'Verzoeken en uitnodigingen komen meteen binnen',
    'Vraagt iemand of je vrienden wilt worden, of nodigt hij je uit om mee te spelen? Dan zie je dat direct, op elk tabblad. Je hoeft het spel niet meer te verversen. Nieuwe berichten van je team zie je ook meteen.',
  ],
  [
    'Jij kiest wie je stuurt',
    'De knop Voorstel is weg. Je kiest zelf uit de lijst. De eerste eenheid ter plaatse zegt over de porto wie er nog bij moet, en met één tik zet je die klaar. Stuur je vaak hetzelfde? Maak dan je eigen voorstel, dan krijg je daar een knop voor.',
  ],
  [
    'Politie, marechaussee en arrestantenbus',
    'De marechaussee mag ook politiemeldingen doen. Meldingen voor de marechaussee zelf doet de politie niet. De arrestantenbus haalt alleen nog verdachten op en gaat niet mee naar andere meldingen.',
  ],
  [
    'Met acht spelers, en alleen jouw dienst',
    'Je speelt nu met maximaal acht mensen samen. Doe je één dienst, tik dan boven de lijst met incidenten op Mijn dienst. Dan zie je alleen wat voor jou is.',
  ],
  [
    'Sleep je indeling',
    'Bij Indeling sleep je mensen naar een ander voertuig of een andere post, en voertuigen naar een andere post. Op een telefoon houd je eerst even vast.',
  ],
  [
    'Specialisaties doen meer',
    'Maak je van een post een waterpost, natuurpost of snelwegpost, dan krijg je nu ook vaker zulke meldingen en gaat het werk daar sneller. Voor een waterpost tellen het strand en de zee nu ook mee.',
  ],
  [
    'Volle cellen en ziekenhuizen',
    'Zit een bureau vol, dan wacht de auto tot er een cel vrij is. Jij kiest: wachten, naar een ander bureau of de verdachte vrijlaten. Maak cellen leeg door arrestanten naar een gevangenis te brengen, en bedden door opgeknapte patiënten naar de revalidatie te brengen. Dat levert salaris op. Je vindt het bij Zorg. Op de kaart van je korps kun je samenwerken met een ziekenhuis.',
  ],
  [
    'Breid je posten uit',
    'Maak een bureau, kazerne of standplaats groter, en bouw er iets bij: cellen, een werkplaats, een uitrukhal en meer. Ook Rijkswaterstaat, de waterredding, Defensie en de marechaussee doen mee. Bouwen kost geld en tijd. Je vindt het bij je eigen post op de kaart. Wat er al staat, blijft staan.',
  ],
  [
    'Van klein naar heel groot',
    'Er zijn 25 nieuwe meldingen die flink uit de hand kunnen lopen: op de weg, aan zee, met explosieven en bij politie, brandweer en ambulance. Een eenheid kan dan vragen om een NL-Alert of om GRIP 1, 2 of 3. Dat doe je bij het incident, onder Opschalen.',
  ],
  [
    'Meer werk op de weg, op zee en met explosieven',
    'Rijkswaterstaat, de waterredding en Defensie krijgen er samen ruim vijftig soorten meldingen bij. Veel daarvan kunnen uit de hand lopen als de hulp te laat is.',
  ],
  [
    'Verzorging en logistiek',
    'De brandweer krijgt een verzorgingsvoertuig, een haakarmbak verzorging en een logistiek voertuig. Met eten, drinken, slangen en schone pakken ter plaatse is een grote inzet eerder klaar.',
  ],
  [
    'Explosieven opruimen met Defensie',
    'Open een kazerne van Defensie en leid mensen op tot explosievenopruimer, geleider van een explosievenhond of duiker. Zij komen voor oude bommen, handgranaten en verdachte pakketten, ook als die onder water liggen. Met een robot, een hond of een zoekteam erbij is het werk eerder klaar.',
  ],
  [
    'Redding op het water',
    'Open een reddingsstation aan de kust of aan een groot meer. Je neemt er eigen redders aan en koopt er boten, een quad, een kusthulpverleningsvoertuig of een SAR-helikopter. Zij helpen bij meldingen op het strand en op open water. Een boot vaart in een rechte lijn en komt niet op de weg.',
  ],
  [
    'Rijkswaterstaat en bergers',
    'Open een steunpunt van Rijkswaterstaat langs de snelweg. Je neemt er eigen mensen aan en leidt ze op tot weginspecteur of berger. Zij komen voor auto’s met pech, rommel op de weg en gekantelde vrachtwagens. Bij Voertuigen, Personeel en Indeling heeft Rijkswaterstaat een eigen knop.',
  ],
  [
    'Redden bij een instorting',
    'Nieuw werk: een ingestorte gevel, een balkon, een sleuf of een heel huis. Koop een tankautospuit STH of een haakarmbak STH om te stutten en mensen te bevrijden, of een tankautospuit of vrachtwagen USAR om onder puin te zoeken. Pas als je er een hebt, krijg je deze meldingen. Met een speurhond, personeelsbus, motor of quad van USAR gaat het zoeken sneller.',
  ],
  [
    'Extra hulp bij een natuurbrand',
    'Een landelijk adviseur, een handcrewbus, een vrachtwagen met gereedschap en een blushelikopter. Zijn er al twee brandweervoertuigen, dan is de brand met deze hulp eerder onder controle. De blushelikopter brengt ook 7.500 liter water en heeft een platform op je kazerne nodig. Voor je haakarmvoertuig is er een bak natuurbrand. Er zijn ook vijf nieuwe natuurbranden.',
  ],
  [
    'Drie nieuwe voertuigen voor de ambulance',
    'De medium care-ambulance doet spoed en gepland vervoer. Is iemand in levensgevaar, dan is de ploeg wel langer bezig dan een ambulance. Het calamiteitenvoertuig en het noodhulpteam van het Rode Kruis stuur je mee als er veel gewonden kunnen zijn. Patiënten zijn dan eerder geholpen.',
  ],
  [
    'Zeven nieuwe politievoertuigen',
    'De biketeambus en de terreinwagen rijden als noodhulp. De biketeambus helpt ook bij een vermissing, de terreinwagen heeft minder last van slecht weer. Een commandovoertuig helpt de ME. Het arrestatieteam krijgt een commandant, een materiaalwagen en een operator. De verkeersongevallenanalyse helpt bij een ongeval. Met deze vijf is het werk eerder klaar.',
  ],
  [
    'Haakarmvoertuig met bakken',
    'Koop een haakarmvoertuig en zet er een bak op: water, schuim, slangen, dompelpomp, hulpverlening, adembescherming of commando. In een dienst kies je bij het alarmeren welke bak meegaat. Dat kan alleen op de post, en het kost wat tijd. Heb je al een haakarmbak met water of schuim? Die kan nu ook wisselen.',
  ],
  [
    'Dienstauto, voorlichter en officier vliegveld',
    'Drie nieuwe voertuigen voor de brandweer. Met elk is een grote inzet eerder klaar. De officier vliegveld telt ook als officier van dienst. Voor de voorlichter is er een nieuwe opleiding.',
  ],
  [
    'Twaalf blusvoertuigen',
    'Kies een tankautospuit voor 4/5, 6/7 of 8/9 mensen, ook voor terrein en natuurbrand. Een kleine is goedkoper en eerder weg, een grote neemt meer mensen mee. En er zijn nu drie crashtenders: 4x4, 6x6 en 8x8.',
  ],
  [
    'Nieuwe tekeningen',
    'De vrachtwagens van de brandweer zijn opnieuw getekend. Je ziet nu meteen welke je voor je hebt.',
  ],
  [
    'Vijf nieuwe brandweervoertuigen',
    'Koop een adembeschermingsvoertuig, commandovoertuig, hoofdofficier van dienst, dienstbus of een bus voor oppervlakteredding. Met de eerste vier is een grote inzet eerder klaar. De bus haalt mensen uit het water.',
  ],
  [
    'Minder vaak dezelfde melding',
    'Speel je op hoge snelheid, dan kreeg je soms een paar keer achter elkaar hetzelfde vervoer. Er zitten nu veel meer andere meldingen tussen.',
  ],
  [
    'Samen spelen: ieder zijn eigen voertuigen',
    'Doe je alleen de uitgifte ambulance, dan stuur je geen politie meer, en andersom. Je kunt een voertuig van een ander nog wel iets vragen.',
  ],
  [
    'Minder lange rij aan de telefoon',
    'Wachten er al genoeg bellers, of wacht er iemand al lang, dan komt er even geen nieuwe melding bij. Wie lang wacht op de politielijn of zorglijn, schuift naar boven. Een melding voor drie auto’s telt nu ook als drie. Een hoogwerker of een hondengeleider zorgt ook niet meer voor extra meldingen.',
  ],
  [
    'Samen spelen: iemand voor de marechaussee',
    'Heb je voertuigen van de marechaussee, dan kan een van jullie alleen die aansturen. Kies bij Samen spelen voor Marechaussee. Kiest niemand dat, dan doet wie de politie heeft het erbij.',
  ],
  [
    'Na je dienst zie je meteen hoe het ging',
    'Bovenaan staan je cijfer, wat je verdiende en hoe elk onderdeel ging. Je meldingen staan eronder op één regel: tik erop voor alles erover. De knop terug blijft altijd in beeld.',
  ],
  [
    'Kijk mee met de politiehelikopter',
    'Zoek je een vermiste of iemand die ervandoor is? Stuur de politiehelikopter. Zodra die erboven hangt, kijk je mee met de camera, met inzoomen, warmtebeeld en zoeklicht. Vindt de helikopter iemand, dan meldt hij dat en wacht hij boven die plek tot er een eenheid op de grond is.',
  ],
  [
    'De marechaussee apart in beeld',
    'Heb je voertuigen van de marechaussee, dan staan die bij Eenheden, op de kaart, bij het alarmeren en bij Dekking onder een eigen kop.',
  ],
  [
    'Een route tekenen gaat beter',
    'Elk punt van je surveillanceroute blijft precies waar je tikt. Je kunt het verslepen, de lijn volgt de weg en een bestaande route kun je aanpassen.',
  ],
  [
    'Bijzondere avonden',
    'Soms is het een uitgaansavond, een voetbalavond of druk op de weg, of twee daarvan tegelijk. Je krijgt dan extra meldingen die daarbij horen. Bij het begin van je dienst zie je wat voor avond het is.',
  ],
  [
    'Zoek mee op de kaart',
    'Tijdens een seizoensactie, zoals nu met oud en nieuw, ligt er iets op de kaart: in je dienst en bij je korps. Tik erop om het te pakken. Een melding met een goed cijfer levert ook iets op. Heb je alles, dan krijg je een ereteken en een beloning. Je stand staat bij Voortgang.',
  ],
  [
    'Meldingen voor de marechaussee',
    'Tweehonderd nieuwe meldingen, onder meer op de luchthaven, aan de grens, in havens en in de trein. Je krijgt ze als je een marechausseekazerne hebt met een eigen voertuig.',
  ],
  [
    'De marechaussee heeft eigen rangen',
    'Van 4e klasse tot en met adjudant, acht rangen in totaal. Ruiters en vliegers werken weer op het politiebureau.',
  ],
  [
    'Alle voertuigen zijn opnieuw getekend',
    'Je ziet nu veel beter welk voertuig het is. Verkeer rijdt in een snelle, lage auto en de hondengeleider heeft de hond bij zich.',
  ],
  [
    'Open een marechausseekazerne',
    'De Koninklijke Marechaussee krijgt eigen kazernes en eigen mensen. Kies Marechaussee op de kaart van je korps. Heb je al voertuigen van de marechaussee, dan rijden die met hun ploeg vanzelf naar je eerste kazerne in dat gebied.',
  ],
  [
    'Je voertuigen rijden echt naar hun nieuwe post',
    'Zet je een voertuig op een andere post, dan rijdt het erheen. Je volgt het op de kaart van je korps.',
  ],
  [
    'Kies zelf je opleidingscentrum',
    'Elk opleidingscentrum op de kaart is nu te koop. Je hebt er één per dienst nodig.',
  ],
  [
    'Een platform voor je helikopter',
    'Voor een nieuwe politiehelikopter bouw je eerst een platform op een bureau. Had je al een helikopter? Die blijft vliegen.',
  ],
  [
    'Oefen met je ploeg',
    'Open een voertuig en tik op Ga oefenen. Het is een uur niet inzetbaar, en iedereen aan boord krijgt ervaring. Het kan één keer per dag per voertuig.',
  ],
  [
    'Word beter in je vak',
    'Drie nieuwe opleidingen: met rijvaardigheid ben je sneller ter plaatse, met onderhandelen loopt het minder vaak uit de hand en met reanimatie is een patiënt eerder stabiel.',
  ],
  [
    'Nieuwe opleidingen voor de ambulance',
    'Een nieuwe intensivecare-ambulance vraagt iemand met intensive care, en een nieuwe ambulancebus iemand met grote ongevallen. Had je er al een? Die blijft rijden.',
  ],
  [
    'Geef je voertuigen een eigen nummer',
    'Open een voertuig en verander zijn roepnummer. Zo rijdt jouw noodhulp rond met het nummer dat jij kiest.',
  ],
  [
    'Je eigen posten op de kaart',
    'Je bureaus, kazernes en ambulanceposten hebben een groot teken, met het aantal voertuigen erbij. Een paars puntje laat zien waar de marechaussee staat.',
  ],
  [
    'Opleiden zonder eigen centrum',
    'Stuur je mensen naar een landelijke school. Dat kost meer en duurt langer dan in je eigen centrum. Mist een voertuig iemand met de juiste opleiding, tik dan op Leid iemand op.',
  ],
  [
    'Eerst dit, dan dat',
    'Voor sommige opleidingen heb je eerst een rang of een andere opleiding nodig. Bij Opleiding staat wat iemand nog mist. Wat je mensen al kunnen, blijft.',
  ],
  [
    'Opleidingscentra op de kaart',
    'Ze zijn nu vierkant: blauw voor politie, rood voor brandweer en geel voor ambulance. Tik erop om er een te kopen.',
  ],
  [
    'Zie waar je geld blijft',
    'Bij Overzicht staat nu Geld: wat je verdient en uitgeeft, per week. Een opleidingscentrum kost nog € 75.000. Kocht je er al een? Dan krijg je het verschil terug.',
  ],
  [
    'Zie hoever een melding is',
    'Bij elk incident loopt een balk mee: alarm, onderweg, bezig en klaar. Daar staat ook hoelang het ongeveer nog duurt.',
  ],
  [
    'Beller in de wacht',
    'Zet de beller in de wacht en bel zelf bijvoorbeeld Rijkswaterstaat. Haal de beller daarna terug en vertel wie er komt.',
  ],
  [
    'Je posten op de kaart',
    'Bureaus, kazernes en ambulanceposten hebben een eigen teken met het aantal eenheden dat binnen staat. Tik erop om te zien wie.',
  ],
  [
    'Meer te vinden met de drone',
    'Bij een groot incident zijn er nu tot vijf dingen te vinden. Meerijden in 3D is eruit.',
  ],
  [
    'Minder gedoe onderweg en ter plaatse',
    'Voertuigen staan niet meer stil voor rood. De ambulance begint meteen met de patiënt, en wordt niet meer gevraagd als die al mee is. Langs de snelweg telt de hectometerpaal als adres.',
  ],
  [
    'Patiënten en verdachten meenemen',
    'Bij elk voertuig staat nu hoeveel mensen er mee kunnen. De nieuwe ambulancebus neemt vier patiënten mee. Is er te weinig plek voor alle verdachten, dan vraagt de politie om nog een auto.',
  ],
  [
    'Schuim en gevaarlijke stoffen',
    'Brandende benzine blus je met schuim. Lekt er iets onbekends, dan moet er eerst gemeten worden. Er zijn vijf nieuwe voertuigen voor en vijf nieuwe meldingen.',
  ],
  [
    'Aanhangers',
    'Koop een pomp, boot, schuimtank of paardentrailer voor achter een voertuig dat je al hebt. Tik daarvoor op het voertuig in je korps.',
  ],
  [
    'Nieuwe voertuigen bij politie en ambulance',
    'Koop een motoragent, arrestantenbus, politie te paard, terreinambulance, een auto voor het traumateam en meer. De Koninklijke Marechaussee is er ook bij.',
  ],
  [
    'Wagens met een dubbele taak',
    'Een tankautospuit die ook hulp verleent of mensen uit het water redt, doet beide taken tegelijk. Je hoeft dan maar één wagen te sturen.',
  ],
  [
    'Meer mensen op een voertuig',
    'Op de meeste voertuigen is nu plek voor extra mensen, zoals zes op een tankautospuit. Vier is genoeg om te rijden. Met meer mensen is het werk iets eerder klaar.',
  ],
  [
    'Nieuwe brandweerwagens',
    'Je kunt nu ook een snelle blusauto, terreinspuit, natuurbrandwagen, crashtender, autoladder, waterbak, slangenwagen en dompelpomp kopen. Bij elk voertuig staat hoeveel water het bij zich heeft.',
  ],
  [
    'Inzetvoorstellen delen',
    'Stuur je eigen inzetvoorstellen met een link naar een ander. Die kiest zelf wat hij overneemt. Je vindt het bij Jouw inzetvoorstel.',
  ],
  [
    'Gespecialiseerde posten',
    'Maak van een post een waterpost, natuurpost of snelwegpost. De voertuigen zijn dan sneller weg naar zulke plekken en je verdient er meer. Tik op je post op de kaart.',
  ],
  [
    'Teams',
    'Maak een team met een eigen chat. Samen halen jullie een weekdoel, en elke dag is er een grote inzet die niemand alleen aankan. Je vindt het bij Samen.',
  ],
  [
    'Eigen kleur per voertuigsoort',
    'Geef bijvoorbeeld alle hoogwerkers een eigen kleur. Je ziet hem in de lijst en op de kaart. Kies ze bij Instellingen.',
  ],
  [
    'Vervolg op dezelfde plek',
    'Na een brand, inbraak of ongeluk kan er later weer iemand bellen over hetzelfde adres. Bijvoorbeeld omdat het dak opnieuw rookt.',
  ],
  [
    'Water bij grote branden',
    'Elke brandweerwagen heeft een vaste hoeveelheid water bij zich. Een grote brand vraagt meer. Bij Opschalen zie je hoeveel er is. Stuur een watertankwagen, anders duurt het blussen langer.',
  ],
  [
    'Vijf nieuwe voertuigen',
    'De Mobiele Eenheid, het arrestatieteam, de politiehelikopter, de watertankwagen en de reddingsboot. Koop ze bij je korps en leid er mensen voor op. Daarna krijg je er ook meldingen voor.',
  ],
  [
    'Geplande inzetten',
    'Een wedstrijd, markt of concert staat vooraf in je agenda. Deel eenheden in, dan rijden ze er vanzelf op tijd heen. Staat er te weinig hulp, dan kan het misgaan.',
  ],
  [
    'Eigen surveillanceroutes',
    'Kies Routes op de kaart, tik de punten aan en zet er een politieauto op. Na een melding rijdt hij verder waar hij was.',
  ],
  [
    'Cellen op het bureau',
    'Een bureau heeft een vast aantal cellen. Zit het vol, dan rijdt de politie door naar een ander bureau. Bij Vrije plekken zie je waar ruimte is.',
  ],
  [
    'Diensttijden',
    'Bepaal per voertuig hoe laat het rijdt, bijvoorbeeld alleen overdag. Je krijgt dan geen meldingen voor iets wat er niet is.',
  ],
  [
    'Extra voertuigen helpen mee',
    'Stuur je extra voertuigen van een soort die er nodig is, dan is het werk eerder klaar. Een extra ambulance helpt bij de patiënt. Dat kost geen punten, maar wel geld: per eenheid te veel gaat er iets van je salaris af.',
  ],
  [
    'Niemand vrij voor spoed',
    'Je ziet nu welke eenheid naar iets minder dringends rijdt en stuurt hem met één tik naar de spoedmelding. Wacht de politie alleen nog op een ambulance, dan blijft er één auto en kan de rest verder.',
  ],
  [
    'Zelf een incident maken',
    'Met Nieuw boven de lijst maak je een incident zonder beller. Met Alles zie je elk incident van je dienst terug, ook wat gesloten is. Je kunt elke echte straat in je gebied kiezen.',
  ],
  ['Twee incidenten samenvoegen', 'Heb je er twee van hetzelfde? Voeg ze samen bij Gegevens.'],
  [
    'Zie waarom je een cijfer kreeg',
    'Bij elk cijfer staat nu wat goed ging, wat punten kostte en hoe het incident verliep.',
  ],
  [
    'Je eigen werkplek',
    'Verplaats, vergroot of verberg de schermen aan de wand met Indeling. Elke rol en elk scherm onthoudt zijn eigen indeling.',
  ],
  [
    'Een overzichtelijk logboek',
    'Zie wat nieuw is, markeer berichten en filter op spoed, incident, dienst of eenheid. Het paneel maak je zo breed en hoog als je wilt.',
  ],
  [
    'Vijfhonderd nieuwe meldingen',
    'Er zijn nu ruim 750 verschillende bellers: van een partybus in de berm tot een wasbeer in het toiletgebouw. Je hoort dus veel minder vaak dezelfde.',
  ],
  [
    'Een melding kan erger worden',
    'Komt er te laat hulp, of te weinig, dan breidt een incident zich uit. De eenheid of de beller vertelt wat er veranderde. Stuur je op tijd genoeg, dan blijft het klein.',
  ],
  ['Vaker opschalen', 'Er zijn 25 nieuwe grote incidenten, met opschalen, GRIP of een NL-Alert.'],
  [
    'Uitgaansleven',
    'Dertig meldingen horen bij het uitgaansleven: die komen alleen als het laat is, en het vaakst op vrijdag en zaterdag.',
  ],
  [
    'Koop er een meldkamer bij',
    'Is je korps groot genoeg, dan koop je op de kaart een tweede meldkamer. Je krijgt daar je eerste posten en bouwt verder. Aan het begin van je dienst kies je waar je werkt.',
  ],
  [
    'Een eerlijker cijfer',
    'Is er niemand vrij en zet je meteen een eenheid klaar met Hierna, dan telt het wachten niet mee voor je cijfer.',
  ],
  ['Minder stiltes', 'Heeft één dienst het druk, dan komen er meldingen voor de diensten die nog wel tijd hebben.'],
  [
    'Op tijd zijn maakt uit',
    'Komt de politie te laat, dan kan een verdachte al weg zijn. Hoe het afliep, klopt nu met wat de eenheid zag.',
  ],
  [
    'Wissel met één tik',
    'Komt er een eenheid eerder vrij dan degene die klaarstaat, dan zie je dat bij Inzet en bij je openstaande punten. Met Wissel gaat hij meteen.',
  ],
  [
    'Tijden die kloppen',
    'De geschatte aankomst telt nu mee dat een eenheid op een instantie wacht of eerst nog naar het ziekenhuis moet. Bij een ziekenhuis zie je hoeveel plek er is als je patiënt daar aankomt.',
  ],
  ['Meldingen die bij de tijd passen', 'Geen kind op een klimtoestel meer in de nacht, en geen ooievaar met kerst.'],
  [
    'Nooit meer dan je aankunt',
    "Per dienst krijg je hooguit één melding meer dan je voertuigen hebt. Met 7 politieauto's zijn dat er dus nooit meer dan 8 tegelijk. Voertuigen lenen van een ander korps kan niet meer.",
  ],
  [
    'Minder snel iets missen',
    'Mislukt een alarmering, dan zie je dat bovenaan je scherm. Wat klaar is, staat bovenaan de lijst. Sluit je een incident dat nog loopt, dan vraagt het spel eerst of je dat zeker weet.',
  ],
  [
    'Je korps groeit in treden',
    'Van dorp tot de hele meldkamer, in acht treden. Met elke betaalde melding komt er plek voor meer posten en voertuigen, en een nieuwe trede geeft een voertuig naar keuze gratis. Elke volgende post, elk voertuig en elke persoon is wel iets duurder. Weekopdrachten leveren meer op naarmate je korps groeit. Wat je al had, houd je. Je ziet het bij Voortgang.',
  ],
  [
    'Een eerlijke ranglijst',
    'De server controleert nu of je meldingen kloppen met hoe lang je speelt. Bij samen spelen verdien je mee vanaf het moment dat je instapt.',
  ],
  [
    'Niveaus',
    'Je begint in je proeftijd, met een balk die toont bij welke stap je bent. Na 15 betaalde meldingen met gemiddeld een 7 doe je het zonder. Na 100 met gemiddeld een 7,5 ben je ervaren centralist en krijg je ook lastige meldingen. Speelde je al, dan tellen je meldingen mee. Je ziet het bij Voortgang.',
  ],
  [
    'Sneltoetsen op de computer',
    'Na je proeftijd neem je op met F1, stel je vragen met 1 tot 6 en wissel je van tabblad met de pijltjes. Bij Instellingen kies je andere toetsen.',
  ],
  [
    'Vragen in tabbladen',
    'De vragen staan nu ook op de computer per onderwerp in een tabblad. Een groen getal telt wat je al vroeg.',
  ],
  [
    'Je telefoon als bedieningspaneel',
    'Klik op je pc bovenin op het telefoontje en scan de code met je telefoon of tablet. Je krijgt grote knoppen die meewisselen: opnemen, vragen, de soort kiezen, alarmeren en de porto. Inloggen hoeft niet. Dit hoort bij premium.',
  ],
  [
    'Makkelijker op je telefoon',
    'Gesprek, vragen en invullen staan nu samen op één scherm, en een incident ook. Je scherm blijft aan tijdens een dienst en je telefoon trilt als er iemand belt. Dat zet je uit bij Instellingen.',
  ],
  [
    'Overzicht in vier delen',
    'Het beginscherm is verdeeld in Dienst, Samen, Voortgang en Instellingen, zodat je niet meer zo ver hoeft te scrollen.',
  ],
  [
    'Spelregels en privacy',
    'Onderaan het beginscherm lees je wat er wel en niet mag, wat het spel van je bewaart en hoe je dat verwijdert.',
  ],
  [
    'Nieuwe meldingen',
    'Er zijn 31 nieuwe meldingen, elk met een eigen beller en verhaal. Van een brand in een parkeergarage tot een koe in de sloot en een auto die stilvalt op het spoor.',
  ],
  [
    'Vrienden',
    'Vraag iemand op zijn spelnaam. Zegt hij ja, dan zie je wie er is en nodig je hem uit bij Samen spelen, zonder code. Speelt hij al, dan wordt zijn eigen dienst bewaard. Je kunt ook verbergen dat je er bent.',
  ],
  [
    'Weekopdrachten',
    'Elke week een paar doelen, zoals drie branden met een 7 of hoger. Haal je er een, dan krijgt je korps geld. Je vindt ze bij Voortgang.',
  ],
  [
    'Zelf vragen stellen',
    'Bellers, eenheden en instanties begrijpen veel meer van wat je typt, ook twee vragen in één zin en tikfouten. Praten kan ook: houd de microfoon vast. Je browser maakt er tekst van en gebruikt daar soms een dienst van zijn eigen maker voor. In een browser die dit niet kan, zie je de knop niet.',
  ],
  [
    'Evenementen',
    'Soms is er een avond voor iedereen, zoals een stormavond met meer meldingen en meer salaris. Je leest het vooraf op het beginscherm, en hij begint vanzelf.',
  ],
  [
    'Plaats typen',
    'Je zoekt ook de plaats nu door te typen. Een stuk van de straat of een plaatsnaam is genoeg, en een tikfout maakt niet uit. Typ je het huisnummer erachter, dan gaat dat mee.',
  ],
  [
    'Leerdienst',
    'Een begeleide dienst van tien minuten, met uitleg bij elke stap. Je vindt hem bij je korps, onder Instellingen.',
  ],
  [
    'Eretekens',
    'Je krijgt eretekens voor wat je goed doet, zoals je eerste reanimatie of honderd branden. Ze staan bij je korps.',
  ],
  [
    'Jouw inzetvoorstel',
    'Bepaal zelf wat je per soort melding wilt klaarzetten. Bij je korps, of met Maak voorstel bij een incident.',
  ],
  [
    'Dekking op de kaart',
    'Zie op de kaart waar je op tijd bent en waar niet, per dienst. Zo weet je waar een post nodig is.',
  ],
  [
    'Probleem melden',
    'Klopt er iets niet? Tik op de vlag bij een incident. De gegevens gaan vanzelf mee, en je ziet later het antwoord.',
  ],
  [
    'Soort melding typen',
    'Je zoekt de soort melding nu door te typen. Je ziet alleen wat past, ook met een tikfout of een ander woord. Met Enter kies je de bovenste.',
  ],
  [
    'Op het water en in het bos',
    'Meldingen kunnen nu overal zijn: op en aan het water, in het bos, op campings en op sportterreinen, met hun echte naam. Heb je duikers, een hondengeleider of een hulpverleningsvoertuig, dan krijg je ook de meldingen die daarbij horen. Dit begint bij je volgende dienst.',
  ],
  [
    'Alle straten van Nederland',
    'Alle 245.000 straten en 8 miljoen huisnummers van Nederland doen mee, op hun echte plek. Elke dienst krijg je andere straten, tot je ze allemaal hebt gehad, en een adres komt pas terug als de rest is geweest. Dit begint bij je volgende dienst.',
  ],
  [
    'Nieuwe voertuigen',
    'Politie, brandweer en ambulance zijn helemaal opnieuw gemaakt, met een echt interieur, velgen, striping en lichtbalken. In het donker zie je ze nu ook goed.',
  ],
  [
    'Echte snelheden',
    'Voertuigen houden rekening met de echte limiet, bochten en verkeerslichten. Met prio 1 mogen politie en ambulance 40 km/u harder dan de limiet, een brandweerwagen 20.',
  ],
  [
    'Blussen pas als de brandweer er is',
    'Op het beeld van de drone blust er niemand meer voordat er een brandweerwagen staat.',
  ],
  [
    'Een mooiere kaart',
    'Je ziet de voertuigen van boven, met hun neus in de rijrichting. Met de knop Luchtfoto kijk je naar de echte omgeving. De grond onder de drone is scherper en er staan echte bomen.',
  ],
  [
    'Echtere mensen en voertuigen',
    'Bij de drone zie je nu echte lichamen met uniform, helm en kleding, die lopen, knielen en blussen.',
  ],
  [
    'Een echt telefoontoestel',
    'Je ziet het nummer van elke beller en belt iedereen terug. Toets zelf een nummer in, of maak snelkiesnummers voor je korps.',
  ],
  [
    'Zelf de prioriteit kiezen',
    'Het spel vult de prioriteit niet meer voor je in. 1 is direct gevaar voor mensen, 2 is snel nodig, 3 kan even wachten. Zit je ernaast, dan loop je salaris mis. Tot de eerste eenheid er is, kun je hem nog verbeteren.',
  ],
  [
    'Drone',
    'Kijk van boven mee bij branden, ongelukken en zoekacties, boven de echte straat. Doe je een minuut niets, dan pakken je eenheden het zelf op en duurt het langer. Een eigen drone koop je bij Voertuigen, onder Politie.',
  ],
  [
    'Achtervolgingen',
    'Een auto kan doorrijden bij een stopteken. Je ziet hem live op de kaart en stuurt er eenheden bij.',
  ],
  [
    'Opschalen',
    'Bij elk incident staat een tabblad Opschalen: middelbrand tot zeer grote brand, GRIP, NL-Alert, Burgernet en een verzamelplek.',
  ],
  ['Echt weer', 'Het weer buiten telt mee. Bij gladheid duren ritten langer en gebeuren er meer ongelukken.'],
  [
    'Oud en nieuw',
    "Op 31 december vanaf zes uur 's avonds gaat het vanzelf los. Je kunt het nu al proberen, bij het begin van je dienst.",
  ],
  [
    'Surveilleren',
    'Laat de politie rondjes rijden in de buurt. Tik op een politiewagen, of gebruik de knop bij Eenheden.',
  ],
  [
    'Ervaring en onderhoud',
    'Je mensen krijgen rangen en vertrekken dan sneller. Voertuigen slijten en moeten soms naar de garage.',
  ],
  ['Ranglijst', 'Op je korpspagina zie je wie deze week het meeste verdient.'],
  [
    'Berichten op je telefoon',
    'Hoor het als een opleiding klaar is of als een medespeler begint. Zet het aan op je korpspagina, onder Berichten op je telefoon.',
  ],
  ['Twee keer zoveel meldingen', 'Van een gaslucht en een vastzittende lift tot een vermist kind en een schietpartij.'],
];
/** Wat er nu nieuw is. Credits staan er alleen bij als ze te gebruiken zijn. */
export const nieuws = (): [string, string][] => (credits() ? [CREDITNIEUWS, ...NIEUW] : NIEUW);
export const nieuwvenster = (dicht: () => void): TemplateResult =>
  html`<div class="nieuw">${nieuws().map(([n, t]) => html`<p><b>${n}</b><br />${t}</p>`)}</div><button class="knop groen groot" @click=${dicht}>Aan de slag</button>`;
