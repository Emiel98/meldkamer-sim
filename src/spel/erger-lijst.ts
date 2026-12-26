/** Welke eerdere meldingen uit de hand kunnen lopen. Nieuwe meldingen hebben hun `erger` bij het verhaal zelf staan. */
import type { Erger } from './meldingen';
import { AGENT, AMB, n } from './nog';

export const ERGERBIJ: Record<string, Erger[]> = {
  container: [
    {
      tekst: 'Het vuur slaat over naar de schuur ernaast.',
      nodig: [n('TS', 2)],
      prio: 1,
      beller: 'Het vuur is nu ook bij een schuurtje! Er komt niemand!',
    },
  ],
  pan: [
    {
      tekst: 'Het vuur zit in de afzuigkap en trekt naar de verdieping erboven.',
      nodig: [n('TS', 2), n('HW')],
      beller: 'De hele keuken brandt nu! Het vuur komt al door het plafond!',
    },
  ],
  droger: [
    {
      tekst: 'De brand zit nu ook in het plafond.',
      nodig: [n('TS', 2)],
      beller: 'Het is nu veel groter! De hele schuur staat vol rook!',
    },
  ],
  schoorsteen: [
    {
      tekst: 'De balken rond de schoorsteen branden mee. Dit wordt een dakbrand.',
      nodig: [n('TS', 2), n('HW')],
      beller: 'Er komt nu ook rook onder de dakpannen vandaan!',
    },
  ],
  telefoonbed: [
    {
      tekst: 'Het vuur is doorgeslagen naar de zolder.',
      nodig: [n('TS', 2), n('HW')],
      beller: 'Het vuur komt nu uit het dak!',
    },
  ],
  deelscooters: [
    {
      tekst: 'De gevel vat vlam. Er staan mensen op de balkons.',
      nodig: [n('TS', 2), n('HW')],
      prio: 1,
      beller: 'Het vuur staat nu tegen mijn balkon! Waar blijven jullie?',
    },
  ],
  bermbrand: [
    {
      tekst: 'De wind draait. Het vuur loopt nu het bos in.',
      nodig: [n('TS', 3)],
      prio: 1,
      beller: 'Het heeft nu de bomen bereikt! Het gaat ineens heel hard!',
    },
  ],
  camper: [
    {
      tekst: 'De garage staat nu ook in brand.',
      nodig: [n('TS', 2), n('HW')],
      beller: 'De garage brandt nu ook! Straks gaat het huis!',
    },
  ],
  vuilniswagen: [{ tekst: 'Er ontplofte iets in de lading. Er vloog vuur naar een schuur.', nodig: [n('TS', 2)] }],
  bakkenbrand: [
    {
      tekst: 'De achterdeur van een café is doorgebrand. Het vuur zit binnen.',
      nodig: [n('TS', 2), AGENT],
      prio: 1,
      beller: 'Het vuur zit nu in het café! Iedereen rent naar buiten!',
    },
  ],
  cafevecht: [{ tekst: 'De groep keert zich tegen ons. Wij kunnen dit niet alleen aan.', nodig: [n('NH', 3)] }],
  langsdelijn: [{ tekst: 'De andere ouders bemoeien zich er nu ook mee.', nodig: [n('NH', 3)] }],
  burenruzie: [
    {
      tekst: 'Er is een mes in het spel. Wij houden afstand.',
      nodig: [n('NH', 2)],
      prio: 1,
      beller: 'Hij staat nu binnen! Hij heeft de deur ingetrapt!',
    },
  ],
  parkeerruzie: [
    {
      tekst: 'Er is geslagen met de krik. Eén man ligt op de grond.',
      nodig: [n('NH', 2), AMB],
      prio: 1,
      beller: 'Hij heeft geslagen! Er ligt iemand op de grond!',
    },
  ],
  shoarma: [{ tekst: 'Het is nu een echte vechtpartij, met zeker tien man.', nodig: [n('NH', 3)], prio: 1 }],
  loodsfeest: [
    {
      tekst: 'Er is gedrang bij de uitgang. Mensen vallen over elkaar heen.',
      nodig: [n('NH', 3), AMB],
      prio: 1,
    },
  ],
  valtrap: [
    {
      tekst: 'Meneer zakt weg. Wij denken aan een bloeding in zijn hoofd.',
      nodig: [],
      na: 60,
      prio: 1,
      slechter: 'Bloeding in het hoofd',
      beller: 'Hij geeft nu bijna geen antwoord meer!',
    },
  ],
  benauwd: [
    {
      tekst: 'Meneer raakt uitgeput. Wij moeten hem beademen.',
      nodig: [n('AMB', 2)],
      na: 60,
      slechter: 'Ademt bijna niet meer',
      beller: 'Hij kan niet meer praten! Zijn lippen zijn blauw!',
    },
  ],
  hart: [
    {
      tekst: 'Zijn hart staat stil. Wij zijn aan het reanimeren.',
      nodig: [n('AMB', 2), AGENT],
      na: 60,
      slechter: 'Hartstilstand',
      beller: 'Hij is weggevallen! Hij doet zijn ogen niet meer open!',
    },
  ],
  gasfles: [{ tekst: 'Het gas heeft vlamgevat. De fles kan ontploffen.', nodig: [n('TS', 2), n('NH', 2)] }],
};
