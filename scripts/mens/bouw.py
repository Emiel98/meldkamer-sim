"""Maakt de mensen voor het 3D-beeld: src/ui/drone/vorm/man.bin en vrouw.bin.

Het lichaam is de basisvorm van MakeHuman (CC0, vrij te gebruiken). De kleding maken we hier zelf: een glad vlak om het lichaam heen.
Nodig: numpy, scipy, scikit-image, fast-simplification. Bronnen (raw.githubusercontent.com/makehumancommunity/makehuman/master/makehuman/data):
  3dobjs/base.obj, rigs/default_weights.mhw, targets/macrodetails/caucasian-{male,female}-young.target
Gebruik: python3 bouw.py <map met bronnen> <uitvoermap>
"""
import json, re, sys
import numpy as np, fast_simplification as fs
from scipy.ndimage import gaussian_filter
from scipy.spatial import cKDTree
from skimage.measure import marching_cubes
BRON, UIT = sys.argv[1], sys.argv[2]
BOT = ['heup', 'rug', 'borst', 'nek', 'hoofd'] + [b + k for k in 'LR' for b in ('arm', 'onderarm', 'hand', 'been', 'scheen', 'voet')]
OUDER = [-1, 0, 1, 2, 3] + sum([[2, o, o + 1, 0, o + 3, o + 4] for o in (5, 11)], [])
# Vakken op het kledingplaatje: x en y in meters, en waar het op het plaatje van 1024 staat (voor, achter).
VAK = dict(jas=dict(m=[-.72, .74, 1.44, .84], p=[0, 0, 512, 299]), broek=dict(m=[-.34, 0, .68, 1.12], p=[0, 300, 256, 420]), hoofd=dict(m=[-.14, 1.38, .28, .46], p=[512, 300, 256, 420]), haar=dict(m=[-.17, 1.2, .34, .7], p=[512, 724, 256, 300]), schoen=dict(m=[-.34, -.02, .68, .4], p=[0, 724, 256, 150]), huid=dict(m=[-.72, .5, 1.44, .6], p=[0, 880, 256, 107]))
DEEL = list(VAK)

def lees():
    v, f, groep = [], {}, None
    for r in open(f'{BRON}/base.obj'):
        if r.startswith('v '): v.append([float(x) for x in r.split()[1:4]])
        elif r.startswith('g '): groep = r.split()[1]
        elif r.startswith('f '): f.setdefault(groep, []).append([int(x.split('/')[0]) - 1 for x in r.split()[1:]])
    return np.array(v), f
def drie(l): return np.array([t for q in l for t in ([q[:3], [q[0], q[2], q[3]]] if len(q) == 4 else [q])])
def doel(v, naam, w=1.):
    for r in open(f'{BRON}/{naam}'):
        if r[0] == '#' or not r.strip(): continue
        i, *d = r.split(); v[int(i)] += w * np.array([float(x) for x in d])
def bot(n):
    k = 'L' if n.endswith('.L') else 'R' if n.endswith('.R') else ''; s = n.split('.')[0]
    if k:
        for p, b in (('upperleg', 'been'), ('lowerleg', 'scheen'), ('foot', 'voet'), ('toe', 'voet'), ('shoulder', 'arm'), ('upperarm', 'arm'), ('lowerarm', 'onderarm'), ('wrist', 'hand'), ('finger', 'hand'), ('metacarpal', 'hand')):
            if s.startswith(p): return b + k
        if s.startswith('pelvis'): return 'heup'
        if s.startswith(('clavicle', 'breast')): return 'borst'
        return 'hoofd'
    if s.startswith(('spine01', 'spine02')): return 'borst'
    if s.startswith(('spine03', 'spine04')): return 'rug'
    if s.startswith(('spine', 'root')): return 'heup'
    if s.startswith('neck'): return 'nek'
    return 'hoofd'
