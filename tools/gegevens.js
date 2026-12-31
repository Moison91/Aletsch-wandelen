// Maakt docs/data/wandel.json: officiële winterwandelpaden (ASTRA/SchweizMobil), voetgangersliften, bankjes, wc's, eten en pistes (OpenStreetMap).
// Gebruik: node tools/gegevens.js
const { execFileSync } = require('child_process'), fs = require('fs'), path = require('path');
const C = require('../docs/core.js'), out = path.join(__dirname, '../docs/data/wandel.json');
const b = fs.readFileSync(path.join(__dirname, '../docs/data/hoogte.bin')), ele = C.terrain(b.buffer.slice(b.byteOffset, b.byteOffset + b.length));
const get = (u, ...a) => JSON.parse(execFileSync('curl', ['-sSf', '-m', '100', ...a, u], { maxBuffer: 2e8 }));
const B = '7.95,46.33,8.18,46.46', bb = '(46.345,7.99,46.45,8.165)';
const astra = get('https://api3.geo.admin.ch/rest/services/api/MapServer/identify?geometry=' + B + '&geometryType=esriGeometryEnvelope&layers=all:ch.astra.winterwanderwege&mapExtent=' + B + '&imageDisplay=1000,1000,96&tolerance=0&sr=4326&geometryFormat=geojson&returnGeometry=true&lang=de').results;
const osm = get('https://overpass.osm.ch/api/interpreter', '--data-urlencode', 'data=[out:json][timeout:90];(way["piste:type"~"downhill|connection"]' + bb + ';way["aerialway"]' + bb + ';);out geom;nwr["amenity"~"^(bench|toilets|restaurant|cafe)$"]' + bb + ';out center;').elements;

