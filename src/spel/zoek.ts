import { SOORTEN, type SoortId } from './meldingen';

/** Andere woorden waarmee iemand een soort zoekt. De naam zelf staat er niet bij, die telt altijd mee. */
const OOK: Partial<Record<SoortId, string>> = {
  brandwoning: 'huis huisbrand woningbrand flat appartement caravan', brandauto: 'auto autobrand vrachtwagen bus scooter', brandbuiten: 'container afval prullenbak buitenbrand', brandklein: 'huis keuken pan keukenbrand', schuur: 'boerderij stalbrand schuurbrand', brandgebouw: 'loods hal winkel school industrie', brandnatuur: 'heide bos bosbrand heidebrand duin natuurbrand', schoorsteen: 'kachel openhaard', vreugdevuur: 'kerstbomen banden oudjaar', oms: 'brandalarm brandmelder oms',
  gas: 'gaslek gaslucht', co: 'co kolendamp koolmonoxidevergiftiging', stof: 'chemisch vat drugsafval giftig lekkage zuur', lift: 'opgesloten vast liftopsluiting', kabel: 'gasleiding waterleiding graafmachine', stroom: 'stroomstoring gasstoring elektriciteit', wateroverlast: 'kelder overstroming regen ondergelopen', water: 'verdrinking verdronken drenkeling zwemmer boot bootje sloot kanaal ijs duikers waterongeval', dier: 'kat hond paard', gewonddier: 'vogel egel zwaan dierenambulance', dierlos: 'koe koeien paard hond loslopend', storm: 'boom tak dakpannen wind omgewaaid',
  reanimatie: 'hartstilstand ademt niet reanimeren aed', hart: 'hartaanval hartinfarct borstpijn', allergie: 'allergisch wespensteek bijensteek noten', val: 'gevallen trap heup enkel breuk botbreuk', beroerte: 'cva herseninfarct tia scheve mond', bevalling: 'baby zwanger geboorte weeen', kind: 'baby kindje kinderen', benauwd: 'ademnood astma longen copd kortademig', onwel: 'flauwgevallen flauwte epilepsie suiker diabetes bewusteloos hypo ziek', vergift: 'vergif gif overdosis ontstopper', zwaar: 'zwaargewond trauma steiger', meer: 'meerdere gewonden kettingbotsing', werk: 'bedrijfsongeval arbeidsongeval zaag machine', vuurwerk: 'rotje oog hand', huisarts: 'dokter', vervoer: 'ziekenvervoer rit taxi overplaatsing ontslag dialyse opname', bosongeval: 'mountainbiker ruiter wandelaar natuur',
  verkeer: 'ongeluk aanrijding botsing fietser auto verkeersongeval', bekneld: 'ongeluk bekneld klem beknelling auto', beklemd: 'klem boom machine vastgeklemd', spook: 'spookrijden snelweg', pech: 'panne kapot auto stilgevallen', lading: 'rommel snelweg band vracht', snelwegschade: 'vangrail rijkswaterstaat', wegdek: 'gat olie verzakking gladheid sinkhole', verlaten: 'auto leeg achtergelaten', dronken: 'alcohol dronken slingeren drugs', achtervolging: 'vlucht stopteken',
  inbraak: 'inbreker insluiper inbreken', inbraakna: 'ingebroken inbreker spullen', overval: 'gewapend roof winkel', vechten: 'gevecht vechten ruzie knokken', diefstal: 'dief winkeldiefstal gestolen zakkenroller', overlast: 'lawaai herrie muziek feest jongeren geluid', vermist: 'vermist kwijt zoek verdwaald dement', kindkwijt: 'kind kwijt zoek vermist verdwaald', zoekbos: 'kwijt vermist verdwaald wandelaar hond', steek: 'mes messteek gestoken steken', schieten: 'schoten pistool geschoten vuurwapen', bedreiging: 'dreigen mes wapen', huiselijk: 'partner mishandeling ruzie thuis', ruzie: 'burenruzie buren conflict', verward: 'war psychisch verwarde', verdacht: 'loerder vreemd insluiper', vernieling: 'kapot graffiti bushokje slopen', arrestant: 'arrestant cel gevangenis boef', groep: 'relschoppers rellen jongeren',
};
const vlak = (t: string): string => t.normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
/** Woorden die niets zeggen over de soort. */
const LEEG = new Set(['de', 'het', 'een', 'in', 'op', 'van', 'met', 'of', 'en', 'er', 'is', 'te', 'aan', 'bij', 'door', 'via', 'naar', 'mijn']);
/** Hoeveel letters `a` verschilt van het begin van `b`. Twee verwisselde letters tellen als één fout. `heel` kijkt naar het hele woord. */
export function fouten(a: string, b: string, hoogst: number, heel = false): number {
  const n = Math.min(b.length, a.length + hoogst); let twee: number[] = [], vorig = Array.from({ length: n + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) { const nu = [i]; for (let j = 1; j <= n; j++) { nu[j] = Math.min(vorig[j] + 1, nu[j - 1] + 1, vorig[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) nu[j] = Math.min(nu[j], twee[j - 2] + 1); } if (Math.min(...nu) > hoogst) return hoogst + 1; twee = vorig; vorig = nu; }
  return heel ? (n < b.length ? hoogst + 1 : vorig[n]) : Math.min(...vorig);
}
/** Hoe goed één getypt woord bij een woord past: 0 is precies, hoger is slechter, oneindig is niet. */
function past(t: string, w: string, extra: number): number {
  if (w === t) return 0; if (w.startsWith(t)) return 1; if (t.length >= 3 && w.includes(t)) return 2; if (t.length >= 5 && w.length >= 4 && t.startsWith(w)) return 4.5;
  const mag = t.length < 4 ? 0 : (t.length < 6 ? 1 : 2) + extra; if (!mag) return Infinity; const f = fouten(t, w, mag); return f <= mag ? 3 + f : Infinity;
}
const LIJST = (Object.entries(SOORTEN) as [SoortId, { naam: string }][]).map(([id, x]) => ({ id, naam: vlak(x.naam).split(' '), ook: vlak(OOK[id] ?? '').split(' ').filter(Boolean) }));
/** De soorten die het best passen bij wat iemand typt, ook met een tikfout. Zonder tekst komt er niets. */
export function zoekSoort(tekst: string, hoogst = 6): SoortId[] { const l = zoek(tekst, hoogst, 0); return l.length ? l : zoek(tekst, hoogst, 1); }
function zoek(tekst: string, hoogst: number, extra: number): SoortId[] {
  const alle = vlak(tekst).split(' ').filter(Boolean), t = alle.filter((w) => !LEEG.has(w)), woorden = t.length ? t : alle; if (!woorden.length) return [];
  const l = LIJST.map((x, i) => { const p = woorden.map((w) => Math.min(...x.naam.map((n, k) => past(w, n, extra) + Math.min(k, 3) * 0.1), ...x.ook.map((o) => past(w, o, extra) + 1.5))), raak = p.filter(Number.isFinite); return { id: x.id, i, mis: p.length - raak.length, score: raak.reduce((a, b) => a + b, 0) }; }).filter((x) => x.mis < woorden.length);
  const minst = Math.min(...l.map((x) => x.mis)), goed = l.filter((x) => x.mis === minst).sort((a, b) => a.score - b.score || a.i - b.i), best = goed[0]?.score ?? 0;
  // Past iets goed, dan hoeven de gokken met tikfouten er niet bij.
  return goed.filter((x) => best >= 3 * woorden.length || x.score < best + 3).slice(0, hoogst).map((x) => x.id);
}
