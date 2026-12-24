"""Maakt src/spel/nederland.json uit OpenStreetMap (ODbL) en de grenzen van de veiligheidsregio's (CBS/Kadaster, via cartomap)."""
from verwerk import *
import math,unicodedata
VRC={f['properties']['statnaam']:int(f['properties']['statcode'][2:]) for f in json.load(open('vr.json'))['features']}
MK=[('Noord-Nederland','Drachten',[1,2,3],None),('Oost-Nederland','Apeldoorn',[4,5,6,7,8],(5.94646,52.19712)),('Midden-Nederland','Hilversum',[9,25,14],(5.17879,52.2243)),('Noord-Holland','Haarlem',[10,11,12],None),('Amsterdam','Amsterdam',[13],None),('Den Haag','Den Haag',[15,16],None),('Rotterdam','Rotterdam',[17,18],None),('Zeeland-West-Brabant','Bergen op Zoom',[19,20],None),('Oost-Brabant',"'s-Hertogenbosch",[21,22],None),('Limburg','Maastricht',[23,24],None)]
def km(a,b): return math.hypot((a[0]-b[0])*68.5,(a[1]-b[1])*111.2)
def b36(n):
    s=''
    while n: n,r=divmod(n,36); s='0123456789abcdefghijklmnopqrstuvwxyz'[r]+s
    return s
NETJES={"'s-Gravenhage":'Den Haag','Hengelo (O.)':'Hengelo','Rijswijk (ZH.)':'Rijswijk','Haren Gn':'Haren','Beuningen Gld':'Beuningen'}
def plaatsnaam(c): c=NETJES.get(c.strip(),c.strip()); return re.sub(r'\s+(Gld|Gn|NB|Lb|ZH|NH|Ov|Dr|Fr|Ut|Zld|gem .*)$','',c)
# plaatsen
pl=[]
for r in lees('osm2.txt'):
    if r[0]!='pl': continue
    lo,la=float(r[2]),float(r[3]); v=waar(vt,vr,lo,la,.003)
    if not v: continue
    pop=int(re.sub(r'\D','',(r+[''])[5] or '') or 0); pl.append([r[4],pop or {'city':90000,'town':18000,'village':900}[r[1]],lo,la,VRC[v],{'city':4,'town':2.2,'village':1}[r[1]],waar(gt,gm,lo,la)])
uniek={}
for p in pl:
    k=(p[0],p[4]); o=uniek.get(k)
    if not o or (km(o[2:4],p[2:4])<6 and p[1]>o[1]) : uniek[k]=p
    elif km(o[2:4],p[2:4])>=6: uniek[(p[0],p[4],p[6])]=p
pl=sorted(uniek.values(),key=lambda p:-p[1]); dub=collections.Counter(p[0] for p in pl)
# net over de grens, door de grove grenslijn toch binnengekomen
BUITEN={'De Klinge','Baarle-Hertog','Meersel-Dreef','Uikhoven','Hommersum','Hemden','Hillensberg','Wyler','Oldenkott','Zwillbrock','Millen'}
pl=[p for p in pl if p[0] not in BUITEN and not (p[0]=='Middelburg' and p[3]<51.4)]
for p in pl:
    if p[0]=='Baarle': p[0]='Baarle-Nassau'
raster=collections.defaultdict(list)
for p in pl: raster[(int(p[2]*5),int(p[3]*5))].append(p)
def dichtbij(lo,la):
    x,y=int(lo*5),int(la*5); l=[p for i in(-1,0,1) for j in(-1,0,1) for p in raster[(x+i,y+j)]] or pl
    return min(l,key=lambda p:km(p[2:4],(lo,la))/p[5])[0]
