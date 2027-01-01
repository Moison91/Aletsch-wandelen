/* Rekenkern van Aletsch Wandelen: geen scherm, geen netwerk. Werkt in de browser én in Node (tests). Deels uit Aletsch Kompas. */
(function (root) {
'use strict';
const RAD = Math.PI / 180;
function dist(a, b) {
  const x = (b[1] - a[1]) * Math.cos((a[0] + b[0]) / 2 * RAD), y = b[0] - a[0];
  return Math.sqrt(x * x + y * y) * 111195;
}
const key = p => p[0].toFixed(5) + ',' + p[1].toFixed(5);
function length(c) { let m = 0; for (let i = 1; i < c.length; i++) m += dist(c[i - 1], c[i]); return m; }
function terrain(buf, g = { s: 46.34, w: 7.97, dLat: .0005, dLon: .0007, rows: 241, cols: 301 }) {
  const v = new DataView(buf);
  const at = (r, c) => v.getInt16((r * g.cols + c) * 2, true);
  return p => {
    const y = (p[0] - g.s) / g.dLat, x = (p[1] - g.w) / g.dLon;
    if (!(y >= 0 && x >= 0 && y < g.rows - 1 && x < g.cols - 1)) return null;
    const r = Math.floor(y), c = Math.floor(x), t = y - r, u = x - c;
    return (at(r, c) * (1 - u) + at(r, c + 1) * u) * (1 - t) + (at(r + 1, c) * (1 - u) + at(r + 1, c + 1) * u) * t;
  };
}
function project(p, a, b) {
  const k = Math.cos(p[0] * RAD), x = (b[1] - a[1]) * k, y = b[0] - a[0];
  const t = Math.max(0, Math.min(1, ((p[1] - a[1]) * k * x + (p[0] - a[0]) * y) / (x * x + y * y || 1)));
  const q = [a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])];
  return { t, p: q, d: dist(p, q) };
}
function nearestOn(p, line) {
  let best = { d: Infinity, m: 0 }, run = 0;
  for (let i = 1; i < line.length; i++) {
    const h = project(p, line[i - 1], line[i]), len = dist(line[i - 1], line[i]);
    if (h.d < best.d) best = { d: h.d, m: run + h.t * len, p: h.p, i };
    run += len;
  }
  return best;
}
class Heap {
  constructor() { this.a = []; }
  push(k, v) {
    const a = this.a; let i = a.push([k, v]) - 1;
    while (i) { const j = i - 1 >> 1; if (a[j][0] <= a[i][0]) break; [a[i], a[j]] = [a[j], a[i]]; i = j; }
  }
  pop() {
    const a = this.a, r = a[0], z = a.pop();
    if (a.length) {
      a[0] = z;
      for (let i = 0; ;) {
        let j = 2 * i + 1; if (j >= a.length) break;
        if (j + 1 < a.length && a[j + 1][0] < a[j][0]) j++;
        if (a[i][0] <= a[j][0]) break;
        [a[i], a[j]] = [a[j], a[i]]; i = j;
      }
    }
    return r;
  }
}
function at(l, m) { for (let i = 1; i < l.length; i++) { const d = dist(l[i - 1], l[i]); if (m <= d || i === l.length - 1) { const t = d ? Math.min(1, m / d) : 0; return [l[i - 1][0] + t * (l[i][0] - l[i - 1][0]), l[i - 1][1] + t * (l[i][1] - l[i - 1][1])]; } m -= d; } return l[0]; }
function smooth(c) { for (let k = 0; k < 2 && c.length > 2; k++) { const o = [c[0]]; for (let i = 0; i < c.length - 1; i++) { const a = c[i], b = c[i + 1]; if (i) o.push([a[0] * .75 + b[0] * .25, a[1] * .75 + b[1] * .25]); if (i < c.length - 2) o.push([a[0] * .25 + b[0] * .75, a[1] * .25 + b[1] * .75]); } o.push(c[c.length - 1]); c = o; } return c; }
function sky(time, ghi, top, now = Date.now()) {
  let i = ghi.length - 1; while (i >= 0 && ghi[i] == null) i--;
  const none = { k: '', at: i < 0 ? 0 : time[i] * 1000 }; if (i < 0 || now - none.at > 54e5) return none;
  if (top[i] < 200) return { ...none, k: 'laag' };
  const q = j => j >= 0 && ghi[j] != null && top[j] >= 200 ? ghi[j] / top[j] : null, v = q(i), old = q(i - 6);
  return { ...none, k: v >= .6 ? 'zon' : v < .3 ? 'grijs' : 'half', q: v, trend: old == null ? 0 : v - old > .2 ? 1 : v - old < -.2 ? -1 : 0 };
}
function station(csv, now = Date.now()) {
  const l = csv.trim().split(/\r?\n/), H = l[0].split(';'), get = n => { const x = c[H.indexOf(n)]; return x == null || x === '' || isNaN(x) ? null : +x; }; let c = l[l.length - 1].split(';');
  const m = /(\d+)\.(\d+)\.(\d+) (\d+):(\d+)/.exec(c[1] || ''); if (!m) return null; const at = Date.UTC(m[3], m[2] - 1, m[1], m[4], m[5]);
  return now - at > 54e5 ? null : { at, sun: get('sre000z0'), t: get('tre200s0'), rh: get('ure200s0'), gust: get('fu3010z1') };
}
function bearing(a, b) { return (Math.atan2((b[1] - a[1]) * Math.cos(a[0] * RAD), b[0] - a[0]) / RAD + 360) % 360; }
function sun(t, [lat, lon]) {
  const d = (t - 946728e6) / 864e5, g = (357.529 + .98560028 * d) * RAD, L = (280.459 + .98564736 * d + 1.915 * Math.sin(g) + .02 * Math.sin(2 * g)) * RAD, e = 23.436 * RAD;
  const ra = Math.atan2(Math.cos(e) * Math.sin(L), Math.cos(L)), dec = Math.asin(Math.sin(e) * Math.sin(L)), H = ((18.697374558 + 24.06570982441908 * d) * 15 + lon) * RAD - ra, f = lat * RAD;
  return { alt: Math.asin(Math.sin(f) * Math.sin(dec) + Math.cos(f) * Math.cos(dec) * Math.cos(H)) / RAD, az: (Math.atan2(-Math.sin(H), Math.tan(dec) * Math.cos(f) - Math.sin(f) * Math.cos(H)) / RAD + 360) % 360 };
}
function sunny(p, s, near, far) {
  if (s.alt <= 0) return false; const z0 = near(p) ?? far(p); if (z0 == null) return true;
  const tan = Math.tan(s.alt * RAD), dy = Math.cos(s.az * RAD) / 111195, dx = Math.sin(s.az * RAD) / 111195 / Math.cos(p[0] * RAD);
  for (let d = 90; d < 45e3; d += Math.max(50, d * .05)) {
    const line = z0 + 3 + d * tan; if (line > 4500) return true;
    const q = [p[0] + dy * d, p[1] + dx * d], z = (d < 4000 ? near(q) : null) ?? far(q); if (z == null) return true;
    if (z - d * d / 14.65e6 > line) return false; // kromming van de aarde en breking
  }
  return true;
}

