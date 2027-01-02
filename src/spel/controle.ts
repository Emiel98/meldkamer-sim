import { isVervoer } from './meer';
import type { Nodigrol, Rol } from './eenheden';
import { drukteVoor } from './korps';
import { vindMelding } from './meldingen';

/**
 * De server gelooft niet zomaar wat een browser over een dienst zegt. Hij geeft elke dienst een nummer en een begintijd,
 * en betaalt niet meer meldingen dan er in die tijd kunnen zijn. Wat te veel is, wacht: een eerlijke speler verliest dus niets.
 * Wat niet kan kloppen, geeft een verdenking. Het beheer kijkt daarnaar; het spel straft zelf niemand.
 */
export interface Bewijs {
  /** nummer van de dienst */ id: string;
  op: number;
  /** zoveel meldingen per uur kunnen er hooguit zijn */ per: number;
  /** alles hiervoor telt niet mee, zoals bij wie later instapt */ vanaf: number;
  /** door de server gemaakt voor deze speler zelf */ eigen: boolean;
  /** voertuigen aan het begin, om te zien of een melding hier kan */ rollen: Nodigrol[];
  /** meldingen die dit korps niet kon krijgen */ vreemd: number;
}
export type Reden = 'tempo' | 'vreemd' | 'tien' | 'lang' | 'nummer';
export const REDEN: Record<Reden, string> = {
  tempo: 'Te veel meldingen voor de tijd',
  vreemd: 'Meldingen die dit korps niet kan krijgen',
  tien: 'Zestig keer achter elkaar een 10',
  lang: 'Bijna een hele dag zonder pauze',
  nummer: 'Diensten die de server niet kent',
};
export interface Verdenking {
  t: number;
  reden: Reden;
  /** de feiten, voor het beheer */ wat: string;
}
/** Wat de server per speler onthoudt. */
export interface Controle {
  l: Bewijs[];
  /** uren waarin is betaald, geteld sinds 1970 */ uren: number[];
  /** diensten zonder bekend nummer, vandaag */ los?: { dag: number; n: number };
  /** het beheer vond dit in orde, tot wanneer */ goed?: Partial<Record<Reden, number>>;
}
/** Het nummer van een dienst bevat de meldkamer waarin hij wordt gespeeld, zodat de server hem terugvindt. */
export const dienstNummer = (kamer: string, los: string): string => `${los.slice(0, 12).padEnd(12, '0')}-${kamer}`;
export const kamerVanDienst = (id: string): string => (/^[\w-]{12}-korps_/.test(id) ? id.slice(13) : '');
export const LEGECONTROLE: Controle = { l: [], uren: [] };
/** Alleen bewijs dat voor dit account is aangemaakt geeft recht op salaris. */
export const eigenBewijs = (c: Controle, id: string): Bewijs | undefined => c.l.find((b) => b.id === id && b.eigen);
const UUR = 3600_000,
  /** zoveel mogen er meteen, voor meldingen die vlak na het begin klaar zijn */ METEEN = 4,
  MINST = 40,
  MEEST = 200,
  BEWAAR = 12;

/** Hooguit zoveel meldingen per uur, met ruimte voor drukke avonden, het weekend en evenementen. */
export function perUurMax(wagens: { rol: Rol }[], tempo: number): number {
  const b = drukteVoor(wagens, 'normaal'),
    top = Math.max(...[0, 6, 12, 18].map((u) => b.filter((x) => x.uur === u).reduce((a, x) => a + x.aantal / 6, 0)));
  return Math.min(MEEST, Math.max(MINST, Math.round(top * tempo * 2)));
}
/** Tot welk aantal meldingen de server deze dienst nu betaalt. */
export const magTot = (b: Bewijs, nu: number): number =>
  b.vanaf + METEEN + Math.floor((b.per * Math.max(0, nu - b.op)) / UUR);
export const nieuwBewijs = (x: Pick<Bewijs, 'id' | 'op' | 'per'> & Partial<Bewijs>): Bewijs => ({
  vanaf: 0,
  eigen: false,
  rollen: [],
  vreemd: 0,
  ...x,
});
/** Een dienst zonder nummer van de server: van voor deze controle, of van iemand met een oude versie. */
export const losBewijs = (id: string, nu: number, betaald: number): Bewijs =>
  nieuwBewijs({ id, op: nu - (betaald ? UUR : UUR / 6), per: MINST, vanaf: betaald });
