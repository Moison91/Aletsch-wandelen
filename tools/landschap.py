"""Tekent de ondergrond van de kaart: sneeuw, bos, gletsjer, water en bebouwing (OpenStreetMap + AWS Terrain Tiles).
Gebruik: python3 tools/landschap.py docs/data land.json bebouwd.json   (de json-bestanden komen van Overpass, zie onderaan)
Maakt land.jpg (ruim gebied), land2.jpg (skigebied, scherper) en huizen.json (gebouwen boven 1750 m, voor 3D)."""
import io, json, math, random, sys, urllib.request, numpy as np
from concurrent.futures import ThreadPoolExecutor
from PIL import Image, ImageDraw, ImageFilter
OUT,LAND,BUILT=sys.argv[1:4]; land=json.load(open(LAND))['elements']; built=json.load(open(BUILT))['elements']
def get(z,x,y): return Image.open(io.BytesIO(urllib.request.urlopen(f"https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png",timeout=40).read())).convert('RGB')
for e in land+built:  # Overpass knipt buiten het gebied punten weg
    if e.get('geometry'): e['geometry']=[p for p in e['geometry'] if p]
def rings(e):
    if e['type']=='way': return [([(p['lon'],p['lat']) for p in e['geometry']],True)]
    out=[]
    for role in ('outer','inner'):
        segs=[[(p['lon'],p['lat']) for p in m['geometry'] if p] for m in e['members'] if m.get('geometry') and (m.get('role') or 'outer')==role]
        while segs:
            r=segs.pop(0); go=True
            while r[0]!=r[-1] and go:
                go=False
                for i,s in enumerate(segs):
                    if s[0]==r[-1]: r+=s[1:]
                    elif s[-1]==r[-1]: r+=s[::-1][1:]
                    else: continue
                    segs.pop(i); go=True; break
            if len(r)>3: out.append((r,role=='outer'))
    return out
