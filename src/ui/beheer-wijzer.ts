import { klein, namenStand } from '../spel/namen';
import type { Recht } from '../spel/beheerders';
import { DIENST, DIENSTEN, ROL, ROLDIENST, type Rol } from '../spel/eenheden';
import { OPLEIDING, POSTSOORT, SPECS, WAGEN } from '../spel/korps';
import { PLEKRECHT, SPELRECHT } from '../spel/beheerrecht';
import { BLADTAB, PLUSGROEP, PLUSVELD, type Plusblad, type Plusgroep, type Plusveld } from '../spel/plus';
import type { Postsoort } from '../spel/nederland';
import { past, vlak } from '../spel/zoek';
import type { Tab } from './beheer';

/** De indeling van het beheer: zeven delen, elk met een paar tabbladen. Zonder scherm, zodat een test hem kan nagaan. */
export type Deel = 'vandaag' | 'spelers' | 'meldingen' | 'acties' | 'korps' | 'geld' | 'systeem';
export interface Tabblad {
  t: Tab;
  /** op het tabblad */ naam: string;
  /** los van zijn deel, bijvoorbeeld bij het zoeken */ vol?: string;
}
export const DELEN: { deel: Deel; naam: string; tabs: Tabblad[] }[] = [
  {
    deel: 'vandaag',
    naam: 'Vandaag',
    tabs: [
      { t: 'nu', naam: 'Overzicht' },
      { t: 'inbox', naam: 'Problemen' },
      { t: 'cijfers', naam: 'Cijfers' },
    ],
  },
  {
    deel: 'spelers',
    naam: 'Spelers',
    tabs: [
      { t: 'spelers', naam: 'Lijst', vol: 'Spelers' },
      { t: 'kaart', naam: 'Kaart', vol: 'Kaart met korpsen' },
      { t: 'teams', naam: 'Teams' },
      { t: 'berichten', naam: 'Berichten en links' },
    ],
  },
  {
    deel: 'meldingen',
    naam: 'Meldingen',
    tabs: [
      { t: 'meldingen', naam: 'Meldingen', vol: 'Alle meldingen' },
      { t: 'inzet', naam: 'Inzetlijst' },
      { t: 'verloop', naam: 'Verloop', vol: 'Verloop van een melding' },
      { t: 'erger', naam: 'Erger', vol: 'Erger worden' },
      { t: 'realisme', naam: 'Realisme', vol: 'Realisme en beoordeling' },
    ],
  },
  {
    deel: 'acties',
    naam: 'Avonden en acties',
    tabs: [
      { t: 'avond', naam: 'Soort avond' },
      { t: 'evenementen', naam: 'Evenementen' },
      { t: 'acties', naam: 'Acties' },
      { t: 'seizoen', naam: 'Seizoen', vol: 'Seizoensacties' },
      { t: 'week', naam: 'Week', vol: 'Weekopdrachten' },
    ],
  },
  {
    deel: 'korps',
    naam: 'Diensten en voertuigen',
    tabs: [
      { t: 'diensten', naam: 'Diensten', vol: 'Diensten aan of uit' },
      { t: 'posten', naam: 'Posten' },
      { t: 'voertuigen', naam: 'Voertuigen' },
      { t: 'rijden', naam: 'Rijden', vol: 'Rijden en onderhoud' },
      { t: 'opleiding', naam: 'Opleiding', vol: 'Opleiding en ervaring' },
    ],
  },
  {
    deel: 'geld',
    naam: 'Geld en groei',
    tabs: [
      { t: 'prijzen', naam: 'Prijzen' },
      { t: 'salaris', naam: 'Salaris' },
      { t: 'begin', naam: 'Begin', vol: 'Begin van een speler' },
      { t: 'groei', naam: 'Groei' },
      { t: 'premium', naam: 'Premium en credits' },
    ],
  },
  {
    deel: 'systeem',
    naam: 'Systeem',
    tabs: [
      { t: 'alles', naam: 'Instellingen', vol: 'Alle instellingen' },
      { t: 'status', naam: 'Status' },
      { t: 'toegang', naam: 'Beheerders' },
      { t: 'log', naam: 'Logboek' },
      { t: 'test', naam: 'Testen', vol: 'Testcentrum' },
    ],
  },
];
/** Op een telefoon staan deze delen onderin, en de rest achter Meer. */
export const ONDERIN: Deel[] = ['vandaag', 'spelers', 'meldingen', 'acties'];
/** Onderdelen die je alleen ziet als je er iets mag. */
export const NODIG: Partial<Record<Tab, Recht>> = {
  ...PLEKRECHT,
  inbox: 'problemen',
  cijfers: 'cijfers',
  status: 'cijfers',
  teams: 'spelers',
  berichten: 'berichten',
  meldingen: 'meldingen',
  inzet: 'meldingen',
  test: 'meldingen',
  evenementen: 'acties',
  acties: 'acties',
  posten: 'diensten',
  log: 'log',
};
/** Of iemand met deze rechten een tabblad ziet. Alle instellingen ziet wie er minstens één mag aanpassen. */
export const zietTab = (t: Tab, mag: (r: Recht) => boolean): boolean =>
  t === 'alles' ? [...SPELRECHT, 'premium' as const].some(mag) : !NODIG[t] || mag(NODIG[t]);