export const metBewijs = (c: Controle, b: Bewijs): Controle => ({
  ...c,
  l: [...c.l.filter((x) => x.id !== b.id), b].slice(-BEWAAR),
});

/** Kan een korps met deze voertuigen deze melding krijgen? Aantallen tellen niet mee, want die veranderen tijdens een dienst. */
export function kanKrijgen(melding: string, rollen: Nodigrol[]): boolean {
  const m = vindMelding(melding);
  if (!m || !m.nodig.length || isVervoer(melding)) return true;
  return m.nodig.every((x) => x.rol.some((r) => rollen.includes(r)));
}

export interface Gemeld {
  /** wat de browser zegt dat er in totaal klaar is */ totaal: number;
  /** wat de server nu betaalde */ betaald: { m: string; c: number }[];
  /** de laatste cijfers in tienden */ laatste: number[];
  /** voertuigen die het korps nu heeft */ rollen: Nodigrol[];
  /** meldingen die het beheer iedereen stuurt */ altijd: string[];
}
const dagVan = (nu: number): number => Math.floor(nu / (24 * UUR));
/** Werkt bij wat de server onthoudt, en geeft wat er niet kan kloppen. */
export function controleer(c: Controle, b: Bewijs, x: Gemeld, nu: number): { c: Controle; l: Verdenking[] } {
  const l: Verdenking[] = [],
    uur = Math.floor(nu / UUR),
    uren = x.betaald.length ? [...new Set([...c.uren, uur])].filter((u) => u > uur - 24) : c.uren;
  const erbij = (reden: Reden, wat: string): void => {
    if ((c.goed?.[reden] ?? 0) < nu) l.push({ t: nu, reden, wat });
  };
  let bew = b;
  if (b.eigen) {
    const kan = magTot(b, nu),
      min = Math.max(1, Math.round((nu - b.op) / 60_000)),
      rollen = [...new Set([...b.rollen, ...x.rollen])],
      vreemd = x.betaald.filter((q) => !x.altijd.includes(q.m) && !kanKrijgen(q.m, rollen)).length;
    // Ruim boven de grens, want die is zelf al twee keer zoveel als er gewoon komt.
    if (x.totaal > kan * 2 + 25)
      erbij(
        'tempo',
        `${x.totaal} meldingen in ${min} ${min === 1 ? 'minuut' : 'minuten'}. Er kunnen er hooguit ${kan} zijn.`,
      );
    if (vreemd) {
      bew = { ...b, vreemd: b.vreemd + vreemd };
      if (bew.vreemd >= 5 && bew.vreemd * 4 > Math.min(x.totaal, kan))
        erbij('vreemd', `${bew.vreemd} meldingen in één dienst waar dit korps geen voertuig voor heeft.`);
    }
  }
  if (x.betaald.length && x.laatste.length >= 60 && x.laatste.slice(-60).every((q) => q >= 100))
    erbij('tien', 'De laatste 60 meldingen kregen allemaal een 10.');
  if (uren.length >= 20) erbij('lang', `Er is in ${uren.length} van de laatste 24 uur gespeeld.`);
  if (c.los && c.los.dag === dagVan(nu) && c.los.n > 6)
    erbij('nummer', `${c.los.n} diensten vandaag zonder nummer van de server.`);
  return { c: { ...metBewijs(c, bew), uren }, l };
}
/** Telt een dienst zonder bekend nummer. */
export const telLos = (c: Controle, nu: number): Controle => ({
  ...c,
  los: { dag: dagVan(nu), n: (c.los?.dag === dagVan(nu) ? c.los.n : 0) + 1 },
});
/** Het beheer keek ernaar en vindt het in orde. Dezelfde reden telt dan dertig dagen niet. */
export const inOrde = (c: Controle, redenen: Reden[], nu: number): Controle => ({
  ...c,
  goed: { ...c.goed, ...Object.fromEntries(redenen.map((r) => [r, nu + 30 * 24 * UUR])) },
});
/** Voegt verdenkingen samen: per reden één, de nieuwste. */
export const samenVerdacht = (oud: Verdenking[] | undefined, bij: Verdenking[]): Verdenking[] => [
  ...(oud ?? []).filter((o) => !bij.some((x) => x.reden === o.reden)),
  ...bij,
];