def normalen(v, f):
    n = np.cross(v[f[:, 1]] - v[f[:, 0]], v[f[:, 2]] - v[f[:, 0]]); o = np.zeros_like(v)
    for i in range(3): np.add.at(o, f[:, i], n)
    return o / np.maximum(np.linalg.norm(o, axis=1, keepdims=True), 1e-9)

def bouw(naam, vrouw):
    v, f = lees(); doel(v, f'caucasian-{"female" if vrouw else "male"}-young.target'); lijf = drie(f['body']); g = {k[6:]: v[np.unique(drie(q))].mean(0) for k, q in f.items() if k and k.startswith('joint-')}
    onder = v[np.unique(lijf)][:, 1].min(); hoog = 1.70 if vrouw else 1.80; sch = hoog / np.ptp(v[np.unique(lijf)][:, 1]); zet = lambda p: (p - [0, onder, 0]) * sch; v = zet(v); g = {k: zet(p) for k, p in g.items()}
    mw = json.load(open(f'{BRON}/default_weights.mhw'))['weights']; W = np.zeros((len(v), len(BOT)))
    for b, l in mw.items():
        k = BOT.index(bot(b))
        for i, w in l:
            if i < len(v): W[i, k] += w
    W /= np.maximum(W.sum(1, keepdims=True), 1e-9)
    J = {'heup': (g['l-upper-leg'] + g['r-upper-leg']) / 2 + [0, .05, 0], 'rug': g['spine-3'], 'borst': g['spine-2'], 'nek': g['neck'], 'hoofd': g['head']}
    for k in 'LR':
        z = k.lower(); J |= {'arm' + k: g[z + '-shoulder'], 'onderarm' + k: g[z + '-elbow'], 'hand' + k: g[z + '-hand'], 'been' + k: g[z + '-upper-leg'], 'scheen' + k: g[z + '-knee'], 'voet' + k: g[z + '-ankle']}
    lv = np.unique(lijf); n = normalen(v, lijf); boom = cKDTree(np.vstack([v[lv], v[lijf].mean(1)])); fn = normalen(v, lijf)[lijf].mean(1); NN = np.vstack([n[lv], fn / np.maximum(np.linalg.norm(fn, axis=1, keepdims=True), 1e-9)]); hoofdbot = W.argmax(1); BB = np.concatenate([hoofdbot[lv], hoofdbot[lijf[:, 0]]])
    def veld(lo, hi, h, deel=None):
        ax = [np.arange(a, b + h, h) for a, b in zip(lo, hi)]; G = np.stack(np.meshgrid(*ax, indexing='ij'), -1); d, i = boom.query(G.reshape(-1, 3), workers=2); P = boom.data[i]; teken = np.sign(((G.reshape(-1, 3) - P) * NN[i]).sum(1)); return G, (d * np.where(teken == 0, 1, teken)).reshape(G.shape[:3]), BB[i].reshape(G.shape[:3])
    def vlak(F, lo, h, n_tri):
        q, t, *_ = marching_cubes(-F, 0, spacing=(h,) * 3); q = q + lo; t = t[:, ::-1]
        if len(t) > n_tri: q, t = fs.simplify(q.astype('f4'), t.astype('i4'), target_reduction=1 - n_tri / len(t), agg=3)
        q = q.astype(float); c = np.cross(q[t[:, 1]] - q[t[:, 0]], q[t[:, 2]] - q[t[:, 0]]); vol = (q[t[:, 0]] * c).sum()
        return q, (t if vol > 0 else t[:, ::-1])
    is_ = lambda B, *n: np.isin(B, [BOT.index(x) for x in n]); armen = [b + k for k in 'LR' for b in ('arm', 'onderarm', 'hand')]
    pols = lambda G, k: ((G - J['hand' + k]) * ((J['hand' + k] - J['onderarm' + k]) / np.linalg.norm(J['hand' + k] - J['onderarm' + k]))).sum(-1)
    delen = []
    # Jas: om romp en armen, iets ruimer onderaan.
    lo = np.array([-.8, .72, -.3]); h = .012; G, D, B = veld(lo, [.8, 1.62, .34], h); zoom = .80 if vrouw else .84; D2 = gaussian_filter(D, 1.5); ruim = .020 + .016 * np.clip((1.12 - G[..., 1]) / .3, 0, 1); F = D2 - ruim
    F = np.maximum(F, zoom - G[..., 1]); buik = np.abs(G[..., 0]) < .3; hals = J['nek'][1] + .035 - .25 * np.clip(G[..., 2] - J['nek'][2], -.05, .12); F = np.maximum(F, np.where(np.abs(G[..., 0]) < .13, G[..., 1] - hals, -1))
    for k, s in (('L', 1), ('R', -1)): F = np.where(G[..., 0] * s > .25, np.maximum(F, pols(G, k) - .005), F)
    F = np.where(is_(B, 'handL', 'handR') & ((pols(G, 'L') > .0) & (G[..., 0] > 0) | (pols(G, 'R') > .0) & (G[..., 0] < 0)), .1, F); delen.append(('jas', *vlak(gaussian_filter(F, .6), lo, h, 1700)))
    # Broek: van de taille tot over de enkel.
    lo = np.array([-.36, .06, -.3]); h = .011; G, D, B = veld(lo, [.36, 1.12, .3], h); F = gaussian_filter(D, 1.3) - (.013 + .012 * np.clip((.5 - G[..., 1]) / .4, 0, 1)); F = np.where(is_(B, *armen), .1, F); F = np.maximum(np.maximum(F, .085 - G[..., 1]), G[..., 1] - 1.04); delen.append(('broek', *vlak(gaussian_filter(F, .5), lo, h, 1100)))
    # Schoenen met een zool.
    lo = np.array([-.36, -.05, -.3]); h = .008; G, D, B = veld(lo, [.36, .24, .36], h); F = gaussian_filter(D, 1.6) - .009; plat = np.where(G[..., 1] < .035, gaussian_filter(D, 2.5) - .016, F); F = np.maximum(np.maximum(np.minimum(F, plat), -.012 - G[..., 1]), G[..., 1] - .2); delen.append(('schoen', *vlak(gaussian_filter(F, .5), lo, h, 620)))
    # Haar: een schil over de schedel.
    ogen = v[np.unique(drie(f['helper-l-eye'] + f['helper-r-eye']))]; oy, oz = ogen[:, 1].mean(), ogen[:, 2].max(); lo = np.array([-.17, oy - .34, -.26]); h = .007; G, D, B = veld(lo, [.17, oy + .24, .22], h); X, Y, Z = np.moveaxis(G, -1, 0); r = gaussian_filter(D, 1.6)
    lijn = np.where(Z > oz - .075, oy + .062 - .5 * np.abs(X) * (np.abs(X) > .05), np.where(Z > oz - .115, oy + .012, oy - .085 + .0 * Y)); lijn = gaussian_filter(lijn, 2); F = np.maximum(r - (.017 if vrouw else .011) - .010 * np.clip((Y - oy) / .1, 0, 1), lijn - Y)
    if vrouw: knot = np.sqrt((X / .043) ** 2 + ((Y - oy - .055) / .043) ** 2 + ((Z - (oz - .235)) / .04) ** 2) - 1; F = np.minimum(F, knot * .04)
    delen.append(('haar', *vlak(gaussian_filter(F, .5), lo, h, 520)))
    # Hoofd en handen: de vorm zelf.
    def stuk(kies, n_tri):
        t = lijf[kies[lijf].all(1)]; u, t2 = np.unique(t, return_inverse=True); q, t3 = fs.simplify(v[u].astype('f4'), t2.reshape(-1, 3).astype('i4'), target_reduction=max(0, 1 - n_tri / len(t)), agg=2); return q.astype(float), t3
    delen.append(('hoofd', *stuk((v[:, 1] > J['nek'][1] - .05) & (np.abs(v[:, 0]) < .125), 1700))); og = drie(f['helper-l-eye'] + f['helper-r-eye']); u, t2 = np.unique(og, return_inverse=True); q, t3 = fs.simplify(v[u].astype('f4'), t2.reshape(-1, 3).astype('i4'), target_reduction=.7); delen.append(('hoofd', q.astype(float), t3))
    for k in 'LR': delen.append(('huid', *stuk(pols(v, k) * (1 if k == 'L' else 1) + np.where(v[:, 0] * (1 if k == 'L' else -1) > .2, 0, -9) + np.where(v[:, 1] > .55, 0, -9) > -.05, 420)))
    P, N, S, WG, U, R, I = [], [], [], [], [], [], []; basis = 0; kb = cKDTree(v[lv])
    for naam_d, q, t in delen:
        nn = normalen(q, t); m = VAK[naam_d]['m']; voor = nn[t].sum(1)[:, 2] >= 0; sleutel = {}; nt = np.zeros_like(t)
        d, i = kb.query(q, k=6); w = 1 / (d + .008) ** 2; ww = (W[lv[i]] * (w / w.sum(1, keepdims=True))[..., None]).sum(1)
        if naam_d == 'haar' or naam_d == 'hoofd' and len(q) < 200 and q[:, 1].min() > J['hoofd'][1]: ww[:] = 0; ww[:, 4] = 1
        if naam_d == 'schoen': ww[:] = np.where(q[:, 1:2] < .1, np.eye(len(BOT))[np.where(q[:, 0] > 0, BOT.index('voetL'), BOT.index('voetR'))], ww)
        for a in range(len(t)):
            for b in range(3):
                s = (t[a, b], voor[a]); nt[a, b] = sleutel.setdefault(s, len(sleutel))
        l = sorted(sleutel, key=sleutel.get); ix = np.array([x[0] for x in l]); vo = np.array([x[1] for x in l]); px = VAK[naam_d]['p']; uu = np.clip((q[ix, 0] - m[0]) / m[2], .002, .998); uu = np.where(vo, uu, 1 - uu); vv = np.clip((q[ix, 1] - m[1]) / m[3], .002, .998)
        top = np.argsort(-ww[ix], 1)[:, :4]; tw = np.take_along_axis(ww[ix], top, 1); tw = np.round(tw / tw.sum(1, keepdims=True) * 255).astype(int); tw[:, 0] += 255 - tw.sum(1)
        P.append(q[ix]); N.append(nn[ix]); S.append(top); WG.append(tw); U.append(np.stack([(px[0] + (np.where(vo, 0, 1) + uu) * px[2]) / 1024, 1 - (px[1] + (1 - vv) * px[3]) / 1024], 1)); R.append(np.full(len(ix), DEEL.index(naam_d))); I.append(nt + basis); basis += len(ix)
    P, N, S, WG, U, R, I = map(np.concatenate, (P, N, S, WG, U, R, I)); kop = dict(v=1, n=len(P), i=I.size, bot=BOT, ouder=OUDER, plek=[[round(float(x), 4) for x in J[b]] for b in BOT], vak=VAK, deel=DEEL, oog=[round(float(oy), 4), round(float(abs(ogen[:, 0]).mean()), 4), round(float(oz), 4)], hoog=hoog)
    k = json.dumps(kop, separators=(',', ':')).encode(); k += b' ' * (-(len(k) + 4) % 4)
    with open(f'{UIT}/{naam}.bin', 'wb') as o:
        o.write(np.uint32(len(k)).tobytes() + k)
        for a in (np.round(P * 10000).astype('<i2'), np.round(np.clip(U, 0, 1) * 65535).astype('<u2'), I.astype('<u2'), np.round(N * 127).astype('i1'), S.astype('u1'), WG.astype('u1'), R.astype('u1')): b = a.tobytes(); o.write(b + b'\0' * (-len(b) % 4))
    print(naam, len(P), 'punten', I.size // 3, 'driehoeken', {d[0]: len(d[2]) for d in delen})
bouw('man', False); bouw('vrouw', True)