/* Rustig tempo: 2,4 km per uur, plus 12 minuten per 100 m stijgen en 6 minuten per 100 m dalen. Komt uit op ongeveer anderhalf keer de officiële tijd. */
const TEMPO = 1.5, sec = (m, up = 0, down = 0) => m / .667 + up * 7.2 + down * 3.6;
const duur = t => t.min ? t.min * 60 * TEMPO : sec(t.km * 1000, t.up, t.down);
/* Makkelijk telt klimmen en dalen mee: 100 m klimmen weegt als 1 km, 200 m dalen ook. */
function zwaarte(t) { const s = t.km + t.up / 100 + t.down / 200; if (t.down > 400 || t.up > 200) return 'zwaar'; return s <= 7.1 && t.up <= 100 ? 'makkelijk' : s <= 9.1 && t.up <= 170 ? 'middel' : 'zwaar'; }

/* ---------- open of dicht ---------- */
const VERS = 144e5; // ouder dan vier uur telt niet meer
const LIFTNAAM = { fiescheralp: 'Fiesch – Fiescheralp', bettmeralp: 'Bettmeralp Talstation – Bettmeralp', bettendorf: 'Bettmeralp Talstation – Betten Dorf', 'bettendorf-bettmeralp': 'Betten Dorf – Bettmeralp', riederalp: 'Mörel – Greich – Riederalp Mitte', riedmoerel: 'Mörel – Ried-Mörel', 'riederalp-west': 'Ried-Mörel – Riederalp West',
  moosfluh: 'Riederalp – Moosfluh Riederalp', hohfluh: 'Hohfluh Riederalp', bettmerhorn: 'Bettmeralp – Bettmerhorn', eggishorn: 'Fiescheralp – Eggishorn', wurzenbord: 'Wurzenbord Bettmeralp' };