# officiele woonplaatsen (BAG, via de Locatieserver van PDOK) die in OpenStreetMap geen dorp zijn; bag.json heeft [naam, gemeente, lon, lat]
def kaal(s): return re.sub('[^a-z0-9]','',unicodedata.normalize('NFD',s).encode('ascii','ignore').decode().lower())
al=[(kaal(p[0]),p[2:4]) for p in pl]+[('sgravenhage',(4.3,52.07)),('shertogenbosch',(5.3,51.69))]
for n,g,lo,la in json.load(open('bag.json')):
    k=kaal(n); b=kaal(plaatsnaam(re.sub(r'\s+(\(.*\)|L|Rotterdam|AC|ca)$','',n))); v=waar(vt,vr,lo,la,.01)
    if n.startswith(('Amsterdam-','Drachten-','St.'))  or not v or any(q in(k,b) and km(w,(lo,la))<12 or (k.startswith(q) or q.startswith(k)) and km(w,(lo,la))<2.5 for q,w in al): continue
    pl.append([re.sub(r' gem .*$','',n),0,lo,la,VRC[v],.8,g])
pl.sort(key=lambda p:-p[1]); dub=collections.Counter(p[0] for p in pl)
# posten
BR=re.compile(r'bedrijfsbrandweer|stalling|feuerwehr|airport|luchthaven|vliegveld|marine|troned|opleidings|museum|bosbrandweer|akzo|jeugd|historisch|sapeurs|pompiers|brandweervereniging',re.I)
PO=re.compile(r'marechaussee|handhaving|polizei|defensie|sacr|m[aá]ximakazerne|training|forensische|vreemdelingen|landelijke|hoofdkantoor|gennep autoweg|walevest|luchtvaart|museum|police|boa\b|toezicht|voormalig|spoorweg',re.I)
ZHUIT=re.compile(r'parnassia|ggd|psyq|antes|ggz|pro persona|radiotherapie|van der hoeven|mondriaan|^hospice|u-center|lentis|pluryn|ipse|forensisch|kliniek somat|liesbreuk|stadskliniek|grote beek|veldwijk|curium|waterpoort|calamiteiten|annadal|ooghuis|gezellenlaan|bronovo|^polikliniek|buitenpoli|diagnostisch|^polikliniek|druten|waalsprong|elst|medisch centrum blaricum',re.I)
REV=re.compile(r'basalt|reade|beatrixoord|heliomare|sint maartenskliniek|klimmendaal|revant|lindenhof|rijndam|^libra|merem|hoogstraat|aardenburg|vogellanden|daan theeuwes|geriatrisch revalidatie|medinello|pleyade|naarderheem|velserduin|marnix|westhoff|parkgraaf',re.I)
SEH=re.compile(r'westeinde|leyweg|juliana kinder|jeroen bosch|alkmaar|zgt almelo|flevozieken|meander medisch centrum amersfoort|amstelland|locatie amc|olvg|bovenij|gelre ziekenhuizen|gelre zutphen|rijnstate arnhem|wilhelmina ziekenhuis|bergen op zoom|maasziekenhuis|rode kruis ziekenhuis$|amphia breda|ijsselland ziekenhuis|reinier de graaf|den helder|deventer|weel-bethesda|slingeland ziekenhuis$|dordwijk|gelderse vallei|catharina|scheper|spectrum twente|anna ziekenhuis|^adrz|beatrixziekenhuis|universitair medisch|martini|spaarne gasthuis (zuid|hoofddorp)|saxenburgh|^sint jansdal|heerenveen|leeuwarden|zuyderland|elkerliek|tergooi|dijklander|leids|leiderdorp|maastricht umc|isala|canisius|laurentius|roosendaal|erasmus|ikazia|maasstad|franciscus (gasthuis|vlietland)|ommelander|nij smellinghe|refaja|antonius ziekenhuis$|de honte|rivierenland|elisabeth|bernhoven|wilhelmina kinder|^diakonessenhuis$|antonius ziekenhuis (utrecht|nieuwegein)|^máxima medisch centrum$|^viecuri$|sint jans gasthuis|streekziekenhuis|zaans|zoetermeer',re.I)
UMC=re.compile(r'universitair medisch|leids universitair|erasmus medisch|maastricht umc|locatie amc|isala$|elisabeth|spectrum twente|rijnstate arnhem|westeinde',re.I)
post=[]; zorg=[]; gezien=[]
def dub_(s,lo,la,m=.18):
    for q in gezien:
        if q[0]==s and km(q[1:],(lo,la))<m: return True
    gezien.append((s,lo,la)); return False
