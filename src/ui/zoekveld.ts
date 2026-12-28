import { html, nothing, type TemplateResult } from 'lit-html';
import { live } from 'lit-html/directives/live.js';
import { DIENST } from '../spel/eenheden';
import { AARD, plekNaam, ziekenhuizen, type Plek } from '../spel/gebied';
import { zoekPlek, zoekSoort } from '../spel/zoek';
import type { Gevondenstraat } from '../spel/straatzoek';
import { SOORTEN, type SoortId } from './soorten';
import { ververs, waarTekst } from './staat';
import { meerStraten, voegStraat } from './straatnet';

/** Het zoekveld waar nu in wordt getypt. Er is er altijd hooguit één open. */
let nu: { sleutel: string; tekst: string; op: number; el: HTMLInputElement } | null = null;
/** Wat iemand typte zonder iets te kiezen. Het blijft staan, zodat hij na een tik ergens anders gewoon verder kan. */
const half = new Map<string, string>();
const dicht = (): void => {
    if (nu) {
      if (nu.tekst.trim()) half.set(nu.sleutel, nu.tekst);
      else half.delete(nu.sleutel);
      if (half.size > 20) half.delete(half.keys().next().value!);
    }
    nu = null;
    ververs();
  },
  mee = (): void => {
    if (nu) ververs();
  };
/** De lijst hangt los boven alles, zodat een smal paneel hem niet afknipt. Hij klapt uit naar waar de meeste ruimte is. */
function plaats(el: HTMLElement): string {
  const r = el.getBoundingClientRect(),
    v = window.visualViewport,
    boven = v?.offsetTop ?? 0,
    hoog = v?.height ?? innerHeight,
    onder = boven + hoog - r.bottom,
    op = r.top - boven,
    breed = Math.min(Math.max(r.width, 260), innerWidth - 12),
    links = Math.max(6, Math.min(r.left, innerWidth - breed - 6));
  return `left:${links}px;width:${breed}px;${onder >= 270 || onder >= op ? `top:${r.bottom + 2}px;max-height:${Math.max(120, onder - 8)}px` : `bottom:${innerHeight - r.top + 2}px;max-height:${Math.max(120, op - 8)}px`}`;
}
/** Wat er in de lijst staat, en wat er moet gebeuren als je het kiest. */
interface Keus {
  naam: string;
  sub: string;
  neem: () => void;
}
interface Veld {
  sleutel: string;
  label: string;
  waarde: string;
  leeg: string;
  niets: string;
  zoek: (t: string) => { l: Keus[]; meer?: string; /** andere tekst als er nog niets is */ niets?: string };
}
/** Eén zoekveld met een lijst eronder. Typen, pijltjes, Enter en Escape werken; tikken ook. */
function veld(v: Veld): TemplateResult {
  const z = nu?.sleutel === v.sleutel && nu.el.isConnected ? nu : null,
    { l, meer, niets } = z ? v.zoek(z.tekst) : { l: [] as Keus[], meer: undefined, niets: undefined },
    id = `zoek-${v.sleutel.replace(/[^\w-]/g, '')}`,
    neem = (k: Keus): void => {
      const el = nu?.sleutel === v.sleutel ? nu.el : undefined;
      nu = null;
      half.delete(v.sleutel);
      k.neem();
      el?.blur();
      ververs();
    };
  const open = z || v.waarde ? '' : (half.get(v.sleutel) ?? '');
  return html`<div class="soortveld ${open ? 'half' : ''}" title=${open ? 'Kies nog iets uit de lijst' : nothing}><input type="text" role="combobox" aria-label=${v.label} aria-expanded=${!!z && !!l.length} aria-controls=${id} aria-autocomplete="list" aria-activedescendant=${z && l.length ? `${id}-${z.op}` : nothing} autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="done" maxlength="60" placeholder=${v.waarde || v.leeg} .value=${live(z ? z.tekst : v.waarde || open)}
      @focus=${(e: Event) => {
        const el = e.target as HTMLInputElement;
        const was = v.waarde ? '' : (half.get(v.sleutel) ?? '');
        el.value = was;
        nu = { sleutel: v.sleutel, tekst: was, op: 0, el };
        ververs();
      }} @blur=${() => {
        if (nu?.sleutel === v.sleutel) dicht();
      }}
      @input=${(e: Event) => {
        const el = e.target as HTMLInputElement;
        nu = { sleutel: v.sleutel, tekst: el.value, op: 0, el };
        ververs();
      }}
      @keydown=${(e: KeyboardEvent) => {
        const z = nu?.sleutel === v.sleutel ? nu : null;
        if (!z) return;
        if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
          e.preventDefault();
          if (l.length) {
            z.op = (z.op + (e.key === 'ArrowDown' ? 1 : l.length - 1)) % l.length;
            ververs();
          }
        } else if (e.key === 'Enter') {
          e.preventDefault();
          // Wie snel typt, drukt al op Enter voordat de lijst is bijgewerkt. Zoek dus op wat er nu staat.
          const nieuw = v.zoek(z.tekst).l,
            k = nieuw[z.op] ?? nieuw[0];
          if (k) neem(k);
        } else if (e.key === 'Escape') {
          e.stopPropagation();
          z.tekst = '';
          z.el.blur();
        }
      }} />
    ${z && (z.tekst.trim() || l.length) ? html`<div class="zoeklijst" id=${id} role="listbox" aria-label=${v.label} style=${plaats(z.el)} @pointerdown=${(e: Event) => e.preventDefault()} @mousedown=${(e: Event) => e.preventDefault()} @click=${(e: Event) => e.preventDefault()}>${l.length ? html`${l.map((k, i) => html`<div role="option" id="${id}-${i}" class=${i === z.op ? 'nu' : ''} aria-selected=${i === z.op} @click=${() => neem(k)}><span>${k.naam}</span><small>${k.sub}</small></div>`)}${meer ? html`<p>${meer}</p>` : nothing}` : html`<p>${niets ?? v.niets}</p>`}</div>` : nothing}</div>`;
}
/** Typ wat er aan de hand is en kies uit wat erbij past. Een tikfout maakt niet uit. */
export const soortKeuze = (sleutel: string, soort: SoortId | undefined, kies: (x: SoortId) => void): TemplateResult =>
  veld({
    sleutel,
    label: 'Soort melding',
    waarde: soort ? SOORTEN[soort].naam : '',
    leeg: 'Typ een soort, zoals brand',
    niets: 'Niets gevonden. Probeer een ander woord.',
    zoek: (t) => ({
      l: zoekSoort(t).map((k) => ({ naam: SOORTEN[k].naam, sub: DIENST[SOORTEN[k].dienst], neem: () => kies(k) })),
    }),
  });
