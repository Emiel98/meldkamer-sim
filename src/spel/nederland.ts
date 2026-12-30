import ruw from './nederland.json';
import type { LL } from './gebied';
import type { Eigen } from './diensten';
import { DEFENSIEPOSTEN, KAZERNES } from './kmar';
import { REDDINGSSTATIONS } from './kust';
import { STEUNPUNTEN } from './rws';

/** Heel Nederland: posten, zorg, opleidingscentra, plaatsen en snelwegen. Gemaakt met scripts/nederland. */
export type Postsoort = 'po' | 'br' | 'am' | 'he' | /** met eigen mensen, zie `diensten.ts` */ Eigen;
export type Zorgsoort =
  | /** academisch of traumacentrum */ 'zu'
  | /** met spoedeisende hulp */ 'zs'
  | /** zonder spoed */ 'zp'
  | /** revalidatie */ 'rv'
  | /** huisartsenpost */ 'ha'
  | /** redding op het water */ 'wa';
export interface Post {
  id: string;
  soort: Postsoort;
  naam: string;
  straat: string;
  plaats: string;
  ll: LL;
  regio: number;
}
export interface Zorgplek {
  id: string;
  soort: Zorgsoort;
  naam: string;
  straat: string;
  plaats: string;
  ll: LL;
  regio: number;
}
export interface Gevangenis {
  id: string;
  naam: string;
  straat: string;
  plaats: string;
  ll: LL;
  regio: number;
}
export interface School {
  d: 'po' | 'br' | 'am';
  naam: string;
  plaats: string;
  ll: LL;
}
export interface Plaats {
  nr: number;
  naam: string;
  inwoners: number;
  ll: LL;
  regio: number;
  /** staat erbij als de naam vaker voorkomt */ gemeente?: string;
}
export interface Meldkamer {
  nr: number;
  naam: string;
  plaats: string;
  ll: LL;
  regios: number[];
}
export interface Nederland {
  mk: Meldkamer[];
  regio: Record<string, string>;
  post: Post[];
  opPost: Map<string, Post>;
  zorg: Zorgplek[];
  /** gevangenissen en huizen van bewaring */ cel: Gevangenis[];
  school: School[];
  plaats: Plaats[];
  weg: { weg: string; plaats: string; ll: LL }[];
}

type R7 = [string, string, string, string, string, number, number, number];
const j = ruw as unknown as {
  regio: Record<string, string>;
  mk: [string, string, number, number, number[]][];
  post: R7[];
  zorg: R7[];
  cel: [string, string, string, string, number, number, number][];
  school: ['po' | 'br' | 'am', string, string, number, number][];
  plaats: [string, number, number, number, number, string?][];
  weg: [string, string, number, number][];
};
const plek = <S>(r: R7) => ({
  id: r[0],
  soort: r[1] as S,
  naam: r[2],
  straat: r[3],
  plaats: r[4],
  ll: [r[5], r[6]] as LL,
  regio: r[7],
});
const post = [
  ...j.post.map((r) => plek<Postsoort>(r)),
  ...KAZERNES,
  ...STEUNPUNTEN,
  ...REDDINGSSTATIONS,
  ...DEFENSIEPOSTEN,
];
export const NL: Nederland = {
  regio: j.regio,
  mk: j.mk.map(([naam, plaats, lo, la, regios], nr) => ({ nr, naam, plaats, ll: [lo, la], regios })),
  post,
  opPost: new Map(post.map((p) => [p.id, p])),
  zorg: j.zorg.map((r) => plek<Zorgsoort>(r)),
  cel: j.cel.map(([id, naam, straat, plaats, lo, la, regio]) => ({ id, naam, straat, plaats, ll: [lo, la], regio })),
  school: j.school.map(([d, naam, plaats, lo, la]) => ({ d, naam, plaats, ll: [lo, la] })),
  plaats: j.plaats.map(([naam, inwoners, lo, la, regio, gemeente], nr) => ({
    nr,
    naam,
    inwoners,
    ll: [lo, la],
    regio,
    ...(gemeente ? { gemeente } : {}),
  })),
  weg: j.weg.map(([weg, plaats, lo, la]) => ({ weg, plaats, ll: [lo, la] })),
};