const r5 = p => [+p[0].toFixed(5), +p[1].toFixed(5)];
const lijn = naam => { const x = astra.filter(r => r.properties.namer === naam); if (x.length !== 1) throw Error('niet gevonden: ' + naam); return { p: x[0].properties, c: x[0].geometry.coordinates.flat().map(q => r5([q[1], q[0]])) }; };
const knip = (c, a, z) => { const i = C.nearestOn(a, c).i, j = C.nearestOn(z, c).i; if (j <= i) throw Error('knippen gaat verkeerd'); return c.slice(i - 1, j + 1); };
// stijgen en dalen, met drempel tegen ruis in het hoogtemodel
const hoogte = c => { let up = 0, down = 0, z = null; const m = C.length(c); for (let x = 0; x <= m; x += 25) { const e = ele(C.at(c, x)); if (e == null) continue; if (z == null) z = e; if (e - z > 4) { up += e - z; z = e; } else if (z - e > 4) { down += z - e; z = e; } } return [up, down].map(v => Math.round(v / 5) * 5); };
const N = { ra: 'Winterwanderweg Riederalp–Fiescheralp', mf: 'Winterwanderweg Moosfluh–Riederalp', gop: 'Winterwanderweg Bettmersee-Gopplerlücke' };
const BMA = [46.38617, 8.05795], HITTA = [46.40149, 8.08306], BODU = [46.38554, 8.04543], HOHFLUH = [46.38613, 8.02784], FURKA = [46.37772, 8.01762];
const ra = lijn(N.ra), mf = lijn(N.mf), gop = lijn(N.gop);
const heel = (id, naam, astraNaam, extra, om) => { const { p, c } = lijn(astraNaam), t = { id, naam, c: om ? c.slice().reverse() : c, km: +p.laenger, up: +(om ? p.hoeheabr : p.hoeheaufr), down: +(om ? p.hoeheaufr : p.hoeheabr), min: om ? null : +p.zeitstzir, nr: p.nrr && p.nrr.length < 4 ? p.nrr : '', ...extra }; return t; };
const deel = (id, naam, c, extra) => { const [up, down] = hoogte(c); return { id, naam, c, km: +(C.length(c) / 1000).toFixed(1), up, down, min: null, nr: '842', deel: true, ...extra }; };
const paden = [
  heel('fieschertal', 'Fiesch – Fieschertal en terug', 'Winterwanderweg Fiesch–Fieschertal', { van: 'fiesch', naar: 'fiesch', tekst: 'Bijna vlak, langs de gletscherbeek. Geen lift nodig. Moe in Fieschertal? De bus rijdt terug naar Fiesch.' }),
  deel('promenade', 'Bettmeralp – Riederalp', knip(ra.c, ra.c[1], BMA).reverse(), { van: 'bettmeralp', naar: 'riederalp', tekst: 'De Aletsch-promenade: breed en rustig, van dorp naar dorp.' }),
  heel('lischa', 'Rondje Bettmeralp – Lischa', 'Winterwanderung Rundweg Bettmeralp - Lischa', { van: 'bettmeralp', naar: 'bettmeralp', tekst: 'Een kort rondje, met wel een klim erin.' }),
  heel('greich', 'Greich – Betten Dorf', 'Betten Dorf - Goppisberg - Greich', { van: 'greich', naar: 'bettendorf', tekst: 'Rustig pad door kleine dorpen, laag aan de berg. Er staan geen bankjes en restaurants op de kaart.' }, true),
  heel('bettmersee', 'Rondje Bettmersee', 'Winterwanderweg Rundweg Bettmersee - Alpstallung', { van: 'bettmeralp', naar: 'bettmeralp', tekst: 'Naar het bergmeer boven het dorp en terug.' }),
  heel('golmenegg', 'Rondje Golmenegg', 'Winterwanderung Riederalp, Golmenegg, Restaurant Adler und retour', { van: 'riederalp', naar: 'riederalp', tekst: 'Langs oude Walliser huizen en een kapel, met uitzicht op de Matterhorn.' }),
  heel('ried', 'Rondje Bettmeralp – Ried', 'Winterwanderung von der Bettmeralp nach Ried und zurück auf die Bettmeralp', { van: 'bettmeralp', naar: 'bettmeralp', tekst: 'Door het bos onder het dorp. De klim zit in het tweede deel.' }),
  deel('herrenweg', 'Fiescheralp – Bettmeralp', knip(ra.c, BMA, ra.c[ra.c.length - 1]).reverse(), { van: 'fiescheralp', naar: 'bettmeralp', tekst: 'Vooral omlaag, met weids uitzicht. Dalen is zwaar voor de knieën: neem stokken mee.' }),
  heel('waldpromenade', 'Waldpromenade Bettmeralp', 'Winterwanderweg Waldpromenade Bettmeralp', { van: 'bettmeralp', naar: 'bettmeralp', tekst: 'Een wat langer rondje door het bos.' }),
  heel('gopplerluecke', 'Bettmeralp – Bettmersee – Riederalp', N.gop, { van: 'bettmeralp', naar: 'riederalp', tekst: 'Over de Gopplerlücke, met een flinke klim.' }),
  heel('moosfluh', 'Moosfluh – Riederalp', N.mf, { van: 'moosfluh', naar: 'riederalp', tekst: 'Mooi uitzicht op de gletscher, maar lang dalen.' }),
  heel('chueestall', 'Moosfluh – Chüestall – Riederalp', 'Winterwanderweg Moosfluh - Chüestall - Riederalp', { van: 'moosfluh', naar: 'riederalp', tekst: 'Lang, en flink omlaag.' }),
  heel('oberried', 'Riederalp – Oberried – Ried-Mörel', 'Winterwanderung von der Riederalp via Oberried nach Ried-Mörel', { van: 'riederalp', naar: 'riedmoerel', tekst: 'Bijna steeds omlaag, en heel lang.' }),
  heel('domo', 'Bettmeralp – Domo – Betten Dorf', 'Bettmeralp - Ried, Domo - Betten Dorf', { van: 'bettmeralp', naar: 'bettendorf', tekst: 'Bijna steeds omlaag, en heel lang.' }),
];
/* Trajecten waarvoor de Aletsch Arena wél open of dicht meldt. */
const trajecten = [
  ['moosfluh-hohfluh', knip(mf.c, mf.c[1], HOHFLUH)], ['hohfluh-riederfurka', knip(mf.c, HOHFLUH, FURKA)],
  ['riederalp-bettmeralp', knip(ra.c, ra.c[1], BMA)], ['bodu-riederalp', knip(gop.c, BODU, gop.c[gop.c.length - 1])], ['bodu-bettmeralp', knip(gop.c, gop.c[1], BODU)],
  ['bettmeralp-hitta', knip(ra.c, BMA, HITTA)], ['fiescheralp-hitta', knip(ra.c, HITTA, ra.c[ra.c.length - 1])],
].map(([id, c]) => ({ id, c }));

/* Pistes: alleen om te tonen en om te waarschuwen, nooit als looproute. */
const geom = e => (e.geometry || []).map(p => r5([p.lat, p.lon]));
const pistes = osm.filter(e => e.type === 'way' && /downhill|connection/.test((e.tags || {})['piste:type'] || '') && e.tags.area !== 'yes').map(e => ({ c: geom(e), t: e.tags })).filter(f => f.c.length > 1 && C.key(f.c[0]) !== C.key(f.c[f.c.length - 1]));
const stukken = pistes.flatMap(f => f.c.slice(1).map((q, i) => [f.c[i], q]));
const dichtbij = (p, st, max) => { let d = max; for (const [a, z] of st) { if (Math.min(Math.abs(a[0] - p[0]), Math.abs(z[0] - p[0])) > .01 || Math.min(Math.abs(a[1] - p[1]), Math.abs(z[1] - p[1])) > .014) continue; d = Math.min(d, C.project(p, a, z).d); } return d; };