rij=[(r+['']*8)[:8] for r in lees('osm1.txt')]; rij.sort(key=lambda r:(0 if r[0]=='zh' and UMC.search(r[4]) else 1 if r[0]=='zh' and SEH.search(r[4]) and not re.search('kinder|sophia',r[4],re.I) else 2,not r[4],not r[6]))
for t,s,lo,la,n,st,ct,op in rij:
    lo,la=float(lo),float(la); v=waar(vt,vr,lo,la,.004)
    if not v: continue
    plaats=plaatsnaam(ct) if ct else dichtbij(lo,la); idd=b36(int(s.split('/')[1])); n=re.sub(r'\s+',' ',n).strip().replace('Bandweer','Brandweer').replace('Politebureau','Politiebureau').replace('PolitieServicePunt','Politieservicepunt')
    ll=[round(lo,4),round(la,4)]
    if t in('br','am','po'):
        if t=='br' and BR.search(n+' '+op) or t=='po' and PO.search(n+' '+(op if 'efensie' in op else '')): continue
        if dub_(t,lo,la): continue
        if not n or not re.search('[a-z]',n,re.I) or n.lower() in('politie','brandweer','ambulance','brandweerkazerne','politiebureau','politiepost','ambulancepost','brandweerpost'): n={'br':'Brandweerpost','am':'Ambulancepost','po':'Politiebureau'}[t]+' '+plaats
        post.append([t[0]+idd,t,n[:60],st[:40],plaats,*ll,VRC[v]])
    elif t in('zh','rv'):
        rev=REV.search(n)
        if t=='rv' and not rev or t=='zh' and not rev and ZHUIT.search(n) or not n: continue
        k='rv' if rev else 'zu' if UMC.search(n) else 'zs' if SEH.search(n) or n=='Groene Hart Ziekenhuis' and plaats=='Gouda' else 'zp'
        if dub_('rv' if rev else 'z',lo,la,.45): continue
        n=n[0].upper()+n[1:]
        if k=='rv' and not re.search('reval|kliniek|centrum',n,re.I): n+=', revalidatie'
        zorg.append(['z'+idd,k,n[:60],st[:40],plaats,*ll,VRC[v]])
    elif t=='ha':
        if dub_(t,lo,la): continue
        zorg.append(['h'+idd,'ha',(n if len(n)>15 else 'Huisartsenpost '+plaats)[:60],st[:40],plaats,*ll,VRC[v]])
    elif t=='wa':
        if dub_(t,lo,la): continue
        zorg.append(['w'+idd,'wa',(n if len(n)>6 else 'Reddingsstation '+(n or plaats))[:60],st[:40],plaats,*ll,VRC[v]])
    elif t=='he' and 'Medic01' not in n: post.append(['q'+idd,'he',{'MMT Nijmegen':'Traumahelikopter Volkel','MMT Groningen':'Traumahelikopter Eelde'}.get(n,n.replace('MMT','Traumahelikopter')),'',dichtbij(lo,la),*ll,VRC[v]])
for n,st,p,lo,la in json.load(open('extra.json')): zorg.append(['zx'+b36(int(lo*1e4)),'rv',n,st,p,lo,la,VRC[waar(vt,vr,lo,la)]])
# snelwegen: per weg een punt per raster van zes kilometer
sw={}
for r in lees('osm3.txt'):
    if r[0]!='sw': continue
    lo,la=float(r[2]),float(r[3])
    if not waar(vt,vr,lo,la,0): continue
    ref=re.match(r'A\d+',r[4]).group(0); k=(ref,int(lo*68.5/6),int(la*111.2/6)); c=((k[1]+.5)*6/68.5,(k[2]+.5)*6/111.2); d=km(c,(lo,la))
    if k not in sw or d<sw[k][0]: sw[k]=(d,lo,la)
