import { afstandM } from '../src/spel/gebied';
import { doeKorps, type Korps, type KorpsActie } from '../src/spel/korps';
import { NL } from '../src/spel/nederland';

export const NL_ = NL;
/** Een korps in Elst met alles wat je gratis krijgt. */
export function beginKorps(): Korps {
  const doe = (k: Korps | null, a: KorpsActie): Korps => {
    const u = doeKorps(k, a, NL, 1_800_000_000_000, 42);
    if ('fout' in u) throw new Error(u.fout);
    return u.k!;
  };
  const pl = NL.plaats.find((p) => p.naam === 'Elst' && p.regio === 7)!,
    mk = NL.mk.find((m) => m.regios.includes(pl.regio))!,
    bij = (s: string): string =>
      NL.post
        .filter((p) => p.soort === s && mk.regios.includes(p.regio))
        .sort((a, b) => afstandM(a.ll, pl.ll) - afstandM(b.ll, pl.ll))[0].id;
  return doe(doe(null, { d: 'begin', mk: mk.nr, plaats: pl.nr, posten: [bij('po'), bij('br'), bij('am')] }), {
    d: 'snel',
  });
}
