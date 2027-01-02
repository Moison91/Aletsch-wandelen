/* Scherm van Aletsch Wandelen. Alle rekenlogica staat in core.js. */
(function () {
'use strict';
const C = window.Core, $ = i => document.getElementById(i), VERSIE = 11;
const STATUS = 'https://raw.githubusercontent.com/Moison91/Aletsch-wandelen/status/status.json', BERICHT = 'https://www.aletscharena.ch/hier-jetzt/live/statusbericht/statusbericht-winter';
const MID = [46.395, 8.075], ALL = [[46.375, 8.018], [46.424, 8.145], [46.400, 8.085], [46.365, 8.045]], BAHN = '+41 27 928 41 41';

/* ---------- hulpjes ---------- */
// Eigen voorvoegsel: de ski-app op hetzelfde webadres gebruikt namen met "ak".
const load = (k, d = null) => { try { return JSON.parse(localStorage.getItem('wandel-' + k)) ?? d; } catch (e) { return d; } };
const save = (k, v) => { try { v == null ? localStorage.removeItem('wandel-' + k) : localStorage.setItem('wandel-' + k, JSON.stringify(v)); } catch (e) {} };
function h(tag, attr, ...kids) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attr || {})) { if (v == null || v === false) continue; if (k.startsWith('on')) e[k] = v; else if (k === 'class') e.className = v; else if (k === 'style') e.style.cssText = v; else if (k === 'value') e.value = v; else e.setAttribute(k, v === true ? '' : v); }
  e.append(...kids.flat(9).filter(x => x != null && x !== false)); return e;
}
const ICON = {
  walk: '<path d="M13 2.500v.1M9 22l3-7-2-3 1-5 3 1 1 3 3 1M10 7L7 9v3M12 15l3 2 1 5"/>', gondel: '<path d="M2 6l20-3M12 4.500v5M6 9.500h12v7a3 3 0 0 1-3 3H9a3 3 0 0 1-3-3zM6 14.500h12"/>', stoel: '<path d="M3 4h18M10 4v12M10 9H7v7h9v4M7 20h12"/>',
  trein: '<path d="M7 3h10a2 2 0 0 1 2 2v10a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3V5a2 2 0 0 1 2-2zM5 11h14M9 14.500v.1M15 14.500v.1M8 18l-2 3M16 18l2 3"/>', bus: '<path d="M5 4h14v13H5zM5 11h14M8 17v3M16 17v3M8.500 14v.1M15.500 14v.1"/>',
  bank: '<path d="M4 7h16M4 11h16M3 15h18M6 15v5M18 15v5M6 7v8M18 7v8"/>', wc: '<path d="M7 3.500v.1M17 3.500v.1M7 7v14M4.500 8h5v7h-5zM17 7l-3 9h6zM16 16v5M18 16v5"/>', eten: '<path d="M6 2v7a2.500 2.500 0 0 0 5 0V2M8.500 2v20M18 2c-3 2-3 8-3 11h3zM18 13v9"/>',
  sos: '<path d="M12 3l10 18H2zM12 10v5M12 18v.1"/>', gps: '<path d="M12 5a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM12 1v4M12 19v4M1 12h4M19 12h4"/>', layers: '<path d="M12 3l10 5-10 5L2 8zM2 13l10 5 10-5"/>', home: '<path d="M3 11l9-8 9 8v10h-6v-6H9v6H3z"/>',
  flag: '<path d="M5 22V3M5 4h13l-3 4 3 4H5"/>', sound: '<path d="M4 9v6h4l5 4V5L8 9zM17 8a6 6 0 0 1 0 8"/>', mute: '<path d="M4 9v6h4l5 4V5L8 9zM17 9l5 6M22 9l-5 6"/>', share: '<path d="M12 15V3M8 7l4-4 4 4M5 12v9h14v-9"/>', phone: '<path d="M5 3h4l2 5-3 2a12 12 0 0 0 6 6l2-3 5 2v4a2 2 0 0 1-2 2A17 17 0 0 1 3 5a2 2 0 0 1 2-2z"/>',
  sun: '<path d="M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10zM12 1v2M12 21v2M1 12h2M21 12h2M4 4l1.500 1.500M18.500 18.500L20 20M20 4l-1.500 1.500M5.500 18.500L4 20"/>', cloud: '<path d="M7 19a5 5 0 0 1 0-10 6 6 0 0 1 11-1 5.500 5.500 0 0 1 0 11z"/>', fog: '<path d="M3 7h18M5 12h14M3 17h18"/>',
  rain: '<path d="M7 15a4 4 0 0 1 0-8 6 6 0 0 1 11-1 4.500 4.500 0 0 1 0 9zM8 18l-1 3M13 18l-1 3M18 18l-1 3"/>', snowing: '<path d="M7 14a4 4 0 0 1 0-8 6 6 0 0 1 11-1 4.500 4.500 0 0 1 0 9zM7 18v.1M12 18v.1M17 18v.1M9.500 22v.1M14.500 22v.1"/>',
  links: '<path d="M10 5L4 11l6 6M4 11h11a5 5 0 0 1 5 5v5"/>', rechts: '<path d="M14 5l6 6-6 6M20 11H9a5 5 0 0 0-5 5v5"/>', tas: '<path d="M5 8h14l1 13H4zM8 8V6a4 4 0 0 1 8 0v2"/>',
  back: '<path d="M15 4l-8 8 8 8"/>', up: '<path d="M5 15l7-7 7 7"/>', down: '<path d="M5 9l7 7 7-7"/>', stop: '<path d="M6 6h12v12H6z"/>', play: '<path d="M7 4l13 8-13 8z"/>', fly: '<path d="M22 2L2 10l7 4 4 8zM22 2L9 14"/>', zit: '<path d="M8 4.500v.1M8 8v6h6v6M8 14l-1 6M4 9v11M14 14h4"/>', gear: '<path d="M4 7h10M18 7h2M4 17h2M10 17h10M16 4.500a2.500 2.500 0 1 0 0 5 2.500 2.500 0 0 0 0-5zM8 14.500a2.500 2.500 0 1 0 0 5 2.500 2.500 0 0 0 0-5z"/>', check: '<path d="M4 13l5 5L20 6"/>',
};
const svg = n => '<svg class="i" viewBox="0 0 24 24" aria-hidden="true">' + ICON[n] + '</svg>', ico = n => { const s = document.createElement('span'); s.innerHTML = svg(n); return s.firstChild; };
const km = m => m < 950 ? (m < 100 ? Math.max(10, Math.round(m / 10) * 10) : Math.round(m / 50) * 50) + ' m' : (m / 1000).toFixed(1).replace('.', ',') + ' km';
const lang = s => { const m = Math.max(5, Math.round(s / 300) * 5); return m < 60 ? m + ' min' : Math.floor(m / 60) + ' uur' + (m % 60 ? ' ' + m % 60 + ' min' : ''); };
const clock = t => new Date(t).toLocaleTimeString('nl-NL', { hour: '2-digit', minute: '2-digit' });
const wanneer = t => new Date(t).toDateString() === new Date().toDateString() ? clock(t) : new Date(t).toLocaleString('nl-NL', { weekday: 'long', hour: '2-digit', minute: '2-digit' });
const btn = (cls, icon, text, onclick, attr) => h('button', { class: cls, onclick, type: 'button', ...attr }, icon && ico(icon), text);
const disc = (i, cls = '') => h('span', { class: 'disc ' + cls }, ico(i));
const row = (d, t, sub, onclick, cls = 'row') => h(onclick ? 'button' : 'div', { class: cls, onclick, type: onclick && 'button' }, d, h('div', null, h('b', null, t), sub && h('small', null, sub)));
const kies = (i, t, sub, f, c = '') => h('button', { class: 'kies', type: 'button', onclick: f }, disc(i, c), h('div', null, h('b', null, t), sub && h('small', null, sub)));
const terug = (f, t = 'Terug') => btn('terug', 'back', t, f);
/* Uitklapstuk: blijft open als het scherm zichzelf ververst, en maakt de inhoud pas als je hem opent. */
const OPEN = new Set(), klap = (titel, maak) => { const k = tab + view + (DAG ? DAG.i : '') + titel, e = h('details', { class: 'klap', open: OPEN.has(k) }, h('summary', null, titel)), vak = h('div'); let vol = false; const vul = () => { if (vol) return; vol = true; vak.append(...[maak()].flat(9).filter(Boolean)); }; e.append(vak); if (OPEN.has(k)) vul(); e.ontoggle = () => { if (e.open) { OPEN.add(k); vul(); } else OPEN.delete(k); }; return e; };
const kop = (t, sub) => h('div', { class: 'head' }, h('div', null, h('h1', null, t), sub && h('small', null, sub)));
const naarbuiten = (t, href, icon) => h('a', { class: 'alt', href, target: '_blank', rel: 'noopener' }, icon && ico(icon), t);
/* Google Maps voor de gewone weg en de trein. Nooit naar een plek boven op de berg: Google kent de pistes en de winterpaden niet. Het huis gaat nooit mee in de link. */
const googleReis = (p, t = 'Navigeer met Google Maps') => p && [naarbuiten(t, C.google(p, 'transit'), 'trein'), h('small', null, 'Google Maps brengt je naar het station. Open daarna deze app weer voor het winterpad: dat kent Google niet goed.')];
const googleKaart = (p, t) => naarbuiten(t, C.googleKaart(p), 'gps');
const HALTEPLEK = { 'Mörel': [46.35621, 8.04714], 'Bettmeralp Talstation': [46.37116, 8.07652], 'Brig Bahnhofplatz': [46.31943, 7.9881], Zermatt: [46.024, 7.74784], 'Fürgangen-Bellwald Talstation': [46.41189, 8.15232] };
const halteplek = n => HALTEPLEK[n] || (Object.values(PLEK).find(x => x.trein === n && !x.lift.length) || {}).p;
const bel = (n, t, sub) => h('a', { class: 'row', href: 'tel:' + n.replace(/\s/g, '') }, disc('phone'), h('div', null, h('b', null, t), h('small', null, sub || n)));