/** Een straat of andere plek typen. Bij een straat mag het huisnummer erachter. `zh` toont de ziekenhuizen al voordat je typt. */
export const plekKeuze = (
  sleutel: string,
  nu: string | undefined,
  kies: (id: string, nr?: string) => void,
  o: { label?: string; leeg?: string; posten?: boolean; zh?: boolean; nr?: string } = {},
): TemplateResult => {
  const keus = (p: Plek, nr?: string): Keus => ({
    naam: p.naam ?? `${p.straat}${nr ? ` ${nr}` : ''}`,
    sub: p.aard ? `${p.plaats}, ${AARD[p.aard].split(' ')[0].toLowerCase()}` : p.plaats,
    neem: () => kies(p.id, p.soort === 'adres' && !p.aard ? nr : undefined),
  });
  return veld({
    sleutel,
    label: o.label ?? 'Straat en plaats',
    waarde: nu ? (o.nr ? waarTekst({ plek: nu, nr: o.nr }) : plekNaam(nu)) : '',
    leeg: o.leeg ?? 'Typ een straat of plaats',
    niets: 'Niets gevonden. Probeer een ander stuk van de naam.',
    zoek: (t) => {
      if (!t.trim())
        return {
          l: o.zh
            ? ziekenhuizen()
                .slice(0, 8)
                .map((p) => keus(p))
            : [],
        };
      const g = zoekPlek(t, o.posten),
        vol = g.lijst.length >= 7 && !g.half,
        net = vol ? [] : meerStraten(t),
        eigen = new Map(g.lijst.map((p) => [`${p.straat}|${p.plaats}`, p])),
        straat = (x: Gevondenstraat): Keus => {
          const p = eigen.get(`${x.straat}|${x.plaats}`);
          return p
            ? keus(p, g.nr)
            : {
                naam: `${x.straat}${g.nr ? ` ${g.nr}` : ''}`,
                sub: x.plaats,
                neem: () => void voegStraat(x, g.nr).then((id) => id && kies(id, g.nr)),
              };
        },
        erbij = net ?? [],
        // Wat maar half past, telt pas als de server niets beters weet.
        wacht = g.half && net === undefined,
        l =
          g.half && (wacht || erbij.length)
            ? erbij.map(straat)
            : [
                ...g.lijst.map((p) => keus(p, g.nr)),
                ...erbij.filter((x) => !eigen.has(`${x.straat}|${x.plaats}`)).map(straat),
              ];
      return {
        l: l.slice(0, 8),
        ...(net === undefined && !l.length ? { niets: 'Zoekt in alle straten van je gebied.' } : {}),
        ...(g.meer && !g.half && !erbij.length
          ? { meer: `Nog ${g.meer} die ook passen. Typ verder om hem te vinden.` }
          : {}),
      };
    },
  });
};
/**
 * Tik je op een knop terwijl een veld open staat, dan mag het toetsenbord pas dicht als de tik is aangekomen.
 * Anders verschuift het scherm onder je vinger en gaat de tik verloren.
 */
addEventListener(
  'mousedown',
  (e) => {
    const el = document.activeElement,
      knop = e.target instanceof Element ? e.target.closest<HTMLElement>('button') : null;
    if (!knop || !(el instanceof HTMLInputElement) || !(nu || el.closest('.gsm'))) return;
    e.preventDefault();
    knop.addEventListener('click', () => el.blur(), { once: true });
  },
  true,
);
addEventListener('resize', mee);
addEventListener('scroll', mee, { capture: true, passive: true });
window.visualViewport?.addEventListener('resize', mee);
window.visualViewport?.addEventListener('scroll', mee);
