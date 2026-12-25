/** Hoe het met de diensten gaat die het spel nodig heeft. */
export interface Controle {
  id: string;
  naam: string;
  ok: boolean;
  /** milliseconden */ ms: number;
  /** wat er mis is, kort */ fout?: string;
  /** wat spelers ervan merken */ gevolg: string;
}
export interface Verbruik {
  naam: string;
  n: number;
  max: number;
}
export interface Systeemstatus {
  op: number;
  controles: Controle[];
  vulling: { klaar: number; mist: number; totaal: number } | null;
  verbruik: Verbruik[];
  accounts: number;
  spelen: number;
}
export const VERBRUIK: Record<string, string> = {
  route: 'Routes',
  vak: 'Meerijden in 3D',
  drone: 'Dronebeelden',
  straten: 'Adressen zoeken',
  weer: 'Weer',
  nieuw: 'Nieuwe accounts',
  probleem: 'Gemelde problemen',
  paneel: 'Telefoons koppelen',
};
