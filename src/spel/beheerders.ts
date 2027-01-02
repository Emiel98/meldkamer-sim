/** Regels voor beheeraccounts die scherm en server delen. Er is altijd precies één hoofdbeheerder; die mag alles. */
export type Recht =
  | 'meekijken'
  | 'ongezien'
  | 'spelers'
  | 'problemen'
  | 'berichten'
  | 'wissen'
  | 'meldingen'
  | 'acties'
  | 'diensten'
  | 'regels'
  | 'premium'
  | 'cijfers'
  | 'log';
export const RECHT: Record<Recht, { naam: string; uitleg: string }> = {
  meekijken: { naam: 'Meekijken', uitleg: 'Live meekijken met een speler die zijn service-pin geeft' },
  ongezien: { naam: 'Ongezien meekijken', uitleg: 'Zonder service-pin, en zonder dat de speler het ziet' },
  spelers: {
    naam: 'Spelers en teams',
    uitleg: 'Korpsen aanpassen, waarschuwen, blokkeren, herstelcodes maken en een eigen soort avond geven',
  },
  problemen: { naam: 'Problemen', uitleg: 'Lezen en beantwoorden wat spelers melden' },
  berichten: {
    naam: 'Berichten en links',
    uitleg: 'Berichten en meldingen naar spelers sturen, en de links zoals Discord',
  },
  wissen: { naam: 'Verwijderen', uitleg: 'Spelers en teams voorgoed verwijderen' },
  meldingen: { naam: 'Meldingen', uitleg: 'Meldingen maken en aanpassen, erger worden, realisme en het testcentrum' },
  acties: { naam: 'Avonden en acties', uitleg: 'Soort avond, evenementen, acties, seizoen en weekopdrachten' },
  diensten: { naam: 'Diensten en voertuigen', uitleg: 'Diensten, posten, voertuigen, rijden en opleidingen' },
  regels: { naam: 'Geld en groei', uitleg: 'Prijzen, salaris, het begin van een speler, groei en teams instellen' },
  premium: { naam: 'Premium en credits', uitleg: 'Kiezen wat erbij hoort, en premium of credits geven' },
  cijfers: { naam: 'Cijfers en status', uitleg: 'Zien hoeveel er wordt gespeeld en of alles werkt' },
  log: { naam: 'Logboek', uitleg: 'Zien wat elke beheerder heeft gedaan' },
};
/** Zo staan de rechten bij elkaar, in dezelfde volgorde als het menu. */
export const RECHTGROEP: { naam: string; l: Recht[] }[] = [
  { naam: 'Spelers', l: ['meekijken', 'ongezien', 'spelers', 'problemen', 'berichten', 'wissen'] },
  { naam: 'Het spel instellen', l: ['meldingen', 'acties', 'diensten', 'regels', 'premium'] },
  { naam: 'Systeem', l: ['cijfers', 'log'] },
];
/** Een snelle keuze om mee te beginnen. Daarna kan elk recht nog los aan of uit. */
export const ROLKEUZE: { naam: string; l: Recht[] }[] = [
  { naam: 'Helpt spelers', l: ['meekijken', 'spelers', 'problemen', 'berichten', 'cijfers'] },
  { naam: 'Stelt het spel in', l: ['meldingen', 'acties', 'diensten', 'regels', 'cijfers'] },
  { naam: 'Alles', l: RECHTGROEP.flatMap((g) => g.l) },
];
/** Zet één recht om. Ongezien meekijken kan niet zonder meekijken. */
export function wisselRecht(l: Recht[], r: Recht): Recht[] {
  const s = new Set(l);
  if (s.delete(r)) {
    if (r === 'meekijken') s.delete('ongezien');
  } else {
    s.add(r);
    if (r === 'ongezien') s.add('meekijken');
  }
  return keurRechten([...s]);
}
/** Vroeger gaf `regels` ook alles van meldingen, acties en voertuigen. Wie het toen kreeg, houdt dat. */
export const oudeRechten = (l: Recht[]): Recht[] =>
  l.includes('regels') ? keurRechten([...l, 'meldingen', 'acties', 'diensten']) : l;
export const RECHTEN = Object.keys(RECHT) as Recht[],
  MINBEHEERWACHTWOORD = 12;
/** Een service-pin is vier tot acht cijfers, en niet 1111 of 1234. */
export function keurPin(v: unknown): string | null {
  const p = typeof v === 'string' ? v.trim() : '';
  if (!/^\d{4,8}$/.test(p)) return null;
  const stap = new Set([...p].slice(1).map((c, i) => Number(c) - Number(p[i])));
  return stap.size === 1 && [0, 1, -1].includes([...stap][0]) ? null : p;
}
export const keurRechten = (v: unknown): Recht[] => RECHTEN.filter((r) => Array.isArray(v) && v.includes(r));
export function keurBeheernaam(v: unknown): string | null {
  const n = typeof v === 'string' ? v.trim().normalize('NFC') : '';
  return /^[\p{L}\p{N}_-]{3,20}$/u.test(n) ? n : null;
}
/** Wie er is ingelogd, zoals het scherm het ziet. */
export interface Ik {
  naam: string;
  hoofd: boolean;
  rechten: Recht[];
  /** inloggen in twee stappen staat aan */ twee?: boolean;
}
export type IkAntwoord =
  | {
      in: false;
      /** er is nog geen hoofdbeheerder */ begin: boolean;
      /** dit toestel was al ingelogd met een code en mag het hoofdaccount maken */ oud: boolean;
    }
  | ({ in: true } & Ik);
export interface BeheerderInfo extends Ik {
  sleutel: string;
  gemaakt: number;
  gezien: number;
  dicht: boolean;
  /** uitgenodigd, maar nog geen wachtwoord gekozen */ wacht: boolean;
}
export const magDit = (ik: Ik | null, r: Recht): boolean => !!ik && (ik.hoofd || ik.rechten.includes(r));
