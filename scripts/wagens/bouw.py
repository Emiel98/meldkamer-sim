"""Bouwt de voertuigen van Meldkamer als echte 3D-vormen. Eigen ontwerp, geen bestaand merk of model.
Nodig: pip install numpy scikit-image manifold3d embreex trimesh
Gebruik: python3 scripts/wagens/bouw.py [naam ...]   -> src/ui/drone/vorm/<naam>.bin
Een voertuig kijkt naar +z, x is links-rechts en het staat met de wielen op y=0. We bouwen de helft met x>0 en spiegelen die."""
import sys, json, struct, math, os
import numpy as np
from manifold3d import Manifold, Mesh, CrossSection
from skimage.measure import marching_cubes
HIER = os.path.dirname(os.path.abspath(__file__)); UIT = os.path.join(HIER, '../../src/ui/drone/vorm')

# ---------- Afstandsvelden ----------
def veelhoek(p, r=0.0):
    """Afstand tot een veelhoek (a,b), hoeken rond met straal r. `r` mag per hoek verschillen."""
    p = np.asarray(p, float); n = len(p); rr = np.broadcast_to(np.asarray(r, float), (n,)); q = []
    # hoeken afronden met een boog
    for i in range(n):
        a, b, c = p[i-1], p[i], p[(i+1) % n]; u, v = a-b, c-b; lu, lv = np.linalg.norm(u), np.linalg.norm(v); u, v = u/lu, v/lv
        h = math.acos(max(-1, min(1, float(u@v)))); t = rr[i]/max(1e-6, math.tan(h/2)); t = min(t, lu*0.49, lv*0.49)
        if rr[i] < 1e-4 or abs(math.pi-h) < 0.02: q.append(b); continue
        rad = t*math.tan(h/2); m = b+(u+v)/np.linalg.norm(u+v)*rad/math.sin(h/2); s, e = b+u*t-m, b+v*t-m; hoek = math.pi-h; kr = u[0]*v[1]-u[1]*v[0]
        for k in range(9):
            w = (k/8)*hoek*(1 if kr < 0 else -1); q.append(m+np.array([s[0]*math.cos(w)-s[1]*math.sin(w), s[0]*math.sin(w)+s[1]*math.cos(w)]))
    q = np.array(q)
    def f(a, b):
        d = np.full(np.broadcast(a, b).shape, 1e9); s = np.zeros(d.shape, bool)
        for i in range(len(q)):
            (x0, y0), (x1, y1) = q[i-1], q[i]; ex, ey = x1-x0, y1-y0; L = ex*ex+ey*ey
            if L < 1e-14: continue
            wx, wy = a-x0, b-y0; t = np.clip((wx*ex+wy*ey)/L, 0, 1); d = np.minimum(d, (wx-t*ex)**2+(wy-t*ey)**2)
            if y0 != y1: s ^= ((y0 > b) != (y1 > b)) & (a < (x1-x0)*(b-y0)/(y1-y0)+x0)
        return np.where(s, -1, 1)*np.sqrt(d)
    f.punten = q; tab = {}
    def snel(a, b):
        from scipy.ndimage import map_coordinates, spline_filter
        if not tab:
            lo = q.min(0)-0.6; hi = q.max(0)+0.6; c = 0.008; n = np.ceil((hi-lo)/c).astype(int)+1; A, B = np.meshgrid(lo[0]+np.arange(n[0])*c, lo[1]+np.arange(n[1])*c, indexing='ij'); tab['t'] = spline_filter(f(A, B)); tab['lo'] = lo; tab['c'] = c
        return map_coordinates(tab['t'], [(a-tab['lo'][0])/tab['c'], (b-tab['lo'][1])/tab['c']], order=3, prefilter=False, mode='nearest')
    f.snel = snel; return f
def smax(a, b, k): h = np.maximum(k-np.abs(a-b), 0)/k; return np.maximum(a, b)+h*h*k*0.25
def smin(a, b, k): return -smax(-a, -b, k)

class Lagen:
    """Eén afstandsveld, met op elke diepte onder de huid een eigen gesloten vorm."""
    def __init__(s, f, lo, hi, cel):
        s.f = f; s.lo = np.array(lo, float); hi = np.array(hi, float); s.cel = cel; n = np.ceil((hi-s.lo)/cel).astype(int)+1; ax = [s.lo[i]+np.arange(n[i])*cel for i in range(3)]; s.d = np.empty(n, np.float32); s.al = {}
        for i in range(0, n[0], 16): X, Y, Z = np.meshgrid(ax[0][i:i+16], ax[1], ax[2], indexing='ij'); s.d[i:i+16] = f(X, Y, Z, True)
    def op(s, diep, tol=0.0009):
        """De vorm die `diep` meter onder de huid ligt (negatief: erboven)."""
        if diep in s.al: return s.al[diep]
        d = s.d+diep; r = np.pad(d, ((1, 1),)*3, constant_values=s.cel); r[1:-1, 1:-1, 1:-1] = d; r[0] = s.cel*np.where(r[1] < 0, 1e-3, 1); v, t, _, _ = marching_cubes(r, 0.0, spacing=(s.cel,)*3); v = v+s.lo-s.cel; v[v[:, 0] < s.lo[0]+s.cel*0.0+1e-9, 0] = s.lo[0]; v[np.abs(v[:, 0]-s.lo[0]) < s.cel*0.02, 0] = s.lo[0]
        m = Manifold(Mesh(np.asarray(v, np.float32), np.asarray(t, np.uint32))); m = m if m.volume() > 0 else Manifold(Mesh(np.asarray(v, np.float32), np.asarray(t[:, ::-1], np.uint32)))
        if m.is_empty(): raise SystemExit(f'lege laag {diep} {m.status()}')
        s.al[diep] = m.simplify(tol); return s.al[diep]
    def schil(s, a, b): return s.op(a)-s.op(b)
    def x(s, y, z):
        """Hoe breed de wagen is op deze plek."""
        l = np.linspace(0, 1.4, 1401); d = s.f(l, np.full_like(l, y), np.full_like(l, z)); i = np.where(d < 0)[0]; return l[i[-1]] if len(i) else 0
    def z(s, x, y, kant=1):
        l = np.linspace(0, 6*kant, 6001); d = s.f(np.full_like(l, x), np.full_like(l, y), l); i = np.where(d < 0)[0]; return l[i[-1]] if len(i) else 0
    def y(s, x, z): l = np.linspace(0.3, 3.4, 3101); d = s.f(np.full_like(l, x), l, np.full_like(l, z)); i = np.where(d < 0)[0]; return l[i[-1]] if len(i) else 0
def vlak(p):
    p = np.asarray(p, float); q = np.roll(p, -1, 0); return CrossSection([p if (p[:, 0]*q[:, 1]-q[:, 0]*p[:, 1]).sum() > 0 else p[::-1]])
def prisma_x(p, x0=-0.1, x1=2):
    """Omtrek in (z,y), uitgerekt langs x. `p` mag ook al een vlak zijn."""
    c = p if isinstance(p, CrossSection) else vlak(p); return c.extrude(x1-x0).transform(np.array([[0, 0, 1, x0], [0, 1, 0, 0], [1, 0, 0, 0]], float))
def goed(m): return m if m.volume() >= 0 else Manifold.compose([m])
def prisma_z(p, z0, z1): c = p if isinstance(p, CrossSection) else vlak(p); return c.extrude(z1-z0).translate([0, 0, z0])
def prisma_y(p, y0, y1):
    """Omtrek in (x,z), uitgerekt langs y."""
    c = p if isinstance(p, CrossSection) else vlak(p); return c.extrude(y1-y0).transform(np.array([[1, 0, 0, 0], [0, 0, 1, y0], [0, 1, 0, 0]], float))
def ronde(p, r): return veelhoek(p, r).punten
def lint(p, b):
    """Een smalle strook langs een lijn, voor naden."""
    p = np.asarray(p, float); l = []
    for a, c in zip(p[:-1], p[1:]): u = (c-a)/np.linalg.norm(c-a); n = np.array([-u[1], u[0]])*b/2; l.append(vlak([a-u*b/2+n, a-u*b/2-n, c+u*b/2-n, c+u*b/2+n]))
    if not l: return CrossSection()
    s = l[0]
    for q in l[1:]: s = s+q
    return s
def blok(b, h, l, x, y, z, r=0.0):
    m = Manifold.cube([b, h, l], True)
    if r: s = Manifold.sphere(r, 12); m = Manifold.batch_hull([s.translate([i*(b/2-r), j*(h/2-r), k*(l/2-r)]) for i in (-1, 1) for j in (-1, 1) for k in (-1, 1)])
    return m.translate([x, y, z])
def buis(r, l, as_='x', n=24, r2=None): m = Manifold.cylinder(l, r, r2 if r2 is not None else r, n, True); return m.rotate([0, 90, 0]) if as_ == 'x' else m.rotate([90, 0, 0]) if as_ == 'y' else m

# ---------- Stoffen ----------
STOF = ['lak', 'glas', 'zwart', 'chroom', 'lens', 'koplamp', 'achterlicht', 'binnen', 'blauw', 'rubber', 'alu', 'plaat', 'oranje', 'rolluik', 'velg', 'dagrij', 'lak2', 'oranje2']
GROF = 1.0  # groter dan 1: minder driehoeken, voor het andere verkeer
class Bouw:
    def __init__(s, naam): s.naam = naam; s.delen = []; s.veld = None; s.info = {}
    def erbij(s, m, stof, spiegel=True, glad=0.6, veld=None):
        if m.is_empty(): print('  leeg:', stof); return
        s.delen.append((m.simplify({'lak': 0.0015, 'binnen': 0.005, 'zwart': 0.003}.get(stof, 0.002)*GROF), stof, spiegel, glad, veld))

