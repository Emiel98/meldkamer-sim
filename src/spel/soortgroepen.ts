import type { Dienst } from './eenheden';
import type { SoortId } from './meldingen';
import type { Beeldje } from './toets';

/**
 * Soorten meldingen in groepen, om op een telefoon te kiezen zonder te typen.
 * Elke soort staat in precies één groep, en een groep past met hooguit tien soorten op één scherm.
 */
export interface Soortgroep {
  id: string;
  naam: string;
  i: Beeldje;
  lamp: Dienst;
  l: SoortId[];
}
export const SOORTGROEPEN: Soortgroep[] = [
  {
    id: 'brand',
    naam: 'Brand',
    i: 'vuur',
    lamp: 'br',
    l: [
      'brandwoning',
      'brandklein',
      'schuur',
      'brandgebouw',
      'schoorsteen',
      'brandauto',
      'brandbuiten',
      'brandnatuur',
      'vreugdevuur',
      'oms',
    ],
  },
  {
    id: 'gevaar',
    naam: 'Gevaar en redding',
    i: 'schild',
    lamp: 'br',
    l: ['gas', 'kabel', 'co', 'stof', 'stroom', 'storm', 'wateroverlast', 'water', 'boot', 'lift'],
  },
  {
    id: 'ziek',
    naam: 'Ziek',
    i: 'hart',
    lamp: 'am',
    l: ['reanimatie', 'hart', 'beroerte', 'benauwd', 'onwel', 'allergie', 'vergift', 'bevalling', 'kind', 'huisarts'],
  },
  {
    id: 'gewond',
    naam: 'Gewond',
    i: 'zorg',
    lamp: 'am',
    l: ['val', 'beklemd', 'zwaar', 'meer', 'werk', 'bosongeval', 'vuurwerk'],
  },
  {
    id: 'verkeer',
    naam: 'Verkeer',
    i: 'wagen',
    lamp: 'po',
    l: [
      'verkeer',
      'bekneld',
      'spook',
      'dronken',
      'achtervolging',
      'lading',
      'verlaten',
      'pech',
      'wegdek',
      'snelwegschade',
    ],
  },
  {
    id: 'geweld',
    naam: 'Geweld',
    i: 'alarm',
    lamp: 'po',
    l: ['vechten', 'ruzie', 'huiselijk', 'bedreiging', 'steek', 'schieten', 'overval', 'gewapend', 'rellen', 'groep'],
  },
  {
    id: 'overlast',
    naam: 'Diefstal en overlast',
    i: 'gebouw',
    lamp: 'po',
    l: ['inbraak', 'inbraakna', 'diefstal', 'vernieling', 'verdacht', 'verward', 'overlast'],
  },
  {
    id: 'zoeken',
    naam: 'Zoeken en vervoer',
    i: 'kaart',
    lamp: 'po',
    l: ['vermist', 'kindkwijt', 'zoekbos', 'vervoer', 'arrestant'],
  },
  {
    id: 'kmar',
    naam: 'Marechaussee',
    i: 'schild',
    lamp: 'po',
    l: [
      'kmgrens',
      'kmpapier',
      'kmsmokkel',
      'kmmensen',
      'kmlucht',
      'kmbagage',
      'kmdefensie',
      'kmbewaking',
      'kmreis',
      'kmbijstand',
    ],
  },
  {
    id: 'bijzonder',
    naam: 'Bijzonder werk',
    i: 'plus',
    lamp: 'br',
    l: ['bedolven', 'instorting', 'berging', 'zwaarberg', 'strandhulp', 'opwater', 'explosief', 'duikbom'],
  },
  { id: 'dieren', naam: 'Dieren', i: 'oog', lamp: 'po', l: ['dier', 'gewonddier', 'dierlos'] },
];