const norm = s => String(s || '').toLowerCase().normalize('NFD').replace(/[^a-z0-9]/g, '');
function liftStatus(id, live, now = Date.now()) { // 'open', 'dicht' of '' (niet bekend)
  if (!live || !live.at || now - live.at > VERS || live.at - now > 6e5) return '';
  const st = new Set((live.lifts || []).filter(x => norm(x.name) === norm(LIFTNAAM[id])).map(x => x.status)); return st.size !== 1 ? '' : st.has('open') ? 'open' : st.has('closed') ? 'dicht' : '';
}
/* Welke stukken van een pad vallen onder een gemeld traject? Eén keer uitrekenen, geeft per 25 m het traject of ''. */
function dekking(c, trajecten) {
  const m = length(c), o = [], hok = trajecten.map(t => { const a = t.c.map(p => p[0]), b = t.c.map(p => p[1]); return [Math.min(...a) - .0002, Math.max(...a) + .0002, Math.min(...b) - .0003, Math.max(...b) + .0003]; });
  for (let x = 12; x < m; x += 25) { const p = at(c, x), t = trajecten.find((t, i) => p[0] > hok[i][0] && p[0] < hok[i][1] && p[1] > hok[i][2] && p[1] < hok[i][3] && nearestOn(p, t.c).d < 12); o.push(t ? t.id : ''); }
  return o;
}
/* 'open' alleen als het hele pad open is gemeld; 'dicht' als een stuk dicht is; 'deels' als van een deel niets bekend is. */
function padStatus(dek, stand, now = Date.now()) {
  if (!stand || !stand.at || now - stand.at > VERS || stand.at - now > 6e5 || !dek.length) return '';
  const w = dek.map(d => d && stand.paden[d] || ''), n = k => w.filter(x => x === k).length;
  if (n('dicht') >= 3) return 'dicht'; if (n('open') >= dek.length * .95) return 'open'; return n('open') >= dek.length * .2 ? 'deels' : '';
}

/* ---------- liften: laatste rit ---------- */
const hm = t => { const [a, b] = t.split(':'); return a * 60 + +b; };
const dag = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
/* Volgens de dienstregeling 2027 en de betriebszeiten winter 2026/27 van de Aletsch Bahnen. Buiten die periode: null. */
function laatsteRit(id, d = new Date()) {
  const x = dag(d), w = d.getDay(); if (x < '2026-12-19' || x > '2027-04-03') return null; const laat = x >= '2027-03-20';
  return { fiescheralp: '21:35', bettmeralp: w === 5 ? '21:50' : w === 6 ? '20:50' : w === 0 ? '19:50' : '17:50', bettendorf: '22:57', 'bettendorf-bettmeralp': '22:50', riederalp: '22:03', riedmoerel: '21:44', 'riederalp-west': '21:39',
    moosfluh: laat ? '16:00' : '16:30', hohfluh: laat ? '16:00' : '16:30', bettmerhorn: x >= '2027-01-23' && !laat ? '16:30' : '16:00', eggishorn: '15:50', wurzenbord: laat ? '14:00' : '16:30' }[id] || null;
}
/* Tot hoe laat kun je beginnen? Voor donker terug, en een half uur voor de laatste lift. */
function uiterlijk(t, d, zonOnder, lift) {
  const n = new Date(d); n.setHours(0, 0, 0, 0); let eind = zonOnder - 18e5; const l = lift && laatsteRit(lift, d); if (l) eind = Math.min(eind, +n + (hm(l) - 30) * 6e4); return eind - duur(t) * 1000;
}
function zonOnder(d, p) { const n = new Date(d); n.setHours(12, 0, 0, 0); let t = +n; while (sun(t, p).alt > -.8 && t < +n + 36e6) t += 6e4; return t; }