def hoeken(m, veld, glad):
    """Driehoeken met per hoek een richting: glad op de carrosserie, scherp op de randen."""
    q = m.to_mesh(); v = np.asarray(q.vert_properties)[:, :3].astype(float); t = np.asarray(q.tri_verts).astype(int); a, b, c = v[t[:, 0]], v[t[:, 1]], v[t[:, 2]]; n = np.cross(b-a, c-a); A = np.linalg.norm(n, axis=1); ok = A > 1e-12; t, n, A = t[ok], n[ok], A[ok]; vn = n/A[:, None]
    # gewone gladmaking per hoek: buren die minder dan `glad` radialen schelen
    from collections import defaultdict
    bij = defaultdict(list)
    for i, tr in enumerate(t):
        for k in tr: bij[k].append(i)
    N = np.zeros((len(t), 3, 3)); cs = math.cos(glad)
    for k, l in bij.items():
        l = np.array(l); m_ = vn[l]@vn[l].T > cs
        som = m_@(n[l])
        for j, i in enumerate(l): N[i, list(t[i]).index(k)] = som[j]
    if veld is not None:
        e = 0.002; P = v; g = np.stack([veld(P[:, 0]+(e if i == 0 else 0), P[:, 1]+(e if i == 1 else 0), P[:, 2]+(e if i == 2 else 0))-veld(P[:, 0]-(e if i == 0 else 0), P[:, 1]-(e if i == 1 else 0), P[:, 2]-(e if i == 2 else 0)) for i in range(3)], 1); L = np.linalg.norm(g, axis=1); g = g/np.maximum(L, 1e-9)[:, None]; d = np.abs(veld(P[:, 0], P[:, 1], P[:, 2])); g[np.abs(P[:, 0]) < 1e-4, 0] = 0
        for h in range(3): G = g[t[:, h]]; vol = (np.einsum('ij,ij->i', G, vn) > 0.86) & (d[t[:, h]] < 0.003) & (L[t[:, h]] > 1e-4); N[vol, h] = G[vol]
    N /= np.maximum(np.linalg.norm(N, axis=2), 1e-9)[:, :, None]; return v[t], N

def schrijf(b, extra_ao=(), stralen=48):
    import trimesh, embreex
    from trimesh.ray.ray_pyembree import RayMeshIntersector
    P, N, S = [], [], []
    tel = {}
    for m, stof, sp, glad, veld in b.delen:
        tel[stof] = tel.get(stof, 0)+m.num_tri()*(2 if sp else 1); p, n = hoeken(m, veld, glad)
        if sp:
            mid = np.all(np.abs(p[:, :, 0]) < 2e-4, axis=1); p, n = p[~mid], n[~mid]; q, r = p.copy(), n.copy(); q[:, :, 0] *= -1; r[:, :, 0] *= -1; p = np.concatenate([p, q[:, ::-1]]); n = np.concatenate([n, r[:, ::-1]])
        P.append(p); N.append(n); S.append(np.full(len(p), STOF.index(stof)))
    print('  ', tel); P, N, S = np.concatenate(P), np.concatenate(N), np.concatenate(S)
    # schaduw in hoeken en onder de wagen: hoeveel lucht ziet elk punt?
    pp = np.round(P.reshape(-1, 3), 4); nn = np.round(N.reshape(-1, 3), 2); sl, eerst, inv = np.unique(np.concatenate([pp*1e4, nn*100, np.repeat(S, 3)[:, None]], 1).round().astype(np.int64), axis=0, return_index=True, return_inverse=True); V, NV, SV = P.reshape(-1, 3)[eerst], N.reshape(-1, 3)[eerst], np.repeat(S, 3)[eerst]; inv = inv.reshape(-1)
    dicht = S != STOF.index('glas'); grond = np.array([[[-9, 0, -12], [-9, 0, 12], [9, 0, 12]], [[-9, 0, -12], [9, 0, 12], [9, 0, -12]]], float); alles = np.concatenate([P[dicht], grond]+[np.asarray(x) for x in extra_ao]); tm = trimesh.Trimesh(alles.reshape(-1, 3), np.arange(len(alles)*3).reshape(-1, 3), process=False); ri = RayMeshIntersector(tm)
    rng = np.random.default_rng(3); raak = np.zeros(len(V)); k = np.arange(stralen)+0.5; phi = np.arccos(np.sqrt(1-k/stralen)); th = math.pi*(1+5**0.5)*k; loc = np.stack([np.cos(th)*np.sin(phi), np.sin(th)*np.sin(phi), np.cos(phi)], 1)
    w = NV+1e-9; h = np.where(np.abs(w[:, 1:2]) < 0.9, np.array([[0, 1, 0]]), np.array([[1, 0, 0]])); u = np.cross(h, w); u /= np.linalg.norm(u, axis=1)[:, None]; vv = np.cross(w, u)
    for d in loc:
        ri_ = u*d[0]+vv*d[1]+w*d[2]; o = V+w*0.006+ri_*0.002; idx = ri.intersects_first(o, ri_); 
        hit = idx >= 0; dist = np.full(len(V), 9.0)
        if hit.any():
            T_ = alles[idx[hit]]; nt = np.cross(T_[:, 1]-T_[:, 0], T_[:, 2]-T_[:, 0]); den = np.einsum('ij,ij->i', nt, ri_[hit]); den = np.where(np.abs(den) < 1e-12, 1e-12, den); dist[hit] = np.einsum('ij,ij->i', nt, T_[:, 0]-o[hit])/den
        raak += np.where(hit, np.clip(1-dist/1.5, 0, 1)**0.7, 0)
    ao = 1-raak/stralen*0.92; ao = np.clip(ao, 0, 1)
    vol = np.argsort(np.repeat(S, 1), kind='stable'); I = inv.reshape(-1, 3)[vol]; groepen = []; o = 0
    for i, st in enumerate(STOF):
        n = int((S == i).sum())
        if n: groepen.append([st, o*3, n*3]); o += n
    n = len(V); kop = json.dumps({'n': n, 'i': int(I.size), 'groep': groepen, **b.info}, separators=(',', ':')).encode(); kop += b' '*(-(4+len(kop)) % 4)
    # punten in de volgorde waarin ze nodig zijn, dan pakt het bestand klein in
    _, e = np.unique(I.reshape(-1), return_index=True); volg = I.reshape(-1)[np.sort(e)]; nieuw = np.empty(n, int); nieuw[volg] = np.arange(n); I = nieuw[I.reshape(-1)]; V, NV, ao = V[volg], NV[volg], ao[volg]
    q = np.round(V*2000).astype(np.int64); no = np.round(NV*127).astype(np.int64); a8 = np.round(ao*255).astype(np.int64)
    def zig(x): return np.where(x >= 0, 2*x, -2*x-1)
    def laag(x, br):
        d = zig(np.diff(x, axis=0, prepend=np.zeros((1,)+x.shape[1:], np.int64))); d = d.T.reshape(-1); return b''.join(((d >> (8*k)) & 255).astype('u1').tobytes() for k in range(br))
    hoog = np.maximum.accumulate(np.concatenate([[-1], I[:-1]]))+1  # het hoogste punt tot nu toe
    ver = (hoog-I); data = struct.pack('<I', len(kop))+kop+laag(q, 3)+b''.join(((ver >> (8*k)) & 255).astype('u1').tobytes() for k in range(3))+laag(no, 2)+laag(a8[:, None], 2)
    import gzip; rauw = len(data); data = gzip.compress(data, 9)
    os.makedirs(UIT, exist_ok=True); open(os.path.join(UIT, b.naam+'.bin'), 'wb').write(data); import gzip; print(f'{b.naam}: {len(I)} driehoeken, {n} punten, {len(data)//1024} kB')

# ---------- Personenauto's en bussen ----------
def krimp(p, d): return vlak(p).offset(-d, __import__('manifold3d').JoinType.Round, 2.0, 24)
def carrosserie(o):
    S, F, P = veelhoek(o['zij'], o.get('rz', 0.1)), veelhoek(o['front'], o.get('rf', 0.06)), veelhoek(o['plan'], o.get('rp', 0.1)); W = o['b']/2; bv, ba, kr, k1, k2 = o.get('boegv', 0.1), o.get('boega', 0.04), o.get('kroon', 0.035), o.get('k1', 0.11), o.get('k2', 0.12)
    def f(X, Y, Z, snel=False):
        q = (lambda v: v.snel) if snel else (lambda v: v); t = np.clip((Z-0.3)/1.2, 0, 1); t2 = np.clip((-Z-0.6)/1.2, 0, 1); x2 = X*X; boven = np.clip((Y-0.5)/0.4, 0, 1)
        d = smax(q(S)(Z+bv*x2*t*t*(3-2*t)-ba*x2*t2*t2*(3-2*t2), Y+kr*x2*boven), q(F)(X, Y), k1); d = smax(d, q(P)(X, Z), k2)
        for y, h, a in o.get('richel', []): d = d+a*np.exp(-((Y-y-0.012*Z)/h)**2)*np.clip((X-W*0.55)/0.15, 0, 1)
        for z, y, r in o['assen']:
            rho = np.sqrt((Z-z)**2+(Y-y)**2); fl = o.get('flap', 0.045); rand = np.maximum(np.abs(rho-r-fl*0.5)-fl*0.5, np.maximum(X-(W+0.012), W*0.7-X)); d = smin(d, np.maximum(rand, o.get('flapy', 0.3)-Y), 0.05)
        return d
    zs = [q[0] for q in o['zij']]; ys = [q[1] for q in o['zij']]; return Lagen(f, [0, 0.05, min(zs)-0.12], [W+0.12, max(ys)+0.12, max(zs)+0.12], o.get('cel', 0.0125))

