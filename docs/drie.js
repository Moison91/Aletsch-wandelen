/* 3D-weergave op MapLibre. Wordt pas geladen als je hem opent. Reliëf komt uit data/relief.png, dus werkt offline. */
(function () {
'use strict';
const C = window.Core, Z = 12, X0 = 2137, Y0 = 1448; // linkerbovenhoek van het mozaïek, zie tools/relief.py
const LC = { open: '#168a3a', dicht: '#b3202a', '': '#4a5460' };
let ready = null, icons = {};
const css = u => new Promise(r => { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = u; l.onload = l.onerror = r; document.head.append(l); });
const js = u => new Promise((r, j) => { const l = document.createElement('script'); l.src = u; l.onload = r; l.onerror = () => { l.remove(); j(Error('script')); }; document.head.append(l); });

let outer = () => null;
async function prepare() {
  if (!window.maplibregl) await Promise.all([css('vendor/maplibre-gl.css'), js('vendor/maplibre-gl.js')]);
  const res = await fetch('data/relief.png'); if (!res.ok) throw Error('relief');
  const im = await createImageBitmap(await res.blob(), { colorSpaceConversion: 'none', premultiplyAlpha: 'none' });
  const c = document.createElement('canvas'), W = c.width = im.width, H = c.height = im.height, g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0);
  const d = g.getImageData(0, 0, W, H).data, h = new Float32Array(W * H); for (let i = 0; i < h.length; i++) h[i] = d[i * 4] * 256 + d[i * 4 + 1] + d[i * 4 + 2] / 256 - 32768;
  const lonOf = v => v / 2 ** Z * 360 - 180, latOf = v => Math.atan(Math.sinh(Math.PI * (1 - 2 * v / 2 ** Z))) * 180 / Math.PI;
  // iedere gevraagde tegel uit het ene mozaïek rekenen; voorbij de rand neemt het grove raster het geleidelijk over
  maplibregl.addProtocol('relief', async q => {
    const [z, x, y] = q.url.slice(9).split('/').map(Number), k = 2 ** (Z - z), t = document.createElement('canvas'); t.width = t.height = 256;
    const o = t.getContext('2d'), out = o.createImageData(256, 256), a = out.data;
    for (let j = 0; j < 256; j++) { const V = ((y + (j + .5) / 256) * k - Y0) * 256 - .5, v = Math.max(0, Math.min(H - 1.001, V)), lat = latOf(V / 256 + Y0), r = v | 0, fy = v - r;
      for (let i = 0; i < 256; i++) { const U = ((x + (i + .5) / 256) * k - X0) * 256 - .5, u = Math.max(0, Math.min(W - 1.001, U)), s = u | 0, fx = u - s, n = r * W + s;
        let e = (h[n] * (1 - fx) + h[n + 1] * fx) * (1 - fy) + (h[n + W] * (1 - fx) + h[n + W + 1] * fx) * fy + 32768; const b = (j * 256 + i) * 4, edge = Math.min(U, V, W - 1 - U, H - 1 - V);
        if (edge < 60) { const o2 = outer([Math.max(46.051, Math.min(46.699, lat)), Math.max(7.501, Math.min(8.648, lonOf(U / 256 + X0)))]); if (o2 != null) { const f = Math.max(0, edge / 60); e = e * f + (o2 + 32768) * (1 - f); } }
        a[b] = e >> 8; a[b + 1] = e & 255; a[b + 2] = (e % 1) * 256; a[b + 3] = 255; } }
    o.putImageData(out, 0, 0); return { data: await (await new Promise(f => t.toBlob(f, 'image/png'))).arrayBuffer() };
  });
}

/* Labels als plaatje tekenen: zo is er geen lettertypeserver nodig. */
function label(id) {
  const [k, a, b] = id.split('|'), c = document.createElement('canvas'), g = c.getContext('2d'), R = 3, font = s => g.font = '700 ' + s * R + 'px "Barlow Condensed",Barlow,sans-serif';
  if (k === 'P') { // bankje, wc of eten: vierkant bordje
    const S = 30; c.width = c.height = S * R; g.beginPath(); g.roundRect(1.5 * R, 1.5 * R, (S - 3) * R, (S - 3) * R, 7 * R); g.fillStyle = { bank: '#7a4a1e', wc: '#12305c', eten: '#fff' }[a]; g.fill(); g.lineWidth = 2 * R; g.strokeStyle = a === 'eten' ? '#14181d' : '#fff'; g.stroke(); const z = 19 / 24 * R; g.translate(5.5 * R, 5.5 * R); g.scale(z, z); g.lineWidth = 2.4; g.lineCap = g.lineJoin = 'round'; g.strokeStyle = a === 'eten' ? '#14181d' : '#fff'; g.stroke(new Path2D(/d="([^"]+)"/.exec(icons[a])[1]));
  } else if (k === 'L') { // rond liftsymbool of vierkant voor eten
    const S = 34; c.width = c.height = S * R; g.beginPath(); g.arc(S / 2 * R, S / 2 * R, (S / 2 - 1.5) * R, 0, 7);
    g.fillStyle = LC[a]; g.fill(); g.lineWidth = 2 * R; g.strokeStyle = '#fff'; g.stroke(); const z = (S - 12) / 24 * R; g.translate(6 * R, 6 * R); g.scale(z, z); g.lineWidth = 2.4; g.lineCap = g.lineJoin = 'round'; g.strokeStyle = '#fff'; g.stroke(new Path2D(/d="([^"]+)"/.exec(icons[b])[1]));
  } else if (k === 'S' || k === 'd') { // naambordje met pootje
    const big = k === 'd' ? 19 : 16; font(big); const sk = b === 'zon' || b === 'grijs' || b === 'half', w = g.measureText(a).width / R + 14 + (sk ? 20 : 0), H = big + 9; c.width = w * R; c.height = (H + 6) * R; font(big); g.fillStyle = k === 'd' ? '#12305c' : '#1c7fc2'; g.beginPath(); g.roundRect(0, 0, w * R, H * R, 3 * R); g.fill(); g.beginPath(); g.moveTo((w / 2 - 5) * R, H * R); g.lineTo((w / 2 + 5) * R, H * R); g.lineTo(w / 2 * R, (H + 6) * R); g.fill(); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(a, (w + (sk ? 20 : 0)) * R / 2, (H / 2 + .8) * R);
    if (sk) { const x = 14 * R, y = H / 2 * R; g.beginPath(); if (b !== 'grijs') { if (b === 'half') { g.save(); g.translate(3 * R, -2.5 * R); } g.fillStyle = g.strokeStyle = '#ffd23c'; g.arc(x, y, 4 * R, 0, 7); g.fill(); g.lineWidth = 1.7 * R; g.lineCap = 'round'; g.beginPath(); for (let i = 0; i < 8; i++) { const h = i * Math.PI / 4; g.moveTo(x + Math.cos(h) * 6 * R, y + Math.sin(h) * 6 * R); g.lineTo(x + Math.cos(h) * 8 * R, y + Math.sin(h) * 8 * R); } g.stroke(); if (b === 'half') { g.restore(); g.beginPath(); } } if (b !== 'zon') { g.fillStyle = '#cfd8e2'; for (const [dx, dy, r] of [[-4, 1.5, 3.5], [0, -1, 4.6], [4.5, 1.5, 3.5]]) { g.moveTo(x + dx * R, y + dy * R); g.arc(x + dx * R, y + dy * R, r * R, 0, 7); } g.rect(x - 4 * R, y, 8.5 * R, 5 * R); g.fill(); } }
  }
  else {
    const big = k === 's' ? 17 : 15; font(big); const t = b ? a + '  ' + b + ' m' : a, w = g.measureText(t).width / R + 10; c.width = w * R; c.height = (k === 't' ? 34 : 24) * R; font(big); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 4 * R; g.strokeStyle = '#fff'; g.fillStyle = k === 'g' ? '#1a5f8f' : '#14181d';
    g.strokeText(t, w * R / 2, 12 * R); g.fillText(t, w * R / 2, 12 * R); if (k === 't') { g.beginPath(); g.moveTo(w * R / 2 - 5 * R, 24 * R); g.lineTo(w * R / 2 + 5 * R, 24 * R); g.lineTo(w * R / 2, 32 * R); g.fill(); }
  }
  return { data: g.getImageData(0, 0, c.width, c.height), ratio: R };
}
const pt = p => ({ type: 'Point', coordinates: [p[1], p[0]] }), ln = l => ({ type: 'LineString', coordinates: l.map(p => [p[1], p[0]]) });
const fc = a => ({ type: 'FeatureCollection', features: a }), ft = (geometry, properties = {}) => ({ type: 'Feature', geometry, properties });
const none = fc([]), CLEAR = (() => { const c = document.createElement('canvas'); c.width = c.height = 2; return c.toDataURL(); })();

async function open(el, o) {
  outer = o.far; icons = o.icons;
  const corners = ([a, b]) => [[a[1], a[0]], [b[1], a[0]], [b[1], b[0]], [a[1], b[0]]], W = (a, b, f = 1) => ['interpolate', ['linear'], ['zoom'], 11, f === 1 ? a : ['*', a, f], 15, f === 1 ? b : ['*', b, f]];
  await (ready || (ready = prepare().catch(e => { ready = null; throw e; })));
  await document.fonts.load('700 14px "Barlow Condensed"').catch(() => {});
  const b = o.box, coords = [[b[1], b[2]], [b[3], b[2]], [b[3], b[0]], [b[1], b[0]]]; // west-noord, met de klok mee
  const raster = (id, vis) => ({ id, type: 'raster', source: id, layout: { visibility: vis ? 'visible' : 'none' }, paint: { 'raster-fade-duration': 150 } });
  const line = (id, src, paint, filter) => ({ id, type: 'line', source: src, ...(filter ? { filter } : {}), layout: { 'line-cap': 'round', 'line-join': 'round' }, paint });
  const icon = (id, src, extra) => ({ id, type: 'symbol', source: src, layout: { 'icon-image': ['get', 'i'], 'icon-padding': 6, ...extra } });
  const map = new maplibregl.Map({
    container: el, center: [8.073, 46.402], zoom: 12.3, pitch: 62, bearing: -28, minZoom: 10.2, maxZoom: 18, maxPitch: 78, attributionControl: false, pixelRatio: Math.min(2, devicePixelRatio || 1), maxBounds: [[7.55, 45.95], [8.75, 46.75]],
    style: {
      version: 8,
      sources: {
        dem: { type: 'raster-dem', tiles: ['relief://{z}/{x}/{y}'], tileSize: 256, encoding: 'terrarium', minzoom: 8, maxzoom: 13 },
        dem2: { type: 'raster-dem', tiles: ['relief://{z}/{x}/{y}'], tileSize: 256, encoding: 'terrarium', minzoom: 8, maxzoom: 13 },
        kaart: { type: 'raster', tiles: [o.winter], tileSize: 256, minzoom: 10, maxzoom: 18 }, kaartG: { type: 'raster', tiles: [o.winter], tileSize: 256, minzoom: 12, maxzoom: 18, bounds: [8.196, 46.42, 8.35, 46.5588] }, kaartO: { type: 'raster', tiles: [o.winter], tileSize: 256, minzoom: 9, maxzoom: 18, bounds: [8.3497, 46.40, 8.75, 46.75] }, kaartW: { type: 'raster', tiles: [o.winter], tileSize: 256, minzoom: 9, maxzoom: 18, bounds: [7.55, 45.95, 8.0, 46.255] }, foto: { type: 'raster', tiles: [o.foto], tileSize: 256, minzoom: 10, maxzoom: 17 },
        dichtbij: { type: 'raster', tiles: [o.winter], tileSize: 256, minzoom: 16, maxzoom: 18 }, straat: { type: 'geojson', data: none }, straatnaam: { type: 'geojson', data: none }, aan: { type: 'geojson', data: none },
        land: { type: 'image', url: o.land[0][0], coordinates: corners(o.land[0][1]) }, land2: { type: 'image', url: o.land[1][0], coordinates: corners(o.land[1][1]) }, huizen: { type: 'geojson', data: none },
        shade: { type: 'image', url: CLEAR, coordinates: coords }, steil: { type: 'raster', tiles: [o.steil], tileSize: 256, minzoom: 10, maxzoom: 17 }, weg: { type: 'geojson', data: none }, ring: { type: 'geojson', data: none }, pist: { type: 'geojson', data: none }, piste: { type: 'geojson', data: none }, poi: { type: 'geojson', data: none }, lift: { type: 'geojson', data: none }, route: { type: 'geojson', data: none }, track: { type: 'geojson', data: none }, pins: { type: 'geojson', data: none }, names: { type: 'geojson', data: none },
      },
      terrain: { source: 'dem', exaggeration: 1.35 },
      sky: { 'sky-color': '#4f97d8', 'horizon-color': '#dcebf7', 'fog-color': '#dfeaf4', 'sky-horizon-blend': .7, 'horizon-fog-blend': .6, 'fog-ground-blend': .75 },
      layers: [
        { id: 'grond', type: 'background', paint: { 'background-color': '#f7fafd' } },
raster('land', true), raster('land2', true), raster('kaartO', true), raster('kaartW', true), { ...raster('kaartG', true), minzoom: 12 }, // buiten het skigebied is onze eigen kaart te grof
        // van dichtbij: eigen straten (werken zonder bereik), met daarop de scherpe winterkaart
        { ...line('straat0', 'straat', { 'line-color': '#7c8894', 'line-width': ['interpolate', ['linear'], ['zoom'], 14, 2.5, 16, 8, 18, 20] }), minzoom: 14 }, { ...line('straat', 'straat', { 'line-color': '#fff', 'line-width': ['interpolate', ['linear'], ['zoom'], 14, 1.4, 16, 5.5, 18, 17] }), minzoom: 14 },
        { ...raster('dichtbij', true), minzoom: 15 },
        raster('kaart', false), raster('foto', false),
        { id: 'reliëf', type: 'hillshade', source: 'dem2', paint: { 'hillshade-exaggeration': .12, 'hillshade-shadow-color': '#3f6590', 'hillshade-highlight-color': '#ffffff', 'hillshade-accent-color': '#7d9fc4', 'hillshade-illumination-direction': 200, 'hillshade-illumination-anchor': 'map' } },
        { id: 'shade', type: 'raster', source: 'shade', layout: { visibility: 'none' }, paint: { 'raster-fade-duration': 0, 'raster-resampling': 'linear' } },
        { id: 'steil', type: 'raster', source: 'steil', layout: { visibility: 'none' }, paint: { 'raster-opacity': .45 } },
        { id: 'huizen', type: 'fill-extrusion', source: 'huizen', minzoom: 12.8, paint: { 'fill-extrusion-color': '#9a6b4b', 'fill-extrusion-height': 11, 'fill-extrusion-vertical-gradient': true } },
        line('piste', 'piste', { 'line-color': '#7fb0dc', 'line-width': W(1.2, 5), 'line-opacity': .75 }),
        line('pist0', 'pist', { 'line-color': '#fff', 'line-width': W(6, 12) }), line('pist', 'pist', { 'line-color': ['get', 'c'], 'line-width': W(3.6, 7.5) }),
        line('lift0', 'lift', { 'line-color': '#fff', 'line-width': W(3.4, 9.5) }), line('lift', 'lift', { 'line-color': ['get', 'c'], 'line-width': W(2.2, 6) }),
        line('track', 'track', { 'line-color': '#6a3fb5', 'line-width': 5 }),
        { id: 'aan0', type: 'line', source: 'aan', layout: { 'line-join': 'round', 'line-cap': 'round' }, paint: { 'line-color': '#fff', 'line-width': 12 } }, { id: 'aan', type: 'line', source: 'aan', layout: { 'line-join': 'round' }, paint: { 'line-color': '#1769c9', 'line-width': 7, 'line-dasharray': [1.6, .8] } },
        line('route0', 'route', { 'line-color': '#fff', 'line-width': 14 }), line('route', 'route', { 'line-color': '#c2005f', 'line-width': 8 }), line('weg', 'weg', { 'line-color': '#aab3bd', 'line-width': 8 }),
        { id: 'ring', type: 'fill', source: 'ring', paint: { 'fill-color': '#1769c9', 'fill-opacity': .14 } },
        line('raak', 'pist', { 'line-color': '#000', 'line-width': 26, 'line-opacity': 0 }), line('raakl', 'lift', { 'line-color': '#000', 'line-width': 22, 'line-opacity': 0 }),
        { ...icon('straatnaam', 'straatnaam', { 'symbol-placement': 'line-center', 'icon-rotation-alignment': 'map', 'icon-pitch-alignment': 'viewport', 'icon-keep-upright': true, 'icon-padding': 3, 'symbol-sort-key': ['get', 'n'] }), minzoom: 14.8 },
        { ...icon('poi', 'poi', { 'symbol-sort-key': ['get', 'n'], 'icon-padding': 2 }), minzoom: 13.2 }, { ...icon('pins', 'pins', { 'symbol-sort-key': ['get', 'n'] }), minzoom: 10.8 }, { ...icon('names', 'names', { 'icon-anchor': 'bottom', 'icon-padding': 0, 'symbol-sort-key': ['get', 'n'] }), maxzoom: 15.8 }, // dichterbij tellen de straatnamen
      ],
    },
  });
  map.on('styleimagemissing', e => { if (map.hasImage(e.id)) return; const l = label(e.id); map.addImage(e.id, l.data, { pixelRatio: l.ratio }); });
  await new Promise((r, j) => { map.once('load', r); setTimeout(() => j(Error('traag')), 25000); }).catch(e => { map.remove(); throw e; });
  const set = (s, d) => map.getSource(s).setData(d), marks = {};
  const mark = (k, p, cls, html) => { if (!p) { if (marks[k]) marks[k].remove(); delete marks[k]; return; } if (!marks[k]) { const e = document.createElement('div'); e.className = cls; e.innerHTML = html; marks[k] = new maplibregl.Marker({ element: e, anchor: k === 'goal' ? 'bottom-left' : 'center', opacityWhenCovered: k === 'goal' ? '0.5' : '1' }).setLngLat([p[1], p[0]]).addTo(map); } marks[k].setLngLat([p[1], p[0]]); };
  fetch('data/huizen.json').then(x => x.json()).then(a => set('huizen', fc(a.map(g => ft({ type: 'Polygon', coordinates: [g] }))))).catch(() => {});
  let pick = false, flat = false, flags = [], arrow = null; const HOME = { bearing: -26, pitch: 56 }, cam = () => flat ? { bearing: map.getBearing(), pitch: 0 } : HOME;
  map.on('rotate', () => o.onTurn(flat ? map.getBearing() : 0));
  map.on('click', e => { if (o.tik([+e.lngLat.lat.toFixed(5), +e.lngLat.lng.toFixed(5)])) return; const box = [[e.point.x - 12, e.point.y - 12], [e.point.x + 12, e.point.y + 12]], at = layers => map.queryRenderedFeatures(box, { layers }).find(x => x.properties.id), f = at(['names', 'pins', 'poi']) || at(['raak', 'raakl']); if (pick) return; if (f) o.onPick(f.properties.id); else if (flat) o.onTap([+e.lngLat.lat.toFixed(5), +e.lngLat.lng.toFixed(5)]); });
  let raf = 0, fitId = 0, bear = null; const stop = () => { if (!raf) return; cancelAnimationFrame(raf); raf = 0; pick = false; o.onFly(null); };
  for (const ev of ['mousedown', 'touchstart', 'wheel']) map.on(ev, stop);
  /* Eigen camerabeweging: easeTo houdt in MapLibre 5 de hoogte van het terrein niet bij, waardoor de camera in de berg belandt. */
  const jump = to => { const q = to.center && maplibregl.LngLat.convert(to.center), z = q && !flat && (map.queryTerrainElevation(q) || (o.ele([q.lat, q.lng]) || 0) * 1.35); map.jumpTo(z ? { ...to, elevation: z } : to); };
  let gl = 0; const halt = () => { cancelAnimationFrame(gl); gl = 0; };
  const glide = (to, ms, linear, done) => {
    halt(); const c = map.getCenter(), a = { x: c.lng, y: c.lat, z: map.getZoom(), b: map.getBearing(), p: map.getPitch() }, q = maplibregl.LngLat.convert(to.center), x = q.lng, y = q.lat, z = to.zoom ?? a.z, p = to.pitch ?? a.p, b = to.bearing ?? a.b, t0 = performance.now(); if (matchMedia('(prefers-reduced-motion: reduce)').matches) ms = 0;
    const run = () => { const t = ms ? Math.min(1, (performance.now() - t0) / ms) : 1, k = linear ? t : t * t * (3 - 2 * t); jump({ center: [a.x + (x - a.x) * k, a.y + (y - a.y) * k], zoom: a.z + (z - a.z) * k, bearing: turn(a.b, b, k), pitch: a.p + (p - a.p) * k }); if (t < 1) gl = requestAnimationFrame(run); else { gl = 0; done && done(); } };
    run();
  };
  for (const e of ['touchstart', 'mousedown', 'wheel']) map.on(e, () => { fitId++; halt(); });
  map.on('dragstart', e => e.originalEvent && o.onDrag());
  const turn = (a, b, k) => a + ((b - a + 540) % 360 - 180) * k;
  return {
    data({ paden, pistes, lifts, plekken, names, rustig }) {
      set('piste', fc(pistes.map(c => ft(ln(c))))); set('pist', fc(paden.map(f => ft(ln(f.c), { id: f.id, c: f.kleur })))); set('lift', fc(lifts.map(f => ft(ln(f.c), { id: f.id, c: LC[f.st] }))));
      map.setLayoutProperty('pist0', 'visibility', rustig ? 'none' : 'visible'); map.setPaintProperty('pist', 'line-opacity', rustig ? .35 : 1);
      set('pins', fc(lifts.map(f => ft(pt(C.at(f.c, C.length(f.c) / 2)), { id: f.id, i: 'L|' + f.st + '|' + f.t, n: 0 })))); set('poi', fc(plekken.map(x => ft(pt(x.p), { id: x.id, i: 'P|' + x.s, n: { wc: 0, eten: 1, bank: 2 }[x.s] }))));
      set('names', fc(names.map(x => ft(pt(x.p), { i: x.k + '|' + x.t + (x.z ? '|' + x.z : ''), n: x.k === 'd' ? 0 : x.k === 'S' ? 1 : 2, id: x.id || '' }))));
    },
    straten(a) { // per naam de langste stukken een bordje geven
      set('straat', fc(a.map(x => ft(ln(x.c))))); set('straatnaam', fc(a.filter(x => x.n).map(x => [x, C.length(x.c)]).filter(x => x[1] > 45).map(([x, m]) => ft(ln(x.c), { i: 's|' + x.n.replace(/\|/g, ' '), n: -m }))));
    },
    aan(l) { set('aan', l ? ft(ln(l)) : none); mark('begin', l ? l[l.length - 1] : null, 'beginbord', 'Begin'); },
    route(l) { set('route', l ? ft(ln(l)) : none); }, track(g) { set('track', g ? fc(g.filter(x => x.length > 1).map(x => ft(ln(x)))) : none); },
    flat(v, now) { // platte kaart: zelfde kaart, recht van boven, wel draaibaar
      stop(); halt(); fitId++; bear = null; const c = map.getCenter(); flat = v; if (v) { const b = map.getBearing(); map.setTerrain(null); map.jumpTo({ pitch: 0, bearing: b }); map.setMaxPitch(0); } else { map.setMaxPitch(78); map.setTerrain({ source: 'dem', exaggeration: 1.35 }); }
      map.setLayoutProperty('huizen', 'visibility', v ? 'none' : 'visible'); glide({ center: c, ...(v ? { bearing: 0, pitch: 0 } : HOME) }, now ? 0 : 600); o.onTurn(0);
    },
    north() { fitId++; glide({ center: map.getCenter(), bearing: 0 }, 400); },
    steep(v) { map.setLayoutProperty('steil', 'visibility', v ? 'visible' : 'none'); },
    gone(l) { set('weg', l && l.length > 1 ? ft(ln(l)) : none); },
    flags(a) { for (const m of flags) m.remove(); flags = a.map(x => { const e = document.createElement('div'); e.innerHTML = '<div class="flag ' + x.cls + '">' + x.svg + '</div>'; e.title = x.title; e.addEventListener('click', y => { y.stopPropagation(); x.on(); }); return new maplibregl.Marker({ element: e, anchor: 'bottom-left', opacityWhenCovered: '0.5' }).setLngLat([x.p[1], x.p[0]]).addTo(map); }); },
    aim(p, dir, acc) { // kijkrichting en onnauwkeurigheid
      if (!p || dir == null) { if (arrow) arrow.remove(); arrow = null; } else { if (!arrow) { const e = document.createElement('div'); e.className = 'me aim'; e.innerHTML = '<svg viewBox="0 0 50 50"><path d="M25 2l8 13H17z"/></svg>'; arrow = new maplibregl.Marker({ element: e, rotationAlignment: 'map', pitchAlignment: 'map', opacityWhenCovered: '1' }).setLngLat([p[1], p[0]]).addTo(map); } arrow.setLngLat([p[1], p[0]]).setRotation(dir); }
      set('ring', p && acc > 25 ? ft({ type: 'Polygon', coordinates: [[...Array(37).keys()].map(i => [p[1] + Math.sin(i / 18 * Math.PI) * acc / 111195 / Math.cos(p[0] * Math.PI / 180), p[0] + Math.cos(i / 18 * Math.PI) * acc / 111195])] }) : none);
    },
    me(p, demo) { mark('me', p, 'me' + (demo ? ' demo' : ''), '<i></i>'); if (marks.me) marks.me.getElement().classList.toggle('demo', !!demo); }, goal(p) { mark('goal', p, '', '<div class="flag">' + o.flag + '</div>'); },
    base(k) { for (const x of ['kaart', 'foto']) map.setLayoutProperty(x, 'visibility', k === x ? 'visible' : 'none'); map.setPaintProperty('reliëf', 'hillshade-exaggeration', k === 'sneeuw' ? .12 : .25); for (const x of ['land', 'land2', 'dichtbij']) map.setLayoutProperty(x, 'visibility', k === 'sneeuw' ? 'visible' : 'none'); },
    shade(u) { map.setLayoutProperty('shade', 'visibility', u ? 'visible' : 'none'); if (u) map.getSource('shade').updateImage({ url: u, coordinates: coords }); },
    pad(p) { map.setPadding(p); },
    fit(c, pad) { halt(); const kort = c.length > 1 && C.length(c) < 2200; // straten in het dorp: dichterbij // zoekt een stand waarin alles echt in beeld is, naast het paneel
      stop(); bear = null; const at = cam(), was = { center: map.getCenter(), zoom: map.getZoom(), bearing: map.getBearing(), pitch: map.getPitch() }, w = el.clientWidth, H = el.clientHeight, n = Math.max(1, c.length / 40 | 0), pts = c.filter((_, i) => i % n === 0 || i === c.length - 1).map(p => [p[1], p[0]]);
      const mid = k => (Math.min(...pts.map(p => p[k])) + Math.max(...pts.map(p => p[k]))) / 2, aw = Math.max(80, w - pad.left - pad.right), ah = Math.max(80, H - pad.top - pad.bottom), id = ++fitId;
      map.setPadding({ top: 0, bottom: 0, left: 0, right: 0 }); jump({ center: [mid(0), mid(1)], zoom: 12.5, ...at });
      const better = () => { // één stap dichterbij: afwijking in pixels omrekenen naar meters op de grond
        const q = pts.map(p => map.project(p)), xs = q.map(p => p.x), ys = q.map(p => p.y), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), z0 = map.getZoom(), c = map.getCenter();
        const z = Math.max(10.2, Math.min(kort ? 16.7 : 15, z0 + Math.max(-.7, Math.min(.7, Math.log2(Math.min(aw / Math.max(20, x1 - x0), ah / Math.max(20, y1 - y0))))))), dx = (x0 + x1) / 2 - (pad.left + aw / 2), dy = (y0 + y1) / 2 - (pad.top + ah / 2);
        const mpp = 78271.5 * Math.cos(c.lat * Math.PI / 180) / 2 ** z0, a = map.getBearing() * Math.PI / 180, X = dx * mpp, Y = -dy * mpp / (flat ? 1 : Math.cos(56 * Math.PI / 180) / .8), E = X * Math.cos(a) + Y * Math.sin(a), N = Y * Math.cos(a) - X * Math.sin(a);
        return { off: Math.hypot(dx, dy) + Math.abs(z - z0) * 100, to: { center: [c.lng + E / 111195 / Math.cos(c.lat * Math.PI / 180), c.lat + N / 111195], zoom: z, ...at } };
      };
      for (let i = 0; i < 12; i++) jump(better().to);
      const to = { center: map.getCenter(), zoom: map.getZoom(), ...at }; jump(was); let left = 4;
      const check = () => { if (id !== fitId || raf || left-- <= 0) return; const b2 = better(); if (b2.off > 14) { glide(b2.to, 250, false, check); } };
      glide(to, 800, false, () => setTimeout(check, 60));
    },
    look(p, zoom) { fitId++; if (!raf) glide({ center: [p[1], p[0]], ...(zoom ? { zoom } : {}) }, 700); },
    follow(p, dir, ms, dicht) { fitId++; if (raf) return; bear = bear == null || dir == null ? dir ?? map.getBearing() : turn(bear, dir, .25); glide({ center: [p[1], p[0]], ...(flat ? {} : { bearing: bear, pitch: 54 }), zoom: Math.max(dicht ? 16.2 : 14.3, Math.min(dicht ? 17.5 : 16, map.getZoom())) }, ms, true); },
    fly(l, from = 0) { // camera zweeft achter een punt aan dat de lijn volgt
      stop(); halt(); fitId++; const M = C.length(l), v = M / Math.max(20, Math.min(60, M / 100)); let m = from >= M - 20 ? 0 : from, last = 0, dir = C.bearing(C.at(l, m), C.at(l, Math.min(M, m + 400))), zoom = map.getZoom(); pick = true;
      const run = t => { const dt = Math.min(.1, (t - (last || t)) / 1000); last = t; m = Math.min(M, m + v * dt); const p = C.at(l, m), q = C.at(l, Math.min(M, m + 350)); if (C.dist(p, q) > 40) dir = turn(dir, C.bearing(p, q), Math.min(1, dt * 1.1)); zoom += (14.5 - zoom) * Math.min(1, dt * 1.5);
        jump({ center: [p[1], p[0]], bearing: dir, pitch: 58, zoom }); mark('fly', p, 'me demo', '<i></i>');
        if (m >= M) { raf = 0; pick = false; mark('fly'); o.onFly(null, true); return; } raf = requestAnimationFrame(run); o.onFly(m); };
      raf = requestAnimationFrame(run);
    },
    stop() { stop(); mark('fly'); }, get flying() { return !!raf; }, resize() { map.resize(); }, remove() { stop(); halt(); map.remove(); }, map,
  };
}
window.Drie = { open };
})();