/* ---------- netwerk van winterwandelpaden ---------- */
const WEEG = [1, 1.7, 2.4]; // gewone straat, drukke weg, trap of paadje
function net(paden, ele = () => null, straten = []) {
  const punten = [], lijst = [], vind = new Map(), rand = new Map();
  const knoop = p => { const k = key(p); let i = vind.get(k); if (i == null) { i = punten.length; punten.push(p); lijst.push([]); vind.set(k, i); } return i; };
  const verbind = (a, b, pad, piste, traject, straat) => { if (a === b) return; const k = Math.min(a, b) + '-' + Math.max(a, b); const oud = rand.get(k); if (oud) { if (traject) oud.traject = traject; return; } const m = dist(punten[a], punten[b]), r = { a, b, m, pad, piste, traject, straat }; rand.set(k, r); lijst[a].push(r); lijst[b].push(r); };
  for (const t of paden) { let run = 0; for (let i = 1; i < t.c.length; i++) { const d = dist(t.c[i - 1], t.c[i]), mid = run + d / 2; run += d; verbind(knoop(t.c[i - 1]), knoop(t.c[i]), t.id, (t.piste || []).some(q => mid > q[0] - 5 && mid < q[1] + 15), t.dek && t.dek[Math.min(t.dek.length - 1, Math.floor(mid / 25))] || ''); } }
  for (const s of straten) for (let i = 1; i < s.c.length; i++) { const p = s.c[i - 1], q = s.c[i], n = Math.ceil(dist(p, q) / 20) || 1; let v = knoop(p); for (let j = 1; j <= n; j++) { const w = knoop(j === n ? q : [p[0] + (q[0] - p[0]) * j / n, p[1] + (q[1] - p[1]) * j / n]); verbind(v, w, '~', false, '', s); v = w; } } // tussenpunten om de 20 m
  // paden die elkaar raken zonder gedeeld punt
  const vak = new Map(), hok = p => [Math.floor(p[0] / .0002), Math.floor(p[1] / .0003)]; punten.forEach((p, i) => { const [y, x] = hok(p), k = y + ':' + x; (vak.get(k) || vak.set(k, []).get(k)).push(i); });
  punten.forEach((p, i) => { const [y, x] = hok(p), mijn = new Set(lijst[i].map(r => r.pad)); for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) for (const j of vak.get((y + dy) + ':' + (x + dx)) || []) if (j > i && dist(p, punten[j]) < 15 && lijst[j].some(r => !mijn.has(r.pad))) verbind(i, j, '', false, ''); });
  return { punten, lijst, z: punten.map(p => ele(p)), paden };
}
/* Vanaf hier naar alle punten, langs de minst vermoeiende weg: klimmen weegt dubbel, langs een piste is alleen een noodgreep. */
function moe(g, van, { dicht = () => false, reach = 400, extra = () => 1 } = {}) {
  let b = null; for (let i = 0; i < g.lijst.length; i++) for (const r of g.lijst[i]) if (r.a === i && Math.abs(g.punten[i][0] - van[0]) < .02) { const h = project(van, g.punten[r.a], g.punten[r.b]); if (!b || h.d < b.d) b = { ...h, r }; }
  if (!b || b.d > reach) return { ver: b ? b.d : Infinity };
  const n = g.punten.length, kost = new Float64Array(n).fill(Infinity), uit = new Array(n), Q = new Heap(), klim = (a, b2, m) => a == null || b2 == null ? 0 : Math.abs(b2 - a) < m * .45 ? b2 - a : Math.sign(b2 - a) * m * .45;
  const prijs = (r, dz, m) => (m / .667 + Math.max(0, dz) * 18 + Math.max(0, -dz) * 5) * (r.piste ? 2 : 1) * (dicht(r.traject) ? 30 : 1) * (r.straat ? WEEG[r.straat.k] : 1) * extra(r);
  for (const i of [b.r.a, b.r.b]) { const m = dist(b.p, g.punten[i]); const k = prijs(b.r, 0, m); if (k < kost[i]) { kost[i] = k; uit[i] = null; Q.push(k, i); } }
  while (Q.a.length) { const [k, i] = Q.pop(); if (k > kost[i]) continue; for (const r of g.lijst[i]) { const j = r.a === i ? r.b : r.a, w = k + prijs(r, klim(g.z[i], g.z[j], r.m), r.m); if (w < kost[j]) { kost[j] = w; uit[j] = [i, r]; Q.push(w, j); } } }
  return { d: b.d, start: b.p, naar(doel, max = 350) { // route naar een plek vlak bij het netwerk
    let best = null; for (let i = 0; i < n; i++) { if (kost[i] === Infinity || Math.abs(g.punten[i][0] - doel[0]) > .0035) continue; const d = dist(g.punten[i], doel); if (d > max) continue; const k = kost[i] + d * 3; if (!best || k < best.k) best = { k, i, d }; }
    if (!best) return null; const l = [], rs = []; let i = best.i; for (;;) { l.push(g.punten[i]); const u = uit[i]; if (!u) break; rs.push(u[1]); i = u[0]; }
    l.push(b.p); l.reverse(); const line = l.filter((p, i) => !i || dist(p, l[i - 1]) > .3); rs.reverse(); if (line.length < 2) line.push(g.punten[best.i]); if (best.d > 25) line.push(doel);
    return { line, m: length(line), los: best.d, kost: best.k, dicht: rs.some(r => dicht(r.traject)), piste: rs.reduce((a, r) => a + (r.piste ? r.m : 0), 0), rs, smal: rs.reduce((a, r) => a + (r.straat && r.straat.k === 2 ? r.m : 0), 0), druk: rs.reduce((a, r) => a + (r.straat && r.straat.k === 1 ? r.m : 0), 0) };
  } };
}
function hoogte(c, ele) { let up = 0, down = 0, z = null; const m = length(c); for (let x = 0; x <= m; x += 25) { const e = ele(at(c, x)); if (e == null) continue; if (z == null) z = e; if (e - z > 4) { up += e - z; z = e; } else if (z - e > 4) { down += z - e; z = e; } } return [up, down].map(v => Math.round(v / 5) * 5); }