def draw(name,z,x0,y0,nx,ny,scale,q,detail):
    with ThreadPoolExecutor(12) as p: ts=list(p.map(lambda t:(t,get(z,*t)),[(x0+i,y0+j) for i in range(nx) for j in range(ny)]))
    im=Image.new('RGB',(nx*256,ny*256))
    for (x,y),t in ts: im.paste(t,((x-x0)*256,(y-y0)*256))
    a=np.asarray(im).astype('f4'); h=Image.fromarray(a[...,0]*256+a[...,1]+a[...,2]/256-32768); W,H=round(nx*256*scale),round(ny*256*scale)
    h=np.asarray(h.resize((W,H),Image.BICUBIC)); k5=np.array([1,4,7,9,10,9,7,4,1],'f4'); k5/=k5.sum()
    for ax in (0,1): h=np.apply_along_axis(lambda v:np.convolve(np.pad(v,4,'edge'),k5,'valid'),ax,h)   # tegelpatroon wegstrijken
    m=156543.03*math.cos(math.radians(46.4))/2**z/scale
    n=2**z
    def P(pt): lo,la=pt; return (((lo+180)/360*n-x0)*256*scale,((1-math.asinh(math.tan(math.radians(la)))/math.pi)/2*n-y0)*256*scale)
    def mask(test):
        k=Image.new('L',(W,H)); d=ImageDraw.Draw(k)
        for keep in (True,False):
            for e in land:
                if test(e['tags']):
                    for r,outer in rings(e):
                        if outer==keep and len(r)>2: d.polygon([P(p) for p in r],fill=255 if keep else 0)
        return k
    wood=mask(lambda t:t.get('landuse')=='forest' or t.get('natural')=='wood'); ice=mask(lambda t:t.get('natural')=='glacier'); water=mask(lambda t:t.get('natural')=='water')
    gy,gx=np.gradient(h,m); L=np.sqrt(1+gx**2+gy**2); az,al=math.radians(315),math.radians(45); sh=(math.sin(al)+math.cos(al)*(-gx*math.sin(az)+gy*math.cos(az)))/L; t=np.clip((math.sin(al)-sh)*1.0,-.2,.68)[...,None]
    stops=[650,1200,1700,2000,4300]; col=np.array([[222,232,222],[232,239,234],[241,246,247],[248,251,254],[255,255,255]],'f4'); base=np.stack([np.interp(h,stops,col[:,i]) for i in range(3)],-1)
    def mix(k,c,f): 
        nonlocal base
        w=np.asarray(k.filter(ImageFilter.GaussianBlur(1)),'f4')[...,None]/255*f; base=base*(1-w)+np.array(c,'f4')*w
    mix(ice,(214,238,250),.8); mix(wood,(156,186,190),.85); mix(water,(120,190,226),.9)
    rock=np.clip((np.sqrt(gx**2+gy**2)-.95)*1.6,0,.55)[...,None]; base=base*(1-rock)+np.array([150,163,180],'f4')*rock  # steile wand
    sc=np.array([108,150,200],'f4'); out=np.where(t>0,base*(1-t)+sc*t,base+(255-base)*(-t*2)); im=Image.fromarray(np.clip(out,0,255).astype('u1')); d=ImageDraw.Draw(im); random.seed(4)
    w=np.asarray(wood); s=6 if detail else 5; hh=5.5 if detail else 3.4   # boompjes
    for y in range(0,H,s):
        for x in range((y//s%2)*s//2,W,s):
            u,v=x+random.uniform(-1.6,1.6),y+random.uniform(-1.6,1.6); i,j=int(u),int(v)
            if not(0<=i<W and 0<=j<H and w[j,i]): continue
            k=1-.25*max(0,float(t[j,i,0])); r=random.uniform(.8,1.15)*hh; c=lambda q:tuple(int(a*k) for a in q)
            d.polygon([(u,v-r),(u-r*.42,v+r*.35),(u,v+r*.35)],fill=c((126,166,176))); d.polygon([(u,v-r),(u+r*.42,v+r*.35),(u,v+r*.35)],fill=c((66,108,126)))
    for e in built:
        g=[P((p['lon'],p['lat'])) for p in e['geometry']]; T=e['tags']
        if T.get('waterway'): d.line(g,fill=(96,170,214),width=6 if detail else 3,joint='curve')
        elif T.get('railway'): d.line(g,fill=(120,120,130),width=2)
        elif T.get('highway'): d.line(g,fill=(196,200,204),width=3 if detail else 2)
    for e in built:
        if e['tags'].get('building') and len(e['geometry'])>2:
            g=[P((p['lon'],p['lat'])) for p in e['geometry']]
            if 0<g[0][0]<W and 0<g[0][1]<H: d.polygon(g,fill=(134,98,72))
    im.save(f'{OUT}/{name}',quality=q,optimize=True,progressive=True)
    lon=lambda x:x/n*360-180; lat=lambda y:math.degrees(math.atan(math.sinh(math.pi*(1-2*y/n)))); print(name,W,H,[round(v,6) for v in (lat(y0),lon(x0),lat(y0+ny),lon(x0+nx))]); return h,P
if __name__=='__main__':
    draw('land.jpg',12,2137,1448,6,5,1.6,76,False)
    h,P=draw('land2.jpg',14,8554,5798,11,8,1.25,78,True); B=[]
    for e in built:
        if not e['tags'].get('building') or len(e['geometry'])<4: continue
        g=[[round(p['lon'],5),round(p['lat'],5)] for p in e['geometry']]; x,y=map(int,P(g[0]))
        if 0<=x<h.shape[1] and 0<=y<h.shape[0] and h[y,x]>1750: B.append(g)
    json.dump(B,open(OUT+'/huizen.json','w'),separators=(',',':')); print('huizen',len(B))

# Overpass, met K=(46.335,7.95,46.465,8.19) en B=(46.26,7.84,46.55,8.34), telkens [out:json] en "out geom":
#   land.json:     way+relation landuse=forest, natural=wood, natural=glacier in B; natural=water in K
#   bebouwd.json:  way building, waterway=river, railway=narrow_gauge, highway=primary|secondary|tertiary in K
