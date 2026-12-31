"""Maakt docs/data/hoogte.bin: hoogteraster (int16 LE) uit de open AWS Terrain Tiles."""
import io, math, struct, sys, urllib.request
from PIL import Image
S,N,W,E,DLAT,DLON,Z=46.34,46.46,7.97,8.18,.0005,.0007,13
tiles={}
def tile(x,y):
    if (x,y) not in tiles:
        u=f"https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{Z}/{x}/{y}.png"
        tiles[x,y]=Image.open(io.BytesIO(urllib.request.urlopen(u,timeout=60).read())).convert('RGB').load()
    return tiles[x,y]
def px(i,j):
    r,g,b=tile(i//256,j//256)[i%256,j%256]; return r*256+g+b/256-32768
def ele(lat,lon):
    n=256*2**Z; x=(lon+180)/360*n-.5; y=(1-math.asinh(math.tan(math.radians(lat)))/math.pi)/2*n-.5
    i,j=int(x),int(y); u,v=x-i,y-j
    return (px(i,j)*(1-u)+px(i+1,j)*u)*(1-v)+(px(i,j+1)*(1-u)+px(i+1,j+1)*u)*v
rows=round((N-S)/DLAT)+1; cols=round((E-W)/DLON)+1
d=[round(ele(S+r*DLAT,W+c*DLON)) for r in range(rows) for c in range(cols)]
open(sys.argv[1],'wb').write(struct.pack(f'<{len(d)}h',*d))
print(rows,cols,min(d),max(d),len(tiles),'tegels','Bettmerhorn ~2850:',round(ele(46.4135,8.0815)),'Eggishorn 2927:',round(ele(46.4319,8.0937)))
