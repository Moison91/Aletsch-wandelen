"""Maakt docs/data/relief.png (terrarium-mozaïek op zoom 12, voor 3D) en docs/data/horizon.bin (grof raster tot ver
buiten het gebied, voor bergschaduw) uit de open AWS Terrain Tiles.  Gebruik: python3 tools/relief.py docs/data"""
import io, math, struct, sys, urllib.request
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
def get(z,x,y):
    return Image.open(io.BytesIO(urllib.request.urlopen(f"https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png",timeout=40).read())).convert('RGB')
def xy(lat,lon,z):
    n=2**z; return (lon+180)/360*n,(1-math.asinh(math.tan(math.radians(lat)))/math.pi)/2*n
def mosaic(z,s,n,w,e):
    x0,y0=map(int,xy(n,w,z)); x1,y1=map(int,xy(s,e,z)); im=Image.new('RGB',((x1-x0+1)*256,(y1-y0+1)*256))
    todo=[(x,y) for x in range(x0,x1+1) for y in range(y0,y1+1)]
    with ThreadPoolExecutor(8) as p:
        for (x,y),t in zip(todo,p.map(lambda q:get(z,*q),todo)): im.paste(t,((x-x0)*256,(y-y0)*256))
    return im,x0,y0
out=sys.argv[1]
im,x0,y0=mosaic(12,46.27,46.55,7.86,8.31)
im.putdata([(r,g,b&128) for r,g,b in im.getdata()])   # op halve meters: scheelt veel ruimte
im.save(out+'/relief.png',optimize=True); print('relief',im.size,'tegel',x0,y0)
S,N,W,E,DA,DO=46.05,46.70,7.50,8.65,.002,.003
im,x0,y0=mosaic(10,S-.01,N+.01,W-.01,E+.01); px=im.load(); d=[]
for r in range(round((N-S)/DA)+1):
    for c in range(round((E-W)/DO)+1):
        x,y=xy(S+r*DA,W+c*DO,10); a=px[int((x-x0)*256),int((y-y0)*256)]; d.append(round(a[0]*256+a[1]+a[2]/256-32768))
open(out+'/horizon.bin','wb').write(struct.pack(f'<{len(d)}h',*d)); print('horizon',r+1,c+1,min(d),max(d))
