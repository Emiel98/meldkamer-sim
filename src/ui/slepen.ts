import type { Gepakt, Sleepdoel } from '../spel/indelen';

/** Zo ver moet de muis bewegen voordat tikken slepen wordt. */
const BEGIN = 6;
/** Zo lang houd je op een telefoon vast, zodat gewoon schuiven blijft werken. */
const VAST = 320;
/** Zo dicht bij de rand schuift het scherm mee. */
const RAND = 70;

export type Keuring = { kan: boolean; tekst: string } | null;
type Regie = {
  keur: (wat: Gepakt, doel: Sleepdoel) => Keuring;
  los: (wat: Gepakt, doel: Sleepdoel) => void;
};
type Greep = { wat: Gepakt; bron: HTMLElement; x: number; y: number; vinger: number; muis: boolean };

let regie: Regie | null = null;
let greep: Greep | null = null;
let beeld: HTMLElement | null = null;
let gemerkt: HTMLElement | null = null;
let doel: Sleepdoel | null = null;
let wacht = 0;
let loop = 0;

/** Het voertuig en de post waar je boven hangt, en bij een persoon ook met wie je wisselt. */
function doelOp(x: number, y: number, wat: Gepakt): { el: HTMLElement; doel: Sleepdoel } | null {
  const op = document.elementFromPoint(x, y),
    post = op?.closest<HTMLElement>('[data-opost]'),
    wagen = wat.soort === 'mens' ? op?.closest<HTMLElement>('[data-owagen]') : null,
    mens = wagen ? op?.closest<HTMLElement>('[data-sleepmens]') : null;
  if (!post) return null;
  const naar: Sleepdoel = { post: post.dataset.opost! };
  if (wagen) naar.wagen = wagen.dataset.owagen!;
  if (mens) naar.mens = mens.dataset.sleepmens!;
  return { el: mens ?? wagen ?? post, doel: naar };
}
function ontmerk(): void {
  gemerkt?.classList.remove('sleepgoed', 'sleepfout');
  gemerkt = null;
}
function volg(): void {
  if (!greep || !beeld || !regie) return;
  const { x, y, wat } = greep;
  // Boven je vinger, anders zie je niet wat er staat.
  const links = Math.max(4, Math.min(x + (greep.muis ? 12 : -60), innerWidth - beeld.offsetWidth - 4)),
    boven = greep.muis ? y + 12 : Math.max(4, y - beeld.offsetHeight - 40);
  beeld.style.transform = `translate(${links}px, ${boven}px)`;
  const hier = doelOp(x, y, wat),
    k = hier ? regie.keur(wat, hier.doel) : null;
  ontmerk();
  doel = k ? hier!.doel : null;
  const zin = beeld.querySelector('small')!;
  zin.textContent = k ? k.tekst : 'Laat los op een voertuig of post';
  if (wat.soort === 'wagen' && !k) zin.textContent = 'Laat los op een andere post';
  beeld.classList.toggle('nee', !!k && !k.kan);
  if (!k) return;
  gemerkt = hier!.el;
  gemerkt.classList.add(k.kan ? 'sleepgoed' : 'sleepfout');
}
function schuifMee(): void {
  if (!greep || !beeld) return;
  const onder = innerHeight - greep.y,
    stap = greep.y < RAND ? greep.y - RAND : onder < RAND ? RAND - onder : 0;
  if (stap) {
    let el: HTMLElement | null = greep.bron.parentElement;
    while (el && !(el.scrollHeight > el.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(el).overflowY)))
      el = el.parentElement;
    (el ?? document.scrollingElement)?.scrollBy(0, stap / 4);
    volg();
  }
  loop = requestAnimationFrame(schuifMee);
}
function begin(): void {
  if (!greep || beeld) return;
  clearTimeout(wacht);
  beeld = document.createElement('div');
  beeld.className = 'sleepbeeld';
  const naam = document.createElement('b'),
    zin = document.createElement('small');
  naam.textContent = greep.bron.dataset.naam ?? '';
  beeld.appendChild(naam);
  beeld.appendChild(zin);
  document.body.appendChild(beeld);
  document.body.classList.add('sleept');
  greep.bron.classList.add('opgepakt');
  volg();
  loop = requestAnimationFrame(schuifMee);
}
function stop(): void {
  clearTimeout(wacht);
  cancelAnimationFrame(loop);
  ontmerk();
  beeld?.remove();
  beeld = null;
  doel = null;
  greep?.bron.classList.remove('opgepakt');
  greep = null;
  document.body.classList.remove('sleept');
}
function neer(e: PointerEvent): void {
  if (beeld) return;
  stop();
  const op = e.target as Element,
    bron = op.closest<HTMLElement>('[data-sleepmens], [data-sleepwagen]');
  if (!regie || !bron || e.button || !e.isPrimary || op.closest('select, label')) return;
  const mens = bron.dataset.sleepmens,
    wat: Gepakt = mens ? { soort: 'mens', id: mens } : { soort: 'wagen', id: bron.dataset.sleepwagen! };
  greep = { wat, bron, x: e.clientX, y: e.clientY, vinger: e.pointerId, muis: e.pointerType === 'mouse' };
  if (e.pointerType !== 'mouse') wacht = window.setTimeout(begin, VAST);
}
function beweeg(e: PointerEvent): void {
  if (!greep || e.pointerId !== greep.vinger) return;
  const ver = Math.hypot(e.clientX - greep.x, e.clientY - greep.y);
  if (!beeld) {
    if (ver < BEGIN) return;
    // Met een vinger is bewegen voor het vasthouden gewoon schuiven.
    if (e.pointerType !== 'mouse') return stop();
    begin();
  }
  greep.x = e.clientX;
  greep.y = e.clientY;
  volg();
}
function op(e: PointerEvent): void {
  if (!greep || e.pointerId !== greep.vinger) return;
  const wat = greep.wat,
    naar = doel,
    sleepte = !!beeld;
  stop();
  if (!sleepte) return;
  // Loslaten is geen tik op de knop eronder.
  const slik = (k: Event): void => {
    k.stopPropagation();
    k.preventDefault();
  };
  addEventListener('click', slik, { capture: true, once: true });
  setTimeout(() => removeEventListener('click', slik, { capture: true }), 60);
  if (naar) regie?.los(wat, naar);
}
/** Zet slepen klaar voor de indeling. Mag vaker worden aangeroepen; alleen de laatste regie telt. */
export function zetSlepen(r: Regie): void {
  const eerst = !regie;
  regie = r;
  if (!eerst) return;
  document.addEventListener('pointerdown', neer);
  document.addEventListener('pointermove', beweeg);
  document.addEventListener('pointerup', op);
  document.addEventListener('pointercancel', stop);
  addEventListener('blur', stop);
  document.addEventListener('touchmove', (e) => beeld && e.cancelable && e.preventDefault(), { passive: false });
  document.addEventListener('contextmenu', (e) => greep && e.preventDefault());
  document.addEventListener('dragstart', (e) => greep && e.preventDefault());
  addEventListener(
    'keydown',
    (e) => {
      if (e.key !== 'Escape' || !beeld) return;
      e.stopPropagation();
      stop();
    },
    { capture: true },
  );
}
