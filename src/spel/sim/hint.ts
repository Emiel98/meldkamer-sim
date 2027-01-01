/** Aanwijzingen voor de leerdienst, en alles wat nog aandacht vraagt. */
import { wachtRest } from './vervoer';
import { vast } from '../eenheden';
import { GROEP, type Groep, groepVan, nodigGroep } from '../groep';
import { INFO } from '../instantie';
import { soort } from '../meldingen';
import { EXTERN, type ExternId } from '../zorg';
import { agendaOpen, planDienst, planMist, PLANSOORT } from './agenda';
import { eerder, wachtOp } from './alarm';
import { plekNaam } from '../gebied';
import { EERST, gesprekNu, incidentNu, klok, minuten, portoVoor, takenVan, zaakVan } from './basis';
import { wachtrij } from './bellers';
import { nogOpen } from './buiten';
import { opsomming } from './kiezen';
import { isRit, patCode } from './patient';
import { kanRol } from './rooster';
import type { Incident, Spel, Zaak } from './types';

/** Wat een nieuwe speler nu het beste kan doen. */
export function hint(s: Spel, wie = EERST): { scherm: number; tekst: string } | null {
  const g = gesprekNu(s, wie),
    i = incidentNu(s, wie),
    t = takenVan(s, wie),
    ander = t.includes('bel') ? wachtrij(s)[0] : undefined,
    stuurt = t.some((x) => x !== 'bel');
  if (g?.extern) {
    const o = s.zaken[g.zaak].extern[g.extern]?.af ? [] : nogOpen(s, g);
    return {
      scherm: 1,
      tekst: o.length
        ? `Geef door: ${INFO[o[0]].kort.toLowerCase()}.`
        : s.zaken[g.zaak].extern[g.extern]?.af
          ? 'Er komt niemand. Je kunt ophangen.'
          : 'Zij weten genoeg. Je kunt ophangen.',
    };
  }
  if (g && g.incident && ander)
    return { scherm: 1, tekst: 'Er belt nog iemand. Neem op, dan gaat je beller even in de wacht.' };
  if (g) {
    const { m } = zaakVan(s, g.zaak);
    if (g.soort === 'dubbel' && !g.incident)
      return { scherm: 1, tekst: 'Dit lijkt op een melding die je al hebt. Koppel het gesprek aan dat incident.' };
    if (!g.gevraagd.includes('adres') && !g.gevraagd.includes('paal') && !g.incident)
      return { scherm: 1, tekst: 'Vraag eerst het adres.' };
    if (!g.gevraagd.includes('gebeurd') && g.gevraagd.length < 2)
      return { scherm: 1, tekst: 'Vraag wat er is gebeurd.' };
    if (m.geen && g.gevraagd.includes('gebeurd'))
      return { scherm: 1, tekst: 'Klinkt dit als spoed? Zo niet, verwijs de beller door en hang op.' };
    if (m.rit && (!g.gevraagd.includes('waarheen') || !g.gevraagd.includes('hoelaat')))
      return { scherm: 1, tekst: `Vraag waar de ${m.cel ? 'verdachte' : 'patiënt'} heen moet en hoe laat.` };
    if (!g.incident)
      return {
        scherm: 1,
        tekst: 'Je weet genoeg om te beginnen. Kies plaats, soort en prioriteit en maak een incident.',
      };
  }
  if (
    i &&
    i.status === 'open' &&
    !i.ingezet.length &&
    i.plek &&
    i.soort &&
    i.prio &&
    !soort(i.soort).bel &&
    !soort(i.soort).inzet.some(([q]) => t.includes(nodigGroep(q)))
  ) {
    if (!stuurt) return { scherm: g ? 1 : 2, tekst: "Het incident staat klaar. Je collega's sturen de eenheden." };
  } else if (i && i.status === 'open' && !i.ingezet.length)
    return !i.plek || !i.soort || !i.prio
      ? { scherm: 2, tekst: 'Vul plaats, soort en prioriteit in.' }
      : soort(i.soort).bel
        ? { scherm: 2, tekst: 'Hier hoeft geen eenheid heen. Bel een instantie, of stuur ze een bericht.' }
        : i.keuze.length
          ? { scherm: 2, tekst: 'Controleer je keuze en druk op Alarmeer.' }
          : { scherm: 2, tekst: 'Druk op Voorstel, of kies zelf eenheden.' };
  if (i && i.status === 'open' && i.ingezet.length && i.keuze.some((q) => t.includes(groepVan(vast(q)))))
    return {
      scherm: 2,
      tekst: `Er ${i.keuze.length === 1 ? 'staat een eenheid' : `staan ${i.keuze.length} eenheden`} klaar voor ${i.id}. Druk op Alarmeer.`,
    };
  if (g) return { scherm: 1, tekst: 'Hulp rijdt al. Stel nog wat vragen en help de beller. Daarna kun je ophangen.' };
  if (ander)
    return {
      scherm: 1,
      tekst: ander.lijn === 'oms' ? 'Een brandmelder gaat af. Neem de melding aan.' : 'De telefoon gaat. Neem op.',
    };
  if (t.includes('bel') && s.gesprekken.some((x) => x.status === 'wacht'))
    return { scherm: 1, tekst: 'Er staat iemand in de wacht. Bel wie je nodig hebt en haal de beller daarna terug.' };
  const sa = s.eenheden.find((e) => e.sa?.length && t.includes(groepVan(vast(e.id))));
  if (sa) return { scherm: 1, tekst: `${sa.id} wil iets zeggen. Druk op Kom maar.` };
  const p = s.porto.find((x) => x.vraag && x.antwoord === undefined && portoVoor(x, t));
  if (p)
    return {
      scherm: 1,
      tekst:
        p.soort === 'schaal'
          ? `${p.eenheid} vraagt je om op te schalen.`
          : p.soort === 'erger'
            ? `${p.eenheid} meldt dat het erger wordt.`
            : p.soort === 'grip'
              ? `${p.eenheid} vraagt om GRIP ${p.x ?? 1}.`
              : p.soort === 'alert'
                ? `${p.eenheid} vraagt om een NL-Alert.`
                : p.soort === 'bestemming'
                  ? `${p.eenheid} wil weten naar welk ziekenhuis.`
                  : `${p.eenheid} wacht op je antwoord.`,
    };
  if (s.incidenten.some((x) => x.status === 'afgehandeld'))
    return { scherm: 2, tekst: 'Een incident is afgehandeld. Sluit het om je cijfer te zien.' };
  return null;
}

