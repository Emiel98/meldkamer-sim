"""Maakt van adreslijsten per provincie (csv uit de BAG) een klein bestand per plaats in public/adres/v1.

Gebruik: python3 scripts/adressen/bouw.py map-met-csv
Kolommen: straat;huisnummer;huisletter;huisnummertoevoeging;postcode;woonplaats;gemeente;provincie;lat;lon
Draai het met de lijsten die je hebt. Andere provincies blijven staan zoals ze waren.

Elke regel is een straat: naam, woonplaats (leeg als het de plaats zelf is), beginpunt en daarna alle huisnummers, zonder letter of toevoeging.
Een nummer is drie getallen in het 36-tallig stelsel: hoeveel hoger dan het vorige, en hoeveel honderdduizendste graad verder naar het oosten en noorden.
"""
import csv, glob, json, math, os, re, sys, unicodedata
from collections import defaultdict
HIER = os.path.dirname(os.path.abspath(__file__)); WORTEL = os.path.join(HIER, '..', '..'); UIT = os.path.join(WORTEL, 'public', 'adres', 'v1')
REGIOS = {'Groningen': [1], 'Friesland': [2], 'Fryslân': [2], 'Drenthe': [3], 'Overijssel': [4, 5], 'Gelderland': [6, 7, 8], 'Utrecht': [9], 'Noord-Holland': [10, 11, 12, 13, 14], 'Zuid-Holland': [15, 16, 17, 18], 'Zeeland': [19], 'Noord-Brabant': [20, 21, 22], 'Limburg': [23, 24], 'Flevoland': [25]}
ANDERS = {'den haag': "'s-gravenhage", 'den bosch': "'s-hertogenbosch"}
def gelijk(s):
    s = re.sub(r'\(.*?\)|\bgem\b.*$', '', s); s = re.sub(r' (NH|ZH|NB|LB|L|GLD|Gld|GE|UT|OV|DR|GR|GN|FR|FRL|ZE|ZLD|FL)$', '', s.strip()); s = ANDERS.get(s.lower(), s.lower())
    return re.sub(r'[^a-z0-9]', '', unicodedata.normalize('NFKD', re.sub(r'^st\.? ?-?', 'sint', s)).encode('ascii', 'ignore').decode())
def bestand(naam, lon, lat): return f"{re.sub(r'[^a-z0-9]+', '-', unicodedata.normalize('NFKD', naam).encode('ascii', 'ignore').decode().lower()).strip('-')}_{math.floor(lon * 100 + .5)}_{math.floor(lat * 100 + .5)}.txt"
def b36(n):
    if n < 0: return '-' + b36(-n)
    s = ''
    while True:
        n, r = divmod(n, 36); s = '0123456789abcdefghijklmnopqrstuvwxyz'[r] + s
        if not n: return s
def ver(a, b): return math.hypot((a[0] - b[0]) * math.cos(math.radians((a[1] + b[1]) / 2)), a[1] - b[1]) * 111.32

straten = defaultdict(lambda: defaultdict(dict)); regios = set()
for f in sorted(glob.glob(os.path.join(sys.argv[1], '*.csv'))):
    with open(f, encoding='utf-8-sig', newline='') as h:
        for r in csv.DictReader(h, delimiter=';'):
            regios.update(REGIOS[r['provincie']])
            if not re.fullmatch(r'[1-9]\d{0,4}', r['huisnummer']): continue
            gewoon = not r['huisletter'] and not r['huisnummertoevoeging']
            s = unicodedata.normalize('NFC', r['straat']).strip()
            if not re.fullmatch(r'''[\w .,'"’()/&-]{1,60}''', s) or re.match(r'[AN]\d', s): continue
            lon, lat = float(r['lon']), float(r['lat'])
            if not (3.2 < lon < 7.3 and 50.7 < lat < 53.7): continue
            nrs, n = straten[(r['woonplaats'].strip(), r['gemeente'])][s], int(r['huisnummer'])
            # Alleen 12-1 en 12-2? Dan is het gewoon nummer 12. Bestaat 12 zelf, dan telt die plek.
            if gewoon or n not in nrs: nrs[n] = (round(lon * 1e5), round(lat * 1e5))