/* Waar moet je links of rechts? Alleen op splitsingen, met de naam van de straat die volgt. Geeft [meter, 'links' of 'rechts', straat]. */
function bochten(g, x) {
  const o = [], graad = new Map(); for (const r of x.rs) for (const i of [r.a, r.b]) graad.set(key(g.punten[i]), g.lijst[i].length); const M = x.m, l = x.line; let run = 0;
  for (let i = 1; i < l.length - 1; i++) { run += dist(l[i - 1], l[i]); if (run < 12 || M - run < 12) continue; const a = bearing(at(l, Math.max(0, run - 14)), l[i]), b = bearing(l[i], at(l, Math.min(M, run + 14))), d = (b - a + 540) % 360 - 180; if (Math.abs(d) < 42 || Math.abs(d) > 165 || (graad.get(key(l[i])) || 0) < 3) continue;
    const mid = at(l, Math.min(M, run + 16)), n = x.rs.find(r => r.straat && project(mid, g.punten[r.a], g.punten[r.b]).d < 2), v = o[o.length - 1]; if (v && run - v[0] < 18) { if (Math.abs(d) > v[3]) o[o.length - 1] = [run, d < 0 ? 'links' : 'rechts', n ? n.straat.n : '', Math.abs(d)]; continue; } o.push([run, d < 0 ? 'links' : 'rechts', n ? n.straat.n : '', Math.abs(d)]); }
  return o.map(v => [Math.round(v[0]), v[1], v[2]]);
}
/* Rondje vanaf een plek: via twee punten, zo min mogelijk twee keer dezelfde straat, zo weinig mogelijk klimmen. */
function rondje(g, van, lengte, ele) {
  const opt = [], eerste = moe(g, van); if (!eerste.naar) return null; const keus = []; // verspreide punten in de goede afstand
  for (let i = 0; i < g.punten.length && keus.length < 16; i++) { const p = g.punten[i], d = dist(p, van); if (d > lengte * .16 && d < lengte * .36 && g.lijst[i].some(r => r.straat && r.straat.k < 2) && keus.every(q => dist(p, q) > lengte * .12)) keus.push(p); }
  for (const A of keus) {
    const a = eerste.naar(A, 5); if (!a || a.m > lengte * .6) continue; const n2 = moe(g, A, { extra: q => a.rs.includes(q) ? 4 : 1 }); if (!n2.naar) continue;
    for (const B of keus.filter(q => q !== A).sort((p, q) => Math.abs(dist(p, A) - lengte * .3) - Math.abs(dist(q, A) - lengte * .3)).slice(0, 5)) {
      const b = n2.naar(B, 5); if (!b || a.m + b.m > lengte * .95) continue; const zag = new Set([...a.rs, ...b.rs]), n3 = moe(g, B, { extra: q => zag.has(q) ? 4 : 1 }), c = n3.naar && n3.naar(van, 200); if (!c) continue;
      const line = [], rs = []; for (const p of [...a.line, ...b.line.slice(1), ...c.line.slice(1)]) { const n = line.length; if (n && dist(p, line[n - 1]) < .3) continue; if (n > 2 && dist(p, line[n - 2]) < .3) line.pop(); else line.push(p); } // doodlopend heen en terug eruit
      for (const q of [...a.rs, ...b.rs, ...c.rs]) if (rs[rs.length - 1] === q) rs.pop(); else rs.push(q);
      const m = length(line), som = k => rs.reduce((s, q) => s + (q.straat && q.straat.k === k ? q.m : 0), 0), dub = Math.max(0, m - [...new Set(rs)].reduce((s, q) => s + q.m, 0)), up = ele ? hoogte(line, ele)[0] : 0, smal = som(2), druk = som(1);
      if (m > lengte * .7 && m < lengte * 1.35 && dub < m * .35) opt.push({ line, rs, m, smal, druk, piste: a.piste + b.piste + c.piste, dicht: a.dicht || b.dicht || c.dicht, los: 0, straf: Math.abs(m - lengte) * .5 + dub * 1.5 + up * 15 + smal + druk * .7 });
    }
  }
  return opt.sort((a, b) => a.straf - b.straf)[0] || null;
}