const LIFTS = { // OSM-id → sleutel. Alleen liften waar wandelaars volgens de winterkaart 2026/27 in mogen.
  23384907: 'fiescheralp', 27470654: 'bettmeralp', 27470651: 'bettendorf', 27470653: 'bettendorf-bettmeralp', 7847306: 'riederalp', 1518765250: 'riedmoerel', 8112443: 'riederalp-west',
  23384596: 'moosfluh', 8062182: 'hohfluh', 23364268: 'bettmerhorn', 23384640: 'eggishorn', 29330954: 'wurzenbord' };
const liften = osm.filter(e => e.type === 'way' && LIFTS[e.id]).map(e => { const c = geom(e); if ((ele(c[0]) ?? 0) > (ele(c[c.length - 1]) ?? 0)) c.reverse(); return { id: LIFTS[e.id], c }; });
if (liften.length !== Object.keys(LIFTS).length) throw Error('liften ontbreken: ' + liften.map(l => l.id));

const alle = paden.flatMap(p => p.c.slice(1).map((q, i) => [p.c[i], q]));
const SOORT = { bench: 'bank', toilets: 'wc', restaurant: 'eten', cafe: 'eten' }, MAX = { bank: 40, wc: 150, eten: 100 };
const plekken = osm.filter(e => SOORT[(e.tags || {}).amenity] && !/^(no|private)$/.test(e.tags.access || '') && !(e.tags.amenity !== 'bench' && e.tags.amenity !== 'toilets' && !e.tags.name)).map(e => ({ s: SOORT[e.tags.amenity], p: r5(e.center ? [e.center.lat, e.center.lon] : [e.lat, e.lon]), ...(e.tags.name && e.tags.amenity !== 'toilets' ? { n: e.tags.name } : {}), ...(e.tags.phone || e.tags['contact:phone'] ? { tel: (e.tags.phone || e.tags['contact:phone']).split(';')[0].trim() } : {}), ...(e.tags.wheelchair === 'yes' ? { rolstoel: 1 } : {}) })).filter(x => dichtbij(x.p, alle, 200) < MAX[x.s]);

for (const t of paden) { // wat kom je tegen, op hoeveel meter vanaf het begin?
  const m = C.length(t.c), pt = []; for (let x = 0; x <= m; x += 10) pt.push(C.at(t.c, x)); t.langs = [];
  plekken.forEach((k, i) => { let best = null; pt.forEach((p, j) => { const d = C.dist(p, k.p); if (d < MAX[k.s] + 5) { if (!best) best = [d, j]; else if (d < best[0]) best = [d, j]; } else if (best && j - best[1] > 25) { t.langs.push([best[1] * 10, i]); best = null; } }); if (best) t.langs.push([best[1] * 10, i]); });
  t.langs.sort((a, z) => a[0] - z[0]); t.piste = []; let cur = null;
  pt.forEach((p, j) => { if (dichtbij(p, stukken, 50) < 10) { if (cur && j * 10 - cur[1] <= 40) cur[1] = j * 10; else t.piste.push(cur = [j * 10, j * 10]); } });
}
const at = new Date().toISOString().slice(0, 10);
/* Soms geeft de bron alleen het verschil tussen begin en eind. Meten we op de lijn duidelijk meer, dan geldt de hogere waarde: liever te zwaar dan te licht. */
for (const t of paden) { const [u, d] = hoogte(t.c); if (Math.min(t.up, t.down) <= 10 && u + d > (t.up + t.down) * 1.08) { t.up = Math.max(t.up, u); t.down = Math.max(t.down, d); } }
fs.writeFileSync(out, JSON.stringify({ at, bron: 'Winterwandelpaden © ASTRA, SchweizMobil en kanton Wallis (geo.admin.ch, stand 31-10-2026). Bankjes, wc’s, eten, liften en pistes © OpenStreetMap-bijdragers, ODbL.', paden, trajecten, liften, plekken, pistes: pistes.map(f => f.c) }));
for (const t of paden) console.log(t.id.padEnd(14), t.km, 'km', C.length(t.c).toFixed(0), 'm  op', t.up, 'neer', t.down, '| gemeten', hoogte(t.c).join('/'), '| piste', t.piste.map(x => x[0] + '+' + (x[1] - x[0] + 10)).join(' '), '| langs', t.langs.length);
for (const t of trajecten) console.log(t.id, Math.round(C.length(t.c)));
const tel = {}; plekken.forEach(k => tel[k.s] = (tel[k.s] || 0) + 1); console.log(tel, fs.statSync(out).size);
