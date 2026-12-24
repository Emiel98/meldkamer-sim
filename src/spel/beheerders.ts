/** Regels voor beheeraccounts die scherm en server delen. Er is altijd precies één hoofdbeheerder; die mag alles. */
export type Recht = 'meekijken' | 'berichten' | 'spelers' | 'regels' | 'wissen';
export const RECHT: Record<Recht, { naam: string; uitleg: string }> = {
  meekijken: { naam: 'Meekijken', uitleg: 'Live meekijken met een speler' }, berichten: { naam: 'Berichten', uitleg: 'Berichten en meldingen naar spelers sturen' }, spelers: { naam: 'Spelers', uitleg: 'Korpsen aanpassen, blokkeren en herstelcodes maken' },
  regels: { naam: 'Spelregels', uitleg: 'Prijzen, acties en posten wijzigen' }, wissen: { naam: 'Verwijderen', uitleg: 'Accounts en eigen meldkamers verwijderen' },
};
export const RECHTEN = Object.keys(RECHT) as Recht[], MINBEHEERWACHTWOORD = 12;
export const keurRechten = (v: unknown): Recht[] => RECHTEN.filter((r) => Array.isArray(v) && v.includes(r));
export function keurBeheernaam(v: unknown): string | null { const n = typeof v === 'string' ? v.trim().normalize('NFC') : ''; return /^[\p{L}\p{N}_-]{3,20}$/u.test(n) ? n : null; }
/** Wie er is ingelogd, zoals het scherm het ziet. */
export interface Ik { naam: string; hoofd: boolean; rechten: Recht[] }
export type IkAntwoord = { in: false; /** er is nog geen hoofdbeheerder */ begin: boolean; /** dit toestel was al ingelogd met een code en mag het hoofdaccount maken */ oud: boolean } | ({ in: true } & Ik);
export interface BeheerderInfo extends Ik { sleutel: string; gemaakt: number; gezien: number; dicht: boolean; /** uitgenodigd, maar nog geen wachtwoord gekozen */ wacht: boolean }
export const magDit = (ik: Ik | null, r: Recht): boolean => !!ik && (ik.hoofd || ik.rechten.includes(r));
