import type { LL, Plek } from './gebied';
import type { Post } from './nederland';

/**
 * Reddingsstations die een speler kan openen, met bij elk een plek aan de kant en een plek op het water.
 * De stations staan ook in `nederland.json` (soort `wa`). De twee andere plekken zijn gemeten op de kaart van het Kadaster:
 * de ene ligt op de waterlijn, de andere op open water, hooguit een paar kilometer verderop.
 * Een `id` staat in opgeslagen korpsen; nooit wijzigen.
 */
const S: [
  naam: string,
  plaats: string,
  regio: number,
  water: string,
  /** een strand, en geen dijk of oever */ strand: boolean,
  ll: LL,
  kant: LL,
  op: LL,
][] = [
  ['Lauwersoog', 'Lauwersoog', 1, 'Lauwersmeer', false, [6.1974, 53.4088], [6.1894, 53.4063], [6.2095, 53.4243]],
  ['Terschelling', 'Terschelling', 2, 'Noordzee', true, [5.2492, 53.3989], [5.242, 53.4022], [5.2439, 53.4157]],
  ['Ballum', 'Ballum', 2, 'Waddenzee', false, [5.719, 53.4356], [5.7105, 53.4337], [5.7113, 53.4191]],
  ['Hindeloopen', 'Hindeloopen', 2, 'IJsselmeer', false, [5.4021, 52.9447], [5.4012, 52.9393], [5.3768, 52.9371]],
  ['Lemmer', 'Lemmer', 2, 'IJsselmeer', false, [5.714, 52.8418], [5.7077, 52.8378], [5.6626, 52.8371]],
  ['Nes', 'Nes', 2, 'Waddenzee', false, [5.7641, 53.4463], [5.764, 53.4404], [5.751, 53.4311]],
  ['Vlieland', 'Vlieland', 2, 'Waddenzee', false, [5.091, 53.2971], [5.082, 53.2966], [5.097, 53.2804]],
  ['Elburg', 'Elburg', 6, 'Drontermeer', false, [5.8209, 52.4576], [5.8296, 52.4585], [5.8092, 52.4421]],
  ['Andijk', 'Andijk', 10, 'IJsselmeer', false, [5.1847, 52.7462], [5.1892, 52.7508], [5.1739, 52.762]],
  ['Callantsoog', 'Callantsoog', 10, 'Noordzee', true, [4.6939, 52.8376], [4.687, 52.8342], [4.6664, 52.8336]],
  ['De Cocksdorp', 'De Cocksdorp', 10, 'Waddenzee', true, [4.869, 53.174], [4.8649, 53.1788], [4.8836, 53.1887]],
  ['De Koog', 'De Koog', 10, 'Noordzee', true, [4.7617, 53.1003], [4.7528, 53.1009], [4.7341, 53.1043]],
  ['Den Oever', 'Den Oever', 10, 'IJsselmeer', false, [5.0481, 52.9284], [5.045, 52.9334], [5.0752, 52.9234]],
  ['Egmond aan Zee', 'Egmond aan Zee', 10, 'Noordzee', true, [4.6206, 52.6165], [4.617, 52.6116], [4.5966, 52.6076]],
  ['Enkhuizen', 'Enkhuizen', 10, 'IJsselmeer', false, [5.2987, 52.7023], [5.2971, 52.697], [5.3196, 52.7137]],
  ['Julianadorp', 'Julianadorp', 10, 'Noordzee', true, [4.7125, 52.8959], [4.7085, 52.8911], [4.6948, 52.8826]],
  ['Medemblik', 'Medemblik', 10, 'IJsselmeer', false, [5.1084, 52.7709], [5.1171, 52.772], [5.1344, 52.7775]],
  ['Oudeschild', 'Oudeschild', 10, 'Waddenzee', false, [4.8556, 53.0423], [4.8608, 53.0467], [4.8836, 53.0451]],
  ['Petten', 'Petten', 10, 'Noordzee', true, [4.6599, 52.7717], [4.6527, 52.7685], [4.6354, 52.7801]],
  ['Wijdenes', 'Wijdenes', 10, 'Markermeer', false, [5.1659, 52.6336], [5.1747, 52.6334], [5.1892, 52.624]],
  ['Marken', 'Marken', 11, 'Markermeer', false, [5.1005, 52.459], [5.0951, 52.4548], [5.1121, 52.4435]],
  ['Warder', 'Warder', 11, 'Markermeer', false, [5.0325, 52.5661], [5.0312, 52.5714], [5.0601, 52.5694]],
  ['Wijk aan Zee', 'Wijk aan Zee', 12, 'Noordzee', true, [4.5914, 52.4964], [4.5877, 52.5013], [4.5638, 52.4934]],
  ['Zandvoort', 'Zandvoort', 12, 'Noordzee', true, [4.5254, 52.3718], [4.5255, 52.3772], [4.5008, 52.3799]],
  ['Huizen', 'Huizen', 14, 'Gooimeer', false, [5.2437, 52.308], [5.2408, 52.3131], [5.2278, 52.322]],
  ['Scheveningen', 'Den Haag', 15, 'Noordzee', true, [4.267, 52.102], [4.2582, 52.1018], [4.2419, 52.1094]],
  ['Ter Heijde', 'Ter Heijde', 15, 'Noordzee', true, [4.1662, 52.0296], [4.1582, 52.0275], [4.1449, 52.0406]],
  ['Katwijk', 'Katwijk', 16, 'Noordzee', true, [4.4031, 52.2111], [4.3944, 52.2104], [4.3758, 52.2145]],
  ['Noordwijk', 'Noordwijk', 16, 'Noordzee', true, [4.4357, 52.2494], [4.4283, 52.2464], [4.4182, 52.2627]],
  [
    'Hoek van Holland',
    'Hoek van Holland',
    17,
    'Noordzee',
    false,
    [4.1263, 51.9774],
    [4.1321, 51.9734],
    [4.1013, 51.9948],
  ],
  ['Maasvlakte', 'Rotterdam', 17, 'Noordzee', true, [4.029, 51.9857], [4.0203, 51.9864], [4.0256, 52.0026]],
  ['Ouddorp', 'Ouddorp', 17, 'Grevelingenmeer', false, [3.9372, 51.7982], [3.9448, 51.8009], [3.9607, 51.7893]],
  ['Stellendam', 'Stellendam', 17, 'Haringvliet', false, [4.0299, 51.8271], [4.0213, 51.8281], [4.0423, 51.8424]],
  ['Dordrecht', 'Dordrecht', 18, 'Oude Maas', false, [4.6878, 51.8173], [4.6797, 51.8192], [4.6709, 51.8226]],
  ['Dordrecht Zuid', 'Dordrecht', 18, 'Hollands Diep', false, [4.6271, 51.7207], [4.6352, 51.7187], [4.6062, 51.7096]],
  ['Breskens', 'Breskens', 19, 'Westerschelde', false, [3.5637, 51.3957], [3.5721, 51.397], [3.5613, 51.4127]],
  ['Cadzand', 'Cadzand', 19, 'Noordzee', true, [3.3815, 51.3775], [3.3737, 51.3751], [3.3604, 51.3884]],
  ['Hansweert', 'Hansweert', 19, 'Westerschelde', false, [4.0121, 51.4556], [4.0098, 51.4611], [3.9908, 51.4428]],
  ['Neeltje Jans', 'Middelburg', 19, 'Oosterschelde', false, [3.6804, 51.6204], [3.673, 51.6232], [3.6979, 51.6073]],
  ['Veere', 'Veere', 19, 'Veerse Meer', false, [3.6512, 51.558], [3.6442, 51.5612], [3.6411, 51.5739]],
  ['Lelystad', 'Lelystad', 25, 'Markermeer', false, [5.4362, 52.5193], [5.4317, 52.524], [5.4101, 52.5255]],
  ['Urk', 'Urk', 25, 'IJsselmeer', false, [5.6029, 52.658], [5.6087, 52.6539], [5.5762, 52.6635]],
];
const sleutel = (naam: string): string => naam.toLowerCase().replace(/[^a-z0-9]+/g, '-');
export const REDDINGSSTATIONS: Post[] = S.map(([naam, plaats, regio, , , ll]) => ({
  id: `rd-${sleutel(naam)}`,
  soort: 'rd',
  naam: `Reddingsstation ${naam}`,
  straat: '',
  plaats,
  ll,
  regio,
}));
/** Waar iemand in nood kan zijn: steeds een plek aan de kant en een op het water. */
export const KUSTPLEKKEN: (Plek & { regio: number })[] = S.flatMap(
  ([naam, plaats, regio, water, strand, , kant, op]) => [
    {
      id: `kst-${sleutel(naam)}`,
      straat: `${strand ? 'Strand' : 'Oever'} bij ${naam}`,
      plaats,
      ll: kant,
      soort: 'adres' as const,
      aard: 'strand' as const,
      regio,
    },
    {
      id: `zee-${sleutel(naam)}`,
      straat: `${water} bij ${naam}`,
      plaats,
      ll: op,
      soort: 'adres' as const,
      aard: 'zee' as const,
      regio,
    },
  ],
);