/* ---------- plaatsen en liften ---------- */
const PLEK = {
  fiesch: { naam: 'Fiesch', p: [46.40628, 8.13419], trein: 'Fiesch', lift: [] },
  fiescheralp: { naam: 'Fiescheralp', p: [46.41331, 8.10349], lift: ['fiescheralp'] },
  bettmeralp: { naam: 'Bettmeralp', p: [46.38617, 8.05795], trein: 'Bettmeralp Talstation', lift: ['bettmeralp'], tip: 'Gaat de directe lift niet meer? Neem dan de lift van Bettmeralp naar Betten Dorf, en daar de volgende lift omlaag. Dat kan tot 22:50.', tipVoor: 'af' },
  bettmeralp2: { naam: 'Bettmeralp', p: [46.38617, 8.05795], trein: 'Bettmeralp Talstation', lift: ['bettendorf', 'bettendorf-bettmeralp'], tip: 'Je stapt in Betten Dorf over op de tweede lift.' },
  bettendorf: { naam: 'Betten Dorf', p: [46.37508, 8.06814], trein: 'Bettmeralp Talstation', lift: ['bettendorf'] },
  riederalp: { naam: 'Riederalp', p: [46.37788, 8.03329], trein: 'Mörel', lift: ['riederalp'] },
  greich: { naam: 'Greich', p: [46.36715, 8.03968], trein: 'Mörel', lift: ['riederalp'], tip: 'Zeg in de cabine dat je in Greich wilt uitstappen: hij stopt daar alleen op verzoek.', tipVoor: 'op' },
  riedmoerel: { naam: 'Ried-Mörel', p: [46.3602, 8.03462], trein: 'Mörel', lift: ['riedmoerel'] },
  moosfluh: { naam: 'Moosfluh', p: [46.39584, 8.04827], trein: 'Mörel', lift: ['riederalp', 'moosfluh'], tip: 'Tussen de twee liften loop je ongeveer een half uur door Riederalp. Neem bij de Moosfluh een dichte cabine.' },
};
const tip = (P, omlaag) => P.tipVoor === (omlaag ? 'op' : 'af') ? null : P.tip;
const LIFT = { // [naam, icoon, uitleg, omlaag]
  fiescheralp: ['Fiesch – Fiescheralp', 'gondel', 'Tot 17:30 de hele dag door, daarna om 18:30, 19:30 en 21:35.', 'Fiescheralp'], bettmeralp: ['Bettmeralp Talstation – Bettmeralp', 'gondel', 'Elk half uur, om .20 en .50.', 'Bettmeralp'], bettendorf: ['Bettmeralp Talstation – Betten Dorf', 'gondel', 'Elk half uur.', 'Betten Dorf'], 'bettendorf-bettmeralp': ['Betten Dorf – Bettmeralp', 'gondel', 'Elk half uur.', 'Bettmeralp'],
  riederalp: ['Mörel – Greich – Riederalp', 'gondel', 'Twee keer per uur, om .03 en .39. Stopt in Greich op verzoek.', 'Riederalp'], riedmoerel: ['Mörel – Ried-Mörel', 'gondel', 'Overdag de hele dag door.', 'Ried-Mörel'], 'riederalp-west': ['Ried-Mörel – Riederalp West', 'gondel', 'Overdag de hele dag door, niet bij storm.', 'Riederalp West'],
  moosfluh: ['Riederalp – Moosfluh', 'gondel', 'Uitzicht op de gletscher. Neem een dichte cabine.', 'Moosfluh'], bettmerhorn: ['Bettmeralp – Bettmerhorn', 'gondel', 'Uitzicht en restaurant.', 'Bettmerhorn'], eggishorn: ['Fiescheralp – Eggishorn', 'gondel', 'Hoogste uitzichtpunt, 2869 m.', 'Eggishorn'],
  hohfluh: ['Riederalp – Hohfluh', 'stoel', 'Open stoeltjeslift: in- en uitstappen terwijl hij rijdt.', 'Hohfluh'], wurzenbord: ['Bettmeralp – Wurzenbord', 'stoel', 'Stoeltjeslift. Te voet alleen omhoog, je mag er niet mee terug.', ''],
};
const DAL = ['fiescheralp', 'bettmeralp', 'riederalp', 'riedmoerel', 'riederalp-west', 'bettendorf', 'bettendorf-bettmeralp'], TOP = ['moosfluh', 'bettmerhorn', 'eggishorn', 'hohfluh', 'wurzenbord'];
const KORT = n => n.replace(/ \(.*| VS$/, '');
const DORP = [['Riederalp', 46.3785, 8.0265], ['Bettmeralp', 46.3885, 8.0615], ['Fiescheralp', 46.4125, 8.1035], ['Fiesch', 46.4022, 8.1360], ['Mörel', 46.3560, 8.0460], ['Betten Dorf', 46.3757, 8.0690], ['Fieschertal', 46.4243, 8.1431]];
/* Wandelgebieden aan het spoor. Paden zelf staan in data/trein.json; 'link' zijn officiële paden die we niet goed op de kaart krijgen. */
const STREEK = {
  goms: { naam: 'Het Goms', kort: 'Vlakke paden. Trein van 15 tot 60 minuten.', sub: 'Vlakke paden tussen bergdorpen. Trein R43, 15 tot 60 minuten.', bij: 'Goms', tel: '+41 27 974 68 68', wie: 'Goms Tourismus', dicht: '16:00', noot: 'De winterpaden in het Goms zijn open van 9 tot 16 uur.', link: [
    { naam: 'Mattenweg Münster – Reckingen', van: 'Münster VS', naar: 'Reckingen VS', km: 3.1, up: 6, down: 49, min: 60, url: 'https://www.goms.ch/tour/mattenweg-muenster-reckingen', tekst: 'Van station naar station, licht omlaag door de weiden.' }] },
  urseren: { naam: 'Andermatt', kort: 'Breed, hoog dal. Trein bijna anderhalf uur.', sub: 'Breed hoog dal. Trein R43, bijna anderhalf uur. Kijk of hij doorrijdt.', bij: 'Andermatt', noot: 'Dit ligt hoog: het kan er veel kouder zijn dan in Fiesch.', link: [] },
  mattertal: { naam: 'Täsch, bij Zermatt', kort: 'Vlak dal. Trein ongeveer twee uur.', sub: 'Vlak dal tussen hoge bergen. Trein R43 en R42, ongeveer twee uur heen.', bij: 'Täsch', noot: 'Een lange dag: vertrek vroeg. Vaak moet je in Brig overstappen.', link: [
    { naam: 'Rondje Täsch door het dal', dek: Array(20).fill('taeschrond'), van: 'Täsch', naar: 'Täsch', km: 4.4, up: 32, down: 32, min: 70, url: 'https://zermatt.swiss/p/rundwanderung-taesch-nr-132-01tVj000005EwNpIAK', tekst: 'Bijna vlak rondje door het dal bij Täsch.' },
    { naam: 'Panoramaweg Täsch', dek: Array(20).fill('taeschpanorama'), van: 'Täsch', naar: 'Täsch', km: 2.9, up: 47, down: 47, min: 70, url: 'https://zermatt.swiss/p/panoramaweg-taesch-nr-130-01tVj000005EufJIAS', tekst: 'Kort rondje rond het dorp, met uitzicht op hoge bergen.' }] },
};

/* ---------- toestand ---------- */
let D = null, G = null, ST = { straten: [], doelen: [] }, ele = () => null, far = () => null, tops = [], V = null, live = load('liften'), stand = load('paden'), wx = load('weer');
let me = null, demo = false, watch = null, follow = false, heading = null, R = null, tab = 'wandelen', view = null, lock = null;
const set = Object.assign({ huis: null, stem: false, plat: true, kaart: 'sneeuw' }, load('keuze', {})), keep = () => save('keuze', set);
let welk = load('welkom', load('keuze') ? 0 : 1); // eerste keer: samen instellen. Nul is klaar.
{ const m = /#thuis=(-?[\d.]+),(-?[\d.]+)/.exec(location.hash); if (m && set.link !== m[0] && +m[1] > 46.2 && +m[1] < 46.7 && +m[2] > 7.7 && +m[2] < 8.6) { set.huis = [+m[1], +m[2]]; set.link = m[0]; keep(); } } // eigen huis staat alleen op de telefoon, niet in de app
// Liften: eerst het statusbericht van de Aletsch Arena, anders LiftRadar. Is een van de twee nieuwer dan een kwartier verschil, dan wint de nieuwste.
const officieel = () => stand && stand.liften && Object.keys(stand.liften).length ? { at: stand.at, lifts: Object.entries(stand.liften).map(([id, s]) => ({ name: C.LIFTNAAM[id], status: s === 'open' ? 'open' : 'closed' })) } : null;
const liftBron = () => { const o = officieel(); return o && (!live || o.at > live.at - 9e5) ? o : live || o; }, lst = id => { const b = liftBron(); return C.liftStatus(id, b) || C.liftStatus(id, b === live ? officieel() : live); }, pst = t => C.padStatus(t.dek, stand), LW = { open: 'open', dicht: 'dicht', '': 'niet bekend' };
const KLEUR = { open: '#168a3a', dicht: '#b3202a', deels: '#5a2fa8', '': '#5a2fa8' };
const voorbij = id => { const l = C.laatsteRit(id), d = new Date(); return !!l && d.getHours() * 60 + d.getMinutes() > C.hm(l); };
const liftWoord = id => { const s = lst(id); if (s === 'open' && voorbij(id)) return h('span', { class: 'bad' }, 'Laatste rit is geweest'); return h('span', { class: s === 'open' ? 'ok' : s === 'dicht' ? 'bad' : '' }, s === 'open' ? 'Vandaag open' : s === 'dicht' ? 'Nu dicht' : 'Niet bekend of hij rijdt'); };
const liftDisc = id => disc(LIFT[id][1], lst(id) === 'open' && voorbij(id) ? 'weet' : lst(id) || 'weet');
function padBord(t) {
  const s = pst(t), op = stand && Date.now() - stand.at < C.VERS ? ' (' + clock(stand.at) + ')' : '';
  return h('span', { class: 'st ' + (s === 'deels' || !s ? 'weet' : s) }, s === 'open' ? 'Open gemeld' + op : s === 'dicht' ? 'Dicht gemeld' + op : s === 'deels' ? 'Deels open gemeld, rest niet bekend' : 'Niet bekend of dit pad open is');
}
const maat = t => String(t.km).replace('.', ',') + ' km, ongeveer ' + lang(C.duur(t));
const hoogteTekst = t => (t.up || 0) + ' m omhoog, ' + (t.down || 0) + ' m omlaag';
const dichtTraject = x => !!(x && stand && Date.now() - stand.at < C.VERS && stand.paden[x] === 'dicht');

/* ---------- kaart ---------- */
const pad3 = () => innerWidth >= 760 ? { top: 60, bottom: 40, left: 500, right: 100 } : { top: $('top').offsetHeight + 50, bottom: (sheet.classList.contains('groot') && !sheet.classList.contains('dicht') ? $('tabs').offsetHeight + 60 : innerHeight - $('sheet').getBoundingClientRect().top) + 26, left: 26, right: 84 };
let beeld = null; const fit = c => { beeld = c; if (V && c && c.length) V.fit(c, pad3()); };
/* De gekozen wandeling (roze) en de weg erheen door de straten (blauw). Blijft staan als de kaart ververst. */
let proef = null, tikHuis = null, getoond = null; function lijnen(c, a) { getoond = { v: tab + view, c, a }; if (V) { V.route(c); V.aan(a || null); } }
function draw() {
  if (!V || !D) return; const busy = !!R, rang = { '': 0, deels: 0, dicht: 1, open: 2 };
  V.data({ rustig: busy, pistes: D.pistes, paden: D.paden.map(t => ({ id: 'pad:' + t.id, c: t.c, st: pst(t) })).sort((a, b) => rang[a.st] - rang[b.st]).map(x => ({ ...x, kleur: KLEUR[x.st] })).concat(D.trajecten.filter(t => stand && Date.now() - stand.at < C.VERS && stand.paden[t.id]).map(t => ({ id: '', c: t.c, kleur: KLEUR[stand.paden[t.id]] }))),
    lifts: D.liften.map(l => ({ id: 'lift:' + l.id, c: l.c, st: lst(l.id), t: LIFT[l.id][1] })), plekken: D.plekken.map((k, i) => ({ id: 'plek:' + i, p: k.p, s: k.s })),
    names: [...DORP.map(([t, a, b]) => ({ k: 'd', t, p: [a, b], z: skyAt(t) })), ...TOP.map(id => { const l = D.liften.find(x => x.id === id); return { k: 'S', t: LIFT[id][3] || 'Wurzenbord', p: l.c[l.c.length - 1], z: skyAt(LIFT[id][3]), id: 'lift:' + id }; }), ...tops.map(([t, z, a, b]) => ({ k: 't', t, z, p: [a, b] })), { k: 'g', t: 'Grosser Aletschgletscher', p: [46.437, 8.068] }] });
  { const g = !R && getoond && getoond.v === tab + view ? getoond : null; V.route(R ? R.line : g && g.c); V.aan(R ? R.aan || null : g && g.a || null); } V.goal(R ? R.line[R.line.length - 1] : null); V.gone(null);
  { const p = proef || !tikHuis && set.huis; V.flags(p ? [{ p, cls: 'home', svg: svg('home'), title: 'Ons huis', on: () => say(proef ? 'Klopt dit? Kies hieronder ja of nee.' : 'Dit is jullie huis.') }] : []); }
}
function pick(id) { const [k, x] = id.split(':'); if (R && R.nav && k === 'pad') return; if (k === 'pad') pad(D.paden.find(t => t.id === x)); else if (k === 'lift') liftInfo(x); else if (k === 'plek') plekInfo(D.plekken[+x]); }
const W = l => 'https://wmts.geo.admin.ch/1.0.0/' + l + '/default/current/3857/{z}/{x}/{y}.';
async function kaart() {
  $('d3').classList.add('wait');
  try {
    V = await window.Drie.open($('map3'), { box: [46.345, 7.975, 46.455, 8.175], winter: W('ch.swisstopo.pixelkarte-farbe-winter') + 'jpeg', foto: W('ch.swisstopo.swissimage') + 'jpeg', steil: W('ch.swisstopo.hangneigung-ueber_30') + 'png', flag: svg('flag'), icons: ICON, ele, far: p => far(p),
      land: [['data/land.jpg', [[46.55886, 7.822266], [46.255847, 8.349609]]], ['data/land2.jpg', [[46.468133, 7.954102], [46.346928, 8.195801]]]],
      onPick: pick, onDrag: () => { follow = false; $('gps').classList.remove('on'); }, onTap() {}, tik: p => tikHuis ? (tikHuis(p), true) : false, onFly: vlucht, onTurn: b => { b = Math.abs(((b + 540) % 360) - 180) < 2 ? 0 : b; $('noord').hidden = !b || !set.plat; $('noord').firstChild.style.transform = 'rotate(' + -b + 'deg)'; } });
    $('map3').append(h('small', { class: 'bron' }, '© OpenStreetMap, swisstopo, ASTRA, Mapzen')); V.flat(set.plat, true); V.base(set.kaart); V.straten(ST.straten); $('d3').setAttribute('aria-pressed', !set.plat); draw(); drawMe(); fit(R ? R.line : beeld || ALL); // stond er al een pad open?
  } catch (e) { V = null; $('map3').replaceChildren(h('p', { class: 'geenkaart' }, 'De kaart kan nu niet laden. De rest van de app werkt gewoon.')); $('d3').hidden = true; }
  $('d3').classList.remove('wait');
}
function plat(v) { set.plat = v; keep(); if (V) V.flat(v); $('d3').setAttribute('aria-pressed', !v); }
$('noord').innerHTML = '<svg viewBox="0 0 24 24" width="32" height="32"><path d="M12 2l4.500 10h-9z" fill="#e5372c"/><path d="M12 22l4.500-10h-9z" fill="#9aa4af"/></svg>'; $('noord').onclick = () => V && V.north();
$('d3').onclick = () => { if (!V) return; plat(!set.plat); vouw(true); }; $('layers').innerHTML = svg('layers'); $('gps').innerHTML = svg('gps');
function vlieg(l) { if (!V) return say('De kaart is nog niet geladen.'); if (set.plat) plat(false); vouw(true); say('Tik op de kaart om te stoppen.'); V.fly(l); }
function vlucht(m, klaar) { if (m == null && klaar) { vouw(false); fit(R ? R.line : ALL); } }

/* ---------- plaatsbepaling ---------- */
function drawMe() { if (!V) return; const p = me ? me.p : null; V.me(p, demo); V.aim(p, demo ? null : heading, me && me.acc); }
function setMe(p, acc = 5) { me = { p, acc, z: ele(p), t: Date.now() }; drawMe(); if (follow && V) { if (R && R.nav) { const q = C.at(R.line, Math.min(R.m, (R.at || 0) + 120)); V.follow(p, C.dist(p, q) > 15 ? C.bearing(p, q) : null, demo ? 400 : 900, !!(R.bochten || R.aan)); } else V.look(p); } if (R && R.nav) stap(); }
function gpsOff() { if (watch != null) navigator.geolocation.clearWatch(watch); watch = null; $('gps').classList.remove('on', 'wait'); }
const oudePlek = ms => !!me && !demo && Date.now() - me.t > ms;
function gpsOn(then) {
  if (watch != null && oudePlek(6e4)) { gpsOff(); me = null; drawMe(); } // na slapen staat de gps soms stil: opnieuw beginnen
  if (demo) { stopDemo(); me = null; drawMe(); }
  if (!navigator.geolocation) return say('Deze telefoon kan je plek niet bepalen.'); follow = true; compass();
  if (watch != null) { if (me) { if (V) V.look(me.p, 15); $('gps').classList.add('on'); then && then(); } else say('Ik zoek je plek nog. Even geduld.'); return; }
  let first = true; $('gps').classList.add('wait');
  watch = navigator.geolocation.watchPosition(g => {
    const c = g.coords; $('gps').classList.remove('wait'); if (follow) $('gps').classList.add('on'); setMe([c.latitude, c.longitude], c.accuracy);
    if (first) { first = false; if (V && me.z != null) V.look(me.p, 15); if (then) then(); }
  }, e => { if (e.code === 1) { gpsOff(); say('Je telefoon geeft je plek niet door. ' + (/Android/.test(navigator.userAgent) ? 'Zet locatie aan, en sta locatie toe voor Chrome of Wandelen bij Instellingen, Apps.' : 'Ga naar Instellingen, Privacy, Locatievoorzieningen en zet Safari of Wandelen aan.'), () => {}); } else if (!me || Date.now() - me.t > 9e4) { $('gps').classList.add('wait'); say(me ? 'Je plek is even niet te vinden. Je ziet de laatst bekende.' : 'Nog geen plek gevonden. Ga naar buiten, ik blijf zoeken.'); } }, { enableHighAccuracy: true, maximumAge: 3000, timeout: 30000 });
}
let comp = false;
function compass() {
  if (comp || !window.DeviceOrientationEvent) return; comp = true; let last = 0;
  const on = e => { const a = e.webkitCompassHeading ?? (e.absolute && e.alpha != null ? 360 - e.alpha : null); if (a == null || Date.now() - last < 300) return; last = Date.now(); heading = (a + (screen.orientation?.angle || 0)) % 360; if (me && !demo) drawMe(); };
  const go = () => addEventListener('ondeviceorientationabsolute' in window ? 'deviceorientationabsolute' : 'deviceorientation', on);
  if (DeviceOrientationEvent.requestPermission) DeviceOrientationEvent.requestPermission().then(r => r === 'granted' && go()).catch(() => {}); else go();
}
$('gps').onclick = () => gpsOn();
async function schermAan() { try { lock = await navigator.wakeLock.request('screen'); } catch (e) {} }
function schermUit() { if (lock) lock.release().catch(() => {}); lock = null; }

/* ---------- paneel ---------- */
const TABS = [['wandelen', 'walk', 'Wandelen'], ['reis', 'trein', 'Trein & lift'], ['moe', 'zit', 'Ik ben moe'], ['sos', 'sos', 'SOS']];
$('tabs').append(...TABS.map(([k, i, t]) => btn(k === 'moe' || k === 'sos' ? k : '', i, t, () => open(k), { 'data-k': k })));
const sheet = $('sheet');
function vouw(dicht) { sheet.classList.toggle('dicht', dicht); $('fold').replaceChildren(ico(dicht ? 'up' : 'down'), dicht ? 'Laat de tekst zien' : 'Laat de kaart zien'); $('fold').setAttribute('aria-expanded', !dicht); maten(); }
{ let y0 = null; sheet.addEventListener('touchstart', e => { y0 = e.target.closest('#fold') ? e.touches[0].clientY : null; }, { passive: true }); let veeg = 0;
  sheet.addEventListener('touchend', e => { if (y0 == null) return; const d = e.changedTouches[0].clientY - y0; y0 = null; if (Math.abs(d) > 24) { veeg = Date.now(); vouw(d > 0); } });
  $('fold').onclick = () => { if (Date.now() - veeg < 400) return; vouw(!sheet.classList.contains('dicht')); if (!R && sheet.classList.contains('dicht')) { if (!view && !me) fit(ALL); else if (view && beeld) fit(beeld); } }; }
function maten() { document.body.style.setProperty('--h', innerHeight - sheet.getBoundingClientRect().top + 'px'); document.body.style.setProperty('--t', innerWidth >= 760 ? '0px' : $('top').offsetHeight ? $('top').offsetHeight + 'px' : 'var(--sat)'); }
new ResizeObserver(maten).observe(sheet); new ResizeObserver(maten).observe($('top')); addEventListener('resize', maten);
function show(...n) { const b = $('body'), y = b.scrollTop, zelfde = show.id === tab + view; show.id = tab + view; if (proef && view !== 'planhuis') { proef = null; draw(); } if (tikHuis && view !== 'tikhuis') { tikHuis = null; draw(); } sheet.classList.toggle('groot', !R && !/^(plek|lift|plan)/.test(view || '')); b.replaceChildren(...n.flat(9).filter(Boolean)); b.scrollTop = zelfde ? y : 0; for (const x of $('tabs').children) x.setAttribute('aria-current', x.dataset.k === tab); }
function open(k) { tab = k; view = null; if (V) V.stop(); vouw(false); ({ wandelen: () => R ? onderweg() : DAG ? dagscherm() : home(), reis: reizen, moe: moeTab, sos })[k](); }
let sayT; function say(t, blijf) { const a = $('alert'); clearTimeout(sayT); a.replaceChildren(h('span', null, t), btn('', null, 'Oké', () => { a.hidden = true; blijf && blijf(); })); a.hidden = false; if (!blijf) sayT = setTimeout(() => a.hidden = true, 9000); }
function speak(t, force) { if (!set.stem && !force || !window.speechSynthesis) return; const u = new SpeechSynthesisUtterance(t); u.lang = 'nl-NL'; u.rate = .95; speechSynthesis.cancel(); speechSynthesis.speak(u); }

/* ---------- wandelen ---------- */
const ZWAAR = { makkelijk: 'Makkelijk', middel: 'Iets meer klimmen of dalen', zwaar: 'Zwaar' };
const lijstRij = t => h('button', { class: 'pad', type: 'button', onclick: () => pad(t) }, h('b', null, t.naam), h('span', { class: 'maat' }, maat(t), h('br'), ZWAAR[C.zwaarte(t)]), padBord(t));
let terugPad = () => home(), uitDag = false, terugPlan = () => buurtKeuze();
/* Hoe lang duurt de reis naar het begin van het pad, ruim genomen, in minuten? Sta je er al, dan nul. */
const REISTIJD = { goms: 70, dal: 40, urseren: 120, mattertal: 150, fiesch: 10, fiescheralp: 30, bettmeralp: 50, riederalp: 60, moosfluh: 90 };
const reisSec = t => echteMe() && C.dist(me.p, t.c[0]) < 500 ? 0 : 60 * (REISTIJD[t.streek] || REISTIJD[t.van] || 60);
const terugNa = (t, klaar) => { const P = PLEK[t.naar]; return P && P.trein && P.trein !== 'Fiesch' ? laatste(P.trein, klaar) : null; }, marge = t => 12e5 + PLEK[t.naar].lift.length * 24e5; // naar het station, en per lift veertig minuten
function eindtijd(t) { const S = STREEK[t.streek], l = terugNa(t); return C.kwartier(Math.min(C.uiterlijk(t, new Date(), C.zonOnder(new Date(), MID), liftTerug(t)), S && S.dicht ? new Date().setHours(0, C.hm(S.dicht), 0, 0) - C.duur(t) * 1000 : Infinity, l && l.weg ? l.weg - marge(t) - C.duur(t) * 1000 : Infinity)); }
const pisteM = t => t.piste.reduce((a, x) => a + x[1] - x[0] + 10, 0), boven = () => D.paden.filter(t => !t.streek && t.id !== 'fieschertal');
function idee() { // één voorstel voor vandaag, of anders een idee voor morgen
  return C.voorstel(boven().map(t => ({ t, st: pst(t), lift: [...PLEK[t.van].lift, ...PLEK[t.naar].lift].every(id => lst(id) !== 'dicht' && !voorbij(id)), zwaarte: C.zwaarte(t), piste: pisteM(t), zon: { zon: 2, grijs: 0 }[skyOf(PLEK[t.van].naam).k] ?? 1, start: Date.now() + reisSec(t) * 1000, eind: eindtijd(t) })), load('gelopen', []));
}
function ideeKaart(slecht) {
  const kaart = (kopje, t, onder, f) => h('button', { class: 'idee', type: 'button', onclick: f }, h('small', null, kopje), h('b', null, t), onder);
  if (DAG) { const t = D.paden.find(x => x.id === DAG.id); return kaart(DAG.dag > C.dag(new Date()) ? 'Voor morgen gekozen' : 'Jullie zijn bezig met', t.naam, h('small', null, 'Tik om verder te gaan'), dagscherm); }
  if (slecht) return kaart('Vandaag liever beneden', 'Een wandeling in het dal', h('small', null, 'Boven is het nu geen fijn weer.'), dalKeuze);
  const v = idee(); if (!v) return h('div', { class: 'note' }, h('b', null, 'Geen voorstel voor boven. '), 'We weten nu van geen makkelijk pad zeker dat het open is. Kies hieronder zelf.');
  return kaart(v.morgen ? 'Een idee voor morgen' : 'Vandaag een fijne wandeling', v.t.naam, [h('small', null, maat(v.t) + '. ' + ZWAAR[C.zwaarte(v.t)] + '.'), v.morgen ? h('small', null, 'Kijk morgenochtend of het pad open is.') : padBord(v.t)], () => { terugPad = home; pad(v.t); });
}
function home() {
  tab = 'wandelen'; view = null; uitDag = false; terugPad = home; if (!D) return show(kop('Wandelen', 'De paden worden geladen…')); if (welk) return welkom(); const w = weerNu(), let_ = waarschuwing();
  show(h('div', { class: 'head' }, h('h1', null, 'Wat willen jullie?'), h('button', { class: 'rond', type: 'button', onclick: weer, 'aria-label': 'Weer, zon en camera’s' }, ico(w ? wxi(w.q.weather_code[w.i])[1] : 'cloud'), w ? Math.round(w.q.temperature_2m[w.i]) + '°' : 'Weer'), h('button', { class: 'rond', type: 'button', onclick: instellingen, 'aria-label': 'Instellingen en uitleg' }, ico('gear'))),
    let_, ideeKaart(!!let_), kies('home', 'Kort lopen vanaf huis', null, buurtKeuze, 'huis'), kies('gondel', 'Boven in de sneeuw', null, bovenKeuze, 'open'), kies('trein', 'Met de trein weg', null, treinKeuze, 'weet'));
}
/* De eerste keer: huis, plek en voorlezen. Alles mag worden overgeslagen. */
function welkom() {
  tab = 'wandelen'; view = 'welkom' + welk; vouw(false); const naar = n => { welk = n; save('welkom', n); show.id = ''; home(); }, ios = /iPhone|iPad/.test(navigator.userAgent) && !navigator.standalone && !matchMedia('(display-mode: standalone)').matches;
  if (welk === 1 && !ios) welk = 2; if (welk === 2 && set.huis) welk = 3; const stap_ = n => h('div', { class: 'teller' }, 'Eerst instellen: ' + n + ' van 3'); view = 'welkom' + welk;
  if (welk === 1) return show(kop('Welkom! Zet de app eerst op je beginscherm', 'Dan open je hem later met één tik.'), h('ol', { class: 'weg' }, h('li', null, 'Open deze pagina in ', h('b', null, 'Safari'), '.'), h('li', null, 'Tik op het vierkantje met de pijl omhoog.'), h('li', null, 'Kies ', h('b', null, '“Zet op beginscherm”'), '.'), h('li', null, 'Open de app vanaf je beginscherm.')), btn('alt', 'check', 'Verder zonder beginscherm', () => naar(2)));
  if (welk === 2) return show(stap_(1), kop('Waar slapen jullie?', 'Dan wijst de app de weg vanaf huis en weer terug.'), btn('big', 'home', 'Stel jullie huis in', () => huisKeuze(home)), btn('alt', null, 'Later', () => naar(3)));
  if (welk === 3) return show(stap_(2), kop('Mag de app zien waar jullie zijn?', 'Dan zie je jezelf op de kaart en wijst de app de weg.'), h('p', null, 'Je telefoon vraagt om toestemming. Kies ', h('b', null, 'Sta toe'), '.'), btn('big', 'gps', 'Ja, dat mag', () => { naar(4); gpsOn(); }), btn('alt', null, 'Later', () => naar(4)));
  const klaar_ = stem => { set.stem = stem; keep(); naar(0); if (stem) speak('Ik lees de aanwijzingen voor.', true); say('Klaar. Veel plezier!'); };
  show(stap_(3), kop('Zal de app de weg voorlezen?', 'Bijvoorbeeld: “Ga zo linksaf.” Dan hoef je minder op de telefoon te kijken.'), btn('big', 'sound', 'Ja, lees voor', () => klaar_(true)), btn('alt', 'mute', 'Nee, liever stil', () => klaar_(false)));
}
/* Lijst met hoogstens vier wandelingen; de rest na één tik. */
function lijst(id, titel, sub, weg, paden, extra, alles) {
  tab = 'wandelen'; view = 'lijst' + id; vouw(false); draw(); terugPad = () => lijst(id, titel, sub, weg, paden, extra, alles); const o = { makkelijk: 0, middel: 1, zwaar: 2 }, l = paden.slice().sort((a, b) => (pst(a) === 'dicht') - (pst(b) === 'dicht') || o[C.zwaarte(a)] - o[C.zwaarte(b)] || C.duur(a) - C.duur(b)), n = l.length > 5 && !alles ? 4 : l.length, rest = l.length - n + (extra ? extra.length : 0);
  show(terug(weg), kop(titel, sub), l.slice(0, n).map(lijstRij), n < l.length || extra && extra.length && !alles ? btn('alt', 'down', 'Toon er nog ' + rest, () => lijst(id, titel, sub, weg, paden, extra, true)) : extra && extra.length > 0 && [h('h2', null, 'Niet op onze kaart'), h('small', null, 'Volg hier de roze bordjes. De app kan niet de weg wijzen.'), extra.map(([g, f]) => h('button', { class: 'pad', type: 'button', onclick: f }, h('b', null, g.naam), h('span', { class: 'maat' }, maat(g)), padBord({ dek: g.dek || [] })))]);
  fit(l.flatMap(t => t.c.filter((_, i) => i % 9 === 0)));
}
const dalKeuze = () => lijst('dal', 'Een wandeling in het dal', 'Zonder lift. Kies er één.', buurtKeuze, D.paden.filter(t => t.id === 'fieschertal' || t.streek === 'dal'));
function bovenKeuze() {
  tab = 'wandelen'; view = 'boven'; const g = { kort: [], middel: [], lang: [] }; for (const t of boven()) { const u = C.duur(t) / 3600; g[C.zwaarte(t) === 'zwaar' || u > 3.05 ? 'lang' : u <= 2.05 ? 'kort' : 'middel'].push(t); }
  const k = (id, i, t, sub) => g[id].length > 0 && kies(i, t, (g[id].length === 1 ? '1 wandeling' : g[id].length + ' wandelingen') + (sub ? '. ' + sub : ''), () => lijst(id, t, 'Boven in de sneeuw. Kies er één.', bovenKeuze, g[id]));
  show(terug(home), kop('Hoe lang willen jullie lopen?', 'In rustig tempo, zonder de reis erheen.'), k('kort', 'walk', 'Tot ongeveer 2 uur'), k('middel', 'walk', '2 tot 3 uur'), k('lang', 'walk', 'Langer of zwaar', 'Veel klimmen of dalen.'));
}
function treinKeuze() {
  tab = 'wandelen'; view = 'trein'; show(terug(home), kop('Waar willen jullie heen?'), Object.entries(STREEK).map(([k, x]) => kies('trein', x.naam, x.kort, () => streek(k))), kies('tas', 'Een stad of dorp bekijken', 'Brig, Zermatt of Bellwald', () => reisDoel(treinKeuze, true)));
}
function streek(k) { const S = STREEK[k]; lijst('streek' + k, S.naam, S.noot, treinKeuze, D.paden.filter(t => t.streek === k), S.link.map(g => [g, () => ander(k, g)])); }
function buurtKeuze() {
  tab = 'wandelen'; view = 'kort'; vouw(false); uitDag = false; if (!G) return show(terug(home), kop('Kort lopen vanaf huis', 'De straten worden geladen…')); const hier = stationBij(vertrek().p), fi = hier === 'fiesch', m = echteMe();
  const rond = (L, t) => () => { terugPlan = buurtKeuze; const v = vertrek(), x = C.rondje(G, v.p, L, ele), r = x && straatRoute(x, t, '', 'rond'); plan(r, t, v, buurtKeuze); };
  show(terug(home), kop(fi ? 'Kort lopen vanaf huis' : 'Kort lopen in ' + PLEK[hier].naam, 'Wat willen jullie?'), set.huis && m && C.dist(m.p, set.huis) > 60 && naarHuis(), kies('walk', 'Kort rondje', 'Ongeveer 1 km, een half uur', rond(1000, 'Kort rondje')), kies('walk', 'Langer rondje', 'Ongeveer 2 km, een uur', rond(2000, 'Langer rondje')), fi && kies('flag', 'Een wandeling in het dal', '3 wandelingen, zonder lift', dalKeuze), kies('tas', 'Ergens naartoe', 'Winkel, restaurant of station', buurt),
    !set.huis && fi && h('div', { class: 'note' }, h('b', null, 'De app weet nog niet waar jullie slapen. '), 'Vul het één keer in, dan wijst de app de weg vanaf huis.', btn('big blauw', 'home', 'Stel jullie huis in', () => huisKeuze(buurtKeuze))));
}

/* ---------- de dag, stap voor stap ---------- */
let DAG = null; const bewaarDag = d => { DAG = d; save('dag', d); };
const spoorNaam = P => P.lift.length ? P.trein : P.naam, uitstap = n => h('p', null, 'Stap uit bij ', h('b', null, n), '.'); // naam van het station zelf: voor Riederalp is dat Mörel
const treinTekst = (P, heen) => 'Neem de ' + (P.met || 'trein') + (heen ? ' naar ' + spoorNaam(P) : ' terug naar Fiesch');
function stappen(t) {
  const A = PLEK[t.van], B = PLEK[t.naar], l = [], spoor = P => P.trein && P.trein !== 'Fiesch';
  if (t.van === 'fiesch') l.push({ k: 'loop', i: 'walk', t: 'Loop naar het begin van het pad', doel: 'pad' });
  else {
    l.push({ k: 'loop', i: 'walk', t: 'Loop naar het station van Fiesch', doel: 'station', b: W => spoor(A) ? vertrekBord(A, W) : h('p', null, 'De lift vertrekt naast het station.') });
    if (spoor(A)) l.push({ k: 'trein', i: A.met || 'trein', t: treinTekst(A, true), b: () => [uitstap(spoorNaam(A)), ritLijst('Fiesch', A.trein), googleReis(halteplek(A.trein))] });
    A.lift.forEach((id, i) => l.push({ k: 'lift', i: 'gondel', t: 'Neem de lift omhoog', b: () => liftStap(id, false, i === A.lift.length - 1 ? tip(A, false) : null) }));
  }
  l.push({ k: 'pad', i: 'flag', t: 'Start de wandeling' });
  if (t.naar !== 'fiesch') { B.lift.slice().reverse().forEach((id, i) => l.push({ k: 'lift', i: 'gondel', t: 'Neem de lift omlaag', b: () => liftStap(id, true, i ? null : tip(B, true)) })); if (spoor(B)) l.push({ k: 'trein', i: B.met || 'trein', t: treinTekst(B, false), b: () => [uitstap('Fiesch'), ritLijst(B.trein, 'Fiesch'), googleReis(STATION, 'Terug met Google Maps')] }); }
  l.push({ k: 'huis', i: 'home', t: 'Loop naar huis' }); return l;
}
/* Hoe laat de deur uit om de trein te halen, met daaronder de vertrektijden. */
function vertrekBord(A, W) {
  const box = h('div'), onder = h('div'), wat = A.met || 'trein', op = l => { const a = W && C.vertrekAdvies(l.filter(vandaag), W.sec, Date.now());
    box.replaceChildren(...(a ? [h('div', { class: 'idee weg' }, h('b', null, a.nu ? 'Ga nu weg' : 'Ga om ' + clock(a.ga) + ' weg'), h('small', null, 'Dan halen jullie rustig de ' + (a.trein.met[0] || wat) + ' van ' + clock(a.trein.weg) + ':'), h('small', { class: 'rituit' }, ritUitleg(a.trein)))] : []));
    onder.replaceChildren(a ? h('div', { class: 'klappen' }, klap(A.met ? 'Andere bussen' : 'Andere treinen', () => lijst_)) : h('h3', null, A.met ? 'Volgende bussen' : 'Volgende treinen'), ...(a ? [] : [lijst_])); };
  let lijst_ = h('div'); const l = ritLijst('Fiesch', A.trein, 3, x => op(x)); lijst_.append(l);
  return [box, !W && !set.huis && !echteMe() && h('div', { class: 'note' }, 'Stel jullie huis in. Dan zegt de app hoe laat jullie weg moeten.', btn('alt', 'home', 'Stel jullie huis in', () => huisKeuze(dagscherm))), onder];
}
const vandaag = r => C.dag(new Date(r.weg)) === C.dag(new Date());
function kiesDag(t, morgen) { const d = new Date(); if (morgen) d.setDate(d.getDate() + 1); bewaarDag({ id: t.id, i: 0, dag: C.dag(d) }); dagscherm(); }
function dagKlaar() { const g = load('gelopen', []).filter(x => x !== DAG.id); save('gelopen', [...g, DAG.id].slice(-30)); bewaarDag(null); uitDag = false; tab = 'wandelen'; view = 'dagklaar'; show(kop('Lekker gewandeld!', 'Tot de volgende keer.'), btn('big', 'check', 'Klaar', home)); }
function volgende(n = 1) { if (!DAG) return home(); const t = D.paden.find(x => x.id === DAG.id), i = DAG.i + n; if (i >= stappen(t).length) return dagKlaar(); bewaarDag({ ...DAG, i: Math.max(0, i) }); show.id = ''; dagscherm(); }
function dagscherm() {
  const t = DAG && D.paden.find(x => x.id === DAG.id); if (!t || DAG.dag < C.dag(new Date())) { bewaarDag(null); return home(); }
  tab = 'wandelen'; view = 'dag'; vouw(false); uitDag = true; const S = stappen(t), i = Math.min(DAG.i, S.length - 1), id = t.id, s = S[i], voor = i <= S.findIndex(x => x.k === 'pad');
  const weg = btn('alt', 'stop', 'Toch iets anders doen', stopVraag);
  if (DAG.dag > C.dag(new Date())) return show(kop('Morgen: ' + t.naam), h('p', null, 'Open de app morgenochtend. Dan zie je of het pad open is en hoe laat jullie weg moeten.'), btn('big', 'check', 'Goed', home), btn('alt', 'walk', 'Toch nu beginnen', () => { bewaarDag({ ...DAG, dag: C.dag(new Date()) }); dagscherm(); }), weg);
  const W_ = s.k === 'loop' || s.k === 'huis' && set.huis ? straatStap(s) : null, sleutel = 'dag' + t.id + i + (W_ ? Math.round(W_.m / 40) : ''), A = s.k === 'pad' ? aanloop(t) : null; if (voor) terugNa(t, () => { if (view === 'dag' && !R && DAG && DAG.id === id) dagscherm(); }); lijnen(W_ ? W_.line : t.c, A && A.r.line); draw(); { const c = W_ ? W_.line : A ? A.r.line.concat(t.c) : t.c; if (dagscherm.was !== sleutel) fit(c); else beeld = c; dagscherm.was = sleutel; }
  const dicht = voor && pst(t) === 'dicht', laat = voor && Date.now() > eindtijd(t);
  if (i === 0 && (dicht || laat && !DAG.toch)) return show(kop(t.naam, dicht ? 'Dit kan vandaag niet.' : 'Dit lukt vandaag niet meer.'), letop(t).slice(0, 2), dicht ? btn('big', 'walk', 'Kies iets anders', () => { bewaarDag(null); home(); }) : btn('big', 'check', 'Deze doen we morgen', () => kiesDag(t, true)), dicht ? null : btn('alt', 'walk', 'Kies iets anders', () => { bewaarDag(null); home(); }), !dicht && btn('alt', null, 'Toch verder gaan', () => { bewaarDag({ ...DAG, toch: 1 }); dagscherm(); }));
  show(h('div', { class: 'teller' }, 'Stap ' + (i + 1) + ' van ' + S.length), h('div', { class: 'dagkop' }, disc(s.i, 'huis'), h('h1', null, s.t)), (dicht || laat) && letop(t), s.k === 'pad' && [h('p', null, t.naam), padBord(t), !dicht && !laat && letop(t)], s.b && s.b(W_),
    s.k === 'loop' && btn('alt', 'walk', 'Wijs me de weg', () => { uitDag = true; terugPlan = dagscherm; loop(s.doel); }), W_ && s.k === 'loop' && wegUitleg(W_, 'Zo loop je'), A && wegUitleg(A.r, 'Zo kom je bij het begin'), s.k === 'huis' && (naarHuis() || h('p', null, 'Jullie zijn weer in Fiesch.')), W_ && s.k === 'huis' && wegUitleg(W_, 'Zo loop je'),
    s.k === 'pad' && btn('alt', 'check', 'We hebben al gelopen', () => volgende()), btn('alt', 'share', 'Laat weten waar we zijn', bericht), h('div', { class: 'cols' }, i > 0 && btn('alt', 'back', 'Stap terug', () => volgende(-1)), btn('alt', 'stop', 'Iets anders', stopVraag)),
    h('div', { class: 'vast' }, s.k === 'pad' ? dicht ? btn('big', 'stop', 'Kies iets anders', stopVraag) : btn('big', 'walk', 'Start de wandeling', () => begin({ ...padRoute(t), dag: 1 })) : btn(s.k === 'huis' && set.huis ? 'alt' : 'big', 'check', s.k === 'huis' ? 'We zijn thuis' : 'Klaar, volgende', () => volgende()), S[i + 1] && h('small', { class: 'daarna' }, 'Daarna: ' + S[i + 1].t[0].toLowerCase() + S[i + 1].t.slice(1) + '.')));
}
function straatStap(s) { // de route door het dorp bij deze stap
  if (!G) return null; const v = vertrek(s.k === 'huis' && 'huis'), p = s.k === 'huis' ? set.huis : s.doel === 'pad' ? D.paden.find(t => t.id === 'fieschertal').c[0] : STATION; if (C.dist(v.p, p) > 3000) return null;
  const x = C.moe(G, v.p, { dicht: dichtTraject }).naar(p, 150); return x && x.m > 25 ? straatRoute(x, s.t, '') : null;
}
function stopVraag() { view = 'stopvraag'; show(kop('Toch iets anders doen?', 'Dan kies je opnieuw.'), btn('big', 'check', 'Nee, ga verder', dagscherm), btn('alt', 'stop', 'Ja, kies iets anders', () => { bewaarDag(null); home(); })); }

/* ---------- berichtje naar familie ---------- */
function bericht() {
  const na = () => R ? onderweg() : DAG ? dagscherm() : home(), m = echteMe(), vers = m && Date.now() - m.t < 12e4; tab = 'wandelen'; view = 'bericht'; vouw(false);
  if (!vers) return show(terug(na), kop('Laat weten waar we zijn'), h('p', null, 'De app zoekt eerst jullie plek. Daarna kies je zelf naar wie het bericht gaat.'), btn('big blauw', 'gps', 'Zoek onze plek', () => gpsOn(() => { if (view === 'bericht') bericht(); })));
  const naam = R ? R.titel : DAG ? D.paden.find(x => x.id === DAG.id).naam : '', text = C.berichtje(m.p, clock(m.t), naam);
  show(terug(na), kop('Laat weten waar we zijn'), h('div', { class: 'note' }, text.split('\n').map(x => h('div', null, x))), h('a', { class: 'big groen', href: 'https://wa.me/?text=' + encodeURIComponent(text), target: '_blank', rel: 'noopener' }, ico('share'), 'Stuur met WhatsApp'), navigator.share && btn('alt', 'share', 'Op een andere manier', () => navigator.share({ text }).catch(() => {})), h('small', { style: 'margin-top:10px' }, 'Je kiest zelf naar wie. Is er iets mis? Gebruik dan SOS.'));
}
function weerNu() { if (!wx || !wx.d) return null; const q = wx.d[1].hourly, i = q.time.findIndex(t => t > Date.now() / 1000 - 3600); return i < 0 || Date.now() - wx.at > 216e5 ? null : { q, i }; }
function waarschuwing() {
  const w = weerNu(), l = []; if (w) { const n = [0, 1, 2, 3, 4].map(i => w.i + i).filter(i => i < w.q.time.length), stoot = Math.max(...n.map(i => w.q.wind_gusts_10m[i] || 0)), voel = Math.min(...n.map(i => w.q.apparent_temperature[i])), zicht = Math.min(...n.map(i => w.q.visibility[i] ?? 1e5)); if (stoot >= 60) l.push('Harde windstoten tot ' + Math.round(stoot) + ' km per uur. Liften kunnen stilstaan.'); if (zicht < 800) l.push('Mist of slecht zicht verwacht. Kies een pad in het dal.'); if (voel <= -15) l.push('Het voelt boven als ' + Math.round(voel) + ' graden. Kleed je heel warm aan.'); }
  return l.length ? h('div', { class: 'note w' }, h('b', null, 'Let op. '), l.join(' ')) : null;
}
const liftTerug = t => PLEK[t.naar].lift[0];
const vraagNa = t => { const S = STREEK[t.streek], n = S ? S.tel : BAHN; return n ? [S ? 'Vraag het bij ' + S.wie + ': ' : 'Vraag het bij het liftstation of het hotel, of bel ', h('a', { class: 'link', href: 'tel:' + n.replace(/\s/g, '') }, n), '.'] : 'Vraag het op het station of bij het toeristenbureau.'; };
/* Van waar je bent (of het huis, of het station) over straat naar het begin van een pad, als dat te lopen is. */
function aanloop(t) {
  if (!G) return null; const v = vertrek(), b = t.c[0]; if (t.van !== 'fiesch' && !(echteMe() && v.p === me.p) || C.dist(v.p, b) > 2500) return null;
  const x = C.moe(G, v.p, { dicht: dichtTraject }).naar(b, 150); return x && x.m > 25 && x.m < 3500 ? { van: v, r: straatRoute(x, 'Naar het begin van het pad', '') } : null;
}
/* De weg in woorden, met een knop om hem op de kaart te zien. */
const wegUitleg = (r, kop_) => [h('h2', null, kop_), h('small', null, km(r.m) + ', ongeveer ' + lang(r.sec) + '. Op de kaart is dit de ' + (getoond && getoond.a ? 'blauwe stippellijn.' : 'roze lijn.')), h('ol', { class: 'weg' }, r.bochten.length ? r.bochten.map(([m, k, s]) => h('li', null, 'Na ' + km(m) + ' ', h('b', null, k + 'af'), s ? ', ' + s : '')) : h('li', null, 'Bijna steeds rechtdoor')), btn('alt', 'layers', 'Bekijk de straten op de kaart', () => { vouw(true); fit(r.line); })];
function letop(t) { // alles wat je moet weten voordat je gaat
  const s = pst(t), nu = Date.now(), eind = eindtijd(t), S = STREEK[t.streek], pm = pisteM(t), krap = nu + reisSec(t) * 1000 > eind;
  return [s === 'dicht' ? h('div', { class: 'note r' }, h('b', null, 'Een deel van dit pad is dicht gemeld. '), 'Kies vandaag een andere wandeling.') : s !== 'open' && h('div', { class: 'note' }, h('b', null, s === 'deels' ? 'We weten het niet van het hele pad. ' : 'We weten niet of dit pad open is. '), vraagNa(t)),
    s === 'dicht' ? null : nu > eind ? h('div', { class: 'note w' }, h('b', null, 'Het is te laat om dit vandaag nog te lopen. '), S ? 'Je bent dan niet op tijd klaar voor het donker' + (S.dicht ? ', voor het pad sluit' : '') + ' of voor de laatste trein terug.' : t.streek ? 'Je bent dan niet voor het donker terug.' : 'Je bent dan niet op tijd terug voor het donker of de laatste lift.') : h('div', { class: 'note' + (krap ? ' w' : '') }, h('b', null, 'Begin uiterlijk om ' + clock(eind) + ' uur met lopen. '), krap ? 'Dat halen jullie waarschijnlijk niet meer.' : 'Dan ben je ruim voor donker ' + (S ? 'bij het station.' : 'terug.')),
    pm > 0 && h('div', { class: 'note w' }, h('b', null, 'Hier zijn ook skiërs. '), t.piste.length > 1 ? 'Dit pad kruist of raakt op ' + t.piste.length + ' plekken een piste' : 'Dit pad raakt op één plek een piste', pm > 250 ? ', samen ongeveer ' + km(pm) + '. Dat kan een stuk er vlak naast zijn.' : '.', t.id === 'laxfiesch' ? ' Hier is dat ook de sleebaan.' : '', ' Kijk omhoog, steek vlot over en blijf op het wandelpad.'),
    t.loipe > 100 && h('div', { class: 'note' }, h('b', null, 'Hier zijn ook langlaufers. '), 'Loop niet in de sporen.'), h('div', { class: 'note' }, h('b', null, 'Volg de roze bordjes. '), 'Zie je een bord “gesperrt”? Dan is het pad dicht en keer je om.')];
}
function pad(t) {
  if (R) stop(true); tab = 'wandelen'; view = 'pad:' + t.id; vouw(false); terugNa(t, () => { if (view === 'pad:' + t.id && !R) pad(t); }); // de laatste trein bepaalt mee hoe laat je kunt beginnen
  const A = aanloop(t); lijnen(t.c, A && A.r.line); const s = pst(t), nu = Date.now(), eind = eindtijd(t), krap = nu + reisSec(t) * 1000 > eind, bank = t.langs.filter(x => D.plekken[x[1]].s === 'bank').length;
  show(terug(() => terugPad()), kop(t.naam, t.tekst), padBord(t), h('div', { class: 'nums' }, [[String(t.km).replace('.', ',') + ' km', 'lang'], ['± ' + lang(C.duur(t)), 'in rustig tempo']].map(([a, b]) => h('div', null, h('b', null, a), h('small', null, b)))), h('p', null, h('b', null, ZWAAR[C.zwaarte(t)] + '. '), hoogteTekst(t) + '.'), letop(t), A && wegUitleg(A.r, 'Van ' + A.van.n + ' naar het begin'),
    h('div', { class: 'klappen' }, klap('Reis erheen en terug', () => [h('h3', null, 'Zo kom je er'), reis('fiesch', t.van), t.naar !== 'fiesch' && [h('h3', null, 'Zo kom je terug'), reis(t.naar, 'fiesch')], t.id === 'fieschertal' && [h('h3', null, 'Moe in Fieschertal?'), h('p', null, 'Neem de bus vanaf het dorpsplein terug naar het station van Fiesch.'), ritLijst('Fieschertal, Dorfplatz', 'Fiesch')]]),
      klap('Zon, bankjes en wc’s', () => [h('p', null, zonTot(t) + ' Wolken tellen hier niet mee.'), h('small', { style: 'margin-top:10px' }, bank ? bank + (bank === 1 ? ' bankje' : ' bankjes') + ' op de kaart. We weten niet of ze sneeuwvrij zijn. Een wc of restaurant kan dicht zijn.' : 'Op dit pad staan geen bankjes op de kaart.'), langsLijst(t)]),
      klap('Meer mogelijkheden', () => [s !== 'dicht' && btn('alt', 'walk', 'We zijn er al: start meteen', () => { begin(padRoute(t)); }), btn('alt', 'fly', 'Bekijk vanuit de lucht', () => vlieg(t.c)), btn('alt', 'play', 'Eerst oefenen, zonder te lopen', () => { begin(padRoute(t), true); }), t.url && naarbuiten('Bekijk het pad op de officiële site', t.url)])),
    h('div', { class: 'vast' }, s === 'dicht' ? btn('big', 'back', 'Kies een andere wandeling', () => terugPad()) : nu > eind || krap ? btn('big', 'check', 'Deze doen we morgen', () => kiesDag(t, true)) : btn('big', 'check', 'Deze wandeling doen we', () => kiesDag(t))));
  draw(); fit(A ? A.r.line.concat(t.c) : t.c);
}
const NAAM = { bank: 'Bankje', wc: 'Wc', eten: 'Restaurant' };
function langsLijst(t) { // bankjes die dicht bij elkaar staan samen nemen
  const o = []; for (const [m, i] of t.langs) { const k = D.plekken[i], v = o[o.length - 1]; if (k.s === 'bank' && v && v.s === 'bank' && m - v.m0 < 250) { v.n++; v.m1 = m; continue; } o.push({ s: k.s, m0: m, m1: m, n: 1, k }); }
  return o.map(x => row(disc(x.s, x.s), x.s === 'eten' ? x.k.n : x.n > 1 ? x.n + ' bankjes' : NAAM[x.s], 'Na ' + (x.m0 < 50 ? 'het begin' : km(x.m0)), () => plekInfo(x.k, t)));
}
function zonTot(t) { const punten = [.15, .35, .5, .65, .85].map(f => C.at(t.c, C.length(t.c) * f)), d = new Date(); d.setHours(8, 0, 0, 0); let van = null, tot = null; for (let x = +d; x < +d + 36e6; x += 9e5) { const s = C.sun(x, MID); if (punten.filter(p => C.sunny(p, s, ele, far)).length >= 3) { van = van || x; tot = x; } } return van ? 'De zon schijnt hier van ongeveer ' + clock(van) + ' tot ' + clock(tot) + '.' : 'Dit pad ligt vandaag vooral in de schaduw van de bergen.'; }
function ander(k, g) { // officieel pad dat niet op onze kaart staat
  const S = STREEK[k]; terugPad = () => streek(k); tab = 'wandelen'; view = 'ander' + g.naam; vouw(false); draw();
  show(terug(() => streek(k), S.naam), kop(g.naam, g.tekst), padBord({ dek: g.dek || [] }), h('div', { class: 'nums' }, [[String(g.km).replace('.', ',') + ' km', 'lang'], ['± ' + lang(C.duur(g)), 'in rustig tempo'], [g.up + ' m', 'omhoog'], [g.down + ' m', 'omlaag']].map(([a, b]) => h('div', null, h('b', null, a), h('small', null, b)))),
    h('div', { class: 'note' }, h('b', null, 'Dit pad staat niet op onze kaart. '), 'De app kan je hier dus niet de weg wijzen. Volg de roze bordjes. ', S.noot, ' ', vraagNa({ streek: k })), naarbuiten('Bekijk het pad op de officiële site', g.url), h('h2', null, 'Trein erheen'), ritLijst('Fiesch', g.van), googleReis(halteplek(g.van)), h('h2', null, 'Trein terug'), ritLijst(g.naar, 'Fiesch'), googleReis(STATION, 'Terug met Google Maps'));
}

/* ---------- onderweg ---------- */
const padRoute = t => ({ soort: 'pad', id: t.id, titel: t.naam, line: t.c, m: C.length(t.c), sec: C.duur(t), piste: t.piste, langs: t.langs, naar: t.naar });
function maakRoute(x, titel, naar, extra = {}) { // route langs het padennet, met dezelfde plekken en waarschuwingen
  const [up, down] = C.hoogte(x.line, ele), pistes = []; let cur = null; for (let m = 0; m <= x.m; m += 20) { const p = C.at(x.line, m); if (bijPiste(p)) { if (cur && m - cur[1] <= 40) cur[1] = m; else pistes.push(cur = [m, m]); } }
  const langs = D.plekken.map((k, i) => { const q = C.nearestOn(k.p, x.line); return q.d < (k.s === 'bank' ? 40 : 100) ? [Math.round(q.m), i] : null; }).filter(Boolean).sort((a, b) => a[0] - b[0]);
  return { soort: 'moe', titel, line: x.line, m: x.m, sec: C.sec(x.m, up, down), up, down, piste: pistes, langs, naar, ...extra };
}
let PS = null; function bijPiste(p) { if (!PS) PS = D.pistes.flatMap(c => c.slice(1).map((q, i) => [c[i], q])); return PS.some(([a, b]) => Math.abs(a[0] - p[0]) < .004 && Math.abs(a[1] - p[1]) < .006 && C.project(p, a, b).d < 10); }
function begin(r, oefen) {
  stopDemo(); R = { ...r, nav: true, at: null, gezegd: {}, weg: 0, t0: Date.now() }; tab = 'wandelen'; view = null; schermAan(); follow = true; draw();
  if (oefen) { demo = true; if (watch != null) gpsOff(); let m = 0; setMe(C.at(R.line, 0)); demoT = setInterval(() => { if (!R) return stopDemo(); m += Math.max(8, R.m / 200); setMe(C.at(R.line, Math.min(m, R.m))); }, 450); } else { save('route', { soort: r.soort, id: r.id, titel: r.titel, naar: r.naar, dag: r.dag, line: r.soort === 'pad' ? null : r.line, sec: r.sec, bochten: r.bochten, piste: r.piste, soort2: r.soort, t: Date.now() }); gpsOn(() => R && stap()); }
  onderweg(); vouw(true); if (V) V.look(R.line[0], R.bochten ? 16.6 : 15);
}
let demoT = null; function stopDemo() { clearInterval(demoT); demoT = null; if (demo) { demo = false; me = null; drawMe(); } }
function stop(stil) { const was = R; R = null; stopDemo(); save('route', null); schermUit(); $('nav').hidden = true; draw(); if (!stil) { vouw(false); if (DAG) dagscherm(); else { home(); fit(ALL); } } return was; }
/* Tijdens het lopen: komt er een tijd geen nieuwe plek, dan de gps opnieuw starten en het eerlijk zeggen. */
let gewekt = 0;
function waakGps(ms = 45e3) {
  if (!R || !R.nav || demo || document.hidden || !oudePlek(ms)) return; const t = me.t, w = me; if (Date.now() - gewekt > 6e4) { gewekt = Date.now(); if (watch != null) gpsOff(); gpsOn(); if (!me) { me = w; drawMe(); } }
  if (Date.now() - t > 9e4) { const n = $('nav'); n.hidden = false; n.className = ''; n.replaceChildren(ico('gps'), h('div', null, h('b', null, 'Ik zoek jullie plek'), h('small', null, 'De laatste plek is van ' + clock(t) + '. Ga even in de open lucht staan.'))); }
}
setInterval(waakGps, 15e3);
function stap() {
  if (!R || !R.nav || !me) return; const g = C.voortgang(R.line, me.p, R.at), n = $('nav'), ver = g.d > Math.max(50, me.acc * 1.5); n.hidden = false;
  if (!ver && g.rest < 25 && (R.at || 0) > R.m * .5 || R.soort === 'moe' && C.dist(me.p, R.line[R.line.length - 1]) < 30) { const r = stop(true); speak('Je bent er.'); return klaar(r); }
  if (ver) {
    n.className = 'off'; const begin = R.at == null, weg = begin && naarBegin(); if (weg) { n.className = ''; const b = weg.r.bochten.find(x => x[0] > weg.op + 5), v = b && b[0] - weg.op; return n.replaceChildren(ico(b && v < 150 ? b[1] : 'walk'), h('div', null, h('b', null, b ? (v < 15 ? 'Nu ' : 'Over ' + km(v) + ' ') + b[1] + 'af' : 'Eerst naar het begin'), h('small', null, (b && b[2] ? b[2] + '. ' : '') + 'Volg de blauwe lijn. Nog ' + km(weg.r.m - weg.op) + ' tot het begin.'))); }
    n.replaceChildren(ico('sos'), h('div', null, h('b', null, begin ? 'Ga eerst naar het pad' : 'Je bent van het pad af'), h('small', null, begin ? 'Je bent er nog ' + km(g.d) + ' vandaan.' : 'Loop terug zoals je kwam. Het pad is ' + km(g.d) + ' weg.'))); if (!begin && !R.weg) { R.weg = Date.now(); speak('Let op. Je bent van het pad af. Loop terug zoals je kwam.'); navigator.vibrate?.(400); } return;
  }
  if (R.aan) { R.aan = null; R.naarB = null; if (V) V.aan(null); } R.weg = 0; R.at = g.at; if (V && g.at > 20) { const l = [R.line[0]]; let m = 0; for (let i = 1; i < R.line.length; i++) { m += C.dist(R.line[i - 1], R.line[i]); if (m >= g.at) break; l.push(R.line[i]); } l.push(C.at(R.line, g.at)); V.gone(l); }
  terugOpTijd(R.sec * g.rest / R.m); const rest = R.sec * g.rest / R.m, kruis = R.piste.find(x => x[0] - g.at < 100 && x[1] + 15 > g.at), eerst = R.langs.find(x => x[0] > g.at + 15);
  if (kruis) { const er = kruis[0] - g.at < 15, k = 'p' + kruis[0]; n.className = 'let'; n.replaceChildren(ico('sos'), h('div', null, h('b', null, er ? 'Pas op: skiërs' : 'Over ' + km(kruis[0] - g.at) + ' een piste'), h('small', null, 'Kijk omhoog en steek vlot over. Blijf op het wandelpad.'))); if (!R.gezegd[k]) { R.gezegd[k] = 1; speak('Let op, er komt een piste. Kijk uit voor skiërs.'); navigator.vibrate?.([300, 150, 300]); } }
  else if (R.bochten) {
    const b = R.bochten.find(x => x[0] > g.at - 8), v = b ? b[0] - g.at : 0, i = b && 'b' + b[0]; n.className = ''; n.replaceChildren(ico(b ? b[1] : 'walk'), h('div', null, h('b', null, b ? (v < 15 ? 'Nu ' + b[1] + 'af' : 'Over ' + km(v) + ' ' + b[1] + 'af') : 'Rechtdoor, nog ' + km(g.rest)), h('small', null, b ? (b[2] ? b[2] + '. ' : '') + 'Nog ' + km(g.rest) + ' in totaal' : 'Volg de roze lijn')));
    if (b && v < 35 && !R.gezegd[i]) { R.gezegd[i] = 1; speak((v < 15 ? 'Ga nu ' : 'Ga zo ') + b[1] + 'af.'); navigator.vibrate?.(200); }
  } else { n.className = ''; n.replaceChildren(ico('walk'), h('div', null, h('b', null, 'Nog ' + km(g.rest) + ', ' + lang(rest)), h('small', null, eerst ? (D.plekken[eerst[1]].s === 'eten' ? D.plekken[eerst[1]].n : NAAM[D.plekken[eerst[1]].s]) + ' over ' + km(eerst[0] - g.at) : 'Volg de roze bordjes'))); }
}
function terugOpTijd(rest) { // één keer waarschuwen, een half uur voordat het krap wordt voor de laatste trein
  if (demo || R.soort !== 'pad' || R.gezegd.trein) return; const t = D.paden.find(x => x.id === R.id), l = t && terugNa(t); if (!l || !l.weg || Date.now() + rest * 1000 + marge(t) + 18e5 < l.weg) return;
  R.gezegd.trein = 1; const wat = l.bus ? 'bus' : 'trein', s = l.weg < Date.now() ? 'De laatste ' + wat + ' terug is al geweest. Vraag hulp op het station of in een hotel.' : 'Let op. De laatste ' + wat + ' terug gaat om ' + clock(l.weg) + '. Loop nu door.'; say(s, () => {}); speak(s); navigator.vibrate?.(400);
}
function naarBegin() { // weg naar het begin; opnieuw rekenen als je er 40 m naast loopt
  if (demo) return null; let w = R.naarB; const q = w && C.nearestOn(me.p, w.r.line);
  if (!w || q.d > 40) { if (w && Date.now() - w.t < 8000 || R.geenB && Date.now() - R.geenB < 2e4) return w && { r: w.r, op: q.m }; const x = G && C.dist(me.p, R.line[0]) < 2500 && C.moe(G, me.p, { dicht: dichtTraject }).naar(R.line[0], 150); if (!x || x.m > 3500) { R.geenB = Date.now(); R.naarB = R.aan = null; if (V) V.aan(null); return null; } w = R.naarB = { r: straatRoute(x, '', ''), t: Date.now() }; R.aan = w.r.line; if (V) V.aan(R.aan); return { r: w.r, op: 0 }; }
  return { r: w.r, op: q.m };
}
function onderweg() {
  tab = 'wandelen'; view = null; const t = R.soort === 'pad' ? D.paden.find(x => x.id === R.id) : null;
  show(kop(R.titel, demo ? 'Je oefent. De roze stip loopt vanzelf.' : 'Je bent onderweg'), t && padBord(t), !demo && btn('alt', 'share', 'Laat weten waar we zijn', bericht), btn('alt', set.stem ? 'sound' : 'mute', set.stem ? 'Voorlezen staat aan' : 'Voorlezen staat uit', () => { set.stem = !set.stem; keep(); if (set.stem) speak('Ik lees de aanwijzingen voor.', true); onderweg(); }), btn('alt', 'stop', 'Stop met deze wandeling', () => stop()),
    R.bochten && h('p', { style: 'margin-top:12px' }, 'Nog te gaan: volg de roze lijn op de kaart.'), !demo && h('div', { class: 'note' }, 'Houd de app open. Als het scherm uitgaat, stoppen de aanwijzingen.'), R.langs.length > 0 && h('div', { class: 'klappen' }, klap('Bankjes, wc’s en restaurants', () => langsLijst(R))));
}
function klaar(r) {
  if (r && r.dag && DAG) { volgende(); return say('Jullie zijn er!'); } if (DAG && r && r.halte) bewaarDag(null); // moe: via een andere weg naar huis
  tab = 'wandelen'; view = 'klaar'; vouw(false); const p = r && PLEK[r.naar];
  show(kop('Je bent er!', r.titel), p && r.naar !== 'fiesch' && [h('h2', null, 'Zo kom je thuis'), reis(r.naar, 'fiesch')], p && r.naar === 'fiesch' && naarHuis(), btn('big', 'check', 'Klaar', () => open('wandelen')));
}
const huisBuiten = () => null; // huis buiten onze dorpen: geen weg, en de plek gaat niet naar een andere kaart-app

/* ---------- van deur tot deur door het dorp ---------- */
const STATION = PLEK.fiesch.p, DOELNAAM = { supermarket: 'Supermarkt', bakery: 'Bakker', butcher: 'Slager', pharmacy: 'Apotheek', post_office: 'Postkantoor', place_of_worship: 'Kerk' };
/* Het station waar je nu in de buurt bent, als dat niet Fiesch is. */
const stationBij = p => Object.entries(PLEK).filter(([, x]) => x.halte || x === PLEK.fiesch).map(([k, x]) => [k, C.dist(p, x.p)]).filter(x => x[1] < 4000).sort((a, b) => a[1] - b[1]).map(x => x[0])[0] || 'fiesch';
const inDorp = p => !!(p && G && C.moe(G, p, { reach: 250 }).naar), echteMe = () => me && !demo && !oudePlek(9e5) ? me : null;
/* Waar vertrek je? Eerst je eigen plek, anders het huis, anders het station van Fiesch. */
function vertrek(anders) { const m = echteMe(); return m && inDorp(m.p) ? { p: m.p, n: 'waar je nu bent' } : set.huis && inDorp(set.huis) && anders !== 'huis' ? { p: set.huis, n: 'jullie huis' } : { p: STATION, n: 'het station van Fiesch' }; }
const naarHuis = () => set.huis && inDorp(set.huis) ? btn('big', 'home', 'Wijs me de weg naar huis', () => loop('huis')) : huisBuiten();
function straatRoute(x, titel, naar, soort = 'moe') {
  const r = maakRoute(x, titel, naar, { soort, bochten: C.bochten(G, x), smal: x.smal, druk: x.druk }), straat = x.rs.filter(q => q.straat); // op straat in het dorp geen waarschuwing voor de dalafdaling ernaast
  r.piste = r.piste.filter(q => { const p = C.at(r.line, (q[0] + q[1]) / 2); return !straat.some(e => C.project(p, G.punten[e.a], G.punten[e.b]).d < 3); }); return r;
}
function loop(doel, houd) { // doel: 'huis', 'station', 'pad' of een plek uit de lijst
  const huis = doel === 'huis', p = huis ? set.huis : doel === 'station' ? PLEK[stationBij(vertrek().p)].p : doel === 'pad' ? D.paden.find(t => t.id === 'fieschertal').c[0] : doel.p, titel = huis ? 'Naar huis' : doel === 'station' ? (stationBij(vertrek().p) === 'fiesch' ? 'Naar het station en de lift' : 'Naar station ' + PLEK[stationBij(vertrek().p)].naam) : doel === 'pad' ? 'Naar het pad langs de beek' : 'Naar ' + doel.n;
  const van = vertrek(huis && 'huis'), x = C.moe(G, van.p, { dicht: dichtTraject }).naar(p, 150);
  if (!x && huis && stationBij(van.p) !== 'fiesch') return naarhuis(stationBij(van.p)); // te ver om te lopen: eerst met de trein
  plan(x && straatRoute(x, titel, ''), titel, van, () => loop(doel, true), huis ? null : p);
}
function plan(r, titel, van, opnieuw, doel) {
  const laag = p => { const e = ele(p); return e != null && e < 1600; }, google = doel && laag(doel) && laag(van.p) && naarbuiten('Liever met Google Maps', C.google(doel, 'walking'), 'walk');
  tab = 'wandelen'; view = 'plan' + titel; vouw(false); if (!r) { return show(terug(() => terugPlan()), kop(titel), h('div', { class: 'note w' }, 'Hier vind ik geen weg over straten en paden die we kennen.'), google); }
  show(terug(() => terugPlan()), kop(titel, 'Vanaf ' + van.n), h('div', { class: 'nums' }, [[km(r.m), 'lang'], ['± ' + lang(r.sec), 'in rustig tempo']].map(([a, b]) => h('div', null, h('b', null, a), h('small', null, b)))), h('small', null, r.up + ' m omhoog, ' + r.down + ' m omlaag.'), btn('big', 'walk', 'Start', () => begin(uitDag ? { ...r, dag: 1 } : r)), btn('alt', 'play', 'Eerst oefenen, zonder te lopen', () => begin(r, true)), google, !echteMe() && btn('alt', 'gps', 'Vertrek van waar ik nu ben', () => gpsOn(() => { if (!inDorp(me.p)) say('Je bent nu niet in een dorp dat we kennen. Ik reken daarom vanaf ' + van.n + '.'); opnieuw(); })),
    r.smal > 15 && h('div', { class: 'note w' }, h('b', null, 'Let op je voeten. '), 'Ongeveer ' + km(r.smal) + ' gaat over een trap of paadje. Daar kan sneeuw of ijs liggen.'), r.druk > 40 && h('div', { class: 'note' }, 'Ongeveer ' + km(r.druk) + ' loopt langs een drukkere weg. We weten niet of daar overal een stoep is.'), h('div', { class: 'note' }, 'We weten niet welke straten sneeuwvrij of glad zijn.'),
    h('div', { class: 'klappen' }, klap('De weg in woorden', () => r.bochten.length ? r.bochten.map(([m, k, s]) => row(disc(k), 'Na ' + km(m) + ' ' + k + 'af', s)) : h('p', null, 'Volg de roze lijn, bijna steeds rechtdoor.'))));
  lijnen(r.line); draw(); fit(r.line);
}
function buurt() {
  tab = 'wandelen'; view = 'buurt'; vouw(false); if (!G) return show(terug(buurtKeuze), kop('Ergens naartoe', 'De straten worden geladen…')); draw(); const van = vertrek(), hier = stationBij(van.p), fi = hier === 'fiesch', net = C.moe(G, van.p), ver = p => { const x = net.naar(p, 150); return x ? km(x.m) + ', ongeveer ' + lang(C.sec(x.m, ...C.hoogte(x.line, ele))) : ''; }, m = echteMe();
  const doelen = ST.doelen.map(d => [d, net.naar(d.p, 150)]).filter(x => x[1] && x[1].m < 2000).sort((a, b) => a[1].m - b[1].m), eten = D.plekken.filter(k => k.s === 'eten' && k.n && C.dist(k.p, van.p) < 1200).map(k => [k, net.naar(k.p, 150)]).filter(x => x[1]).sort((a, b) => a[1].m - b[1].m).slice(0, 6), rij = (i, t, s, f, c) => row(disc(i, c), t, s, f);
  terugPlan = buurt; show(terug(buurtKeuze), kop('Ergens naartoe', 'Afstanden vanaf ' + van.n),
    rij('trein', fi ? 'Station en lift' : 'Station ' + PLEK[hier].naam, ver(PLEK[hier].p), () => loop('station')), fi && rij('walk', 'Begin van het pad naar Fieschertal', ver(D.paden.find(t => t.id === 'fieschertal').c[0]), () => loop('pad')),
    doelen.length > 0 && [h('h2', null, 'Winkels en meer'), h('small', null, 'We weten niet of ze nu open zijn.')], doelen.map(([d]) => rij(d.s === 'place_of_worship' ? 'flag' : 'tas', d.n, DOELNAAM[d.s] + '. ' + ver(d.p), () => loop(d))), eten.length > 0 && h('div', { class: 'klappen' }, klap('Eten en drinken', () => eten.map(([k]) => rij('eten', k.n, ver(k.p), () => loop(k), 'eten')))), h('h2', null, 'Gewone kaart'), googleKaart(PLEK[hier].p, 'Open Google Maps van ' + PLEK[hier].naam)); fit([van.p, PLEK[hier].p]);
}
/* Waar slapen jullie? Adres typen, op de kaart aantikken, of ter plekke. Alleen op deze telefoon bewaard. */
const inGebied = p => p[0] > 46.2 && p[0] < 46.7 && p[1] > 7.7 && p[1] < 8.65;
async function zoekAdres(t) { // officieel adressenregister van swisstopo
  const vraag = async q => ((await json('https://api3.geo.admin.ch/rest/services/api/SearchServer?type=locations&origins=address&sr=4326&limit=30&searchText=' + encodeURIComponent(q))).results || []).map(x => ({ n: String(x.attrs.label || '').replace(/<[^>]*>/g, ''), p: [+(+x.attrs.lat).toFixed(5), +(+x.attrs.lon).toFixed(5)] })).filter(x => x.n && inGebied(x.p));
  const q = t.replace(/[,;]/g, ' ').replace(/\b(zwitserland|schweiz|switzerland)\b/gi, ' ').replace(/\s+/g, ' ').trim(), eerst = /\d\s*[a-z]?$/i.test(q) && !/\b\d{4}\b/.test(q) ? await vraag(q + ' Fiesch') : []; return C.adressen(q, eerst.length ? eerst : await vraag(q));
}
function huisKeuze(na, tekst = '') {
  tab = 'wandelen'; view = 'huiskeuze'; vouw(false); const uit = h('div', { 'aria-live': 'polite' }), veld = h('input', { class: 'veld', type: 'text', placeholder: 'Straat en nummer', 'aria-label': 'Straat en nummer', autocomplete: 'off', enterkeyhint: 'search', value: tekst });
  const zoek = async e => { if (e) e.preventDefault(); const t = veld.value.trim(); if (t.length < 4) return uit.replaceChildren(h('div', { class: 'note' }, 'Typ de straat en het nummer.')); veld.blur(); uit.replaceChildren(h('p', { class: 'note' }, 'Even zoeken…'));
    try { const l = await zoekAdres(t); uit.replaceChildren(...(l.length ? l.map(x => kies('home', x.n, null, () => huisKlopt(x.p, x.n, na, t), 'huis')) : [h('div', { class: 'note w' }, h('b', null, 'Dit adres vind ik niet. '), 'Kijk of de straat goed is geschreven, of tik het huis aan op de kaart.')])); } catch (e) { uit.replaceChildren(h('div', { class: 'note w' }, h('b', null, 'Zoeken lukt nu niet. '), 'Zoek even bereik of wifi, of tik het huis aan op de kaart.')); } };
  show(terug(na), kop('Waar slapen jullie?', 'Dan wijst de app de weg vanaf huis en weer terug.'), h('form', { onsubmit: zoek }, veld, btn('big', null, 'Zoek dit adres', null, { type: 'submit' })), uit, h('h2', null, 'Of anders'), V && kies('flag', 'Tik het huis aan op de kaart', null, () => huisTikken(na)), kies('gps', 'Wij zijn nu in het huis', 'De app gebruikt dan deze plek', () => gpsOn(() => { if (view !== 'huiskeuze') return; if (!me || me.acc > 80) return say('Je plek is nog niet precies genoeg. Wacht even bij het raam of buiten en probeer het opnieuw.'); huisKlopt(me.p.map(x => +x.toFixed(5)), 'Waar jullie nu zijn', na); })),
    set.huis && btn('alt', 'stop', 'Huis van de kaart halen', () => { set.huis = null; keep(); draw(); say('Het huis is weggehaald.'); na(); }), h('small', { style: 'margin-top:14px' }, 'Het huis blijft alleen op deze telefoon. Het adres dat je intypt, zoekt de app op bij swisstopo, de kaartdienst van Zwitserland.'));
}
function huisTikken(na) {
  tab = 'wandelen'; view = 'tikhuis'; show(terug(() => huisKeuze(na)), kop('Tik op jullie huis', 'Schuif de kaart en zoom in met twee vingers.')); tikHuis = p => inGebied(p) && huisKlopt(p, 'De plek die je aantikte', na); draw(); vouw(true); fit(rondom(set.huis || DORP.find(x => x[0] === 'Fiesch').slice(1), 150)); say('Zoom in en tik op jullie huis.');
}
const rondom = (p, m) => [[p[0] - m / 111195, p[1] - m / 76600], [p[0] + m / 111195, p[1] + m / 76600]];
function huisKlopt(p, n, na, tekst) {
  tikHuis = null; $('alert').hidden = true; tab = 'wandelen'; view = 'planhuis'; proef = p; vouw(false); const buiten = G && !inDorp(p);
  show(kop('Is dit jullie huis?', n), buiten && h('div', { class: 'note w' }, h('b', null, 'Hier kent de app de straten niet. '), 'Dan kan hij niet de weg naar huis wijzen.'), btn('big', 'check', 'Ja, dit is ons huis', () => { proef = null; set.huis = p; keep(); draw(); say('Opgeslagen. Dit is jullie huis.'); na(); }), btn('alt', 'back', 'Nee, opnieuw', () => huisKeuze(na, tekst)));
  draw(); fit(rondom(p, 70));
}

/* ---------- reis: trein en lift ---------- */
async function json(u, ms = 16000) { const c = new AbortController(), t = setTimeout(() => c.abort(), ms); try { const r = await fetch(u, { signal: c.signal }); if (!r.ok) throw Error(r.status); return await r.json(); } finally { clearTimeout(t); } }
const TR = new Map();
/* Laatste trein of bus terug naar Fiesch, vandaag. null = nog niet opgehaald, { fout } = niet bekend. */
const LAATST = new Map();
function laatste(van, klaar) {
  const d = C.dag(new Date()), k = 'laatste:' + van, x = LAATST.get(k) || load(k); if (x && x.dag === d && !x.fout) { LAATST.set(k, x); return x; }
  const bezig = x && x.bezig; if (bezig) { if (klaar) bezig.then(klaar); return null; } if (x && x.fout && Date.now() - x.at < 6e4) return x;
  const p = json('https://transport.opendata.ch/v1/connections?from=' + encodeURIComponent(van) + '&to=Fiesch&date=' + d + '&time=23:59&isArrivalTime=1&limit=6').then(j => { const l = C.laatsteTerug(C.ritten(j)); if (!l || C.dag(new Date(l.weg)) !== d) throw 0; const v = { dag: d, weg: l.weg, bus: l.met[0] === 'bus' }; LAATST.set(k, v); save(k, v); return v; }).catch(() => { const v = { dag: d, fout: 1, at: Date.now() }; LAATST.set(k, v); return v; });
  LAATST.set(k, { bezig: p }); if (klaar) p.then(klaar); return null;
}
function laatsteBord(van) {
  const box = h('div'), teken = x => { if (!x) return; if (x.fout) return box.replaceChildren(h('small', null, 'Laatste rit terug: niet bekend. Kijk op het bord op het station.')); const wat = x.bus ? 'bus' : 'trein', over = x.weg - Date.now(); box.replaceChildren(h('div', { class: 'note' + (over < 0 ? ' r' : over < 54e5 ? ' w' : '') }, h('b', null, over < 0 ? 'De laatste ' + wat + ' terug is al geweest. ' : 'Laatste ' + wat + ' terug: ' + clock(x.weg) + '. '), over < 0 ? 'Die ging om ' + clock(x.weg) + '. Vraag hulp op het station of in een hotel.' : over < 54e5 ? 'Ga nu naar het station.' : 'Neem liever een eerdere.')); };
  teken(laatste(van, teken)); return box;
}
/* Welke trein of bus, welke kant op, waar staan, en waar overstappen. */
function ritUitleg(r) {
  const plek = d => d.spoor ? h('span', { class: 'spoor' }, (d.bus ? 'Halte ' : 'Spoor ') + d.spoor) : null, kort = n => n.replace(/,.*| VS$/g, ''), D_ = r.delen || []; // oude bewaarde tijden hebben nog geen delen
  if (!D_.length) return 'Aankomst ' + clock(r.aan);
  return [D_.map((d, i) => h('span', { class: 'deel' }, i > 0 && ['Stap in ' + kort(d.van) + ' over. Om ' + clock(d.weg) + (d.laat > 0 ? ' (' + d.laat + ' min later)' : '') + ':', h('br')], h('b', null, d.lijn), d.naar && [' richting ', h('b', null, d.naar)], h('br'), plek(d), d.bus ? (d.spoor ? ' ' : 'Halte ') + (/Bahnhof$/.test(d.van) ? 'bij het station' : d.van) : !d.spoor && 'Spoor niet bekend. Kijk op het bord.')), h('span', { class: 'deel' }, 'Aankomst ' + clock(r.aan))];
}
function ritLijst(van, naar, n = 3, op) {
  const box = h('div', { 'data-rit': van + '>' + naar }), k = van + '>' + naar;
  const teken = x => { const l = x && x.r ? x.r.filter(r => r.weg + r.laat * 6e4 > Date.now() - 3e4).slice(0, n) : [];
    if (op) op(l); box.replaceChildren(...(l.length ? [...l.map(r => h('div', { class: 'rit' }, h('b', null, r.uitval ? h('s', null, clock(r.weg)) : clock(r.weg)), h('small', null, !vandaag(r) && h('span', { class: 'deel' }, h('b', null, 'Morgen')), r.uitval ? h('span', { class: 'laat' }, 'Rijdt niet. ') : r.laat > 0 ? h('span', { class: 'laat' }, r.laat + ' min later. ') : '', ritUitleg(r)))), Date.now() - x.at > 3e5 && h('small', { class: 'laat' }, 'Opgehaald om ' + clock(x.at) + '. Vertraging sindsdien is niet bekend.')].filter(Boolean) : [h('p', { class: 'note' }, x && x.fout ? 'De tijden zijn nu niet op te halen. Kijk op het bord op het station.' : x ? 'Geen vertrektijden gevonden. Kijk op het bord op het station.' : 'Tijden ophalen…')])); };
  let x = TR.get(k) || load('rit:' + k); teken(x);
  if (!x || Date.now() - x.at > 6e4 || x.fout) json('https://transport.opendata.ch/v1/connections?from=' + encodeURIComponent(van) + '&to=' + encodeURIComponent(naar) + '&limit=' + (n + 2)).then(j => { const v = { at: Date.now(), r: C.ritten(j) }; TR.set(k, v); save('rit:' + k, v); teken(v); }).catch(() => teken(x && x.r && x.r.some(r => r.weg > Date.now()) ? x : { fout: 1 }));
  return naar === 'Fiesch' ? h('div', null, box, laatsteBord(van)) : box;
}
function liftStap(id, omlaag, tip) {
  const l = C.laatsteRit(id), s = lst(id); return h('div', { class: 'stap' }, liftDisc(id), h('div', null, h('b', null, 'Lift ' + (omlaag ? 'omlaag: ' : 'omhoog: ') + LIFT[id][0]), h('small', null, liftWoord(id), '. ' + LIFT[id][2]), tip && h('small', null, tip), h('small', null, l ? 'Laatste rit omlaag vandaag: ' + l + '.' : 'Laatste rit niet bekend. Kijk op het bord bij de lift.'), s === 'dicht' && h('small', { class: 'bad' }, 'Deze lift is dicht gemeld.')));
}
function reis(van, naar) { // altijd vanuit of terug naar Fiesch
  const heen = van === 'fiesch', P = PLEK[heen ? naar : van], uit = [], lopen = (t, s) => h('div', { class: 'stap' }, disc('walk'), h('div', null, h('b', null, t), s && h('small', null, s)));
  const trein = P.trein && P.trein !== 'Fiesch' ? h('div', { class: 'stap' }, disc(P.met || 'trein'), h('div', null, h('b', null, heen ? (P.met ? 'Bus van station Fiesch naar ' : 'Trein van Fiesch naar ') + spoorNaam(P) : (P.met ? 'Bus van ' : 'Trein van ') + spoorNaam(P) + ' naar Fiesch'), heen ? ritLijst('Fiesch', P.trein) : ritLijst(P.trein, 'Fiesch'))) : null;
  if (P === PLEK.fiesch) return [lopen('Loop naar de oude talstation in Fiesch', 'Bij de grote parkeerplaats, ongeveer 5 minuten lopen vanaf het station. Daar begint het pad.'), btn('alt', 'walk', 'Wijs me de weg erheen', () => loop('pad'))];
  if (heen && P.trein) uit.push(lopen('Loop naar het station van Fiesch')); if (heen) { uit.push(trein, ...P.lift.map((l, i) => liftStap(l, false, i === P.lift.length - 1 ? tip(P, false) : null))); if (!P.trein) uit.unshift(lopen('Loop naar het station van Fiesch', 'De lift vertrekt naast het station.')); }
  else { uit.push(...P.lift.slice().reverse().map((l, i) => liftStap(l, true, i ? null : tip(P, true))), trein, lopen('Loop van station Fiesch naar huis', null)); }
  return uit.filter(Boolean).concat(P.trein && (heen || !P.lift.length) ? googleReis(heen ? halteplek(P.trein) : STATION, heen ? undefined : 'Terug met Google Maps') : []).concat(heen ? [btn('alt', 'walk', 'Wijs me de weg naar het station', () => loop('station'))] : [naarHuis()].filter(Boolean));
}
const DOEL = [['fiescheralp', 'Fiescheralp', 'Lift naast het station van Fiesch'], ['bettmeralp', 'Bettmeralp', 'Trein en lift'], ['riederalp', 'Riederalp', 'Trein en lift'], ['Brig Bahnhofplatz', 'Brig', 'Trein, winkels en oude stad'], ['Zermatt', 'Zermatt', 'Trein, dorp en uitzicht op de Matterhorn. Ruim twee uur.'], ['Fürgangen-Bellwald Talstation', 'Bellwald', 'Trein naar Fürgangen, dan de lift. Van die lift hebben we geen status.']];
function reizen() {
  tab = 'reis'; view = null; show(kop('Trein & lift', 'Wat willen jullie weten?'), kies('trein', 'Hoe laat gaat de trein?', 'Of de trein met de lift', () => reisDoel(reizen)), kies('gondel', 'Welke liften zijn open?', 'En hoe laat de laatste omlaag gaat', liften, 'open'), DAG && kies('walk', 'Verder met jullie dag', null, () => open('wandelen'), 'huis'));
}
let terugReis = () => reizen();
function reisDoel(weg = reizen, stad) {
  terugReis = () => reisDoel(weg, stad); tab = weg === reizen ? 'reis' : 'wandelen'; view = 'reisdoel'; const l = DOEL.filter(x => !stad || !PLEK[x[0]]);
  show(terug(weg), kop('Waarheen vanaf Fiesch?'), l.map(([k, t, s]) => row(disc(PLEK[k] && !PLEK[k].trein ? 'gondel' : 'trein'), t, s, () => tocht(k, t))), !stad && row(disc('trein'), 'Ander station', 'Treintijden naar elk dorp waar je kunt wandelen', () => stations(k => tocht(k, 'Station ' + PLEK[k].naam), terugReis)),
    h('div', { class: 'note' }, h('b', null, 'Kaartje: '), 'de Aletsch Entdeckerpass is een dagkaart voor de liften én de trein tussen Brig en Fürgangen. Vraag ernaar bij de kassa.'));
}
function liften() {
  tab = 'reis'; view = 'liften'; vouw(false); const lb = liftBron(), op = lb && Date.now() - lb.at < C.VERS;
  const lift = id => row(liftDisc(id), LIFT[id][0], [liftWoord(id), C.laatsteRit(id) ? (id === 'wurzenbord' ? '. Tot ' : '. Laatste rit omlaag ') + C.laatsteRit(id) : '', id === 'wurzenbord' ? '. Alleen omhoog.' : ''], () => liftInfo(id));
  show(terug(reizen), kop('Liften voor wandelaars', op ? 'Stand van ' + clock(lb.at) + '.' : lb ? 'De laatste stand is van ' + wanneer(lb.at) + '. Dat is te oud: we weten niet welke liften nu open zijn.' : 'De stand is nu niet bekend.'), DAL.slice(0, 3).map(lift),
    h('div', { class: 'klappen' }, klap('Naar een uitzichtpunt', () => TOP.map(lift)), klap('Andere liften naar de dorpen', () => DAL.slice(3).map(lift)), klap('Hier mag je te voet niet in', () => h('p', null, 'Riederfurka, Blausee, Schönbiel, Flesch, Talegga, Heimatt en alle sleepliften.'))), bel(BAHN, 'Bel de Aletsch Bahnen'), btn('alt', null, 'Opnieuw ophalen', () => { status(true); }));
}
/* Lijst met stations aan het spoor, van west naar oost. */
function stations(kies, weg) { view = 'stations'; show(terug(weg), kop('Welk station?'), Object.entries(PLEK).filter(([, x]) => x.halte).sort((a, b) => a[1].p[1] - b[1].p[1]).map(([k, x]) => row(disc('trein'), x.naam, null, () => kies(k)))); }
let terugweg = false;
function tocht(k, t, houd) {
  tab = 'reis'; view = 'tocht' + k; if (!houd) terugweg = false; vouw(false); const keus = h('div', { class: 'keus' }, [[false, 'Erheen'], [true, 'Terug naar Fiesch']].map(([v, x]) => btn('', null, x, () => { terugweg = v; tocht(k, t, true); }, { 'aria-pressed': String(terugweg === v) })));
  show(terug(() => terugReis()), kop(t), keus, PLEK[k] ? (terugweg ? reis(k, 'fiesch') : reis('fiesch', k)) : terugweg ? [ritLijst(k, 'Fiesch', 5), googleReis(STATION, 'Terug met Google Maps'), naarHuis()] : [ritLijst('Fiesch', k, 5), googleReis(halteplek(k))], h('small', { style: 'margin-top:12px' }, 'Treintijden: transport.opendata.ch.'));
}
function liftInfo(id) {
  if (R && R.nav) return; tab = 'reis'; view = 'lift' + id; vouw(false); const l = D.liften.find(x => x.id === id), t = C.laatsteRit(id);
  show(terug(liften, 'Alle liften'), h('div', { class: 'row' }, liftDisc(id), h('div', null, h('h1', null, LIFT[id][0]))), h('p', null, liftWoord(id), lst(id) ? ' (stand van ' + clock(liftBron().at) + ')' : '', '. ' + LIFT[id][2]), h('div', { class: 'note' }, t ? [id === 'wurzenbord' ? 'Rijdt tot ' : 'Laatste rit omlaag vandaag: ', h('b', null, t), '. Volgens de dienstregeling van de Aletsch Bahnen. Kom liever een half uur eerder.'] : 'De tijd van de laatste rit is niet bekend. Kijk op het bord bij de lift.'), TOP.includes(id) && id !== 'wurzenbord' && h('div', { class: 'note' }, 'Vraag het liftpersoneel boven hoe laat de laatste rit omlaag gaat.'), bel(BAHN, 'Bel de Aletsch Bahnen')); if (l) fit(l.c);
}
function plekInfo(k, t) {
  const eerder = R && R.nav; tab = 'wandelen'; view = 'plek' + k.p; vouw(false); const d = me ? C.dist(me.p, k.p) : null, net = me && !demo && G ? C.moe(G, me.p, { dicht: dichtTraject }) : null, r = net && net.naar && net.naar(k.p, 200);
  show(terug(() => t && t.id && !eerder ? pad(D.paden.find(x => x.id === t.id)) : eerder ? onderweg() : home()), h('div', { class: 'row' }, disc(k.s, k.s), h('div', null, h('h1', null, k.n || NAAM[k.s]), d != null && h('small', null, km(d) + ' hemelsbreed'))), h('p', null, k.s === 'bank' ? 'We weten niet of dit bankje sneeuwvrij is.' : k.s === 'wc' ? 'We weten niet of deze wc nu open is.' + (k.rolstoel ? ' Ook geschikt voor een rolstoel.' : '') : 'We weten niet of het nu open is.' + (k.tel ? ' Bel even voordat je erheen loopt.' : '')), k.tel && bel(k.tel, 'Bel ' + (k.n || '')), r && !r.dicht && btn('big', 'walk', 'Breng me hierheen', () => begin(maakRoute(r, 'Naar ' + (k.n || NAAM[k.s].toLowerCase()), ''))));
  if (V) V.look(k.p, 15);
}

/* ---------- ik ben moe ---------- */
const HALTE = [ // waar kun je zonder klimmen verder?
  ['fiescheralp', 'Lift omlaag: Fiescheralp'], ['bettmeralp', 'Lift omlaag: Bettmeralp'], ['bettmeralp2', 'Lift omlaag: Bettmeralp, via Betten Dorf', null, 'bettendorf-bettmeralp'], ['riederalp', 'Lift omlaag: Riederalp'], ['west', 'Lift omlaag: Riederalp West', [46.37598, 8.026], 'riederalp-west', 'riederalp'], ['bettendorf', 'Lift omlaag: Betten Dorf'], ['greich', 'Lift omlaag: Greich'], ['riedmoerel', 'Lift omlaag: Ried-Mörel'], ['moosfluh', 'Lift omlaag: Moosfluh', null, 'moosfluh'], ['fiesch', 'Station Fiesch', null, ''], ['bus', 'Bus in Fieschertal', [46.424348, 8.143102], '', 'Fieschertal'],
].map(([id, t, p, lift, naar]) => ({ id, t, p: p || PLEK[id].p, lift: lift ?? PLEK[id].lift[0], naar: naar || id }));
const metTrein = T => { // stations en paden uit data/trein.json erbij
  for (const [n, p] of Object.entries(T.stations)) { if (n === 'Fiesch') continue; const bus = n === 'Fieschertal'; PLEK[n] = { naam: KORT(n), p, trein: bus ? 'Fieschertal, Dorfplatz' : n, lift: [], ...(bus ? { met: 'bus' } : { halte: true }) }; if (!bus) { HALTE.push({ id: n, t: 'Station ' + KORT(n), p, lift: '', naar: n }); DORP.push([KORT(n), ...p]); } }
  const n = D.plekken.length; D.plekken.push(...T.plekken); D.pistes.push(...T.pistes); D.paden.push(...T.paden.map(t => ({ ...t, langs: t.langs.map(([m, i]) => [m, i + n]) })));
};
function moeTab() {
  tab = 'moe'; view = null; const uitleg = h('p', null, 'Rustig aan, stoppen mag altijd. Ga even aan de kant staan of zitten en drink wat.');
  const dorp = [h('h2', null, me ? 'Of kies waar je bent' : 'Waar ben je?'), ['fiescheralp', 'bettmeralp', 'riederalp', 'moosfluh', 'fiesch'].map(k => row(disc(k === 'fiesch' ? 'trein' : 'gondel'), PLEK[k].naam, 'Toon de reis naar huis', () => naarhuis(k))), row(disc('trein'), 'Ergens anders langs het spoor', 'Kies het station', () => stations(naarhuis, moeTab))], hulp = h('div', { class: 'note' }, h('b', null, 'Gaat het echt niet meer? '), 'Blijf bij elkaar, blijf warm en vraag hulp aan iemand die langskomt. Of bel.', btn('big rood', 'sos', 'Naar SOS', () => open('sos')));
  if (!me || oudePlek(3e5)) return show(kop('Ik ben moe'), uitleg, btn('big blauw', 'gps', 'Zoek de makkelijkste weg', () => gpsOn(() => { if (tab === 'moe') moeTab(); })), dorp, hulp);
  if (!G) return show(kop('Ik ben moe'), uitleg, h('p', { class: 'note' }, 'De paden worden nog geladen…'));
  const net = C.moe(G, me.p, { dicht: dichtTraject }); if (!net.naar) { const b = HALTE.map(x => [x, C.dist(me.p, x.p)]).sort((a, z) => a[1] - z[1])[0]; return show(kop('Ik ben moe'), uitleg, h('div', { class: 'note w' }, h('b', null, 'Je bent niet bij een winterpad dat we kennen. '), 'Daarom kan ik je geen veilige weg wijzen. Loop terug zoals je kwam, of vraag iemand.'), b[1] < 5000 && h('p', { style: 'margin-top:12px' }, 'Het dichtst bij, in een rechte lijn: ' + b[0].t.replace('Lift omlaag: ', 'de lift van ') + ', ' + km(b[1]) + '.'), dorp, hulp); }
  const thuis = set.huis && inDorp(set.huis) && C.dist(me.p, set.huis) > 40 && net.naar(set.huis, 150), nu = Date.now(), opt = HALTE.filter(x => !(thuis && x.id === 'fiesch')).concat(thuis ? [{ id: 'huis', t: 'Naar huis lopen', p: set.huis, lift: '', naar: '' }] : []).map(x => { const s = x.lift ? lst(x.lift) : 'open'; if (s === 'dicht') return null; const r = net.naar(x.p); if (!r) return null; const M = (r.rs.some(q => q.straat) ? straatRoute : maakRoute)(r, x.t, x.naar, { halte: x.id }), l = x.lift && C.laatsteRit(x.lift), d = new Date(); d.setHours(0, 0, 0, 0); return { x, s, r, M, dicht: r.dicht, laat: !!(l && nu + M.sec * 1000 > +d + C.hm(l) * 6e4 - 6e5), onzeker: !s }; }).filter(Boolean).filter((o, i, a) => (!o.dicht || !a.some(x => !x.dicht && !x.laat)) && (o.x.id !== 'bettmeralp2' || !a.some(x => x.x.id === 'bettmeralp' && !x.laat)))
    .sort((a, b) => a.laat - b.laat || a.dicht - b.dicht || (a.r.kost + (a.onzeker ? 900 : 0) + (a.x.id === 'moosfluh' ? 2400 : 0)) - (b.r.kost + (b.onzeker ? 900 : 0) + (b.x.id === 'moosfluh' ? 2400 : 0)));
  const over = m => km(m.m) + ', ongeveer ' + lang(m.sec) + (m.up > 15 ? '. ' + m.up + ' m omhoog' : '. Bijna niet omhoog') + (m.down > 40 ? ', ' + m.down + ' m omlaag' : '') + '.';
  const kaart = (o, eerst) => h('button', { class: eerst ? 'best row' : 'row', type: 'button', onclick: () => begin(o.M) }, o.x.lift ? liftDisc(o.x.lift) : disc({ bus: 'bus', huis: 'home' }[o.x.id] || 'trein'), h('div', null, eerst && !o.dicht && !o.laat && h('small', { class: 'ok' }, 'De makkelijkste weg'), h('b', null, o.x.t), h('small', null, over(o.M), o.M.piste.length ? ' Je komt langs een piste.' : ''), o.onzeker && h('small', null, 'Niet bekend of deze lift rijdt. Bel ' + BAHN + '.'), o.dicht && h('small', { class: 'bad' }, 'Een deel van deze weg is dicht gemeld. Bel eerst ' + BAHN + ' en keer om bij een bord “gesperrt”.'), o.laat && h('small', { class: 'bad' }, 'De laatste rit haal je waarschijnlijk niet meer.')));
  const bij = s => D.plekken.filter(k => k.s === s).map(k => [k, C.dist(me.p, k.p)]).filter(x => x[1] < 1800).sort((a, b) => a[1] - b[1]).slice(0, 6).map(([k]) => { const r = net.naar(k.p, 160); return r && !r.dicht ? { k, r } : null; }).filter(Boolean).sort((a, b) => a.r.kost - b.r.kost)[0], rust = ['bank', 'eten', 'wc'].map(bij).filter(Boolean);
  show(kop('Ik ben moe'), uitleg, me.acc > 100 && h('div', { class: 'note w' }, 'Je plek is nog niet precies bekend. Wacht even in de open lucht.'), net.d > 80 && h('div', { class: 'note w' }, h('b', null, 'Je bent ' + km(net.d) + ' van het winterpad. '), 'Loop eerst terug zoals je kwam.'),
    opt.length ? [kaart(opt[0], true), h('small', { style: 'margin-top:6px' }, 'Tik erop, dan wijst de app de weg.')] : h('div', { class: 'note w' }, h('b', null, 'Ik vind geen lift of halte die nu open is. '), 'Loop terug naar het dichtstbijzijnde dorp of bel de Aletsch Bahnen.', bel(BAHN, 'Bel de Aletsch Bahnen')),
    rust.length > 0 && [h('h2', null, 'Eerst even zitten'), rust.map(({ k, r }) => row(disc(k.s, k.s), k.n || NAAM[k.s], km(Math.max(10, r.m)) + ' lopen. ' + (k.s === 'bank' ? 'Misschien ligt er sneeuw op.' : 'Niet bekend of het open is.'), () => begin(maakRoute(r, 'Naar ' + (k.n || NAAM[k.s].toLowerCase()), ''))))],
    opt.length > 1 && [h('h2', null, 'Andere mogelijkheden'), opt.slice(1, 3).map(o => kaart(o))], h('div', { class: 'klappen' }, klap('Klopt jullie plek niet? Kies zelf', () => dorp.slice(1))), hulp);
}
function naarhuis(k) { tab = 'moe'; view = 'huis' + k; vouw(false); show(terug(moeTab), kop('Van ' + PLEK[k].naam + ' naar huis'), k === 'fiesch' ? naarHuis() || h('p', null, 'Je bent al in Fiesch. Stel bij Instellingen in waar jullie slapen, dan wijst je telefoon de weg.') : reis(k, 'fiesch')); }

/* ---------- open of dicht ophalen ---------- */
let busy = 0;
async function status(force) {
  if (!force && Date.now() - busy < 3e5) return; busy = Date.now(); let mis = 0;
  await Promise.all([
    json('https://liftradar.eu/json/ch/aletsch-arena.json').then(async i => { const u = new URL(i.details, 'https://liftradar.eu/'); if (u.origin !== 'https://liftradar.eu') throw 0; const d = await json(u.href), at = Date.parse(i.status_from || i.lifts_updated_at || i.fetched_at); live = { at: at || 0, lifts: d.lifts || [], ava: i.avalanche, snow: i.snow }; save('liften', live); }).catch(() => mis++),
    json(STATUS + '?t=' + Math.floor(Date.now() / 3e5)).then(s => { if (!s || !s.at || typeof s.paden !== 'object') throw 0; stand = s; save('paden', stand); }).catch(() => mis++)]);
  if (mis) busy = Date.now() - 24e4; if (force) say(mis ? 'Niet alles kon worden opgehaald. Wat we niet weten, staat op “niet bekend”.' : 'Alles is bijgewerkt.'); draw(); ververs();
}
function ververs() { if (sheet.contains(document.activeElement) && document.activeElement.matches('input')) return; if (view === 'dag' && !R) return dagscherm(); if (view === 'liften') return liften(); if (view) return; if (tab === 'wandelen' && !R) home(); else if (tab === 'reis') reizen(); }

/* ---------- weer, zon en mist ---------- */
const CAM = 'https://www.feratel.com/en/webcams/switzerland/';
const PLACES = [['Riederalp', 46.380, 8.027, CAM + 'vallais/riederalp-moosfluh-bergstation-4182'], ['Bettmeralp', 46.396, 8.055, CAM + 'vallais/bettmeralp-wurzenbord-4120'], ['Fiescheralp', 46.411, 8.103, CAM + 'vallais/fiescheralp-fiesch-4181'], ['Fiesch', 46.402, 8.135, 'https://www.aletscharena.ch/hier-jetzt/live/webcams'], ['Bettmerhorn', 46.408, 8.078, 'https://www.aletscharena.ch/hier-jetzt/live/webcams'], ['Eggishorn', 46.4265, 8.0927, CAM + 'fiesch-aletsch-arena.html']];
const SKY = { zon: ['Waarschijnlijk zonnig', 'sun', '#f5b700'], half: ['Wisselend of onduidelijk', 'cloud', '#6f7c89'], grijs: ['Waarschijnlijk bewolkt of mist', 'fog', '#5c6875'], laag: ['Zon te laag om te meten', 'cloud', '#6f7c89'], '': ['Nu niet bekend', 'cloud', '#6f7c89'] };
let lucht = load('lucht'), skyBusy = 0;
function skyOf(n) { const i = PLACES.findIndex(x => x[0] === n), d = lucht && lucht.d && lucht.d[i]; if (i < 0) return { k: '' }; const s = d ? C.sky(...d) : { k: '' }, e = n === 'Eggishorn' && lucht && lucht.e && Date.now() - lucht.e.at < 54e5 && C.sun(lucht.e.at, MID).alt > 6 ? lucht.e : null; return e && e.sun != null ? { ...s, at: e.at, e, k: e.sun >= 7 ? 'zon' : e.sun <= 2 ? 'grijs' : 'half' } : s; }
const skyAt = n => skyOf(n).k;
async function skyNow() {
  if (Date.now() - skyBusy < 6e5) return; skyBusy = Date.now(); const old = lucht || {};
  const [d, e] = await Promise.all([
    json('https://satellite-api.open-meteo.com/v1/archive?latitude=' + PLACES.map(x => x[1]) + '&longitude=' + PLACES.map(x => x[2]) + '&hourly=shortwave_radiation_instant,terrestrial_radiation_instant&models=satellite_radiation_seamless&temporal_resolution=native&past_days=0&forecast_days=1&timezone=Europe%2FZurich&timeformat=unixtime').then(a => a.length === PLACES.length ? a.map(({ hourly: q }) => { let i = q.time.length - 1; while (i > 0 && q.shortwave_radiation_instant[i] == null) i--; const s = Math.max(0, i - 7); return [q.time, q.shortwave_radiation_instant, q.terrestrial_radiation_instant].map(x => x.slice(s, i + 1)); }) : null).catch(() => null),
    fetch('https://data.geo.admin.ch/ch.meteoschweiz.ogd-smn/egh/ogd-smn_egh_t_now.csv', { cache: 'no-cache' }).then(r => r.ok ? r.text() : '').then(t => t ? C.station(t) : null).catch(() => null)]);
  if (!d || !e) skyBusy = Date.now() - 51e4; if (d || e) { lucht = { d: d || old.d, e: e || old.e }; save('lucht', lucht); } draw(); if (view === 'weer') tekenWeer(); else ververs();
}
const WX = [[0, 'sun', 'Zonnig'], [2, 'cloud', 'Half bewolkt'], [3, 'cloud', 'Bewolkt'], [45, 'fog', 'Mist'], [51, 'rain', 'Regen'], [71, 'snowing', 'Sneeuw'], [80, 'rain', 'Buien'], [85, 'snowing', 'Sneeuwbuien'], [95, 'rain', 'Onweer']], wxi = c => WX.reduce((a, x) => c >= x[0] ? x : a, WX[0]);
const DANGER = ['', 'gering', 'matig', 'aanzienlijk', 'groot', 'zeer groot'];
let wxBusy = false, hi = 1;
async function haalWeer() {
  if (wxBusy || wx && Date.now() - wx.at < 27e5) return; wxBusy = true;
  try { const d = await json('https://api.open-meteo.com/v1/forecast?latitude=46.402,46.390,46.413&longitude=8.135,8.055,8.081&elevation=1050,1950,2850&hourly=temperature_2m,apparent_temperature,wind_gusts_10m,snowfall,visibility,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min,snowfall_sum,wind_gusts_10m_max,sunset&forecast_days=4&timezone=Europe%2FZurich&timeformat=unixtime'); if (!Array.isArray(d) || d.length !== 3) throw 0; wx = { at: Date.now(), d: d.map(x => ({ hourly: x.hourly, daily: x.daily })) }; save('weer', wx); } catch (e) {}
  wxBusy = false; if (view === 'weer') tekenWeer(); else ververs();
}
function weer() { tab = 'wandelen'; view = 'weer'; vouw(false); tekenWeer(); haalWeer(); skyNow(); fit(ALL); }
function tekenWeer() {
  const nu = Date.now() / 1000, w = wx && wx.d[hi], s = w ? w.hourly.time.findIndex(t => t > nu - 3600) : -1, H = w && w.hourly, dd = w && w.daily, a = live && live.ava;
  const zonnig = PLACES.map(([n, , , url]) => { const x = skyOf(n), [t, i, c] = SKY[x.k]; return h('a', { class: 'row', href: url, target: '_blank', rel: 'noopener' }, h('span', { class: 'disc', style: 'background:' + c + ';color:' + (x.k === 'zon' ? '#14181d' : '#fff') }, ico(i)), h('div', null, h('b', null, n), h('small', null, t + (x.k && x.at ? ' (' + clock(x.at) + ')' : '')), h('small', { class: 'link' }, 'Kijk op de camera'))); });
  show(terug(home), kop('Weer, zon en camera’s'), waarschuwing(), h('div', { class: 'keus' }, ['Fiesch', 'Dorpen boven', 'Toppen'].map((t, i) => btn('', null, t, () => { hi = i; tekenWeer(); }, { 'aria-pressed': String(hi === i) }))),
    s < 0 ? h('p', { class: 'note' }, wxBusy || !wx ? 'Weer ophalen…' : 'De verwachting is te oud. Zoek even bereik.') : [h('div', { class: 'nums' }, [[Math.round(H.temperature_2m[s]) + '°', wxi(H.weather_code[s])[2]], [Math.round(H.apparent_temperature[s]) + '°', 'zo voelt het']].map(([x, y]) => h('div', null, h('b', null, x), h('small', null, y)))),
      h('div', { class: 'hours' }, [...Array(12).keys()].map(i => s + i).filter(i => i < H.time.length).map(i => h('div', null, clock(H.time[i] * 1000), ico(wxi(H.weather_code[i])[1]), h('b', null, Math.round(H.temperature_2m[i]) + '°'), H.snowfall[i] > 0 && h('div', null, H.snowfall[i].toFixed(1).replace('.', ',') + ' cm')))),
      dd.time.map((t, i) => row(ico(wxi(dd.weather_code[i])[1]), i ? new Date(t * 1000 + 432e5).toLocaleDateString('nl-NL', { weekday: 'long' }).replace(/^./, c => c.toUpperCase()) : 'Vandaag', wxi(dd.weather_code[i])[2] + ', ' + Math.round(dd.temperature_2m_min[i]) + '° tot ' + Math.round(dd.temperature_2m_max[i]) + '°' + (dd.snowfall_sum[i] >= .5 ? ', ' + Math.round(dd.snowfall_sum[i]) + ' cm sneeuw' : ''))), h('small', null, 'Zon onder vandaag om ' + clock(C.zonOnder(new Date(), MID)) + '. Verwachting opgehaald: ' + wanneer(wx.at) + '. Bron: Open-Meteo.')],
    h('h2', null, 'Waar is het nu zonnig?'), h('small', null, 'Schatting met de satelliet, tot een half uur oud. Mist kan plaatselijk zijn: kijk bij twijfel op de camera.'), zonnig,
    a && a.danger_level >= 1 && a.danger_level <= 5 && Date.parse(a.valid_until) > Date.now() && h('div', { class: 'note' + (a.danger_level > 2 ? ' w' : '') }, h('b', null, 'Lawinegevaar: ' + DANGER[a.danger_level] + ' (' + a.danger_level + ' van 5). '), 'Blijf op de open winterpaden. Bron: SLF.'));
}

/* ---------- sos ---------- */
function sos() {
  tab = 'sos'; view = null; const echt = me && !demo, oud = oudePlek(12e4), pos = echt ? me.p[0].toFixed(5) + ', ' + me.p[1].toFixed(5) : '', bij = echt && D ? D.paden.map(t => [t, C.nearestOn(me.p, t.c).d]).sort((a, b) => a[1] - b[1])[0] : null, plek = bij && bij[1] < 800 ? (bij[1] < 50 ? 'Op het winterpad ' : km(bij[1]) + ' van het winterpad ') + bij[0].naam : '';
  const text = ['Noodgeval. Mijn plek: ' + pos, me && me.z != null ? Math.round(me.z) + ' m hoogte' : '', plek, 'https://maps.google.com/?q=' + pos.replace(' ', '')].filter(Boolean).join('\n');
  show(kop('Hulp nodig?'), h('a', { class: 'big rood', href: 'tel:144' }, ico('phone'), 'Bel 144, ambulance en redding'),
    echt ? h('div', { class: 'note' }, h('b', null, 'Lees dit voor. Dit is je plek:'), h('div', { class: 'coord' }, pos), h('small', null, [me.z != null && Math.round(me.z) + ' m hoogte', plek, 'Tot ' + Math.round(me.acc) + ' m nauwkeurig, om ' + clock(me.t)].filter(Boolean).join('. ')), oud && h('b', { class: 'bad' }, 'Let op: dit is een oude plek.')) : null, (!echt || oud) && btn('big blauw', 'gps', oud ? 'Zoek mijn plek opnieuw' : 'Toon mijn plek', () => gpsOn(() => { if (tab === 'sos') sos(); })),
    echt && btn('alt', 'share', 'Stuur mijn plek naar iemand', () => navigator.share ? navigator.share({ text }).catch(() => {}) : navigator.clipboard ? navigator.clipboard.writeText(text).then(() => say('Gekopieerd. Plak het in een bericht.')).catch(() => {}) : 0), bel('112', '112', 'Algemeen noodnummer'), bel('1414', '1414', 'Rega, reddingshelikopter'), bel(BAHN, 'Aletsch Bahnen', 'Lift gemist of pad dicht? ' + BAHN),
    h('h2', null, 'Wat doe je?'), h('ol', null, ['Ga aan de kant staan en blijf bij elkaar.', 'Bel, en lees je plek voor.', 'Houd wie gewond is warm. Leg iets tussen het lichaam en de sneeuw.', 'Komt er een helikopter? Houd beide armen schuin omhoog, als een Y. Dat betekent: ja, wij hebben hulp nodig.'].map(t => h('li', null, t))));
}

/* ---------- instellingen en uitleg ---------- */
function instellingen() {
  tab = 'wandelen'; view = 'instel'; vouw(false); 
  const installed = navigator.standalone || matchMedia('(display-mode: standalone)').matches;
  show(terug(home), kop('Instellingen en uitleg'), !installed && /iPhone|iPad|Android/.test(navigator.userAgent) && h('div', { class: 'note' }, h('b', null, 'Zet deze app op je beginscherm. '), (/Android/.test(navigator.userAgent) ? 'Tik in Chrome rechtsboven op de drie puntjes en kies “Toevoegen aan startscherm” of “App installeren”.' : 'Tik in Safari op het vierkantje met de pijl omhoog en kies “Zet op beginscherm”.') + ' Open de app daar één keer thuis op wifi: dan werken de kaart en de paden ook zonder bereik.'), h('h2', null, 'Waar slapen jullie?'), h('p', null, set.huis ? 'Jullie huis staat op de kaart. Dat weet alleen deze telefoon.' : 'Nog niet ingesteld.'), btn('alt', 'home', set.huis ? 'Ander huis instellen' : 'Stel jullie huis in', () => huisKeuze(instellingen)),
    h('h2', null, 'Voorlezen'), btn('alt', set.stem ? 'sound' : 'mute', set.stem ? 'Voorlezen staat aan' : 'Voorlezen staat uit', () => { set.stem = !set.stem; keep(); if (set.stem) speak('Ik lees de aanwijzingen voor.', true); instellingen(); }), h('h2', null, 'Letters'), btn('alt', set.groot ? 'check' : null, set.groot ? 'Extra grote letters staan aan' : 'Maak de letters nog groter', () => { set.groot = !set.groot; keep(); letters(); instellingen(); }), h('h2', null, 'Kaart'), btn('alt', 'layers', 'Kleuren en soort kaart', kaartUitleg),
    h('div', { class: 'klappen' }, klap('Over de gegevens', () => [h('small', null, 'Deze app is een hulpmiddel. Borden en mensen ter plaatse gaan altijd voor. ' + (D ? D.bron : '') + ' Status van paden en liften: aletscharena.ch, met LiftRadar als reserve. Treintijden: transport.opendata.ch. Weer: Open-Meteo en MeteoSchweiz. Kaart: swisstopo, OpenStreetMap en Mapzen. Open je Google Maps, dan ziet Google waar je bent. Jullie huis geven we niet door. Versie ' + VERSIE + '.'), naarbuiten('Officieel statusbericht (Duits)', BERICHT)])));
}
const letters = () => document.body.classList.toggle('groteletters', !!set.groot); letters();
const kaartKeus = na => h('div', { class: 'keus' }, [['sneeuw', 'Winter'], ['kaart', 'Gewoon'], ['foto', 'Luchtfoto']].map(([k, t]) => btn('', null, t, () => { set.kaart = k; keep(); if (V) V.base(k); na(); }, { 'aria-pressed': String(set.kaart === k) })));
const uitleg = () => [h('h2', null, 'Kleuren op de kaart'), h('div', { class: 'key' }, [['#168a3a', 'Winterpad of lift: open gemeld'], ['#b3202a', 'Dicht gemeld'], ['#5a2fa8', 'Winterpad: niet bekend of het open is'], ['#4a5460', 'Lift: niet bekend'], ['#c2005f', 'Jouw wandeling'], ['#7fb0dc', 'Skipiste: hier niet lopen']].map(([c, t]) => h('span', null, h('i', { style: 'background:' + c }), t))), h('small', null, 'Schuif met één vinger. Zoom met twee vingers. Inzoomen laat bankjes, wc’s en restaurants zien. De winterkaart en de paden werken zonder bereik.')];
function kaartUitleg() { tab = 'wandelen'; view = 'kaart'; vouw(false); show(terug(() => R ? onderweg() : home()), kop('De kaart'), kaartKeus(kaartUitleg), uitleg()); }
$('layers').onclick = kaartUitleg;

/* ---------- start ---------- */
function hervat() {
  const r = load('route'); if (!r || Date.now() - r.t > 144e5) return save('route', null); const t = r.soort === 'pad' && D.paden.find(x => x.id === r.id); if (!t && !r.line) return save('route', null);
  say('Je was onderweg: ' + r.titel + '. Ik ga verder.'); begin(t ? { ...padRoute(t), dag: r.dag } : maakRoute({ line: r.line, m: C.length(r.line) }, r.titel, r.naar, r.bochten ? { dag: r.dag, soort: r.soort2, bochten: r.bochten, piste: r.piste || [] } : {}));
}
async function start() {
  vouw(false); home(); const buf = u => fetch(u).then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); });
  const [d, z, hz, t, st, tr, zt] = await Promise.all([json('data/wandel.json', 60000).catch(() => null), buf('data/hoogte.bin').catch(() => null), buf('data/horizon.bin').catch(() => null), json('data/toppen.json').catch(() => []), json('data/straten.json', 60000).catch(() => null), json('data/trein.json', 60000).catch(() => null), buf('data/hoogte-trein.bin').catch(() => null)]);
  if (!d) return show(kop('De paden konden niet laden', 'Zoek even bereik of wifi.'), btn('big', null, 'Opnieuw proberen', () => location.reload()));
  const l = [z && C.terrain(z), ...(tr && zt ? tr.vakken.map(v => C.terrain(zt.slice(v.off, v.off + v.rows * v.cols * 2), v)) : [])].filter(Boolean); ele = p => { for (const f of l) { const e = f(p); if (e != null) return e; } return null; }; if (hz) far = C.terrain(hz, { s: 46.05, w: 7.5, dLat: .002, dLon: .003, rows: 326, cols: 384 }); tops = t; D = d; if (tr) metTrein(tr); for (const p of d.paden) p.dek = p.status ? Array(20).fill(p.status) : C.dekking(p.c, d.trajecten); if (st) ST = st; G = C.net(D.paden, ele, ST.straten);
  { const d = load('dag'); if (d && D.paden.some(t => t.id === d.id) && d.dag >= C.dag(new Date())) DAG = d; } open('wandelen'); kaart(); hervat(); status(); skyNow(); haalWeer(); setInterval(() => { if (!document.hidden) { status(); skyNow(); haalWeer(); if (!R && (!view || view === 'dag')) ververs(); } }, 6e4);
}
document.addEventListener('visibilitychange', () => { if (document.hidden) return; if (R && R.nav) { schermAan(); waakGps(15e3); } status(); skyNow(); haalWeer(); });
start();
let nieuwe = false; const vernieuw = () => { if (nieuwe && !R && !(sheet.contains(document.activeElement) && document.activeElement.matches('input')) && (document.hidden || view === null && tab === 'wandelen')) { nieuwe = false; location.reload(); } };
if ('serviceWorker' in navigator && navigator.serviceWorker.controller) navigator.serviceWorker.addEventListener('controllerchange', () => { nieuwe = true; vernieuw(); });
document.addEventListener('visibilitychange', vernieuw);
if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(x => { navigator.serviceWorker.ready.then(r => r.active && r.active.postMessage('aanvullen')); document.addEventListener('visibilitychange', () => { if (!document.hidden) x.update().catch(() => {}); }); }).catch(() => {});
})();
