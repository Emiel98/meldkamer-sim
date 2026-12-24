import json,html,re,collections
from shapely.geometry import shape,Point
from shapely.strtree import STRtree
def lees(f):
    for l in open(f,encoding='utf8'):
        l=html.unescape(l.rstrip('\n'))
        if l.startswith('#') or not l.startswith('"'): continue
        yield [x.strip('"').replace('\\"','"') for x in l.split('\t')]
vr=[(f['properties']['statnaam'],shape(f['geometry'])) for f in json.load(open('vr.json'))['features']]; gm=[(f['properties']['statnaam'],shape(f['geometry'])) for f in json.load(open('gem.json'))['features']]
vt=STRtree([g for _,g in vr]); gt=STRtree([g for _,g in gm])
def waar(t,l,lo,la,ruim=.012):
    p=Point(lo,la)
    for i in t.query(p):
        if l[i][1].contains(p): return l[i][0]
    if ruim:
        i=t.nearest(p)
        if l[i][1].distance(p)<ruim: return l[i][0]
