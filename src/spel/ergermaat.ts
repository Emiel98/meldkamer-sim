/** Stuurt het beheer een melding, dan kan het kiezen of die erger wordt, en hoeveel. */
import { burgertip, type Erger, type Melding } from './meldingen';
import { bijElkaar, erbovenop, verschil } from './nodig';

export type Ergermaat = 'nee' | 'licht' | 'erg' | 'zwaar';
export const ERGERMAAT: Record<Ergermaat, string> = {
  nee: 'Nee',
  licht: 'Een beetje',
  erg: 'Erger',
  zwaar: 'Veel erger',
};
export const isMaat = (x: unknown): x is Ergermaat => typeof x === 'string' && Object.hasOwn(ERGERMAAT, x);

/** Waar er bij `zwaar` twee keer zoveel van komen. Van een helikopter of een ander bijzonder voertuig blijft het er één. */
const DUBBEL = ['NH', 'TS', 'AMB'];
/** Hoe een stap wordt bij deze keuze. Zonder keuze blijft hij zoals hij in de melding staat. */
export function opMaat(m: Melding, e: Erger, maat?: Ergermaat): Erger {
  if (maat !== 'licht' && maat !== 'zwaar') return e;
  const eerst = [...m.nodig, ...(m.later?.nodig ?? [])],
    erbij = verschil(eerst, e.nodig);
  if (maat === 'zwaar')
    return {
      ...e,
      nodig: erbovenop(
        eerst,
        erbij.map((x) => (x.rol.some((r) => DUBBEL.includes(r)) ? { ...x, n: x.n * 2 } : x)),
      ),
      prio: 1,
      na: Math.min(e.na ?? 90, 30),
    };
  const { prio: _prio, slechter: _slechter, grip: _grip, alert: _alert, ...rest } = e;
  return {
    ...rest,
    nodig: erbovenop(
      eerst,
      erbij.slice(0, Math.ceil(erbij.length / 2)).map((x) => ({ ...x, n: Math.ceil(x.n / 2) })),
    ),
  };
}
/** Wat er in totaal bij komt als alle stappen doorgaan. */
export const erbijBij = (m: Melding, maat: Ergermaat): Melding['nodig'] =>
  maat === 'nee'
    ? []
    : verschil(
        [...m.nodig, ...(m.later?.nodig ?? [])],
        bijElkaar((m.erger ?? []).flatMap((e) => opMaat(m, e, maat).nodig)),
      );
/** Of de omgeving erbij komt: een NL-Alert, de hoogste GRIP, en of Burgernet een tip kan opleveren. */
export function omgevingBij(m: Melding): { nl: boolean; grip: number; burger: boolean } {
  return {
    nl: !!m.groot?.alert || !!m.erger?.some((e) => e.alert),
    grip: Math.max(m.groot?.grip ?? 0, ...(m.erger ?? []).map((e) => e.grip ?? 0)),
    burger: burgertip(m),
  };
}
/** Welke keuzes bij deze melding verschil maken. */
export const matenBij = (m: Melding): Ergermaat[] => {
  const hoe = (x: Ergermaat): string => JSON.stringify((m.erger ?? []).map((e) => opMaat(m, e, x)));
  return (Object.keys(ERGERMAAT) as Ergermaat[]).filter((x) => x === 'nee' || x === 'erg' || hoe(x) !== hoe('erg'));
};