weg=[[k[0],dichtbij(lo,la),round(lo,4),round(la,4)] for k,(d,lo,la) in sorted(sw.items())]
oud=dict((p[0],p) for p in reversed(pl))
mk=[[n,'Den Bosch' if 'Hertog' in s else s,*(ll or (round(oud[s][2],4),round(oud[s][3],4))),v] for n,s,v,ll in MK]
op=[['po','Politieacademie Apeldoorn','Apeldoorn',5.9603,52.188],['po','Politieacademie Ossendrecht','Ossendrecht',4.3601,51.3836],['po','Politieacademie Drachten','Drachten',6.089,53.0931],['po','Politieacademie Eindhoven','Eindhoven',5.4565,51.4745],['po','Politieacademie Rotterdam','Rotterdam',4.5484,51.9498],['po','Politieacademie Amsterdam','Amsterdam',4.84,52.3964],['po','Politieacademie Den Haag','Den Haag',4.391,52.0542],['po','Politieacademie Leusden','Leusden',5.366,52.1314],['po','Politieacademie Lelystad','Lelystad',5.5021,52.4439],
 ['br','NIPV Arnhem','Arnhem',5.8705,52.0286],['br','NIPV Zoetermeer','Zoetermeer',4.5107,52.0393],['br','Twente Safety Campus','Enschede',6.8943,52.2816],['br','Opleidingscentrum Regionale Brandweer','Waalre',5.4906,51.4041],['am','Academie voor Ambulancezorg','Harderwijk',5.6454,52.3315],['am','Hogeschool Utrecht, medische hulpverlening','Utrecht',5.1756,52.0842],['am','Hogeschool Rotterdam, medische hulpverlening','Rotterdam',4.4612,51.9019]]
plek=[[p[0] if dub[p[0]]<2 else p[0],p[1],round(p[2],4),round(p[3],4),p[4],p[6] if dub[p[0]]>1 and p[6]!=p[0] else ''] for p in pl]
plek=[p if p[5] else p[:5] for p in plek]
post.sort(key=lambda p:(p[1],p[7],p[4],p[2])); zorg.sort(key=lambda p:(p[1],p[7],p[4]))
d={'bron':'OpenStreetMap-bijdragers (ODbL), december 2026; regiogrenzen CBS en Kadaster','regio':{c:n for n,c in sorted(VRC.items(),key=lambda x:x[1])},'mk':mk,'post':post,'zorg':zorg,'school':op,'plaats':plek,'weg':weg}
# opstelplekken bij het strand zijn geen posten; namen zonder soort krijgen er een
post[:]=[p for p in post if not re.match(r'AOP \d',p[2])]
for p in post:
    n=re.sub(r'^(RAVU?|Regio)\b.*?(standplaats\s+|$)|^Standplaats\s+|^(Euregionaal )?[Aa]anlooppunt\s+|^Zorgpark\s+|Spoedeisende.*|Medical.*|^Basisteam\s+','',p[2])
    if not re.search('politie|brandweer|kazerne|ambulance|trauma|bureau|post|steunpunt',p[2],re.I): p[2]={'br':'Brandweerpost ','am':'Ambulancepost ','po':'Politiebureau '}[p[1]]+({'VUMC':'VUmc'}.get(n,n) or p[4])
for l,i in((post,4),(zorg,4),(plek,0),(weg,1)):
    for p in l:
        if p[i]=="'s-Hertogenbosch": p[i]='Den Bosch'
# gevangenissen en huizen van bewaring voor volwassenen, uit OpenStreetMap (amenity=prison); [id, naam, straat, plaats, lon, lat]
d['cel']=[['c'+b36(int(i[1:])),n,st,pls,lo,la,VRC[waar(vt,vr,lo,la,.01)]] for i,n,st,pls,lo,la in json.load(open(__file__.rsplit('/',1)[0]+'/gevangenissen.json'))]
assert len({p[0] for p in post})==len(post) and len({p[0] for p in zorg})==len(zorg)
json.dump(d,open('/home/claude/meldkamer-sim/src/spel/nederland.json','w'),ensure_ascii=False,separators=(',',':'))
print({k:len(v) for k,v in d.items()}); print(collections.Counter(p[1] for p in post),collections.Counter(p[1] for p in zorg))
per=collections.defaultdict(collections.Counter)
for p in post:
    for i,m in enumerate(mk):
        if p[7] in m[4]: per[m[0]][p[1]]+=1
for z in zorg:
    for i,m in enumerate(mk):
        if z[7] in m[4]: per[m[0]][z[1]]+=1
for m in per: print(m,dict(per[m]))
print([z[2]+'@'+z[4] for z in zorg if z[1] in('zp',)]); print([z[2] for z in zorg if z[1]=='zu'])