/** Wat een beheerder ziet. Een deel met maar één tabblad krijgt de naam van dat tabblad. */
export const delenVoor = (zichtbaar: (t: Tab) => boolean, hoofd: boolean): typeof DELEN =>
  DELEN.map((d) => ({
    ...d,
    tabs: d.tabs
      .filter((x) => zichtbaar(x.t))
      .map((x) => (x.t === 'toegang' && !hoofd ? { t: x.t, naam: 'Mijn account' } : x)),
  }))
    .filter((d) => d.tabs.length)
    .map((d) => (d.tabs.length === 1 ? { ...d, naam: d.tabs[0].vol ?? d.tabs[0].naam } : d));

/** Iets wat je in het beheer kunt vinden. `bij` is de tekst op het scherm waar je dan uitkomt. */
export interface Wijzer {
  t: Tab;
  naam: string;
  bij?: string;
  /** blad binnen het tabblad dat eerst open moet */ blad?: 'treden' | 'gebied' | 'loon' | 'postlijst' | Plusblad;
  /** andere woorden waarmee iemand dit zoekt */ ook?: string;
}
const w = (t: Tab, naam: string, bij = '', ook = ''): Wijzer => ({ t, naam, ...(bij ? { bij } : {}), ook });
const GROEI: Wijzer[] = [
  w('groei', 'Groei aan of uit', 'Aan of uit', 'uitzetten'),
  w('groei', 'Aankoopprijzen', 'Aankoopprijzen', 'procent posten stijgen duurder vaste prijzen voertuigen personeel'),
  w('groei', 'Treden', 'Treden', 'maximum plek hoeveel posten voertuigen'),
  w('groei', 'Beloning bij een nieuwe trede', 'Beloning', 'cadeau gratis'),
];
const VAST: Wijzer[] = [
  w('nu', 'Wie er nu speelt', 'Nu aan het spelen', 'online meekijken live kijk mee dienst'),
  w('nu', 'Laatste diensten', 'Laatste diensten', 'gespeeld vandaag'),
  w('inbox', 'Problemen van spelers', '', 'klachten fouten bugs inbox vragen antwoord'),
  w('status', 'Werkt alles?', 'Onderdelen', 'storing kapot server systeemstatus routes weer kaart'),
  w('status', 'Welke versie er draait', 'Versie', 'commit build bouw update staging test'),
  w('status', 'Fouten bij spelers', 'Fouten op het scherm', 'crash vastlopen bug storing foutenlog'),
  w('status', 'Verbruik vandaag', 'Verbruik vandaag', 'daggrens kosten limiet cloudflare'),
  w(
    'spelers',
    'Speler zoeken of aanpassen',
    '',
    'account korps geld geven blokkeren waarschuwen wachtwoord kopie herstellen',
  ),
  w('kaart', 'Korpsen op de kaart', '', 'waar basis'),
  w('cijfers', 'Spelers per dag', 'Spelers per dag', 'statistiek aantal grafiek minuten'),
  w('cijfers', 'Wanneer er wordt gespeeld', 'Wanneer wordt er gespeeld?', 'uur tijd druk'),
  w('cijfers', 'Waar spelers afhaken', 'Waar haken ze af?', 'stoppen weg niveau'),
  w('cijfers', 'Lastigste meldingen', 'Lastigste meldingen', 'moeilijk slecht cijfer'),
  w('berichten', 'Discord en andere links', 'Links voor spelers', 'link website server adres url beginscherm'),
  w('berichten', 'Bericht op het beginscherm', 'Op het beginscherm', 'mededeling tekst iedereen plaatsen'),
  w('berichten', 'Bericht meteen in beeld', 'Meteen in beeld', 'sturen spelers nu direct'),
  w('meldingen', 'Melding maken of aanpassen', '', 'nieuwe eigen incident beller voorwaarden bedrag'),
  w('inzet', 'Welke eenheden een melding nodig heeft', 'Inzetlijst', 'voertuigen opschalen erger uitbreiding'),
  w('inzet', 'Vanaf welke voertuigen een melding komt', 'Inzetlijst', 'beschikbaar vrijkomen nodig eis'),
  w(
    'erger',
    'Kans dat een melding erger wordt',
    'Wanneer wordt het erger?',
    'opschalen uitbreiden groter procent kans',
  ),
  w('erger', 'Wanneer hulp te laat is', 'Wanneer wordt het erger?', 'beller terugbellen streeftijd uit de hand'),
  w('realisme', 'Moeilijkheid van het spel', 'Moeilijkheid', 'makkelijker zwaarder niveau rustig'),
  w('realisme', 'Gedrag van bellers', 'Bellers', 'emotie melder ophangen terugbellen spontaan wacht lijn'),
  w(
    'realisme',
    'Hoe lang een melding duurt',
    'Hoe lang een melding duurt',
    'extra eenheden voertuigen helpen maximum maximale duur werk ter plaatse minuten afronden sneller klaar',
  ),
  w('realisme', 'Berichten over de porto', 'Eenheden', 'portofoon dringend situatierapport afstemming samenwerking'),
  w('realisme', 'Onverwachte gebeurtenissen', 'Eenheden', 'pech tweede beller dynamisch toeval'),
  w('realisme', 'Hoe streng het cijfer is', 'Beoordeling', 'reactietijd tijd weging criteria punten'),
  {
    ...w('voertuigen', 'Drone: extra tijd zonder hulp', 'Extra tijd zonder hulp', 'procent percentage langer'),
    blad: 'drone',
  },
  { ...w('voertuigen', 'Drone: tijden', 'Tijden, in seconden', 'reageren regio minuut seconden'), blad: 'drone' },
  { ...w('voertuigen', 'Drone: prijs en kopen', 'Prijs van een eigen drone', 'geld kosten'), blad: 'drone' },
  w('acties', 'Actie of korting maken', '', 'dubbel salaris gratis cadeau weekend aanbieding feestdag'),
  w('evenementen', 'Evenement plannen', '', 'storm avond aankondiging'),
  w(
    'avond',
    'Soort avond en extra meldingen',
    'Wat voor avond is het nu?',
    'oud en nieuw uitgaansavond uitgaan voetbal vuurwerk drukte kiezen',
  ),
  w(
    'seizoen',
    'Seizoensacties',
    'Seizoensacties',
    'kerst pasen koningsdag sinterklaas halloween carnaval zomer verzamelen oliebollen beloning credits premium',
  ),
  {
    ...w(
      'seizoen',
      'Seizoensacties: hoe spelers iets vinden',
      'Seizoensacties',
      'oliebollen cijfer kaart tijd per dag',
    ),
    blad: 'seizoen',
  },
  w('teams', 'Teams bekijken of aanpassen', '', 'groep chat berichten naam leden verwijderen lezen'),
  w('week', 'Weekopdrachten en beloning', '', 'doelen opdracht geld maandag'),
  {
    ...w('salaris', 'Salaris dat overblijft', 'Salaris dat minstens overblijft', 'aftrek te veel eenheden minimum'),
    blad: 'loon',
  },
  {
    ...w('salaris', 'Kosten van te veel eenheden', 'Te veel eenheden', 'extra voertuigen overbodig aftrek boete euro'),
    blad: 'loon',
  },
  { ...w('salaris', 'Salaris per melding', 'Salaris per melding', 'loon verdienen geld procent'), blad: 'loon' },
  w('prijzen', 'Duur van opleidingen', 'Duur van opleidingen', 'lestijd leren school'),
  { ...w('salaris', 'Verkeerde prioriteit', 'Prioriteit één ernaast', 'prio fout straf boete korting'), blad: 'loon' },
  w('prijzen', 'Iemand aannemen', 'Iemand aannemen', 'personeel mensen kosten prijs'),
  w('begin', 'Startgeld en gratis voertuigen', 'Wat krijgt een speler?', 'begin nieuw euro posten'),
  w(
    'begin',
    'Welke voertuigen gratis mogen',
    'Welke voertuigen mogen gratis?',
    'gratis kiezen begin nieuw speler voertuig',
  ),
  w('begin', 'Gratis mensen', 'Gratis mensen', 'personeel begin start'),
  w('begin', 'Wanneer een voertuig vrijkomt', 'Wat mag een speler al?', 'vanaf vrijspelen slot'),
  w('begin', 'Welkomstbericht', 'Welkomstbericht', 'welkom tekst nieuw'),
  ...GROEI.map((x) => ({ ...x, blad: 'treden' as const })),
  ...(
    [
      ['Meldkamers kopen aan of uit', 'Kopen aan of uit', 'extra gebied uitbreiden'],
      ['Prijs van een meldkamer erbij', 'Prijs en voorwaarden', 'kopen kost gebied euro duurder'],
      ['Prijs per stap van meldkamers', 'Prijs per stap', 'eerste tweede derde volgende duurder kopen'],
      [
        'Wat een speler krijgt bij een meldkamer',
        'Wat krijgt een speler erbij?',
        'gratis posten voertuigen gebied kopen',
      ],
      ['Meldkamers samen of apart spelen', 'Hoe speelt een speler?', 'dienst gebied overal tegelijk alle kiezen open'],
      ['Prijs per meldkamer', 'Per meldkamer', 'eigen niet te koop amsterdam rotterdam limburg'],
    ] as const
  ).map(([naam, bij, ook]) => ({ ...w('groei', naam, bij, ook), blad: 'gebied' as const })),
  {
    ...w('posten', 'Post toevoegen of verbergen', 'Posten', 'bureau kazerne ambulancepost nieuw locatie'),
    blad: 'postlijst',
  },
  w('premium', 'Wat bij premium hoort', 'Wat hoort bij premium?', 'betaald snelheid drone helikopter paneel aan uit'),
  w('premium', 'Credits en winkel', 'Credits in het spel', 'munten coins betalen echt geld pakket prijs kopen'),
  w(
    'premium',
    'Credits bestellen',
    'Credits bestellen',
    'munten pakket echt geld prijs tonen proefbetaling proefbetalen premium betalen test',
  ),
  w('premium', 'Credits verdienen', 'Credits verdienen', 'munten start weekopdracht trede beloning'),
  w(
    'premium',
    'Prijzen in credits',
    'Iemand met opleiding aannemen',
    'munten opleiding aannemen meteen klaar voertuig post waarde',
  ),
  w(
    'premium',
    'Bouwtijd afkopen met credits',
    'Bouwtijd afkopen',
    'munten post uitbreiden bouwen meteen klaar prijs bureau kazerne standplaats',
  ),
  w('premium', 'Melding eerder afronden', 'Melding eerder afronden', 'credits munten vroeg klaar sluiten prijs'),
  w('premium', 'Wie premium heeft', 'Wie heeft premium?', 'geven spelers'),
  w(
    'alles',
    'Wat er is aangepast',
    'Alle instellingen',
    'terugzetten gewoon standaard herstellen reset overzicht wijzigingen',
  ),
  { ...w('voertuigen', 'Namen van voertuigen', 'Politie', 'naam wijzigen hernoemen heten'), blad: 'voertuigen' },
  {
    ...w('voertuigen', 'Eigen foto van een voertuig', 'Politie', 'foto afbeelding plaatje tekening uploaden'),
    blad: 'voertuigen',
  },
  w('toegang', 'Beheerder uitnodigen', '', 'rechten toegang nieuw'),
  w('toegang', 'Mijn wachtwoord en inloggen in twee stappen', 'Jouw account', 'account code uitloggen beveiliging'),
  w('test', 'Testcentrum', 'Meldingen naspelen', 'testen proef controleren controle nakijken alle meldingen'),
  w('log', 'Wat er in het beheer is gedaan', '', 'geschiedenis logboek wie wijziging'),
];
/** Elke prijs is ook op naam te vinden. */
const prijs = (): Wijzer[] => [
  ...(Object.keys(WAGEN) as Rol[]).map((r) =>
    w('prijzen', `Prijs van ${klein(ROL[r])}`, ROL[r], `voertuig kopen kost ${DIENST[ROLDIENST[r]]}`),
  ),
  ...(Object.keys(POSTSOORT) as Postsoort[]).map((s) =>
    w('prijzen', `Prijs van ${POSTSOORT[s].naam.toLowerCase()}`, POSTSOORT[s].naam, 'post kopen kost'),
  ),
  ...SPECS.map((s) =>
    w(
      'prijzen',
      `Prijs van opleiding ${klein(OPLEIDING[s].naam)}`,
      `Opleiding: ${klein(OPLEIDING[s].naam)}`,
      'leren kost',
    ),
  ),
  ...DIENSTEN.map((d) => w('prijzen', `Prijzen van ${DIENST[d].toLowerCase()}`, DIENST[d], 'kosten kopen')),
];
/** Elk getal van een extra onderdeel is op naam te vinden. */
const extra = (): Wijzer[] =>
  (Object.keys(PLUSGROEP) as Plusgroep[]).flatMap((g) =>
    [
      w(
        BLADTAB[PLUSGROEP[g].blad],
        PLUSGROEP[g].naam,
        PLUSGROEP[g].naam,
        `aan uit instellen${g.startsWith('bouw') ? ' bureau kazerne standplaats ambulancepost groter bouwen' : ''}`,
      ),
      ...(Object.values(PLUSVELD[g]) as Plusveld[]).map((q) =>
        w(BLADTAB[PLUSGROEP[g].blad], q.naam, q.kies ? q.naam.split(':')[0] : q.naam, PLUSGROEP[g].naam),
      ),
    ].map((x) => ({ ...x, blad: PLUSGROEP[g].blad })),
  );
