// Maakt docs/data/straten.json: straten en stoepen om door het dorp te lopen, plus winkels en dergelijke (OpenStreetMap). Gebruik: node tools/straten.js
const { execFileSync } = require('child_process'), fs = require('fs'), path = require('path'), C = require('../docs/core.js');
const GEBIED = { Fiesch: [46.3925, 8.1220, 46.4270, 8.1480] }; // zuid, west, noord, oost
const T = require('../docs/data/trein.json'); // en rond elk station waar een treinwandeling begint, eindigt of langs komt (dus eerst tools/treinpaden.js)
for (const [n, p] of Object.entries(T.stations)) if (!/^Fiesch/.test(n)) GEBIED[n] = [p[0] - .0045, p[1] - .0075, p[0] + .0045, p[1] + .0075].map(x => +x.toFixed(4));
const vraag = q => { for (let i = 0; ; i++) try { return JSON.parse(execFileSync('curl', ['-sSf', '-m', '90', '--data-urlencode', 'data=[out:json][timeout:80];' + q, i % 2 ? 'https://overpass-api.de/api/interpreter' : 'https://overpass.osm.ch/api/interpreter'], { maxBuffer: 2e8 })).elements; } catch (e) { if (i > 7) throw e; execFileSync('sleep', ['6']); } }; // Overpass weigert soms even
const r5 = p => [+p.lat.toFixed(5), +p.lon.toFixed(5)], straten = [], doelen = [], gehad = new Set();
for (const [dorp, b] of Object.entries(GEBIED)) {
  const bb = '(' + b.join() + ')', el = vraag('way[highway]' + bb + ';out geom;(way[building]' + bb + ';nwr[shop~"^(supermarket|bakery|butcher)$"]' + bb + ';nwr[amenity~"^(pharmacy|post_office|place_of_worship)$"]' + bb + ';);out center tags;');
  const huis = new Map(), hok = p => Math.floor(p[0] / .0006) + ':' + Math.floor(p[1] / .0008); for (const e of el) if (e.tags && e.tags.building && e.center) { const p = r5(e.center); (huis.get(hok(p)) || huis.set(hok(p), []).get(hok(p))).push(p); }
  const bebouwd = p => { const y = Math.floor(p[0] / .0006), x = Math.floor(p[1] / .0008); for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) if ((huis.get((y + i) + ':' + (x + j)) || []).some(q => C.dist(p, q) < 55)) return true; return false; };
  for (const e of el) { const t = e.tags || {}, w = t.highway; if (!w || gehad.has(e.id) || !e.geometry || t.area === 'yes') continue;
    if (/^(no|private)$/.test(t.foot || '') || /^(no|private)$/.test(t.access || '') && !/^(yes|designated|permissive)$/.test(t.foot || '') || /mountain|alpine/.test(t.sac_scale || '') || /umfahrung/i.test(t.name || '') || t.tunnel === 'yes' && !t.foot && !/foot|path/.test(w)) continue;
    const c = e.geometry.map(r5), deel = c.filter(bebouwd).length / c.length, stoep = /both|left|right|yes/.test(t.sidewalk || t['sidewalk:both'] || ''); let k;
    if (/^(residential|living_street|pedestrian|service|unclassified)$/.test(w)) k = deel > .3 || w !== 'service' ? 0 : null; else if (/^(primary|secondary|tertiary)$/.test(w)) k = stoep ? 0 : deel > .5 ? 1 : null; else if (w === 'footway') k = 0; else if (/^(steps|path|track)$/.test(w)) k = /asphalt|paving|sett|concrete/.test(t.surface || '') && w !== 'steps' ? 0 : deel > .6 ? 2 : null; else k = null;
    if (k != null) gehad.add(e.id), straten.push({ n: t.name || '', k, c }); // k: 0 gewone straat of stoep, 1 drukke weg zonder bekende stoep, 2 trap of paadje
  }
  for (const e of el) { const t = e.tags || {}, s = t.shop || t.amenity; if (e.type !== 'way' && !s || !s || !t.name || t.opening_hours === 'Currently closed' || /^(car|hotel)/.test(s)) continue; const p = r5(e.center || e); if (/^(supermarket|bakery|butcher|pharmacy|post_office|place_of_worship)$/.test(s)) doelen.push({ dorp, n: t.name, s, p }); }
}
fs.writeFileSync(path.join(__dirname, '../docs/data/straten.json'), JSON.stringify({ straten, doelen }));
console.log(straten.length, 'straten', [0, 1, 2].map(k => straten.filter(s => s.k === k).length).join('/'), straten.filter(s => s.k === 1).map(s => s.n).filter((x, i, a) => a.indexOf(x) === i).join(), doelen.map(d => d.n + ' ' + d.s).join('; '), fs.statSync(path.join(__dirname, '../docs/data/straten.json')).size);
