import type { ExternId } from './zorg';

/** Het gesprek met een instantie: wat zij willen weten, en wat jij kunt vragen. Geldt voor bellen en voor de chat. */
export type Info = 'waar' | 'wat' | 'diensten' | 'gevaar' | 'contact';
export const INFO: Record<Info, { kort: string; /** zo vraagt de instantie erom */ vraag: string }> = {
  waar: { kort: 'Adres', vraag: 'Waar moeten wij zijn?' },
  wat: { kort: 'Wat er is gebeurd', vraag: 'Wat is er precies aan de hand?' },
  diensten: { kort: 'Wie er al is', vraag: 'Zijn er al hulpdiensten bij?' },
  gevaar: { kort: 'Is het veilig', vraag: 'Is het daar veilig voor mijn mensen?' },
  contact: { kort: 'Contactpersoon', vraag: 'Bij wie kan mijn collega zich melden?' },
};
export const INFOS = Object.keys(INFO) as Info[];
/** Dit moet een instantie weten voordat er iemand gaat rijden. */
export const WIL: Record<ExternId, Info[]> = {
  rws: ['waar', 'wat', 'diensten'],
  net: ['waar', 'wat', 'gevaar'],
  berger: ['waar', 'wat', 'contact'],
  dier: ['waar', 'wat', 'gevaar'],
  crisis: ['wat', 'waar', 'contact'],
  gemeente: ['waar', 'wat', 'gevaar'],
  forensisch: ['waar', 'wat', 'contact'],
};
export type Buitenvraag = 'hoelang' | 'sneller' | 'wie' | 'alvast' | 'duur' | 'af';
export const BUITENVRAAG: Record<Buitenvraag, { kort: string; zin: string }> = {
  hoelang: { kort: 'Hoe laat zijn jullie er?', zin: 'Hoe lang duurt het voor u er bent?' },
  sneller: { kort: 'Kan het sneller?', zin: 'Kan het ook sneller? Er is haast bij.' },
  wie: { kort: 'Wie komt er?', zin: 'Wie stuurt u?' },
  alvast: { kort: 'Wat kunnen wij doen?', zin: 'Kunnen wij alvast iets doen?' },
  duur: { kort: 'Hoe lang duurt het?', zin: 'Hoe lang bent u daar bezig?' },
  af: { kort: 'Toch niet nodig', zin: 'U hoeft niet meer te komen, het is niet meer nodig.' },
};
export const BUITENVRAGEN = Object.keys(BUITENVRAAG) as Buitenvraag[];
export const OVER: Record<ExternId, { wie: string; alvast: string; duur: string }> = {
  rws: {
    wie: 'Een weginspecteur met een afzetwagen.',
    alvast: 'Laat iedereen achter de vangrail staan. Wij zetten de kruizen boven de weg aan.',
    duur: 'Meestal een half uur, daarna gaat de strook weer open.',
  },
  net: {
    wie: 'Een monteur die mag schakelen.',
    alvast: 'Houd iedereen op afstand en laat niemand iets aanraken.',
    duur: 'Afsluiten is zo gedaan. Herstellen duurt een paar uur.',
  },
  berger: {
    wie: 'Eén man met een bergingswagen.',
    alvast: 'Zet het verkeer er vast omheen en haal de sleutel uit de auto.',
    duur: 'Ongeveer twintig minuten, als hij goed ligt.',
  },
  dier: {
    wie: 'Twee vrijwilligers met een vangnet en een kooi.',
    alvast: 'Laat het dier met rust en houd honden weg.',
    duur: 'Vangen gaat snel. Daarna rijden wij naar de dierenarts.',
  },
  crisis: {
    wie: 'Een verpleegkundige, en als het nodig is een arts.',
    alvast: 'Praat rustig en laat niet te veel mensen tegelijk praten.',
    duur: 'Reken op een uur. Wij nemen de tijd.',
  },
  gemeente: {
    wie: 'Iemand van de buitendienst met hekken en zand.',
    alvast: 'Laat iemand erbij blijven tot wij de hekken neerzetten.',
    duur: 'Afzetten duurt een kwartier. Herstellen doen wij later.',
  },
  forensisch: {
    wie: 'Twee mensen met een sporenkoffer.',
    alvast: 'Laat niemand binnen en raak niets aan.',
    duur: 'Een uur of twee, afhankelijk van wat wij vinden.',
  },
};
const laag = (t: string): string => t.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '');
/** Zegt de speler dat er niemand hoeft te komen? Geldt voor instanties en voor eigen eenheden. */
export const isAf = (t: string): boolean => {
  const s = laag(t);
  return (
    !/\?|haast|snel|spoed/.test(s) &&
    /\bhoe(f|ft|ven)\b[^.!]*\bniet\b[^.!]*\b(komen|kom|rijden|langs|meer|hoor)\b|\bhoe(f|ft|ven)( echt| al| dus)? niet[.! ]*$|\bniet (meer )?nodig\b|\blaat maar\b|\bafzeg|\bafgezegd\b|\bzeg\b.*\baf\b|\bannule|\bvergeet (het|maar)\b|\bverkeerd (gebeld|nummer|verbonden)\b|\bkom(en|t)? (maar |toch )?niet\b|\bblijf(t|ven)? maar\b|\bga(an|at)? (maar )?(weer )?terug\b|\bkom(en|t)? (maar )?(weer )?terug\b|\b(keer|draai)(t|en)? (maar )?om\b/.test(
      s,
    )
  );
};
export type Gewoon = 'dank' | 'hallo' | 'weetniet' | 'ja';
/** Korte zinnen die geen vraag en geen informatie zijn. */
export const herkenGewoon = (t: string): Gewoon | undefined => {
  const s = laag(t).trim(),
    n = s.split(/\s+/).length;
  return /weet ik( nog| ook)? niet|geen idee|niet bekend/.test(s)
    ? 'weetniet'
    : /^(ja|nee|nog niet|niemand|klopt|zeker)\b/.test(s) && n <= 6
      ? 'ja'
      : n > 5
        ? undefined
        : /^(dank|bedankt|top|fijn|prima|mooi|super|oke|ok|goed zo)\b/.test(s)
          ? 'dank'
          : /^(hallo|hoi|hey|goede|goedendag)/.test(s)
            ? 'hallo'
            : undefined;
};
/** Welke vraag aan de instantie staat er in eigen tekst? */
export const herkenBuiten = (t: string): Buitenvraag | undefined => {
  const s = laag(t);
  return /sneller|haast|opschiet|voorrang/.test(s)
    ? 'sneller'
    : /hoe laat|wanneer|(voor|tot) (u|jullie|je) er|hoe lang.*(er|komen|aankom)|aanrijtijd|onderweg\?/.test(s)
      ? 'hoelang'
      : /hoe ?lang/.test(s)
        ? 'duur'
        : /wie (komt|stuur|komen)|hoeveel (mensen|man)/.test(s)
          ? 'wie'
          : /alvast|(kunnen|moeten) wij|wat moet/.test(s)
            ? 'alvast'
            : undefined;
};
/** Welke informatie geeft de speler door in eigen tekst? `plaats` zijn woorden uit het adres, `feit` woorden uit de melding. */
export function herkenInfo(t: string, plaats: string[], feit: string[]): Info[] {
  const s = laag(t),
    heeft = (l: string[]) => l.some((w) => w.length > 2 && s.includes(laag(w))),
    uit: Info[] = [];
  if (heeft(plaats) || /hectometer|adres is/.test(s)) uit.push('waar');
  if (heeft(feit)) uit.push('wat');
  if (
    /(politie|brandweer|ambulance|eenheid|collega)[^.]*(is|zijn|rijd|staat|ter plaatse|onderweg)|(niemand|geen)[^.]*(hulpdienst|eenheid|ter plaatse)/.test(
      s,
    )
  )
    uit.push('diensten');
  if (/veilig|gevaar|pas op|let op/.test(s)) uit.push('gevaar');
  if (/meld(en|t)? (u|je|zich)|contact|vraag naar|wacht (op u|daar|buiten)/.test(s)) uit.push('contact');
  return uit;
}
