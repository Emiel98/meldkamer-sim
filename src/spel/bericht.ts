/** Waarvoor een speler een bericht op zijn telefoon wil, en of anderen mogen horen dat hij begint. */
export interface Wil {
  /** een opleiding is klaar */ les: boolean;
  /** iemand met wie je eerder speelde, begint een dienst */ maat: boolean;
  /** laat anderen weten dat jij begint */ roep: boolean;
  /** er komt een bijzondere avond */ avond: boolean;
  /** een vriend nodigt je uit, of iemand wil vrienden worden */ vriend: boolean;
}
export const WIL: Wil = { les: true, maat: true, roep: true, avond: true, vriend: true };
export const keurWil = (v: unknown, oud: Wil = WIL): Wil => {
  const w = (v && typeof v === 'object' ? v : {}) as Partial<Record<keyof Wil, unknown>>,
    k = (x: keyof Wil): boolean => (typeof w[x] === 'boolean' ? w[x] : oud[x]);
  return { les: k('les'), maat: k('maat'), roep: k('roep'), avond: k('avond'), vriend: k('vriend') };
};
/** Zoals het scherm het laat zien. */
export interface PushStand {
  sleutel: string;
  wil: Wil;
  /** aantal toestellen */ n: number;
  /** aantal toestellen waar het proefbericht aankwam */ proef?: number;
}
export const MAXTOESTEL = 5,
  MAXMATEN = 30;
