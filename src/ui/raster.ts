import { lees, schrijf } from './basis';

/** Wanneer iemand voor het laatst op een greep tikte zonder te slepen; twee keer snel is terug naar de standaardmaat. */
let tik = 0;
/** Waar op een grens echt twee vakken aan elkaar zitten. Loopt een vak over de grens door, zoals de kaart, dan is daar geen greep. */
export function vrijeStukken(
  grens: number,
  banen: [number, number][],
  vakken: [number, number, number, number][],
): [number, number][] {
  const uit: [number, number][] = [];
  let open = false;
  for (const [van, tot] of banen) {
    const midden = (van + tot) / 2,
      dicht = vakken.some(([a, b, c, d]) => a < midden && midden < b && c < grens - 1 && grens + 1 < d);
    if (dicht || tot <= van) open = false;
    else if (open) uit[uit.length - 1][1] = tot;
    else {
      uit.push([van, tot]);
      open = true;
    }
  }
  return uit;
}
/** Handmatig aanpassen van de rastergrenzen in de klassieke tabbladen. */
export function verstelTabbladen(): void {
  const grid = document.getElementById('app')!.querySelector<HTMLElement>('.werk > .rooster');
  if (!grid || matchMedia('(max-width: 920px)').matches || getComputedStyle(grid).display !== 'grid') return;
  const key =
    'meldkamer-raster-' + grid.className.match(/\br[1-5]\b/)?.[0] + (grid.closest('.metpaneel') ? '-paneel' : '');
  type As = 'x' | 'y';
  const tracks = (as: As): number[] =>
    (as === 'x' ? getComputedStyle(grid).gridTemplateColumns : getComputedStyle(grid).gridTemplateRows)
      .split(/\s+/)
      .map(parseFloat)
      .filter(Number.isFinite);
  const zet = (as: As, maten: number[]): void => {
    const totaal = maten.reduce((a, b) => a + b, 0);
    if (totaal > 0)
      grid.style[as === 'x' ? 'gridTemplateColumns' : 'gridTemplateRows'] = maten
        .map((n) => 'minmax(0,' + (n / totaal) * 100 + 'fr)')
        .join(' ');
  };
  if (grid.dataset.verstel !== key) {
    grid.dataset.verstel = key;
    grid.style.position = 'relative';
    grid.style.gridTemplateColumns = '';
    grid.style.gridTemplateRows = '';
    const bewaard = lees<Partial<Record<As, unknown>>>(key, {});
    for (const as of ['x', 'y'] as const) {
      const l = bewaard[as];
      if (
        Array.isArray(l) &&
        l.length === tracks(as).length &&
        l.every((n: unknown) => typeof n === 'number' && Number.isFinite(n) && n > 0)
      )
        zet(as, l as number[]);
    }
  }
  let laag = grid.querySelector<HTMLElement>(':scope > .rastergrepen');
  if (!laag) {
    laag = document.createElement('div');
    laag.className = 'rastergrepen';
    laag.style.cssText = 'position:absolute;inset:0;pointer-events:none;z-index:20';
    grid.appendChild(laag);
  }
  if (laag.dataset.sleept || laag.contains(document.activeElement)) return;
  laag.replaceChildren();
  const stijl = getComputedStyle(grid);
  const bewaar = (): void => {
    schrijf(key, { x: tracks('x'), y: tracks('y') });
  };
  const herstel = (): void => {
    schrijf(key, {});
    grid.style.gridTemplateColumns = '';
    grid.style.gridTemplateRows = '';
    (document.activeElement as HTMLElement | null)?.blur();
    verstelTabbladen();
  };
  const hoek = grid.getBoundingClientRect(),
    vakken = [...grid.children]
      .flatMap((v) => (getComputedStyle(v).display === 'contents' ? [...v.children] : [v]))
      .filter((v) => v !== laag)
      .map((v) => v.getBoundingClientRect())
      .filter((v) => v.width && v.height)
      .map((v) => ({
        x: [v.left - hoek.left, v.right - hoek.left] as const,
        y: [v.top - hoek.top, v.bottom - hoek.top] as const,
      }));
  /** Begin en eind van elke kolom of rij. */
  const banen = (as: As): [number, number][] => {
    const tussen = parseFloat(as === 'x' ? stijl.columnGap : stijl.rowGap) || 0;
    let p = parseFloat(as === 'x' ? stijl.paddingLeft : stijl.paddingTop) || 0;
    return tracks(as).map((n) => {
      const van = p;
      p += n + tussen;
      return [van, van + n];
    });
  };
  for (const as of ['x', 'y'] as const) {
    const dwars = as === 'x' ? 'y' : 'x';
    const maten = tracks(as);
    const gap = parseFloat(as === 'x' ? stijl.columnGap : stijl.rowGap) || 0;
    let grens = parseFloat(as === 'x' ? stijl.paddingLeft : stijl.paddingTop) || 0;
    for (let i = 0; i < maten.length - 1; i++) {
      grens += maten[i];
      const dik = Math.max(4, Math.min(8, gap)),
        stukken = vrijeStukken(
          grens + gap / 2,
          banen(dwars),
          vakken.map((v) => [...v[dwars], ...v[as]]),
        );
      for (const [van, tot] of stukken) {
        const knop = document.createElement('button');
        knop.type = 'button';
        knop.title =
          as === 'x'
            ? 'Sleep om vakken breder of smaller te maken. Dubbelklik voor de standaardmaat'
            : 'Sleep om vakken hoger of lager te maken. Dubbelklik voor de standaardmaat';
        knop.setAttribute('aria-label', knop.title);
        knop.style.cssText =
          'position:absolute;pointer-events:auto;touch-action:none;border:0;padding:0;min-height:0;min-width:0;background:#6da9d2;opacity:0;transition:opacity .15s;' +
          (as === 'x'
            ? `cursor:col-resize;width:${dik}px;top:${van}px;height:${tot - van}px;left:`
            : `cursor:row-resize;height:${dik}px;left:${van}px;width:${tot - van}px;top:`) +
          (grens + gap / 2 - dik / 2) +
          'px';
        knop.onmouseenter = knop.onfocus = () => {
          knop.style.opacity = '1';
        };
        knop.onmouseleave = knop.onblur = () => {
          if (!laag.dataset.sleept) knop.style.opacity = '0';
        };
        const schuif = (begin: number[], delta: number): void => {
          const min = Math.min(120, (begin[i] + begin[i + 1]) / 3);
          delta = Math.max(min - begin[i], Math.min(begin[i + 1] - min, delta));
          const nieuw = [...begin];
          nieuw[i] += delta;
          nieuw[i + 1] -= delta;
          zet(as, nieuw);
          knop.style[as === 'x' ? 'left' : 'top'] =
            nieuw.slice(0, i + 1).reduce((a, b) => a + b, 0) +
            gap * (i + 0.5) +
            (parseFloat(as === 'x' ? stijl.paddingLeft : stijl.paddingTop) || 0) -
            dik / 2 +
            'px';
        };
        knop.onpointerdown = (e) => {
          if (e.button !== 0) return;
          e.preventDefault();
          knop.setPointerCapture(e.pointerId);
          laag.dataset.sleept = '1';
          const begin = tracks(as),
            start = as === 'x' ? e.clientX : e.clientY;
          knop.onpointermove = (ev) => schuif(begin, (as === 'x' ? ev.clientX : ev.clientY) - start);
          const stop = (ev: PointerEvent): void => {
            let weer = false;
            if (ev.type === 'pointercancel') zet(as, begin);
            else if (Math.abs((as === 'x' ? ev.clientX : ev.clientY) - start) > 2) bewaar();
            else if (Date.now() - tik < 450) weer = true;
            else tik = Date.now();
            delete laag.dataset.sleept;
            knop.onpointermove = null;
            knop.blur();
            if (weer) herstel();
            else verstelTabbladen();
          };
          knop.onpointerup = knop.onpointercancel = stop;
        };
        knop.onkeydown = (e) => {
          if (e.key === 'Home') {
            e.preventDefault();
            herstel();
            return;
          }
          const d =
            as === 'x'
              ? e.key === 'ArrowLeft'
                ? -1
                : e.key === 'ArrowRight'
                  ? 1
                  : 0
              : e.key === 'ArrowUp'
                ? -1
                : e.key === 'ArrowDown'
                  ? 1
                  : 0;
          if (d) {
            e.preventDefault();
            schuif(tracks(as), d * 16);
            bewaar();
          }
        };
        laag.appendChild(knop);
      }
      grens += gap;
    }
  }
}

/** Zet elk tabblad van klassiek terug op de standaardmaat. */
export function herstelTabbladen(): void {
  for (const r of [1, 2, 3, 4, 5]) for (const p of ['', '-paneel']) schrijf(`meldkamer-raster-r${r}${p}`, {});
  for (const g of document.querySelectorAll<HTMLElement>('.werk > .rooster')) delete g.dataset.verstel;
  verstelTabbladen();
}
