import { BEHEER, st, ui, VENSTER, ververs } from './basis';

/** Merkt dat er een nieuwe versie van het spel online staat, zodat niemand op een oude blijft spelen. */
const MIJN =
    /\/assets\/(index-[\w-]+\.js)/.exec(
      document.querySelector<HTMLScriptElement>('script[type="module"][src]')?.src ?? '',
    )?.[1] ?? '',
  AL = 'meldkamer-versie',
  WEER = 'meldkamer-weeropen';
let bezig = false,
  op = 0;
const pas = (): { v: string; t: number } => {
  try {
    return JSON.parse(sessionStorage.getItem(AL) ?? 'null') ?? { v: '', t: 0 };
  } catch {
    return { v: '', t: 0 };
  }
};
/** Verversen. Loopt er een dienst, dan gaat die daarna vanzelf verder. */
export function verversPagina(): void {
  try {
    sessionStorage.setItem(AL, JSON.stringify({ v: ui.versie, t: Date.now() }));
  } catch {
    /* dan zonder */
  }
  location.reload();
}
/** Een los deel van het spel laadt niet. Komt dat doordat er intussen een nieuwe versie staat, dan ververst het spel en gaat `wat` daarna vanzelf weer open. */
export async function oudeVersie(wat: 'drone' | 'rit', id: string): Promise<boolean> {
  if (!MIJN) return false;
  try {
    const r = await fetch('/', { cache: 'no-store', signal: AbortSignal.timeout(8000) }),
      v = r.ok ? (/\/assets\/(index-[\w-]+\.js)/.exec(await r.text())?.[1] ?? '') : '';
    if (!v || v === MIJN) return false;
    const q = pas();
    if (q.v === v && Date.now() - q.t < 60_000) return false;
    ui.versie = v;
    sessionStorage.setItem(WEER, JSON.stringify({ wat, id, t: Date.now() }));
  } catch {
    return false;
  }
  verversPagina();
  return true;
}
/** Wat er na het verversen weer open moet. Werkt één keer. */
export function weerOpen(): { wat: 'drone' | 'rit'; id: string } | null {
  try {
    const b = JSON.parse(sessionStorage.getItem(WEER) ?? 'null') as {
      wat: 'drone' | 'rit';
      id: string;
      t: number;
    } | null;
    sessionStorage.removeItem(WEER);
    return b && Date.now() - b.t < 60_000 ? b : null;
  } catch {
    return null;
  }
}
/** Buiten een dienst en zonder iets half ingevuld kan het verversen vanzelf. */
const stilGenoeg = (): boolean =>
  (VENSTER ? true : !st.s) &&
  !document.querySelector('dialog[open]') &&
  !/^(INPUT|SELECT|TEXTAREA)$/.test(document.activeElement?.tagName ?? '') &&
  ![...document.querySelectorAll<HTMLInputElement>('input:not([type=checkbox]):not([type=search])')].some(
    (x) => x.value && !x.readOnly,
  );
export async function kijkVersie(): Promise<void> {
  if (!MIJN || bezig || Date.now() - op < 4000) return;
  bezig = true;
  op = Date.now();
  try {
    const r = await fetch(BEHEER ? '/beheer' : '/', { cache: 'no-store' }),
      v = r.ok ? (/\/assets\/(index-[\w-]+\.js)/.exec(await r.text())?.[1] ?? '') : '';
    if (v && v !== MIJN) {
      const q = pas();
      if (q.v === v && Date.now() - q.t < 120_000) return;
      ui.versie = v;
      if (stilGenoeg()) verversPagina();
      else ververs();
    } else if (v) ui.versie = '';
  } catch {
    /* straks weer */
  } finally {
    bezig = false;
  }
}
export function volgVersie(): void {
  if (!MIJN) return;
  setInterval(() => void kijkVersie(), 180_000);
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) void kijkVersie();
  });
}
