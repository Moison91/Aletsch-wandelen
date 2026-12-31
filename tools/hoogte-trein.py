"""Maakt docs/data/hoogte-trein.bin: hoogteraster (int16 LE) voor de wandelgebieden aan het spoor, achter elkaar. De vakken staan ook in tools/treinpaden.js."""
import json, os, struct, sys
from concurrent.futures import ThreadPoolExecutor
sys.argv = ['x', os.devnull]; hier = os.path.dirname(os.path.abspath(__file__)); H = {}
exec(open(hier + '/hoogte.py').read().split("rows=")[0], H)
VAK = json.load(open(hier + '/vakken.json')); uit = b''
import math
def nr(lat, lon): n = 2 ** 13; return int((lon + 180) / 360 * n), int((1 - math.asinh(math.tan(math.radians(lat))) / math.pi) / 2 * n)
T = {(x, y) for s, w, n, e in VAK for x in range(nr(s, w)[0], nr(s, e)[0] + 2) for y in range(nr(n, w)[1], nr(s, w)[1] + 2)}
with ThreadPoolExecutor(12) as p: list(p.map(lambda t: H['tile'](*t), T))
for s, w, n, e in VAK:
    r, c = round((n - s) / .0005) + 1, round((e - w) / .0007) + 1; d = [round(H['ele'](s + i * .0005, w + j * .0007)) for i in range(r) for j in range(c)]
    uit += struct.pack('<%dh' % len(d), *d); print(s, w, r, c, min(d), max(d))
open(hier + '/../docs/data/hoogte-trein.bin', 'wb').write(uit); print(len(uit))
