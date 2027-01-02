import type { Gemoed } from './meldingen';
import { vraag, WOORDEN } from './vragen';
import { fouten } from './zoek';

/** Eigen tekst van de speler begrijpen en beantwoorden. Dit gebeurt helemaal in het spel zelf, dus het kost nooit iets en het werkt altijd. */
const plat = (t: string): string => t.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replace(/\s+/g, ' ').trim();
/** Woorden waar het om draait. Een tikfout hierin wordt verbeterd. */
const KERN =
  'adres straat huisnummer plaats dorp gebeurd binnen buiten brand vlammen rook gewond gewonden slachtoffer slachtoffers ademt ademhaling ademen aanspreekbaar bewusteloos bewustzijn reageert bloed bloedt letsel leeftijd klachten ziekte medicijnen wapens signalement kleding kenteken voertuig richting gevlucht dader veilig rustig onderweg reanimeren borstkas hoeveel hectometerpaal bekneld rijbaan bestemming liggend zuurstof infuus begeleider gasflessen zonnepanelen gebouw telefoonnummer afstand ophangen opvangen huisarts'.split(
    ' ',
  );
const KENT = new Set(KERN);
export function verbeter(t: string): string {
  return plat(t).replace(/[a-z]{5,}/g, (w) => {
    if (KENT.has(w)) return w;
    let best = w,
      n = w.length > 7 ? 3 : 2;
    for (const k of KERN) {
      if (Math.abs(k.length - w.length) >= n) continue;
      const f = fouten(w, k, n - 1, true);
      if (f < n) {
        n = f;
        best = k;
      }
    }
    return best;
  });
}
const deelIn = (t: string): string[] =>
  t
    .split(
      /[?.!,;:]+|\ben (?=(?:is|zijn|wat|waar|hoe|heeft|hebt|heb|kunt|kun|kan|wie|welke|ziet|zag|zagen|zit|zaten|staat|staan|ademt|ben|bent|was|waren|had|hadden|draagt|droeg|droegen|gaat|gaan|ging|gingen|mag|moet|blijf|ga|wacht|houd|leg|pak|doe)\b)/,
    )
    .map((x) => x.trim())
    .filter(Boolean);
/** Alle vragen en aanwijzingen in een zin, hooguit drie. `weet` zegt of de beller daar iets over weet; past een zin bij meer vragen, dan wint die. */
export function vragenUit(t: string, weet: (id: string) => boolean = () => false): string[] {
  const zoek = (s: string): string[] =>
    [
      ...new Set(
        deelIn(s).flatMap((d) => {
          const raak = WOORDEN.find(([r]) => r.test(d));
          if (!raak) return [];
          const l = raak[1].split(' ');
          return [l.find(weet) ?? l[0]];
        }),
      ),
    ].filter((id) => vraag(id));
  // Herstel typefouten per deelvraag, ook als een andere deelvraag al herkenbaar was.
  return [
    ...new Set(
      deelIn(plat(t)).flatMap((d) => {
        const goed = zoek(d);
        return goed.length ? goed : zoek(verbeter(d));
      }),
    ),
  ].slice(0, 3);
}
export type Gewoonweg = 'groet' | 'herhaal' | 'dank' | 'dag' | 'grof' | 'ja';
/** Zinnen die geen vraag over de melding zijn. */
export function gewoonweg(t: string): Gewoonweg | undefined {
  const s = plat(t),
    n = s.split(' ').length;
  return /herha(al|len)|nog (een keer|eens)|wat ze(i|gt)|(versta|begrijp|snap|hoor) (ik )?(u|je|het)\b.*(niet|slecht)|langzamer|^(wat|sorry|pardon)\??$/.test(
    s,
  )
    ? 'herhaal'
    : /\b(kut|klote|kanker|tering|hoer|idioot|sukkel|debiel|eikel|rot op|bek dicht|hou je mond)/.test(s)
      ? 'grof'
      : /tot ziens|\bdoei\b|(kunt|mag|ga|kan) .*ophangen|sterkte/.test(s)
        ? 'dag'
        : n <= 7 && /^(dank|bedankt|top|fijn|prima|goed zo|heel goed|goed gedaan)/.test(s)
          ? 'dank'
          : n <= 9 &&
              /^(goede(morgen|middag|avond|nacht|ndag)?|hallo|hoi|dag|112|een een twee|alarmcentrale|meldkamer|u spreekt|met de)\b/.test(
                s,
              )
            ? 'groet'
            : n <= 4 && /^(ja|nee|oke|ok|goed|duidelijk|begrepen|klopt|aha|juist|precies)\b/.test(s)
              ? 'ja'
              : undefined;
}
const STIL = new Set(
  'deze dit daar hier heeft hebben zijn worden wordt nodig even graag mijn onze jullie weten zeggen nog niet geen maar want omdat naar vanaf voor over onder tussen iets iemand niemand alles ook echt goed eens kunnen kunt moet moeten gaan gaat komt komen staat staan zitten ligt liggen precies eigenlijk misschien'.split(
    ' ',
  ),
);
const kern = (t: string): string[] =>
  plat(t)
    .split(/[^a-z0-9]+/)
    .filter((w) => w.length > 3 && !STIL.has(w));