def wagen(naam, o):
    global GROF; GROF = float(o.get('laag', 1))
    b = Bouw(naam); L = carrosserie(o); W = o['b']/2; f = L.f; veld = lambda X, Y, Z: f(X, Y, Z); zv = max(q[0] for q in o['zij']); za = min(q[0] for q in o['zij']); print(naam, 'huid', L.op(0).num_tri())
    huid = L.op(0); kast = Manifold.batch_boolean([buis(r, 1.0).translate([W-0.34+0.5, y, z]) for z, y, r in o['assen']], __import__('manifold3d').OpType.Add); gat = []
    # --- ruiten: zwarte rand, glas erin ---
    rand, glas = [], []
    for p, r in o.get('zijruit', []): q = ronde(p, r); rand.append(prisma_x(q, W*0.4, W+0.3)); glas.append(prisma_x(krimp(q, 0.022), W*0.4, W+0.3))
    for p, r, z0, z1 in o.get('ruit', []): q = ronde(p, r); rand.append(prisma_z(q, z0, z1)); glas.append(prisma_z(krimp(q, 0.03), z0, z1))
    som = lambda l: Manifold.batch_boolean(l, __import__('manifold3d').OpType.Add) if l else Manifold()
    R, G = som(rand), som(glas)
    # --- naden ---
    naad = [prisma_x(lint(p, o.get('naad', 0.008)), W*0.45, W+0.3) for p in o.get('naadzij', [])]+[prisma_z(lint(p, 0.008), z0, z1) for p, z0, z1 in o.get('naadkop', [])]+[prisma_y(lint(p, 0.008), y0, y1) for p, y0, y1 in o.get('naadboven', [])]; N = som(naad)-L.op(0.011)
    # --- lampen, grille en luchtinlaten ---
    lampv = [prisma_z(ronde(p, r), z0, z1) for p, r, z0, z1 in o.get('koplamp', [])]; achter = [prisma_z(ronde(p, r), z0, z1) for p, r, z0, z1 in o.get('achterlicht', [])]; grille = [prisma_z(ronde(p, r), z0, z1) for p, r, z0, z1 in o.get('grille', [])]
    KL, AL, GR = som(lampv), som(achter), som(grille); cab = o.get('dicht')
    plaatwerk = huid-L.op(0.04)-kast-R-N-KL-AL-GR; onder = Manifold.cube([3, o['drempel'], 14]).translate([-0.5, 0, -7]); extra = som([prisma_z(ronde(p, r), z0, z1) for p, r, z0, z1 in o.get('zwartkop', [])]); zw = onder+extra
    b.erbij((plaatwerk-zw).refine_to_length(0.16 if GROF == 1 else 0.6), 'lak', veld=veld); b.erbij((plaatwerk^zw).refine_to_length(0.2 if GROF == 1 else 0.8), 'zwart', veld=veld)
    b.erbij((R^(L.op(0.001)-L.op(0.03)))-G, 'zwart', veld=lambda X, Y, Z: f(X, Y, Z)+0.001); b.erbij(G^(L.op(0.003)-L.op(0.008)), 'glas', veld=lambda X, Y, Z: f(X, Y, Z)+0.003)
    # wielkast van binnen
    for z, y, r in o['assen']: b.erbij((buis(r+0.001, 0.36, n=40)-buis(r-0.012, 0.35, n=40).translate([0.02, 0, 0])).translate([W-0.34+0.17, y, z])^L.op(0.012), 'zwart')
    b.erbij((L.op(0.05)-L.op(0.065))-R-kast-KL-AL-GR-Manifold.cube([3, 0.3, 14]).translate([-0.5, 0, -7]), 'binnen')
    # --- koplampen: diepe bak, reflector, lenzen, dagrijlicht en helder glas ---
    for (p, r, z0, z1), m in zip(o.get('koplamp', []), lampv):
        b.erbij((m^(L.op(0.0)-L.op(0.075)))-prisma_z(krimp(ronde(p, r), 0.010), z0-0.1, z1+0.1), 'zwart'); b.erbij(m^(L.op(0.07)-L.op(0.08)), 'chroom'); b.erbij(prisma_z(krimp(ronde(p, r), 0.004), z0, z1)^(L.op(0.001)-L.op(0.004)), 'lens', veld=lambda X, Y, Z: f(X, Y, Z)+0.001)
    for x, y, r in o.get('bollen', []): z = L.z(x, y); b.erbij((buis(r*1.22, 0.05, 'z', 28)-buis(r, 0.06, 'z', 28)).translate([x, y, z-0.042]), 'chroom'); b.erbij(Manifold.sphere(r*1.6, 32).scale([1, 1, 0.42]).translate([0, 0, -r*0.42])^Manifold.cube([1, 1, 1], True).translate([0, 0, 0.5]).translate([0, 0, 0]) if False else buis(r, 0.02, 'z', 28).translate([x, y, z-0.05]), 'koplamp')
    for p, br, z0, z1 in o.get('dagrij', []): b.erbij(prisma_z(lint(p, br), z0, z1)^(L.op(0.014)-L.op(0.03)), 'dagrij')
    # --- grille ---
    for (p, r, z0, z1), m in zip(o.get('grille', []), grille):
        b.erbij(m^(L.op(0.05)-L.op(0.062)), 'zwart'); ys = [q[1] for q in p]; y0, y1 = min(ys), max(ys); n = 2 if GROF > 1 else max(2, int((y1-y0)/0.032)); b.erbij(som([Manifold.cube([2.4, 0.011, 1.4], True).translate([0, y0+(i+0.5)*(y1-y0)/n, (z0+z1)/2]) for i in range(n)])^m^(L.op(0.008)-L.op(0.05)), 'zwart'); b.erbij((m^(L.op(-0.002)-L.op(0.02)))-prisma_z(krimp(ronde(p, r), 0.013), z0-0.1, z1+0.1), o.get('lijst', 'zwart'))
    # --- achterlichten ---
    for (p, r, z0, z1), m in zip(o.get('achterlicht', []), achter): b.erbij(m^(L.op(-0.006)-L.op(0.02)), 'achterlicht', veld=lambda X, Y, Z: f(X, Y, Z)-0.006)
    for p, r, z0, z1 in o.get('wit', []): b.erbij(prisma_z(ronde(p, r), z0, z1)^(L.op(-0.008)-L.op(-0.004)), 'chroom')
    for p, r, z0, z1 in o.get('mist', []): b.erbij(prisma_z(ronde(p, r), z0, z1)^(L.op(-0.004)-L.op(0.01)), 'lens')
    # --- grepen, spiegels, wissers, trekhaak ---
    for z, y in o.get('greep', []): x = L.x(y, z); b.erbij(Manifold.batch_hull([Manifold.sphere(0.014, 10).translate([x+0.022, y, z+d]) for d in (-0.085, 0.085)])+Manifold.batch_hull([Manifold.sphere(0.012, 8).translate([x-0.01, y, z-0.09]), Manifold.sphere(0.012, 8).translate([x+0.02, y, z-0.08])])+Manifold.batch_hull([Manifold.sphere(0.012, 8).translate([x-0.01, y, z+0.09]), Manifold.sphere(0.012, 8).translate([x+0.02, y, z+0.08])]), 'zwart')
    for z, y, h, br in o.get('spiegel', []):
        x = L.x(y, z)-0.02; k = Manifold.batch_hull([Manifold.sphere(0.03, 12).translate([x+0.06+i*br, y+0.03+j*h, z-0.01*i]) for i in (0, 1) for j in (0, 1)]+[Manifold.sphere(0.02, 10).translate([x+0.075+i*(br-0.03), y+0.045+j*(h-0.03), z+0.075]) for i in (0, 1) for j in (0, 1)]); b.erbij(k-Manifold.cube([br-0.01, h-0.005, 0.03]).translate([x+0.065, y+0.032, z-0.05]), o.get('spiegelstof', 'zwart'), glad=0.9); b.erbij(Manifold.cube([br-0.014, h-0.01, 0.006]).translate([x+0.067, y+0.035, z-0.022]), 'chroom'); b.erbij(Manifold.batch_hull([Manifold.sphere(0.022, 10).translate([x-0.02, y+0.02, z+0.03]), Manifold.sphere(0.022, 10).translate([x+0.07, y+0.05, z+0.02])]), 'zwart')
    for x0, y0, x1, y1 in o.get('wisser', []):
        l = [(x0+(x1-x0)*t, y0+(y1-y0)*t) for t in np.linspace(0, 1, 7)]; q = [Manifold.sphere(0.009, 8).translate([x, y, L.z(x, y)+0.012]) for x, y in l]; m = som([Manifold.batch_hull([a, c]) for a, c in zip(q[:-1], q[1:])]); b.erbij(m, 'zwart', spiegel=False)
    if o.get('binnen', True) and GROF == 1: interieur(b, o, L)
    b.info.update({'l': round(zv-za, 3), 'b': o['b'], 'h': round(L.y(0, 0), 3), 'as': [[z, y, W-o.get('inzet', 0.13)] for z, y, r in o['assen']], 'band': o['band'], 'velg': o['velg'], 'voor': round(zv, 3), 'achter': round(za, 3), 'plaat': [[o['plaatv'], round(L.z(0, o['plaatv'])+0.006, 3)], [o['plaata'], round(L.z(0, o['plaata'], -1)-0.006, 3)]], 'oog': o['oog'], 'dak': [[z, round(L.y(0, z), 3)] for z in o.get('dak', [])]})
    if o.get('meer'): o['meer'](b, L, o)
    schrijf(b); return b

def stoel(z, y, x, br=0.5):
    B = lambda l, r: Manifold.batch_hull([Manifold.sphere(r, 10).translate(q) for q in l]); h = br/2-0.06
    zit = B([[x+i*h, y+j, z+k] for i in (-1, 1) for j, k in ((0, 0.24), (0.02, -0.2))], 0.07); rug = B([[x+i*h, y+j, z+k] for i in (-1, 1) for j, k in ((0.1, -0.24), (0.52, -0.38))], 0.055); hoofd = B([[x+i*0.08, y+j, z+k] for i in (-1, 1) for j, k in ((0.68, -0.41), (0.8, -0.43))], 0.04); return zit+rug+hoofd
def interieur(b, o, L):
    x, y, z = o['oog']; b.erbij((stoel(z-0.12, y-0.72, x))^L.op(0.06), 'binnen', glad=0.9)
    for q in o.get('bank', []): b.erbij(stoel(q, y-0.72, x)^L.op(0.06), 'binnen', glad=0.9)
    d0, d1 = o['dash']; b.erbij(Manifold.batch_hull([Manifold.sphere(0.06, 10).translate([i, yy, zz]) for i in (0, 0.95) for yy, zz in ((d1-0.02, d0), (d1-0.08, d0+0.5), (d1-0.4, d0+0.1), (d1-0.4, d0+0.5))])^L.op(0.055), 'binnen', glad=0.9)
    t = Manifold.revolve(CrossSection.circle(0.017, 8).translate([0.18, 0]), 28).rotate([-28, 0, 0]).translate([x, y-0.36, d0-0.1])+Manifold.batch_hull([Manifold.sphere(0.03, 8).translate([x, y-0.36, d0-0.1]), Manifold.sphere(0.03, 8).translate([x, y-0.5, d0+0.12])])+blok(0.34, 0.03, 0.02, x, y-0.36, d0-0.1); b.erbij(t, 'binnen', spiegel=False, glad=0.9)