NL = json.load(open(os.path.join(WORTEL, 'src', 'spel', 'nederland.json'), encoding='utf-8')); plaatsen = [(p[0], p[1], p[2], p[3]) for p in NL['plaats'] if p[4] in regios]
midden = {}
for k, v in straten.items(): l = [c for s in v.values() for c in s.values()]; midden[k] = (sorted(c[0] for c in l)[len(l) // 2] / 1e5, sorted(c[1] for c in l)[len(l) // 2] / 1e5)
# Elke woonplaats hoort bij de plaats met dezelfde naam, en anders bij de dichtstbijzijnde. Zo valt er geen straat af.
opnaam = defaultdict(list)
for i, p in enumerate(plaatsen): opnaam[gelijk(p[0])].append(i)
bij = defaultdict(list); zelf = set()
for k in straten:
    kan = [i for i in opnaam[gelijk(k[0])] if ver(plaatsen[i][2:], midden[k]) < 9]
    i = min(kan or range(len(plaatsen)), key=lambda j: ver(plaatsen[j][2:], midden[k])); bij[i].append((k, None))
    if kan: zelf.add(i)
# Een plaats zonder eigen woonplaats, zoals een wijk of buurtschap, krijgt de straten die er vlakbij liggen.
vak = defaultdict(list)
for k, v in straten.items():
    for s, nrs in v.items():
        for c in {(x // 2000, y // 1500) for x, y in nrs.values()}: vak[c].append((k, s))
for i, p in enumerate(plaatsen):
    if i in zelf: continue
    q = (p[2] * 1e5, p[3] * 1e5); a, b = int(q[0] // 2000), int(q[1] // 1500); buurt = {x for da in (-1, 0, 1) for db in (-1, 0, 1) for x in vak[(a + da, b + db)]}
    dicht = sorted((min(ver((x / 1e5, y / 1e5), p[2:]) for x, y in straten[k][s].values()), k, s) for k, s in buurt); per = defaultdict(set)
    for d, k, s in dicht[:60]:
        if d < 1.5: per[k].add(s)
    bij[i] += [(k, ss) for k, ss in per.items()]
os.makedirs(UIT, exist_ok=True); tel = [0, 0, 0]; gehad = set(); namen = set()
for i, p in enumerate(plaatsen):
    regels = []
    for k, alleen in bij[i]:
        w = '' if gelijk(k[0]) == gelijk(p[0]) else re.sub(r' (NH|ZH|NB|LB|L|GLD|Gld|GE|UT|OV|DR|GR|GN|FR|FRL|ZE|ZLD|FL)$| gem .*$', '', k[0])
        for s in sorted(alleen or straten[k]):
            nrs = straten[k][s]; vn, (vx, vy) = 0, nrs[min(nrs)]; uit = []; begin = f'{vx},{vy}'
            for n in sorted(nrs): x, y = nrs[n]; uit.append(f'{b36(n - vn)},{b36(x - vx)},{b36(y - vy)}'); vn, vx, vy = n, x, y
            regels.append(f"{s}\t{w}\t{begin}\t{';'.join(uit)}"); gehad.add((k, s))
    b = bestand(p[0], p[2], p[3]); assert b not in namen, b; namen.add(b)
    if not regels: print('leeg:', p[0]); 
    t = '\n'.join(regels); tel[0] += 1; tel[1] += len(regels); tel[2] += len(t)
    open(os.path.join(UIT, b), 'w', encoding='utf-8', newline='\n').write(t)
print('plaatsen', tel[0], 'straten in bestanden', tel[1], 'MB', round(tel[2] / 1e6, 1), 'alle straten', sum(map(len, straten.values())), 'mist', sum(map(len, straten.values())) - len(gehad), 'huisnummers', sum(len(x) for v in straten.values() for x in v.values()), 'regios', sorted(regios))