/** Alles wat nog aandacht vraagt, het dringendste eerst. */
export interface Punt {
  id: string;
  tekst: string;
  sub: string;
  ernst: 1 | 2 | 3;
  t: number;
  incident?: string;
  eenheid?: string;
  pat?: string;
  /** de instantie die nog iets wil weten */ extern?: ExternId;
  soort:
    'spraak' | 'vraag' | 'alarm' | 'ziekenhuis' | 'dicht' | 'rit' | 'leeg' | 'eerder' | 'instantie' | 'agenda' | 'cel';
}

const duurt = (sec: number): string => minuten(Math.max(1, Math.round(sec / 60)));
/** Is er al een instantie voor dit incident geregeld? */
export const instantieKomt = (s: Spel, i: Incident): boolean =>
  Object.values(s.zaken[i.zaak].extern).some((e) => e?.gebeld !== undefined && !e.af);
/** Met `wie` alleen de punten die bij de taken van die speler horen. */
export function punten(s: Spel, wie?: string): Punt[] {
  const uit: Punt[] = [];
  for (const e of s.eenheden) {
    const q = e.sa?.find((x) => x.urgent) ?? e.sa?.[0];
    if (q)
      uit.push({
        id: `sa${e.id}`,
        tekst: `${e.id} wil iets zeggen`,
        sub: q.urgent ? 'Dringend' : vast(e.id).naam,
        ernst: q.urgent ? 1 : 2,
        t: q.t,
        eenheid: e.id,
        incident: q.incident,
        soort: 'spraak',
      });
    if (e.mislukt && e.incident)
      uit.push({
        id: `al${e.id}`,
        tekst: `Alarmering ${e.id} mislukt`,
        sub: 'Alarmeer opnieuw of kies een andere eenheid',
        ernst: 1,
        t: s.tijd,
        eenheid: e.id,
        incident: e.incident,
        soort: 'alarm',
      });
  }
  for (const p of s.porto)
    if (p.vraag && p.antwoord === undefined && p.soort !== 'bestemming')
      uit.push({
        id: p.id,
        tekst: `${p.eenheid} wacht op antwoord`,
        sub: p.tekst,
        ernst: 2,
        t: p.t,
        eenheid: p.eenheid,
        incident: p.incident,
        soort: 'vraag',
      });
  for (const e of s.eenheden)
    if (e.wacht && !s.porto.some((p) => p.eenheid === e.id && p.vraag && p.antwoord === undefined))
      uit.push({
        id: `wa${e.id}`,
        tekst: `${e.id} wacht op een ${e.wacht.op === 'cel' ? 'cel' : 'bed'}`,
        sub: `Bij ${plekNaam(e.plek)}, nog hooguit ${duurt(wachtRest(s, e))}`,
        ernst: 2,
        t: e.wacht.sinds,
        eenheid: e.id,
        ...(e.pat ? { pat: e.pat } : {}),
        soort: 'cel',
      });
  for (const p of s.patienten)
    if (p.status === 'plaats' && p.mee && p.gemeld !== undefined && !p.naar && !isRit(s, p) && s.opties.zorg !== 'auto')
      uit.push({
        id: `zh${p.id}`,
        tekst: `Kies een ziekenhuis voor ${patCode(p)}`,
        sub:
          s.opties.zorg === 'zelf' ? `${p.eenheid ?? 'De ambulance'} wacht hierop` : 'Anders kiest de ambulance zelf',
        ernst: s.opties.zorg === 'zelf' ? 1 : 3,
        t: p.gemeld,
        pat: p.id,
        eenheid: p.eenheid,
        soort: 'ziekenhuis',
      });
  for (const i of s.incidenten) {
    if (i.status === 'afgehandeld')
      uit.push({
        id: `di${i.id}`,
        tekst: `Incident ${i.id} kan dicht`,
        sub: i.soort ? soort(i.soort).naam : '',
        ernst: 3,
        t: i.klaarOp ?? s.tijd,
        incident: i.id,
        soort: 'dicht',
      });
    if (i.status !== 'open') continue;
    for (const [k, e] of Object.entries(s.zaken[i.zaak].extern) as [ExternId, NonNullable<Zaak['extern'][ExternId]>][])
      if (e.info?.length && e.gebeld === undefined && !e.af && !e.op && !s.zaken[i.zaak].mis?.includes(k))
        uit.push({
          id: `in${i.id}${k}`,
          tekst: `${EXTERN[k].naam} wil nog iets weten`,
          sub: `Over ${i.id}, er rijdt nog niemand`,
          ernst: 2,
          t: i.gemaakt,
          incident: i.id,
          extern: k,
          soort: 'instantie',
        });
    const b = i.prio && i.prio < 3 ? eerder(s, i) : null;
    if (b)
      uit.push({
        id: `ee${i.id}`,
        tekst: `${b.nu.id} kan eerder bij ${i.id} zijn`,
        sub: `Over ${duurt(b.aan)}, ${b.wacht.id} pas over ${duurt(b.was)}`,
        ernst: 2,
        t: i.gemaakt,
        incident: i.id,
        eenheid: b.nu.id,
        soort: 'eerder',
      });
    if (i.eenheden.length) continue;
    if (i.ingezet.length && s.patienten.some((p) => p.zaak === i.zaak && p.status === 'plaats' && p.mee)) {
      uit.push({
        id: `pa${i.id}`,
        tekst: `Er wacht nog een patiënt bij ${i.id}`,
        sub: 'Stuur een ambulance',
        ernst: 1,
        t: i.gemaakt,
        incident: i.id,
        soort: 'leeg',
      });
      continue;
    }
    if (i.rit?.op !== undefined && !i.ingezet.length && i.rit.op - s.tijd < 1200)
      uit.push({
        id: `ri${i.id}`,
        tekst: `Rit ${i.id} vertrekt om ${klok(s, i.rit.op, false)}`,
        sub: 'Er is nog geen eenheid ingedeeld',
        ernst: i.rit.op - s.tijd < 420 ? 1 : 2,
        t: i.gemaakt,
        incident: i.id,
        soort: 'rit',
      });
    else if (
      i.rit?.op === undefined &&
      !i.ingezet.length &&
      !wachtOp(s, i).length &&
      !instantieKomt(s, i) &&
      (s.tijd - i.gemaakt > 60 || (wie !== undefined && Object.keys(s.plekken).length > 1))
    )
      uit.push({
        id: `le${i.id}`,
        tekst:
          s.tijd - i.gemaakt <= 60
            ? `Nieuw incident ${i.id}`
            : i.soort && soort(i.soort).bel
              ? `Bel een instantie voor ${i.id}`
              : `Incident ${i.id} heeft nog geen eenheid`,
        sub: i.soort ? soort(i.soort).naam : 'Soort nog niet gekozen',
        ernst: 2,
        t: i.gemaakt,
        incident: i.id,
        soort: 'leeg',
      });
  }
  for (const g of agendaOpen(s)) {
    const mist = planMist(g);
    if (mist.length)
      uit.push({
        id: `ag${g.id}`,
        tekst: `${PLANSOORT[g.soort].naam} ${s.tijd < g.van ? `om ${klok(s, g.van, false)}` : 'is begonnen'}`,
        sub: `Nog nodig: ${opsomming(mist)}`,
        ernst: s.tijd > g.van - 600 ? 2 : 3,
        t: g.van,
        soort: 'agenda',
      });
  }
  if (wie === undefined) return uit.sort((a, b) => a.ernst - b.ernst || a.t - b.t);
  const t = takenVan(s, wie),
    inc = (x?: string): Incident | undefined => s.incidenten.find((i) => i.id === x),
    nodig = (i: Incident): Groep[] => (i.soort ? [...new Set(soort(i.soort).inzet.map(([q]) => nodigGroep(q)))] : []);
  // Verdeel je het werk, dan ziet iedereen wat zijn eigen dienst nog moet sturen.
  if (Object.keys(s.plekken).length > 1)
    for (const i of s.incidenten)
      if (i.status === 'open' && i.plek && i.ingezet.length && !s.zaken[i.zaak].vervolg)
        for (const d of nodig(i))
          if (
            t.includes(d) &&
            !i.ingezet.some((x) => (d === 'km' ? groepVan(vast(x)) : vast(x).dienst) === d) &&
            soort(i.soort!).inzet.some(([q]) => nodigGroep(q) === d && kanRol([q]))
          )
            uit.push({
              id: `nd${d}${i.id}`,
              tekst: `${GROEP[d]} nog niet gestuurd naar ${i.id}`,
              sub: soort(i.soort!).naam,
              ernst: 2,
              t: i.gemaakt,
              incident: i.id,
              soort: 'leeg',
            });
  const mijn = (p: Punt): boolean => {
    if (p.soort === 'agenda') {
      const g = agendaOpen(s).find((q) => `ag${q.id}` === p.id);
      return !!g && planDienst(g).some((d) => t.includes(d));
    }
    const i = inc(p.incident),
      v = p.soort === 'vraag' ? s.porto.find((x) => x.id === p.id) : undefined;
    return p.soort === 'ziekenhuis'
      ? t.includes('am')
      : v
        ? portoVoor(v, t)
        : p.eenheid
          ? t.includes(groepVan(vast(p.eenheid)))
          : p.id.startsWith('nd') || !i
            ? true
            : p.soort === 'dicht'
              ? t.includes('bel') || i.ingezet.some((x) => t.includes(groepVan(vast(x))))
              : nodig(i).length
                ? nodig(i).some((d) => t.includes(d))
                : p.soort === 'leeg' && Object.keys(s.plekken).length > 1 && !(i.soort && soort(i.soort).bel)
                  ? t.some((d) => d !== 'bel')
                  : t.includes('bel');
  };
  return uit.filter(mijn).sort((a, b) => a.ernst - b.ernst || a.t - b.t);
}

/** Incidenten waar nog niemand heen is, voor wie eenheden stuurt: het dringendste eerst, en daarvan het nieuwste. */
export function zonderInzet(s: Spel, wie: string): Punt[] {
  const prio = (p: Punt): number => s.incidenten.find((i) => i.id === p.incident)?.prio ?? 4;
  return punten(s, wie)
    .filter((p) => p.id.startsWith('le') && p.incident)
    .sort((a, b) => prio(a) - prio(b) || b.t - a.t);
}