MPV = dict(b=1.84, zij=[[-2.2, 0.3], [-2.27, 0.62], [-2.24, 1.0], [-2.0, 1.55], [-1.78, 1.63], [-0.3, 1.68], [0.28, 1.60], [1.25, 1.06], [1.92, 0.93], [2.2, 0.76], [2.28, 0.52], [2.22, 0.28], [2.02, 0.19], [-2.05, 0.2]], rz=[0.05, 0.25, 0.4, 0.2, 0.3, 1.5, 0.5, 0.3, 0.5, 0.15, 0.12, 0.08, 0.1, 0.1],
    front=[[-1.5, 0.1], [0.80, 0.15], [0.885, 0.34], [0.92, 0.66], [0.905, 0.96], [0.86, 1.06], [0.64, 1.68], [0.55, 1.9], [-1.5, 1.9]], rf=[0, 0.08, 0.2, 0.3, 0.12, 0.1, 0.3, 0.02, 0],
    plan=[[-1.5, -2.5], [0.8, -2.5], [0.88, -2.0], [0.925, -1.0], [0.925, 1.1], [0.88, 1.8], [0.72, 2.24], [0.4, 2.4], [-0.4, 2.4], [-1.5, 2.2]], rp=[0, 0.1, 0.6, 0.6, 0.6, 0.6, 0.3, 0.9, 0.9, 0], k1=0.07, k2=0.12, boegv=0.12, boega=0.1, kroon=0.05, richel=[(0.86, 0.035, 0.007), (0.45, 0.05, 0.006)],
    assen=[(1.38, 0.325, 0.372), (-1.36, 0.325, 0.372)], band=[0.325, 0.215], velg='sport', drempel=0.27,
    zijruit=[([[1.0, 1.065], [0.42, 1.455], [0.14, 1.535], [0.03, 1.545], [0.03, 1.05]], 0.03), ([[-0.06, 1.05], [-0.06, 1.55], [-0.95, 1.535], [-1.0, 1.06]], 0.03), ([[-1.09, 1.065], [-1.04, 1.53], [-1.45, 1.505], [-1.86, 1.16], [-1.86, 1.09]], 0.04)],
    ruit=[([[-0.1, 1.09], [0.74, 1.085], [0.60, 1.575], [-0.1, 1.60]], 0.05, 0.2, 2), ([[-0.1, 1.08], [0.68, 1.08], [0.58, 1.5], [-0.1, 1.53]], 0.05, -3, -1.3)],
    naadzij=[[[-0.015, 1.62], [-0.015, 0.3]], [[1.02, 1.05], [0.95, 0.75], [0.94, 0.3]], [[-1.045, 1.05], [-0.95, 0.72], [-0.93, 0.3]], [[0.94, 0.3], [-0.93, 0.3]], [[-1.62, 0.92], [-1.62, 0.78], [-1.78, 0.78], [-1.78, 0.92], [-1.62, 0.92]]],
    naadkop=[([[0, 0.735], [0.5, 0.735], [0.62, 0.74]], 1.9, 3), ([[0, 0.60], [0.62, 0.60], [0.68, 1.02], [0.72, 1.07]], -3, -1.6), ([[0, 0.38], [0.95, 0.42]], -3, -2.0)], naadboven=[([[0, 2.12], [0.45, 2.06], [0.68, 1.9], [0.79, 1.5], [0.80, 1.1]], 0.75, 1.3)],
    koplamp=[([[0.50, 0.70], [0.53, 0.80], [0.98, 0.90], [0.98, 0.76]], 0.03, 1.5, 3)], bollen=[(0.60, 0.765, 0.034), (0.72, 0.79, 0.034)], dagrij=[([[0.53, 0.708], [0.76, 0.755], [0.9, 0.785]], 0.014, 1.4, 3)],
    grille=[([[-0.1, 0.62], [-0.1, 0.73], [0.44, 0.735], [0.40, 0.63]], 0.02, 1.9, 3), ([[-0.1, 0.30], [-0.1, 0.46], [0.60, 0.46], [0.52, 0.31]], 0.03, 1.8, 3)], zwartkop=[], mist=[([[0.68, 0.40], [0.68, 0.45], [0.78, 0.46], [0.78, 0.41]], 0.02, 1.5, 3)],
    achterlicht=[([[0.60, 0.84], [0.58, 0.98], [1.0, 1.04], [1.0, 0.82]], 0.03, -3, -1.75)], wit=[([[0.64, 0.87], [0.64, 0.91], [0.76, 0.915], [0.76, 0.87]], 0.01, -3, -1.8)],
    greep=[(0.14, 0.93), (-0.82, 0.93)], spiegel=[(0.86, 1.06, 0.09, 0.15)], wisser=[(0.62, 1.115, 0.04, 1.16), (-0.06, 1.115, -0.6, 1.17)], plaatv=0.545, plaata=0.72, oog=[0.38, 1.26, 0.0], dash=(0.52, 1.08), bank=[-0.92], dak=[-0.15, -1.2])