/** Zoekt in wat iemand weet het stukje dat over hetzelfde gaat. */
export function pastBij<T>(t: string, l: [T, string][]): T | undefined {
  const w = kern(t);
  if (!w.length) return undefined;
  let best: T | undefined,
    n = 0;
  for (const [id, tekst] of l) {
    const k = kern(tekst),
      raak = w.filter((x) =>
        k.some((y) => x === y || (x.length > 4 && y.length > 4 && (x.startsWith(y) || y.startsWith(x)))),
      ).length;
    if (raak > n) {
      n = raak;
      best = id;
    }
  }
  return best;
}

type Zinnen = Record<Gemoed, string[]>;
export const NIETBEGREPEN: Zinnen = {
  paniek: ['Wat? Ik snap het niet, kom nou gewoon!', 'Wat zegt u? Schiet alstublieft op!'],
  bang: ['Sorry, wat bedoelt u?', 'Dat begrijp ik niet zo goed.'],
  boos: ['Wat bedoelt u nou?', 'Wat heeft dat ermee te maken?'],
  kalm: ['Wat bedoelt u precies?', 'Kunt u dat anders vragen?'],
  fluister: ['Wat zegt u?', 'Ik snap u niet.'],
  verward: ['Eh, wat zegt u?', 'Ik kan u even niet volgen.'],
  gehaast: ['Wat bedoelt u?', 'Hoe bedoelt u dat?'],
};
export const GEWOONWEG: Record<Exclude<Gewoonweg, 'herhaal'>, Zinnen> = {
  groet: {
    paniek: [
      'Hallo? Ik heb hulp nodig, nu!',
      'Hallo, hoort u mij? Ik weet niet wat ik moet doen.',
      'Ik ben er nog, kunt u mij helpen?',
    ],
    bang: [
      'Hallo, kunt u mij helpen?',
      'Ik vind dit heel eng. Kunt u aan de lijn blijven?',
      'Ik weet niet goed waar ik moet beginnen.',
    ],
    boos: ['Ja, hallo. Komt er nog iemand?', 'Hallo, ik wil graag uitleggen wat er is gebeurd.'],
    kalm: [
      'Goedendag, ik heb hulp nodig.',
      'Hallo, ik wil graag iets melden.',
      'Goedendag, ik zal proberen uit te leggen wat er aan de hand is.',
    ],
    fluister: ['Hallo. Ik moet zacht praten.', 'Kunt u mij verstaan? Ik kan niet hard praten.'],
    verward: [
      'O, hallo. Ben ik goed verbonden?',
      'Even denken, ik weet niet goed hoe ik dit moet uitleggen.',
      'Hallo? Kunt u mij helpen?',
    ],
    gehaast: ['Ja, hallo, ik heb haast.', 'Hallo, ik zal het zo duidelijk mogelijk vertellen.'],
  },
  dank: {
    paniek: ['Ja, ja, maar komt er iemand?'],
    bang: ['Dank u.'],
    boos: ['Ja, graag.'],
    kalm: ['Graag gedaan.'],
    fluister: ['Oké.'],
    verward: ['O, graag gedaan.'],
    gehaast: ['Ja, prima.'],
  },
  dag: {
    paniek: ['Nee, niet ophangen!'],
    bang: ['Oké. Dank u wel.'],
    boos: ['Ik hoop dat ze snel zijn.'],
    kalm: ['Goed, dank u wel. Dag.'],
    fluister: ['Oké, dag.'],
    verward: ['O, dag hoor.'],
    gehaast: ['Goed, dag.'],
  },
  grof: {
    paniek: ['Waarom doet u zo? Help ons!'],
    bang: ['Waarom praat u zo tegen mij?'],
    boos: ['Let een beetje op uw woorden!'],
    kalm: ['Pardon? Ik bel omdat er hulp nodig is.'],
    fluister: ['Doe niet zo. Help mij.'],
    verward: ['Dat is niet zo aardig van u.'],
    gehaast: ['Pardon? Ik wil gewoon hulp.'],
  },
  ja: {
    paniek: ['Komt er iemand?'],
    bang: ['Wat moet ik doen?', 'Ik luister. Wat wilt u nog weten?'],
    boos: ['En nu?'],
    kalm: ['Wat wilt u nog weten?', 'Ik luister, vraagt u maar.'],
    fluister: ['En nu?'],
    verward: ['Ja. Wat nu?', 'Ik probeer het te volgen. Wat wilt u weten?'],
    gehaast: ['Verder nog iets?'],
  },
};
/** Zinnen zonder inhoud. Vraagt de speler om te herhalen, dan slaat de beller die over. */
export const NIETS = new Set([
  ...[NIETBEGREPEN, ...Object.values(GEWOONWEG)].flatMap((z) => Object.values(z).flat()),
  'Ik probeer rustig te blijven. Ik luister naar u.',
  'Ik luister nog steeds. Wat wilt u weten?',
  'Begrepen. Ik luister naar u.',
]);
/** Wat een eenheid zegt op tekst die geen bekende vraag is. `feiten` zijn dingen die zij weten. */
export function zegtEenheid(t: string, feiten: string[], k: number): string {
  const s = plat(t),
    kies = (l: string[]): string => l[Math.floor(k * l.length) % l.length],
    vraagt =
      /\?/.test(t) ||
      /^(wat|waar|wie|hoe|welke|wanneer|waarom|kun|kunnen|heb|hebben|is|zijn|ga|gaan|zie|zien|mag|moet|weet|weten)\b/.test(
        s,
      );
  if (/dank|bedankt|goed (gedaan|werk|bezig)|netjes|knap|topper/.test(s))
    return kies(['Dank je wel.', 'Graag gedaan.', 'Doen wij het voor.']);
  if (/^(hallo|hoi|hey|goede(morgen|middag|avond|nacht)|dag)\b/.test(s))
    return kies(['Meldkamer, zeg het maar.', 'Meldkamer, wij luisteren.']);
  if (/koffie|thee|pauze|eten|lunch|patat|frikandel/.test(s))
    return kies(['Klinkt goed, zodra het rustig is.', 'Daar hebben wij wel zin in.', 'Zet het maar vast klaar.']);
  if (/succes|sterkte|rustig aan|werkze/.test(s)) return kies(['Dank je, jij ook.', 'Komt goed.']);
  // Een algemene oproep of bevestiging is geen verzoek om incidentinformatie.
  if (/\b(zeg(t)? (u )?(het )?maar|meldkamer luistert|kom maar door|ga uw gang)\b/.test(s))
    return 'Meldkamer, wij luisteren.';
  const f = vraagt
    ? pastBij(
        t,
        feiten.map((x) => [x, x]),
      )
    : undefined;
  if (f) return f;
  return vraagt
    ? kies(['Dat weten wij nu niet.', 'Daar kunnen wij niets over zeggen.', 'Dat is ons niet bekend.'])
    : kies(['Begrepen, meldkamer.', 'Ontvangen, meldkamer.', 'Bericht ontvangen.']);
}
