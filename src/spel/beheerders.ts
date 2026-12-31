/** Regels voor beheeraccounts die scherm en server delen. Er is altijd precies één hoofdbeheerder; die mag alles. */
export type Recht =
  'meekijken' | 'ongezien' | 'berichten' | 'problemen' | 'cijfers' | 'spelers' | 'regels' | 'premium' | 'wissen';
export const RECHT: Record<Recht, { naam: string; uitleg: string }> = {
  meekijken: { naam: 'Meekijken', uitleg: 'Live meekijken met een speler' },
  ongezien: { naam: 'Ongezien meekijken', uitleg: 'Zonder service-pin meekijken, zonder dat de speler het ziet' },
  berichten: { naam: 'Berichten', uitleg: 'Berichten en meldingen naar spelers sturen' },
  problemen: { naam: 'Problemen', uitleg: 'Problemen van spelers lezen en beantwoorden' },
  cijfers: { naam: 'Cijfers en status', uitleg: 'Zien hoeveel er wordt gespeeld en of alles werkt' },
  spelers: { naam: 'Spelers', uitleg: 'Korpsen aanpassen en herstellen, waarschuwen, blokkeren en herstelcodes maken' },
  regels: { naam: 'Spelregels', uitleg: 'Prijzen, meldingen, acties, evenementen en posten wijzigen' },
  premium: { naam: 'Premium', uitleg: 'Spelers premium geven en kiezen wat erbij hoort' },
  wissen: { naam: 'Verwijderen', uitleg: 'Accounts van spelers voorgoed verwijderen' },
};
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