# ---------- Wielen: om de x-as, straal 1 en breedte 1, zodat ze op elke wagen passen ----------
NW = 1
def draai(p, n=48):
    """Omwentelingsvorm om de x-as; p is (straal, x)."""
    return CrossSection([np.asarray(p if (np.array(p)[:, 0]*np.roll(np.array(p)[:, 1], -1)-np.roll(np.array(p)[:, 0], -1)*np.array(p)[:, 1]).sum() > 0 else p[::-1], float)]).revolve(n) if False else vlak(p).revolve(max(8, n//NW)).rotate([0, 90, 0])
def wiel(naam, soort):
    global GROF, NW; GROF = 1.0; NW = 3 if soort == 'laag' else 5 if soort == 'ver' else 1; b = Bouw(naam); r0 = 0.70 if soort != 'vracht' else 0.60
    band = draai([[r0, -0.42], [r0+0.05, -0.47], [0.84, -0.5], [0.93, -0.47], [0.985, -0.40], [1, -0.32], [1, 0.32], [0.985, 0.40], [0.93, 0.47], [0.84, 0.5], [r0+0.05, 0.47], [r0, 0.42]], 56); gr = Manifold()
    for x in () if soort in ('laag', 'ver') else (-0.2, 0, 0.2): gr += draai([[0.975, x-0.025], [1.05, x-0.025], [1.05, x+0.025], [0.975, x+0.025]], 56)
    if soort == 'vracht':
        for i in range(28): gr += Manifold.cube([0.24, 0.05, 0.05], True).translate([0.38, 0.99, 0]).rotate([i*360/28, 0, 0])+Manifold.cube([0.24, 0.05, 0.05], True).translate([-0.38, 0.99, 0]).rotate([(i+0.5)*360/28, 0, 0])
    b.erbij(band-gr, 'rubber', spiegel=False, glad=0.5)
    velg = draai([[r0+0.01, -0.44], [r0+0.035, -0.46], [r0+0.035, 0.44], [r0+0.01, 0.47], [r0-0.03, 0.46], [r0-0.05, 0.36], [r0-0.05, -0.44]], 56)
    if soort == 'ver': velg += draai([[0, 0.1], [r0-0.04, 0.1], [r0-0.04, 0.14], [0.2, 0.2], [0, 0.22]], 48)
    elif soort == 'laag':
        velg += draai([[0, 0.1], [r0-0.04, 0.1], [r0-0.04, 0.14], [0.2, 0.2], [0, 0.22]], 48)
        for i in range(5): velg -= buis(0.13, 1, n=6).translate([0, 0.42, 0]).rotate([i*72, 0, 0])
    elif soort == 'sport':
        s = Manifold()
        for i in range(5):
            for h in (-9, 9): s += Manifold.batch_hull([Manifold.sphere(0.045, 8).scale([1.3, 1, 1]).translate(q) for q in ([0.33, 0.14, 0.02], [0.30, 0.14, -0.02], [0.43, r0-0.06, 0.03], [0.30, r0-0.05, -0.03])]).rotate([i*72+h*1.0, 0, 0])
        velg += s+draai([[0, 0.2], [0.19, 0.2], [0.2, 0.36], [0.15, 0.40], [0, 0.41]], 28)
        for i in range(5): velg -= buis(0.028, 0.2, n=10).translate([0.4, 0.115, 0]).rotate([i*72+36, 0, 0])
        b.erbij(draai([[0, 0.40], [0.065, 0.40], [0.06, 0.425], [0, 0.43]], 20), 'zwart', spiegel=False)
    elif soort == 'staal':
        velg += draai([[0, 0.12], [0.24, 0.12], [0.30, 0.26], [0.46, 0.27], [0.55, 0.16], [r0-0.04, 0.12], [r0-0.04, 0.16], [0.56, 0.21], [0.47, 0.32], [0.29, 0.31], [0.23, 0.17], [0, 0.17]], 48)
        for i in range(12): velg -= buis(0.045, 1, n=12).translate([0, 0.52, 0]).rotate([i*30, 0, 0])
        velg += draai([[0, 0.15], [0.13, 0.15], [0.12, 0.34], [0, 0.36]], 24)
        for i in range(5): velg += buis(0.025, 0.06, n=6).translate([0.2, 0.18, 0]).rotate([i*72, 0, 0])
    else:
        velg += draai([[0, 0.0], [0.26, 0.0], [0.33, 0.10], [0.50, 0.02], [r0-0.04, 0.10], [r0-0.04, 0.16], [0.50, 0.08], [0.33, 0.17], [0.25, 0.08], [0, 0.08]], 48)
        for i in range(10): velg -= buis(0.055, 1, n=14).translate([0, 0.42, 0]).rotate([i*36, 0, 0])
        velg += draai([[0, 0.05], [0.19, 0.05], [0.185, 0.36], [0.15, 0.42], [0, 0.43]], 28); 
        for i in range(10): velg += buis(0.022, 0.16, n=6).translate([0.1, 0.27, 0]).rotate([i*36+18, 0, 0])
    b.erbij(velg, 'velg', spiegel=False, glad=0.6)
    if soort not in ('vracht', 'laag', 'ver'): b.erbij(draai([[0.12, 0.02], [r0-0.13, 0.02], [r0-0.13, -0.05], [0.12, -0.05]], 40), 'chroom', spiegel=False); b.erbij(Manifold.batch_hull([buis(0.05, 0.3, n=8).translate([0.0, 0.42*math.cos(a), 0.42*math.sin(a)]) for a in (0.2, 0.9)]), 'zwart', spiegel=False)
    b.erbij(draai([[0, -0.35], [r0-0.05, -0.35], [r0-0.05, -0.3], [0, -0.3]], 40), 'zwart', spiegel=False)
    b.info.update(dict(l=2, b=1, h=2, voor=1, achter=-1, band=[1, 1], velg=naam, plaat=[], oog=[0, 0, 0], dak=[], **{'as': []})); schrijf(b)
WIELEN = {'wiellaag': 'laag', 'wielver': 'ver', 'wielsport': 'sport', 'wielstaal': 'staal', 'wielvracht': 'vracht'}
ADD = __import__('manifold3d').OpType.Add
def optel(l): return Manifold.batch_boolean([q for q in l if not q.is_empty()], ADD)
def lichtbalk(b, y, z, br, diep=0.30, h=0.115, rand=0.02):
    """Een vlakke balk met blauwe kappen en losse lampjes erin. Halve balk; de andere kant volgt vanzelf."""
    x1 = br/2; b.erbij(blok(br*0.94, 0.035, diep*0.92, 0, y+0.02, z, 0.012)^Manifold.cube([3, 9, 30], True).translate([1.5, 0, 0]), 'zwart'); kap = Manifold.batch_hull([Manifold.sphere(0.03, 12).translate([x, y+0.03+j*(h-0.06)+0.02, z+k*(diep/2-0.03)*(1-0.12*(x > x1*0.6))]) for x in (x1*0.24, x1*0.72, x1-0.04) for j in (0, 1) for k in (-1, 1)]); b.erbij(kap, 'blauw', glad=0.9)
    b.erbij(blok(x1*0.46, h*0.82, diep*0.86, 0, y+0.02+h*0.45, z, 0.015)^Manifold.cube([3, 9, 30], True).translate([1.5, 0, 0]), 'zwart')
    for i in range(4): b.erbij(optel([blok(x1*0.15, h*0.36, 0.012, x1*(0.34+0.17*i), y+0.02+h*0.45, z+k*(diep/2-0.045)) for k in (-1, 1)]), 'chroom')
def poot(b, y, z, br):
    b.erbij(blok(0.05, 0.05, 0.12, br/2*0.8, y, z, 0.01), 'zwart')
def flitser(b, x, y, z, br=0.13, h=0.035): b.erbij(blok(br, h, 0.03, x, y, z, 0.01), 'blauw', glad=0.9)
def antenne(b, x, y, z, h=0.45): b.erbij(buis(0.004, h, 'y', 6).translate([x, y+h/2, z])+buis(0.02, 0.03, 'y', 12).translate([x, y+0.012, z]), 'zwart', spiegel=False)
def mpv_dienst(b, L, o): z = -0.42; y = L.y(0.3, z); poot(b, y+0.02, z, 1.2); lichtbalk(b, y+0.04, z, 1.26); flitser(b, 0.3, 0.665, L.z(0.3, 0.665)-0.012); antenne(b, 0, L.y(0, -1.55), -1.55)
def suv_dienst(b, L, o): z = -0.35; y = L.y(0.3, z); poot(b, y+0.02, z, 1.3); lichtbalk(b, y+0.04, z, 1.32); flitser(b, 0.3, 0.86, L.z(0.3, 0.86)-0.012); antenne(b, 0, L.y(0, -1.7), -1.7); b.erbij(blok(0.045, 0.035, 2.0, 0.6, L.y(0.6, -0.8)+0.035, -0.8, 0.012), 'alu')
def bus_dienst(b, L, o): z = 0.42; y = L.y(0.3, z); poot(b, y+0.02, z, 1.4); lichtbalk(b, y+0.04, z, 1.42); y2 = L.y(0.3, -2.1); lichtbalk(b, y2+0.02, -2.1, 1.3, 0.2); flitser(b, 0.3, 0.76, L.z(0.3, 0.76)-0.012); antenne(b, 0, L.y(0, -1.0), -1.0)
def ambu_dienst(b, L, o):
    y = L.y(0.3, 0.92); lichtbalk(b, y+0.02, 0.92, 1.72, 0.34, 0.14); y2 = L.y(0.3, -2.75); lichtbalk(b, y2+0.02, -2.75, 1.6, 0.24, 0.12); flitser(b, 0.36, 0.86, L.z(0.36, 0.86)-0.012); y3 = L.y(0.2, -0.9)
    b.erbij(blok(0.86, 0.2, 1.1, 0, y3+0.08, -0.9, 0.06)^Manifold.cube([3, 9, 30], True).translate([1.5, 0, 0]), 'lak2', glad=0.8); b.erbij(optel([blok(0.7, 0.01, 0.03, 0, y3+0.18, -1.25+i*0.08) for i in range(9)])^Manifold.cube([3, 9, 30], True).translate([1.5, 0, 0]), 'zwart'); antenne(b, 0.4, y3, 0.1, 0.5)
    b.erbij(blok(1.7, 0.05, 0.28, 0, 0.36, -3.08, 0.02)^Manifold.cube([3, 9, 30], True).translate([1.5, 0, 0]), 'alu')
    for z in (-2.2, -0.6): x = L.x(2.28, z); b.erbij(blok(0.02, 0.05, 0.16, x+0.004, 2.28, z, 0.008), 'blauw')
def gewoon(b, L, o): pass

SUV = {**MPV, **dict(b=1.92, zij=[[-2.3, 0.42], [-2.36, 0.8], [-2.33, 1.15], [-2.1, 1.66], [-1.9, 1.76], [-0.3, 1.80], [0.22, 1.74], [1.12, 1.22], [2.02, 1.11], [2.28, 0.95], [2.34, 0.66], [2.28, 0.40], [2.08, 0.27], [-2.1, 0.30]],
    front=[[-1.5, 0.15], [0.84, 0.24], [0.93, 0.44], [0.96, 0.8], [0.945, 1.08], [0.90, 1.2], [0.70, 1.82], [0.6, 2.05], [-1.5, 2.05]], plan=[[-1.5, -2.6], [0.84, -2.6], [0.92, -2.05], [0.965, -1.1], [0.965, 1.2], [0.92, 1.9], [0.78, 2.3], [0.42, 2.46], [-0.42, 2.46], [-1.5, 2.3]], richel=[(1.0, 0.035, 0.008), (0.56, 0.05, 0.007)],
    assen=[(1.44, 0.375, 0.425), (-1.42, 0.375, 0.425)], band=[0.375, 0.245], drempel=0.44, flapy=0.42, flap=0.055,
    zijruit=[([[0.88, 1.23], [0.36, 1.57], [0.10, 1.655], [0.0, 1.665], [0.0, 1.2]], 0.03), ([[-0.09, 1.2], [-0.09, 1.67], [-0.98, 1.655], [-1.02, 1.21]], 0.03), ([[-1.12, 1.215], [-1.08, 1.65], [-1.5, 1.62], [-1.95, 1.32], [-1.95, 1.24]], 0.04)],
    ruit=[([[-0.1, 1.25], [0.78, 1.245], [0.64, 1.69], [-0.1, 1.715]], 0.05, 0.2, 2), ([[-0.1, 1.23], [0.72, 1.23], [0.62, 1.62], [-0.1, 1.65]], 0.05, -3, -1.4)],
    naadzij=[[[-0.045, 1.74], [-0.045, 0.45]], [[0.92, 1.2], [0.92, 0.9], [0.9, 0.45]], [[-1.07, 1.2], [-0.95, 0.82], [-0.93, 0.45]], [[0.9, 0.45], [-0.93, 0.45]], [[-1.66, 1.07], [-1.66, 0.93], [-1.82, 0.93], [-1.82, 1.07], [-1.66, 1.07]]],
    naadkop=[([[0, 0.94], [0.56, 0.94], [0.68, 0.95]], 1.9, 3), ([[0, 0.72], [0.66, 0.72], [0.72, 1.16], [0.76, 1.22]], -3, -1.6), ([[0, 0.52], [0.98, 0.56]], -3, -2.0)], naadboven=[([[0, 2.2], [0.5, 2.14], [0.74, 1.95], [0.84, 1.5], [0.85, 1.05]], 0.9, 1.5)],
    koplamp=[([[0.52, 0.88], [0.52, 1.0], [1.05, 1.07], [1.05, 0.93]], 0.03, 1.55, 3)], bollen=[(0.62, 0.94, 0.036), (0.75, 0.955, 0.036)], dagrij=[([[0.54, 0.888], [0.78, 0.905], [0.94, 0.93]], 0.014, 1.4, 3)],
    grille=[([[-0.1, 0.70], [-0.1, 0.93], [0.47, 0.93], [0.42, 0.72]], 0.02, 1.9, 3), ([[-0.1, 0.42], [-0.1, 0.56], [0.62, 0.56], [0.54, 0.43]], 0.03, 1.8, 3)], lijst='chroom', mist=[([[0.70, 0.54], [0.70, 0.59], [0.82, 0.60], [0.82, 0.55]], 0.02, 1.5, 3)],
    achterlicht=[([[0.62, 0.98], [0.60, 1.13], [1.05, 1.17], [1.05, 0.96]], 0.03, -3, -1.85)], wit=[([[0.66, 1.0], [0.66, 1.04], [0.78, 1.045], [0.78, 1.0]], 0.01, -3, -1.8)], greep=[(0.1, 1.08), (-0.86, 1.08)], spiegel=[(0.76, 1.22, 0.1, 0.16)], wisser=[(0.62, 1.275, 0.04, 1.32), (-0.06, 1.275, -0.6, 1.33)], plaatv=0.63, plaata=0.86, oog=[0.39, 1.42, -0.08], dash=(0.42, 1.24), bank=[-0.98], dak=[-0.15, -1.3], meer=suv_dienst)}
HATCH = {**MPV, **dict(b=1.78, zij=[[-1.98, 0.28], [-2.05, 0.6], [-2.02, 0.92], [-1.78, 1.32], [-1.5, 1.44], [-0.35, 1.485], [0.12, 1.44], [1.08, 0.97], [1.82, 0.83], [2.06, 0.67], [2.12, 0.47], [2.06, 0.26], [1.88, 0.18], [-1.86, 0.19]],
    front=[[-1.5, 0.08], [0.78, 0.14], [0.86, 0.32], [0.89, 0.62], [0.875, 0.88], [0.83, 0.97], [0.60, 1.5], [0.5, 1.7], [-1.5, 1.7]], plan=[[-1.5, -2.3], [0.76, -2.3], [0.85, -1.8], [0.895, -0.9], [0.895, 1.0], [0.85, 1.65], [0.70, 2.08], [0.4, 2.24], [-0.4, 2.24], [-1.5, 2.1]], richel=[(0.79, 0.03, 0.007), (0.42, 0.05, 0.006)],
    assen=[(1.28, 0.31, 0.355), (-1.28, 0.31, 0.355)], band=[0.31, 0.2], velg='sport', drempel=0.25, flapy=0.28,
    zijruit=[([[0.86, 0.98], [0.32, 1.30], [0.06, 1.365], [-0.04, 1.375], [-0.04, 0.965]], 0.03), ([[-0.12, 0.965], [-0.12, 1.38], [-0.86, 1.36], [-1.16, 1.24], [-1.34, 1.02], [-1.34, 0.985]], 0.04)],
    ruit=[([[-0.1, 1.0], [0.70, 0.995], [0.56, 1.39], [-0.1, 1.415]], 0.05, 0.1, 2), ([[-0.1, 1.0], [0.62, 1.0], [0.52, 1.30], [-0.1, 1.33]], 0.05, -3, -1.15)],
    naadzij=[[[-0.08, 1.44], [-0.08, 0.28]], [[0.88, 0.96], [0.82, 0.68], [0.81, 0.28]], [[-1.05, 0.95], [-0.88, 0.66], [-0.86, 0.28]], [[0.81, 0.28], [-0.86, 0.28]], [[-1.42, 0.85], [-1.42, 0.72], [-1.56, 0.72], [-1.56, 0.85], [-1.42, 0.85]]],
    naadkop=[([[0, 0.665], [0.5, 0.665], [0.6, 0.67]], 1.8, 3), ([[0, 0.52], [0.60, 0.52], [0.66, 0.94], [0.68, 0.98]], -3, -1.5), ([[0, 0.34], [0.95, 0.38]], -3, -1.8)], naadboven=[([[0, 1.98], [0.42, 1.93], [0.64, 1.78], [0.75, 1.4], [0.76, 0.98]], 0.65, 1.2)],
    koplamp=[([[0.48, 0.63], [0.50, 0.725], [0.96, 0.81], [0.96, 0.68]], 0.03, 1.4, 3)], bollen=[(0.58, 0.69, 0.032), (0.69, 0.71, 0.032)], dagrij=[([[0.51, 0.638], [0.72, 0.675], [0.86, 0.705]], 0.013, 1.3, 3)],
    grille=[([[-0.1, 0.56], [-0.1, 0.65], [0.42, 0.655], [0.38, 0.57]], 0.02, 1.8, 3), ([[-0.1, 0.27], [-0.1, 0.42], [0.56, 0.42], [0.48, 0.28]], 0.03, 1.7, 3)], mist=[],
    achterlicht=[([[0.56, 0.74], [0.54, 0.88], [0.96, 0.95], [0.96, 0.73]], 0.03, -3, -1.55)], wit=[([[0.60, 0.77], [0.60, 0.81], [0.70, 0.815], [0.70, 0.77]], 0.01, -3, -1.5)], greep=[(0.06, 0.85), (-0.78, 0.85)], spiegel=[(0.74, 0.975, 0.085, 0.14)], wisser=[(0.58, 1.03, 0.04, 1.07), (-0.06, 1.03, -0.56, 1.08)], plaatv=0.49, plaata=0.63, oog=[0.36, 1.13, -0.12], dash=(0.36, 0.99), bank=[-0.86], dak=[-0.2], meer=gewoon)}
BUS = {**MPV, **dict(b=1.94, zij=[[-2.48, 0.32], [-2.53, 0.8], [-2.52, 1.2], [-2.40, 1.9], [-2.24, 1.97], [0.62, 2.0], [1.04, 1.93], [1.74, 1.23], [2.28, 1.07], [2.48, 0.90], [2.55, 0.62], [2.50, 0.32], [2.34, 0.21], [-2.38, 0.23]], rz=[0.05, 0.3, 0.6, 0.1, 0.2, 0.8, 0.35, 0.2, 0.3, 0.12, 0.1, 0.08, 0.1, 0.1],
    front=[[-1.5, 0.1], [0.86, 0.17], [0.94, 0.36], [0.97, 0.8], [0.965, 1.1], [0.935, 1.24], [0.80, 1.95], [0.74, 2.3], [-1.5, 2.3]], plan=[[-1.5, -2.75], [0.90, -2.75], [0.955, -2.2], [0.975, -1.2], [0.975, 1.4], [0.94, 2.0], [0.80, 2.46], [0.42, 2.66], [-0.42, 2.66], [-1.5, 2.5]], k1=0.09, k2=0.1, boega=0.03, richel=[(1.02, 0.03, 0.008), (0.5, 0.05, 0.006)],
    assen=[(1.62, 0.345, 0.395), (-1.55, 0.345, 0.395)], band=[0.345, 0.225], velg='staal', drempel=0.32, flapy=0.32,
    zijruit=[([[1.44, 1.25], [0.98, 1.70], [0.78, 1.80], [0.33, 1.81], [0.33, 1.23]], 0.03), ([[0.20, 1.24], [0.20, 1.82], [-1.0, 1.82], [-1.0, 1.24]], 0.04), ([[-1.12, 1.24], [-1.12, 1.82], [-2.22, 1.81], [-2.28, 1.26]], 0.04)],
    ruit=[([[-0.1, 1.27], [0.82, 1.265], [0.72, 1.86], [-0.1, 1.885]], 0.05, 0.7, 2.4), ([[0.05, 1.24], [0.78, 1.24], [0.72, 1.78], [0.05, 1.79]], 0.04, -3, -2.0)],
    naadzij=[[[0.265, 1.93], [0.265, 0.36]], [[1.5, 1.22], [1.2, 0.92], [1.17, 0.36]], [[-1.06, 1.93], [-1.06, 0.36]], [[1.17, 0.36], [-1.06, 0.36]], [[-1.06, 1.08], [-2.35, 1.08]], [[0.1, 0.62], [0.1, 0.48], [-0.06, 0.48], [-0.06, 0.62], [0.1, 0.62]]],
    naadkop=[([[0, 0.875], [0.5, 0.875], [0.62, 0.88]], 2.1, 3), ([[0, 0.5], [0.80, 0.5], [0.85, 1.2], [0.80, 1.88], [0, 1.9]], -3, -2.0), ([[0.0, 0.5], [0.0, 1.9]], -3, -2.0)], naadboven=[([[0, 2.42], [0.48, 2.36], [0.74, 2.2], [0.85, 1.9], [0.86, 1.62]], 0.9, 1.5)],
    koplamp=[([[0.50, 0.80], [0.52, 0.96], [1.05, 1.03], [1.05, 0.86]], 0.03, 1.85, 3)], bollen=[(0.62, 0.885, 0.042), (0.77, 0.905, 0.042)], dagrij=[([[0.53, 0.81], [0.78, 0.835], [0.96, 0.865]], 0.014, 1.7, 3)],
    grille=[([[-0.1, 0.70], [-0.1, 0.865], [0.45, 0.87], [0.42, 0.71]], 0.02, 2.1, 3), ([[-0.1, 0.33], [-0.1, 0.50], [0.66, 0.50], [0.58, 0.34]], 0.03, 2.0, 3)], mist=[([[0.74, 0.43], [0.74, 0.49], [0.85, 0.50], [0.85, 0.44]], 0.02, 1.8, 3)],
    achterlicht=[([[0.86, 0.90], [0.86, 1.34], [1.05, 1.34], [1.05, 0.90]], 0.03, -3, -2.36)], wit=[([[0.89, 0.93], [0.89, 1.0], [0.94, 1.0], [0.94, 0.93]], 0.01, -3, -2.2)], greep=[(0.42, 1.12), (0.05, 1.12)], spiegel=[(1.24, 1.24, 0.2, 0.17)], wisser=[(0.66, 1.30, 0.04, 1.36), (-0.06, 1.30, -0.66, 1.38)], plaatv=0.585, plaata=0.8, oog=[0.42, 1.52, 0.72], dash=(1.2, 1.24), bank=[-0.35, -1.25], dak=[-0.6], meer=bus_dienst)}
BESTEL = {**BUS, **dict(zijruit=BUS['zijruit'][:1], ruit=BUS['ruit'][:1], meer=gewoon, bank=[], cel=0.014)}
AMBU = {**BUS, **dict(b=2.06, cel=0.0145, zij=[[-2.98, 0.38], [-3.03, 0.9], [-3.02, 1.4], [-2.94, 2.52], [-2.78, 2.64], [0.95, 2.70], [1.42, 2.56], [2.10, 1.42], [2.74, 1.21], [2.96, 1.02], [3.04, 0.70], [2.99, 0.38], [2.82, 0.25], [-2.88, 0.28]], rz=[0.05, 0.3, 0.6, 0.12, 0.25, 0.7, 0.4, 0.2, 0.3, 0.12, 0.1, 0.08, 0.1, 0.1],
    front=[[-1.5, 0.12], [0.92, 0.2], [1.0, 0.4], [1.03, 0.85], [1.03, 1.25], [1.01, 1.45], [0.93, 2.6], [0.9, 3.0], [-1.5, 3.0]], plan=[[-1.5, -3.25], [0.96, -3.25], [1.02, -2.7], [1.035, -1.5], [1.035, 1.6], [1.0, 2.4], [0.86, 2.94], [0.45, 3.16], [-0.45, 3.16], [-1.5, 3.0]], richel=[(0.8, 0.05, 0.008)],
    assen=[(1.98, 0.37, 0.42), (-1.72, 0.37, 0.42)], band=[0.37, 0.24], drempel=0.38, flapy=0.38,
    zijruit=[([[1.84, 1.44], [1.34, 2.14], [1.18, 2.22], [0.72, 2.22], [0.72, 1.42]], 0.04), ([[-0.05, 1.6], [-0.05, 2.12], [-0.95, 2.12], [-0.95, 1.6]], 0.05)],
    ruit=[([[-0.1, 1.46], [0.88, 1.455], [0.79, 2.44], [-0.1, 2.47]], 0.06, 0.9, 3), ([[0.10, 1.55], [0.80, 1.55], [0.76, 2.26], [0.10, 2.27]], 0.05, -4, -2.4)],
    naadzij=[[[0.62, 2.5], [0.62, 0.42]], [[1.92, 1.42], [1.56, 1.05], [1.52, 0.42]], [[-1.12, 2.5], [-1.12, 0.42]], [[1.52, 0.42], [-1.12, 0.42]], [[-1.12, 1.34], [-2.85, 1.34]], [[-2.62, 2.42], [-2.62, 1.5]]],
    naadkop=[([[0, 1.0], [0.52, 1.0], [0.66, 1.005]], 2.4, 4), ([[0, 0.55], [0.88, 0.55], [0.92, 1.4], [0.86, 2.45], [0, 2.48]], -4, -2.5), ([[0.0, 0.55], [0.0, 2.48]], -4, -2.5)], naadboven=[([[0, 2.9], [0.5, 2.83], [0.78, 2.66], [0.90, 2.3], [0.91, 1.98]], 1.05, 1.6)],
    koplamp=[([[0.54, 0.89], [0.55, 1.08], [1.1, 1.16], [1.1, 0.95]], 0.03, 2.3, 4)], bollen=[(0.67, 0.99, 0.048), (0.83, 1.01, 0.048)], dagrij=[([[0.57, 0.90], [0.84, 0.925], [1.02, 0.955]], 0.015, 2.1, 4)],
    grille=[([[-0.1, 0.76], [-0.1, 0.985], [0.49, 0.99], [0.45, 0.78]], 0.02, 2.5, 4), ([[-0.1, 0.38], [-0.1, 0.55], [0.70, 0.55], [0.62, 0.39]], 0.03, 2.4, 4)], mist=[([[0.78, 0.48], [0.78, 0.55], [0.90, 0.56], [0.90, 0.49]], 0.02, 2.2, 4)],
    achterlicht=[([[0.94, 0.92], [0.94, 1.45], [1.15, 1.45], [1.15, 0.92]], 0.03, -4, -2.86), ([[0.94, 2.3], [0.94, 2.5], [1.15, 2.5], [1.15, 2.3]], 0.03, -4, -2.86)], wit=[([[0.97, 0.95], [0.97, 1.03], [1.02, 1.03], [1.02, 0.95]], 0.01, -4, -2.7)], greep=[(0.78, 1.28), (0.44, 1.28)], spiegel=[(1.62, 1.46, 0.26, 0.2)], wisser=[(0.70, 1.5, 0.04, 1.58), (-0.06, 1.5, -0.7, 1.6)], plaatv=0.65, plaata=0.86, oog=[0.46, 1.78, 1.02], dash=(1.56, 1.46), bank=[], dak=[-0.9], meer=ambu_dienst)}
HALF = Manifold.cube([3, 12, 40], True).translate([1.5, 0, 0])
def rolluik(b, W, z0, z1, y0, y1):
    "Aluminium rolluik: smalle latten, een lijst eromheen en een stang onderaan."
    n = int((y1-y0)/0.062); p = [[W-0.09, y0], [W-0.09, y1]]
    for i in range(n, 0, -1): a = y0+(y1-y0)*i/n; h = (y1-y0)/n; p += [[W-0.050, a-h*0.06], [W-0.042, a-h*0.3], [W-0.042, a-h*0.75], [W-0.052, a-h*0.94]]
    b.erbij(prisma_z(p, z0+0.01, z1-0.01), 'rolluik', glad=0.75); lijst = prisma_x([[z0-0.035, y0-0.035], [z1+0.035, y0-0.035], [z1+0.035, y1+0.035], [z0-0.035, y1+0.035]], W-0.03, W+0.008)-prisma_x([[z0, y0], [z1, y0], [z1, y1], [z0, y1]], W-0.1, W+0.1); b.erbij(lijst, 'alu'); b.erbij(blok(0.03, 0.028, (z1-z0)*0.72, W-0.012, y0+0.06, (z0+z1)/2, 0.01), 'zwart')
def ladder(b, x, y, z, br, l, n, stof='alu', kantel=0.0, h=0.075):
    m = optel([blok(0.035, h, l, s*br/2, 0, 0) for s in (-1, 1)]+[buis(0.014, br, 'x', 8).translate([0, 0, -l/2+(i+0.5)*l/n]) for i in range(n)]); b.erbij(m.rotate([math.degrees(kantel), 0, 0]).translate([x, y, z]), stof, spiegel=False)
def onderkant(b, o, z0, z1, W):
    b.erbij(blok(0.9, 0.24, z1-z0+0.4, 0, 0.72, (z0+z1)/2+0.2)^HALF, 'zwart')
    for z, y, r in o['achteras']: b.erbij(buis(0.09, 1.9, 'x', 14).translate([0, y, z])^HALF, 'zwart')
def bak(b, o, z0, z1, y0, y1, W, luiken, r=0.045, dicht=False):
    m = blok(2*W, y1-y0, z1-z0, 0, (y0+y1)/2, (z0+z1)/2, r); kast = optel([buis(ar, 2.2, 'x', 44).translate([W-0.5+1.1, y, z]) for z, y, ar in o['achteras']]); gat = optel([prisma_x([[a, c], [d, c], [d, e], [a, e]], W-0.09, W+0.2) for a, d, c, e in luiken]) if luiken else Manifold()
    b.erbij((((m-kast-gat)^HALF)).refine_to_length(0.22), 'lak', glad=0.7)
    for a, d, c, e in luiken: rolluik(b, W, a, d, c, e)
    for z, y, ar in o['achteras']: b.erbij((buis(ar+0.03, 0.06, 'x', 44)-buis(ar-0.012, 0.2, 'x', 44)).translate([W-0.018, y, z])^blok(9, 9, 9, 0, y+4.4, z), 'zwart'); b.erbij(((buis(ar, 0.5, 'x', 36)-buis(ar-0.015, 0.6, 'x', 36)).translate([W-0.27, y, z]))^blok(9, 9, 9, 0, y+4.4, z), 'zwart'); b.erbij(blok(0.42, 0.3, 0.012, W-0.25, y-0.02, z-ar-0.05), 'zwart')
def achterop(b, z0, y0, y1, W, luik=True):
    if luik: 
        n = int((y1-y0-0.75)/0.062); a0, a1 = y0+0.45, y1-0.3; p = [[a0, z0+0.03], [a1, z0+0.03]]
        for i in range(n, 0, -1): a = a0+(a1-a0)*i/n; h = (a1-a0)/n; p += [[a-h*0.06, z0-0.006], [a-h*0.3, z0-0.014], [a-h*0.75, z0-0.014], [a-h*0.94, z0-0.004]]
        b.erbij(vlak(p).extrude(0.72).transform(np.array([[0, 0, 1, 0], [1, 0, 0, 0], [0, 1, 0, 0]], float)), 'rolluik', glad=0.75); b.erbij((blok(1.52, a1-a0+0.08, 0.03, 0, (a0+a1)/2, z0-0.004)-blok(1.44, a1-a0, 0.2, 0, (a0+a1)/2, z0))^HALF, 'alu')
    for i, (y, h, st) in enumerate([(y0+0.24, 0.30, 'achterlicht'), (y0+0.47, 0.11, 'oranje')]): b.erbij(blok(0.13, h, 0.05, W-0.12, y, z0-0.015, 0.015), st)
    b.erbij(blok(2*W-0.1, 0.14, 0.12, 0, y0-0.12, z0+0.02, 0.02)^HALF, 'zwart'); b.erbij(blok(0.5, 0.03, 0.3, 0.75, y0-0.02, z0-0.12, 0.01), 'alu')
def vracht_licht(b, W, z0, z1, y):
    for z in np.arange(z0+0.3, z1, 1.35): b.erbij(blok(0.02, 0.045, 0.11, W+0.006, y, z, 0.008), 'oranje')
def cabinewerk(b, L, o):
    y = L.y(0.3, 3.3); lichtbalk(b, y+0.01, 3.34, 2.0, 0.34, 0.15); flitser(b, 0.62, 1.42, L.z(0.62, 1.42)-0.006, 0.15, 0.045); antenne(b, 0.7, L.y(0.7, 2.4), 2.4, 0.6)
    for s in (0.35,): b.erbij(buis(0.045, 0.5, 'z', 14, 0.075).translate([s, y+0.06, 3.0]), 'chroom')
    # treden, grepen, bumper, ruitenlijst
    for z in o['tree']: b.erbij(blok(0.3, 0.04, 0.55, 1.08, 0.50, z, 0.012)+blok(0.3, 0.04, 0.5, 1.05, 0.80, z, 0.012), 'alu')
    for z in o['stang']: x = L.x(1.6, z); b.erbij(Manifold.batch_hull([Manifold.sphere(0.017, 8).translate([x+0.05, y_, z]) for y_ in (1.15, 2.1)])+optel([Manifold.batch_hull([Manifold.sphere(0.014, 8).translate([x+0.05, y_, z]), Manifold.sphere(0.014, 8).translate([x-0.03, y_, z])]) for y_ in (1.18, 2.07)]), 'chroom')
    b.erbij(blok(2.36, 0.05, 0.16, 0, 1.70, L.z(0, 1.70)-0.05, 0.02)^HALF, 'zwart'); b.erbij(blok(2.2, 0.09, 0.22, 0, L.y(0, 3.86)+0.02, 3.92, 0.03)^HALF, 'zwart')
CABINE = dict(b=2.48, cel=0.0165, zij=[[0.95, 0.55], [0.95, 2.95], [1.08, 3.06], [3.5, 3.07], [3.84, 2.94], [4.02, 1.70], [4.07, 1.30], [4.08, 0.46], [3.96, 0.38], [1.1, 0.42]], rz=[0.02, 0.05, 0.08, 0.35, 0.16, 0.4, 0.3, 0.06, 0.05, 0.03],
    front=[[-2, 0.2], [1.16, 0.3], [1.235, 0.5], [1.245, 1.5], [1.24, 1.7], [1.18, 3.0], [1.12, 3.4], [-2, 3.4]], rf=[0, 0.05, 0.3, 0.4, 0.3, 0.1, 0.02, 0], plan=[[-2, 0.6], [1.245, 0.6], [1.245, 3.55], [1.12, 4.02], [0.7, 4.2], [-0.7, 4.2], [-2, 4.1]], rp=[0, 0.02, 0.4, 0.25, 0.9, 0.9, 0], k1=0.1, k2=0.1, boegv=0.035, boega=0.0, kroon=0.015, richel=[(1.62, 0.02, 0.012)],
    assen=[(2.62, 0.5, 0.6)], band=[0.5, 0.32], velg='vracht', drempel=0.62, flapy=0.55, flap=0.06, inzet=0.17, naad=0.012,
    zijruit=[([[3.80, 1.76], [3.70, 2.62], [3.62, 2.70], [2.98, 2.70], [2.98, 1.76]], 0.05), ([[2.12, 1.76], [2.12, 2.70], [1.22, 2.70], [1.22, 1.76]], 0.06)],
    ruit=[([[-0.1, 1.74], [1.13, 1.74], [1.08, 2.80], [-0.1, 2.83]], 0.07, 3.3, 5)],
    naadzij=[[[2.86, 2.95], [2.86, 1.2]], [[3.88, 1.66], [3.90, 0.66]], [[2.24, 2.95], [2.24, 1.2]], [[1.1, 2.95], [1.1, 0.6]], [[2.86, 2.95], [3.72, 2.95]], [[2.24, 2.95], [1.1, 2.95]]],
    naadkop=[([[0, 1.62], [1.3, 1.62]], 3.5, 5), ([[0, 0.98], [1.3, 0.98]], 3.5, 5)], naadboven=[], koplamp=[([[0.68, 0.66], [0.66, 0.88], [1.35, 0.90], [1.35, 0.68]], 0.03, 3.6, 5)], bollen=[(0.80, 0.77, 0.062), (0.98, 0.775, 0.062)], dagrij=[([[0.70, 0.672], [1.2, 0.69]], 0.018, 3.4, 5)],
    grille=[([[-0.1, 1.10], [-0.1, 1.54], [0.92, 1.54], [0.86, 1.10]], 0.03, 3.6, 5), ([[-0.1, 0.50], [-0.1, 0.60], [0.60, 0.60], [0.56, 0.50]], 0.02, 3.6, 5)], lijst='chroom', mist=[([[0.72, 0.52], [0.72, 0.60], [0.92, 0.60], [0.92, 0.52]], 0.02, 3.6, 5)], achterlicht=[], wit=[], greep=[(2.98, 1.56), (1.24, 1.56)], spiegel=[(3.90, 1.95, 0.52, 0.2)], wisser=[(0.85, 1.80, 0.1, 1.90), (-0.05, 1.80, -0.8, 1.92)], plaatv=0.80, plaata=0.7, oog=[0.62, 2.16, 2.98], dash=(3.4, 1.72), bank=[1.55], dak=[], tree=(3.4, 1.62), stang=(2.94, 2.18))
def spuit(b, L, o):
    W = 1.25; cabinewerk(b, L, o); Z0, Z1 = -4.05, 0.86; onderkant(b, o, Z0, Z1, W); bak(b, o, Z0, Z1, 0.66, 3.05, W, [(-0.92, 0.70, 0.92, 2.42), (-2.62, -1.06, 1.42, 2.42), (-3.88, -2.76, 0.92, 2.42)]); achterop(b, Z0, 0.80, 3.05, W); vracht_licht(b, W, Z0, Z1, 0.74)
    b.erbij((blok(2.42, 0.10, 4.7, 0, 3.09, (Z0+Z1)/2)-blok(2.34, 0.2, 4.62, 0, 3.13, (Z0+Z1)/2))^HALF, 'alu'); ladder(b, 0.62, 3.26, -1.5, 0.42, 4.6, 15); ladder(b, 0.62, 3.34, -1.7, 0.36, 4.2, 14); b.erbij(blok(0.62, 0.3, 2.4, -0.72, 3.2, -1.2, 0.03), 'alu', spiegel=False); b.erbij(blok(0.5, 0.2, 1.1, -0.72, 3.17, -3.0, 0.03), 'zwart', spiegel=False)
    for z in (0.55, -3.6): b.erbij(blok(0.05, 0.13, 0.34, W-0.01, 2.72, z, 0.02), 'chroom')
    for q in (-3.88,): b.erbij(blok(0.26, 0.15, 0.24, 1.02, 3.17, q, 0.04), 'blauw', glad=0.9)
    b.erbij(buis(0.09, 0.3, 'y', 18).translate([0, 3.25, 0.3])+Manifold.batch_hull([Manifold.sphere(0.07, 12).translate([0, 3.42, 0.3]), Manifold.sphere(0.05, 12).translate([0, 3.62, 1.05])]), 'chroom', spiegel=False)
    ladder(b, 0.92, 1.85, Z0-0.07, 0.34, 2.2, 8, kantel=math.pi/2, h=0.04)
    b.info.update(l=8.15, achter=Z0, h=3.1, **{'as': [[2.62, 0.5, 1.08], [-1.84, 0.5, 1.05]]}); b.info['plaat'][1] = [0.70, Z0-0.05]
def hoog(b, L, o):
    W = 1.25; cabinewerk(b, L, o); Z0, Z1 = -5.0, 0.86; onderkant(b, o, Z0, Z1, W); bak(b, o, Z0, Z1, 0.66, 1.52, W, [(-1.0, 0.68, 0.86, 1.36)]); achterop(b, Z0, 0.80, 1.5, W, False); vracht_licht(b, W, Z0, Z1, 0.74)
    b.erbij(blok(2.44, 0.03, 5.8, 0, 1.54, (Z0+Z1)/2)^HALF, 'alu'); b.erbij(buis(0.72, 0.34, 'y', 40).translate([0, 1.72, -3.4])^HALF, 'zwart'); b.erbij(blok(1.3, 0.75, 1.5, 0, 2.2, -3.5, 0.08)^HALF, 'lak2', glad=0.8); b.erbij(blok(0.34, 0.62, 0.7, 0.86, 2.3, -3.2, 0.06), 'zwart', glad=0.8)
    for z in (-0.35, -4.55): b.erbij(blok(0.22, 0.5, 0.26, W-0.12, 0.72, z, 0.03), 'zwart'); b.erbij(buis(0.2, 0.05, 'y', 20).translate([W-0.12, 0.44, z]), 'alu')
    for q, (br, l, z, n) in enumerate([(1.28, 8.4, -0.2, 26), (1.08, 8.2, 0.05, 25), (0.90, 8.0, 0.3, 24), (0.74, 7.8, 0.55, 23)]):
        y = 2.72+q*0.17; m = []
        for s in (-1, 1): m += [blok(0.05, 0.05, l, s*br/2, 0, 0), blok(0.035, 0.035, l, s*br/2, 0.26, 0)]+[Manifold.batch_hull([blok(0.02, 0.02, 0.02, s*br/2, 0.01, -l/2+i*l/n), blok(0.02, 0.02, 0.02, s*br/2, 0.25, -l/2+(i+0.5*(1 if i % 2 else -1)+0.5)*l/n)]) for i in range(0, n, 1)]
        b.erbij(optel(m+[buis(0.017, br, 'x', 6).translate([0, 0, -l/2+(i+0.5)*l/n]) for i in range(n)]).rotate([-1.2, 0, 0]).translate([0, y, z]), 'alu', spiegel=False)
    k = (blok(1.7, 0.05, 0.95, 0, 0, 0)+optel([blok(0.04, 0.04, 0.95, s*0.83, h, 0) for s in (-1, 1) for h in (0.5, 1.0)]+[blok(1.7, 0.04, 0.04, 0, h, s*0.46) for s in (-1, 1) for h in (0.5, 1.0)]+[blok(0.045, 1.0, 0.045, i*0.83, 0.5, j*0.46) for i in (-1, 0, 1) for j in (-1, 1)])); b.erbij(k.translate([0, 3.35, 4.95]), 'alu', spiegel=False); b.erbij((blok(1.62, 0.44, 0.02, 0, 3.62, 5.42)+blok(1.62, 0.44, 0.02, 0, 3.62, 4.48))^HALF, 'lak2')
    for x in (0.9,): b.erbij(blok(0.24, 0.15, 0.22, x, 1.68, Z0+0.16, 0.04), 'blauw', glad=0.9)
    b.info.update(l=9.2, achter=Z0, h=3.1, **{'as': [[2.62, 0.5, 1.08], [-2.35, 0.5, 1.05]]}); b.info['plaat'][1] = [0.70, Z0-0.05]
def hulp(b, L, o):
    W = 1.25; cabinewerk(b, L, o); Z0, Z1 = -4.05, 1.86; onderkant(b, o, Z0, Z1, W); bak(b, o, Z0, 1.0, 0.66, 3.05, W, [(-0.92, 0.82, 0.92, 2.42), (-2.62, -1.06, 1.42, 2.42), (-3.88, -2.76, 0.92, 2.42)]); achterop(b, Z0, 0.80, 3.05, W); vracht_licht(b, W, Z0, 1.0, 0.74)
    b.erbij(buis(0.34, 0.5, 'y', 26).translate([0, 1.2, 1.5]), 'zwart', spiegel=False); b.erbij(blok(0.46, 1.7, 0.5, 0, 2.2, 1.5, 0.05), 'oranje2', spiegel=False, glad=0.8); arm = optel([blok(0.32, 0.34, 3.6, 0, 3.22, -0.35, 0.04), blok(0.24, 0.24, 3.4, 0, 3.5, -0.3, 0.03), blok(0.18, 0.18, 0.5, 0, 3.5, -2.1, 0.02)]); b.erbij(arm, 'oranje2', spiegel=False, glad=0.8); b.erbij(Manifold.batch_hull([buis(0.07, 0.03, 'x', 12).translate([0, 3.32, 1.35]), buis(0.07, 0.03, 'x', 12).translate([0, 3.1, 0.2])]).translate([0.2, 0, 0]), 'chroom'); b.erbij(buis(0.05, 0.12, 'x', 12).translate([0, 3.4, -2.3]), 'zwart', spiegel=False)
    b.erbij(blok(0.26, 0.15, 0.24, 1.02, 3.13, -3.88, 0.04), 'blauw', glad=0.9)
    for z in (0.7, -3.6): b.erbij(blok(0.05, 0.13, 0.34, W-0.01, 2.72, z, 0.02), 'chroom')
    b.info.update(l=8.15, achter=Z0, h=3.1, **{'as': [[2.62+0.0, 0.5, 1.08], [-1.84, 0.5, 1.05]]}); b.info['plaat'][1] = [0.70, Z0-0.05]
KORT = {**CABINE, **dict(zij=[[1.92, 0.55], [1.92, 2.95], [2.05, 3.06]]+CABINE['zij'][3:9]+[[2.05, 0.42]], zijruit=CABINE['zijruit'][:1], naadzij=[CABINE['naadzij'][0], CABINE['naadzij'][1], [[2.06, 2.95], [2.06, 0.6]], CABINE['naadzij'][4]], plan=[[-2, 1.6], [1.245, 1.6]]+CABINE['plan'][2:], bank=[], greep=[(2.98, 1.56)], tree=(3.4,), stang=(2.94,), achteras=[(-1.84, 0.5, 0.62)])}
def goederen(b, L, o):
    W = 1.25; Z0 = -4.05; onderkant(b, o, Z0, 1.8, W); b.erbij((blok(2.5, 2.5, 5.85, 0, 2.15, -1.12, 0.02)^HALF).refine_to_length(0.5), 'lak2'); achterop(b, Z0, 0.95, 3.4, W, False); b.erbij((blok(2.52, 0.09, 5.9, 0, 0.94, -1.12)+blok(2.52, 0.06, 5.9, 0, 3.38, -1.12)+blok(0.05, 2.4, 0.05, 1.24, 2.15, Z0+0.02))^HALF, 'alu'); vracht_licht(b, W, Z0, 1.6, 0.86)
    for z in (-3.0, 0.4): pass
    b.erbij(blok(0.04, 0.4, 1.9, 1.16, 0.62, 0.45, 0.01), 'alu'); b.info.update(l=8.15, achter=Z0, h=3.4, **{'as': [[2.62, 0.5, 1.08], [-1.84, 0.5, 1.05]]}); b.info['plaat'][1] = [0.72, Z0-0.05]
AS = [(-1.84, 0.5, 0.62)]
LAAG = {'laag': 6, 'cel': 0.02, 'velg': 'laag', 'naad': 0.014}
VER = {'laag': 8, 'cel': 0.034, 'velg': 'ver', 'naadzij': [], 'naadkop': [], 'naadboven': [], 'greep': [], 'wisser': [], 'bollen': [], 'dagrij': [], 'mist': [], 'wit': [], 'richel': []}
AUTOS = {'hatchver': {**HATCH, **VER, 'meer': gewoon}, 'bestelver': {**BESTEL, **VER}, 'hatchlaag': {**HATCH, **LAAG}, 'bestellaag': {**BESTEL, **LAAG}, 'spuit': {**CABINE, 'meer': spuit, 'achteras': AS}, 'ladder': {**CABINE, 'meer': hoog, 'achteras': [(-2.35, 0.5, 0.62)]}, 'kraan': {**KORT, 'meer': hulp}, 'vracht': {**KORT, 'meer': goederen}, 'mpv': {**MPV, 'meer': mpv_dienst}, 'suv': SUV, 'bus': BUS, 'ambulance': AMBU}
if __name__ == '__main__':
    for n in sys.argv[1:] or [*WIELEN, *AUTOS]: wiel(n, WIELEN[n]) if n in WIELEN else wagen(n, AUTOS[n])