/* Voortgang op een lijn. Zoekt vooruit vanaf de vorige plek, zodat heen en terug over hetzelfde pad niet verwart. */
function voortgang(line, p, prev = null) {
  let run = 0, best = null, any = null;
  for (let i = 1; i < line.length; i++) { const h = project(p, line[i - 1], line[i]), len = dist(line[i - 1], line[i]), a = run + h.t * len; run += len;
    if (!any || h.d < any.d - .5) any = { d: h.d, at: a }; if (prev != null && a > prev - 80 && a < prev + 400 && (!best || h.d < best.d)) best = { d: h.d, at: a }; }
  const hit = best && best.d < 60 ? best : any || { d: Infinity, at: 0 }; return { d: hit.d, at: hit.at, rest: Math.max(0, run - hit.at) };
}
/* Vertrektijden van transport.opendata.ch, kort gemaakt. */
/* Eén trein of bus binnen een reis: nummer, eindbestemming, en waar en hoe laat je instapt. */
function deel(x) {
  const j = x.journey, d = x.departure || {}, bus = /^B/.test(j.category || ''), nr = String(j.number || '');
  return { bus, lijn: /^\d{1,3}$/.test(nr) ? (bus ? 'Bus ' + nr : (j.category || '') + nr) : bus ? 'Bus' : 'Trein', naar: j.to || '', weg: Date.parse(d.departure), spoor: d.prognosis && d.prognosis.platform || d.platform || '', van: d.station && d.station.name || '', laat: d.delay || 0 };
}
function ritten(json) {
  return ((json && json.connections) || []).map(c => { const f = c.from || {}, t = c.to || {}, s = (c.sections || []).filter(x => x.journey), v = s[0] && s[0].journey;
    return { lopen: !!((c.sections || [])[0] && !c.sections[0].journey), weg: Date.parse(f.departure), aan: Date.parse(t.arrival), laat: f.delay || 0, spoor: f.prognosis && f.prognosis.platform || f.platform || '', over: c.transfers || 0, met: s.map(x => /^B/.test(x.journey.category || '') ? 'bus' : 'trein'), richting: v ? v.to : '', delen: s.map(deel), lijn: v ? [v.category, v.number].join(' ').trim() : '', uitval: s.some(x => x.journey.cancelled || (x.departure || {}).cancelled) }; }).filter(r => r.weg && r.aan);
}

