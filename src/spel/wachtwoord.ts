/** Woorden die in gelekte lijsten met wachtwoorden steeds terugkomen, of die bij dit spel voor de hand liggen. */
const VAAK = [
  'wachtwoord',
  'password',
  'passwoord',
  'welkom',
  'welcome',
  'qwertyuiop',
  'qwerty',
  'azerty',
  'asdfghjkl',
  'asdf',
  'zxcvbnm',
  'geheim',
  'secret',
  'meldkamer',
  'centralist',
  'politie',
  'brandweer',
  'ambulance',
  'beheerder',
  'beheer',
  'administrator',
  'admin',
  'letmein',
  'iloveyou',
  'ikhouvanjou',
  'voetbal',
  'football',
  'feyenoord',
  'nederland',
  'holland',
  'amsterdam',
  'rotterdam',
  'zomer',
  'winter',
  'herfst',
  'lente',
  'summer',
  'dragon',
  'monkey',
  'schatje',
  'liefde',
  'spelen',
  'gamer',
  'minecraft',
  'roblox',
  'test',
  'abcdefgh',
  'abcdef',
  'abc',
];
/** Blijft er na het weghalen van je naam, bekende woorden, jaartallen en rijtjes cijfers bijna niets over, dan is een wachtwoord zo geraden. */
export function teMakkelijk(ww: string, naam: string, over = 5): boolean {
  const n = naam.trim().toLowerCase();
  let t = ww.normalize('NFC').toLowerCase();
  if (n.length > 2) t = t.replaceAll(n, '');
  const gewoon = t
    .replace(/0/g, 'o')
    .replace(/[1!]/g, 'i')
    .replace(/3/g, 'e')
    .replace(/[4@]/g, 'a')
    .replace(/[5$]/g, 's');
  for (const w of VAAK) {
    t = t.replaceAll(w, '');
  }
  let g = gewoon;
  for (const w of VAAK) g = g.replaceAll(w, '');
  const kaal = (x: string): string =>
    x
      .replace(/(19|20)\d\d/g, '')
      .replace(/0?1234567890?|0?12345678?9?|123456?|1234|123|987654321|654321|4321|321/g, '')
      .replace(/(.)\1{2,}/g, '$1');
  return Math.min(kaal(t).length, kaal(g).length) < over || new Set(ww).size < 5;
}

/* Hieronder wat het inlogscherm nog meer nodig heeft. Dit bestand haalt niets van het spel op, zodat inloggen snel opent. */
export interface Dienstcijfer {
  op: number;
  gem: number;
  n: number;
}
export const MAXBOEK = 200,
  MINWACHTWOORD = 10;
const heel = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);
export const keurBoek = (v: unknown): Dienstcijfer[] =>
  (Array.isArray(v) ? v : [])
    .slice(-MAXBOEK)
    .flatMap((x: Partial<Dienstcijfer> | null) =>
      x && heel(x.op) && heel(x.gem) && heel(x.n) && x.op > 0 && x.gem >= 1 && x.gem <= 10 && x.n > 0 && x.n < 1000
        ? [{ op: Math.round(x.op), gem: Math.round(x.gem * 10) / 10, n: Math.round(x.n) }]
        : [],
    );