const maak = (): Wijzer[] => [...VAST, ...prijs(), ...extra()];
export const WIJZERS: Wijzer[] = maak();

const woorden = (t: string): string[] => vlak(t).split(' ').filter(Boolean);
const lijst = (l: Wijzer[]) => [
  ...DELEN.flatMap((d) =>
    d.tabs.map((x) => ({
      x: w(x.t, x.vol ?? x.naam),
      naam: woorden(`${x.vol ?? x.naam} ${x.naam}`),
      ook: woorden(d.naam),
    })),
  ),
  ...l.map((x) => ({ x, naam: woorden(x.naam), ook: woorden(x.ook ?? '') })),
];
let LIJST = lijst(WIJZERS),
  stand = namenStand();
/** Elk getypt woord moet ergens passen. Een woord in de naam telt zwaarder dan een ander woord ervoor. */
const score = (q: string[], naam: string[], ook: string[]): number =>
  q.reduce(
    (som, t) => som + Math.min(...naam.map((n) => past(t, n, 0)), ...ook.map((n) => past(t, n, 0) + 1.5), Infinity),
    0,
  );
/** Zoekt in het beheer, ook met een tikfout. Alleen wat deze beheerder mag zien. */
export function zoekWijzer(tekst: string, zichtbaar: (t: Tab) => boolean, hoogst = 6): Wijzer[] {
  const q = woorden(tekst);
  if (!q.length) return [];
  // Kreeg een voertuig een andere naam, dan moet het daarop te vinden zijn.
  if (stand !== namenStand()) {
    stand = namenStand();
    LIJST = lijst(maak());
  }
  return LIJST.filter((r) => zichtbaar(r.x.t))
    .map((r, i) => ({ x: r.x, i, s: score(q, r.naam, r.ook) }))
    .filter((r) => r.s < Infinity)
    .sort((a, b) => a.s - b.s || a.i - b.i)
    .slice(0, hoogst)
    .map((r) => r.x);
}
/** Waar een wijzer naartoe gaat, bijvoorbeeld Geld en groei, Prijzen. */
export const plekVan = (t: Tab): string => {
  const d = DELEN.find((x) => x.tabs.some((y) => y.t === t))!,
    naam = d.tabs.find((y) => y.t === t)!.naam;
  return naam === d.naam ? naam : `${d.naam}, ${naam}`;
};
