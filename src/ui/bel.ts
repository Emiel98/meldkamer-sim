import type { NaarSpeler, VanSpeler } from '../spel/live';
import { acc } from './account';
import { Lijn, meldtZicht } from './live';
import { hoorVriend, isLive } from './regie';
import { ACCOUNT, HOOFD } from './staat';

/**
 * De bel: een lichte verbinding voor wie geen dienst heeft.
 * Zo komt een verzoek, een uitnodiging of een teambericht meteen binnen. Tijdens een dienst doet `/api/live` dit.
 */
const TIK = 45_000;
type Uit = 'tik' | Extract<VanSpeler, { t: 'zicht' }>;
let lijn: Lijn<NaarSpeler | 'tok', Uit> | null = null,
  /** de server wil geen verbinding meer; pas weer proberen als de speler terugkomt */ stop = false,
  tikOp = 0,
  /** op de laatste tik kwam nog geen antwoord */ stilte = false;
const zegZicht = meldtZicht(() => lijn);
export const belOpen = (): boolean => !!lijn?.open;
function weg(): void {
  lijn?.sluit();
  lijn = null;
}
function verbind(bijOpen: () => void): void {
  stilte = false;
  tikOp = performance.now();
  lijn = new Lijn<NaarSpeler | 'tok', Uit>(
    '/api/bel',
    () => {
      stilte = false;
      tikOp = performance.now();
      zegZicht();
      // Wat er kwam terwijl de verbinding weg was, halen we nu op.
      bijOpen();
    },
    (d) => {
      if (d === 'tok') stilte = false;
      else hoorVriend(d);
    },
    (code) => {
      if (code < 4000) return;
      stop = true;
      lijn = null;
    },
  );
}
function kijk(bijOpen: () => void): void {
  if (!acc.info || acc.vorm || isLive() || stop) return weg();
  if (!lijn) return verbind(bijOpen);
  if (!lijn.open || performance.now() - tikOp < TIK) return;
  // Een telefoon kan een verbinding verliezen zonder het te merken. Zonder antwoord bellen we opnieuw.
  if (stilte) {
    weg();
    return verbind(bijOpen);
  }
  tikOp = performance.now();
  stilte = true;
  lijn.stuur('tik');
}
export function startBel(bijOpen: () => void): void {
  if (!HOOFD || !ACCOUNT) return;
  setInterval(() => kijk(bijOpen), 2000);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState !== 'visible') return;
    stop = false;
    tikOp = -1e9;
    kijk(bijOpen);
  });
}