/* Hoe laat de deur uit? Looptijd plus vijf minuten speling, naar beneden afgerond op vijf minuten. Vertraging telt niet mee: die kan inlopen. */
function vertrekAdvies(l, sec, nu) {
  for (const x of l) { if (x.uitval) continue; const ga = Math.floor((x.weg - sec * 1000 - 3e5) / 3e5) * 3e5; if (ga >= nu - 12e4) return { ga, trein: x, nu: ga <= nu + 18e4 }; } return null;
}
/* De laatste rit terug. Liever een waar je niet eerst naar een andere halte hoeft te lopen. */
function laatsteTerug(l) { const g = l.filter(x => !x.uitval), d = g.filter(x => !x.lopen); return (d.length ? d : g).reduce((a, x) => !a || x.weg > a.weg ? x : a, null); }
const kwartier = t => Math.floor(t / 9e5) * 9e5; // veilige kant: altijd vroeger
/* Links naar Google Maps, zonder sleutel. Zonder vertrekpunt: Google neemt zelf de plek van de telefoon. */
const plekTekst = p => encodeURIComponent(p[0].toFixed(5) + ',' + p[1].toFixed(5));
const google = (p, hoe) => 'https://www.google.com/maps/dir/?api=1&destination=' + plekTekst(p) + '&travelmode=' + hoe;
const googleKaart = (p, zoom = 15) => 'https://www.google.com/maps/@?api=1&map_action=map&center=' + plekTekst(p) + '&zoom=' + zoom;
/* Eén voorstel: open gemeld, niet zwaar, weinig piste, lift rijdt en ruim op tijd. Al gelopen komt achteraan. Anders een idee voor morgen. */
function voorstel(l, gelopen = []) {
  const ok = l.filter(x => x.zwaarte !== 'zwaar' && x.piste <= 200), rang = { makkelijk: 0, middel: 1 }, orde = zon => (a, b) => gelopen.indexOf(a.t.id) - gelopen.indexOf(b.t.id) || rang[a.zwaarte] - rang[b.zwaarte] || (zon ? b.zon - a.zon : 0) || a.piste - b.piste;
  const nu = ok.filter(x => x.st === 'open' && x.lift && x.start <= x.eind).sort(orde(true))[0]; if (nu) return { t: nu.t, morgen: false };
  const laat = ok.length > 0 && ok.every(x => x.start > x.eind) && ok.sort(orde(false))[0]; return laat ? { t: laat.t, morgen: true } : null;
}
const berichtje = (p, tijd, naam) => ['Alles goed! We zijn nu hier (' + tijd + ').', naam && 'Wandeling: ' + naam, 'https://maps.google.com/?q=' + p[0].toFixed(5) + ',' + p[1].toFixed(5)].filter(Boolean).join('\n');
/* Gevonden adressen: begint de straat hetzelfde, en staat het juiste huisnummer erbij, dan alleen die. Hoogstens vier. */
function adressen(q, l) {
  const nr = (/\s(\d+\s?[a-z]?)(?=\s|$)/i.exec(q) || [])[1], n = l.filter((x, i, a) => norm(x.n).slice(0, 2) === norm(q).slice(0, 2) && a.findIndex(y => y.n === x.n) === i), juist = nr ? n.filter(x => norm((/\s(\d+\s?[a-z]?)\s/i.exec(x.n) || [])[1]) === norm(nr)) : []; return (juist.length ? juist : n).slice(0, 4);
}
const api = { vertrekAdvies, laatsteTerug, kwartier, adressen, dag, voorstel, berichtje, google, googleKaart, dist, key, length, terrain, project, nearestOn, at, smooth, sky, station, bearing, sun, sunny, norm, sec, duur, zwaarte, liftStatus, dekking, padStatus, laatsteRit, uiterlijk, zonOnder, hm, net, moe, bochten, rondje, hoogte, voortgang, ritten, VERS, LIFTNAAM };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Core = api;
})(typeof self !== 'undefined' ? self : this);
