const test = require('node:test'), eq = require('assert').strict, fs = require('fs'), path = require('path');
const C = require('../docs/core.js'), { lees, liften } = require('../tools/status.js'), R = path.join(__dirname, '../docs/');
const D = JSON.parse(fs.readFileSync(R + 'data/wandel.json')), b = fs.readFileSync(R + 'data/hoogte.bin'), ele = C.terrain(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); for (const t of D.paden) t.dek = C.dekking(t.c, D.trajecten);
const G = C.net(D.paden, ele), P = id => D.paden.find(t => t.id === id), alles = w => Object.fromEntries(D.trajecten.map(t => [t.id, w])), nu = Date.UTC(2027, 0, 15, 11);
const NIET = /riederfurka|blausee|schönbiel|schonbiel|flesch|talegga|heimatt/i;

test('status: alles open, één dicht, deels, oud en onbekend', () => {
  const s = { at: nu, paden: alles('open') }; eq.equal(C.padStatus(P('promenade').dek, s, nu), 'open'); eq.equal(C.padStatus(P('fieschertal').dek, s, nu), ''); eq.equal(C.padStatus(P('lischa').dek, s, nu), 'deels');
  eq.equal(C.padStatus(P('herrenweg').dek, { at: nu, paden: { ...alles('open'), 'bettmeralp-hitta': 'dicht' } }, nu), 'dicht'); eq.equal(C.padStatus(P('promenade').dek, { at: nu - C.VERS - 1, paden: alles('open') }, nu), ''); eq.equal(C.padStatus(P('promenade').dek, { at: nu + 1e7, paden: alles('open') }, nu), ''); eq.equal(C.padStatus(P('promenade').dek, null, nu), ''); eq.equal(C.padStatus(P('promenade').dek, { at: nu, paden: {} }, nu), '');
});
test('statusbericht: echte pagina, dicht, en een veranderde pagina', () => {
  const h = fs.readFileSync(path.join(__dirname, 'statusbericht.html'), 'utf8'), s = lees(h); eq.equal(Object.keys(s).length, 7); eq.ok(Object.values(s).every(x => x === 'open'));
  const kort = w => '<h2>Top Winterwanderungen</h2>' + ['Moosfluh – Hohfluh', 'Hohfluh – Riederfurka', 'Riederalp - Bettmeralp (Aletschpromenade)', 'Fiescheralp – Bättmerhitta (Herrenweg)'].map(n => '<p>' + n + '</p><p>' + w + '</p>').join('') + '<h2>Alle Winterwanderrouten</h2>';
  eq.ok(Object.values(lees(kort('geschlossen'))).every(x => x === 'dicht')); eq.ok(Object.values(lees(kort('teilweise offen'))).every(x => x === '')); eq.throws(() => lees('<h1>Onderhoud</h1>'));
});
test('statusbericht: liften, met en zonder tijden, en onbekend', () => {
  const h = fs.readFileSync(path.join(__dirname, 'statusbericht.html'), 'utf8'), s = liften(h); eq.equal(Object.keys(s).length, 12); eq.equal(s.riedmoerel, 'open'); eq.equal(s.moosfluh, 'open'); eq.equal(s.bettmerhorn, 'dicht'); eq.equal(s.eggishorn, 'dicht'); eq.equal(s.fiescheralp, 'open');
  eq.deepEqual(liften('<p>Anlagen-Status</p><p>Fiesch – Fiescheralp</p><p>unbekannt</p><p>Skipisten</p>'), {}); eq.deepEqual(liften('<p>niets</p>'), {});
});
const ST = JSON.parse(fs.readFileSync(R + 'data/straten.json')), GS = C.net(D.paden, ele, ST.straten), STATION = [46.40628, 8.13419];
test('door het dorp: vanaf elke straathoek naar het station en naar het wandelpad, zonder de rondweg', () => {
  eq.ok(!ST.straten.some(s => /umfahrung/i.test(s.n))); let mis = 0, n = 0; for (const s of ST.straten.filter((x, i) => i % 9 === 0 && C.dist(x.c[0], [46.4035, 8.1345]) < 700)) { n++; const m = C.moe(GS, s.c[0]), a = m.naar(STATION, 120), b = m.naar(D.paden.find(t => t.id === 'fieschertal').c[0], 60); if (!a || !b) mis++; else eq.ok(a.m < 3000 && b.m < 3000); } eq.ok(n > 15); eq.ok(mis <= n * .1, mis + ' van ' + n);
});
test('links en rechts kloppen, en een rondje komt terug bij het begin', () => {
  const g = C.net([], () => null, [{ n: 'A', k: 0, c: [[46.4, 8.13], [46.401, 8.13]] }, { n: 'B', k: 0, c: [[46.401, 8.13], [46.401, 8.132]] }, { n: 'C', k: 0, c: [[46.401, 8.13], [46.401, 8.128]] }]); eq.deepEqual(C.bochten(g, C.moe(g, [46.4, 8.13]).naar([46.401, 8.132], 10)).map(x => x.slice(1)), [['rechts', 'B']]); eq.deepEqual(C.bochten(g, C.moe(g, [46.4, 8.13]).naar([46.401, 8.128], 10)).map(x => x.slice(1)), [['links', 'C']]);
  for (const L of [1000, 2000]) for (const p of [[46.4037, 8.1348], [46.4010, 8.1360], [46.4060, 8.1330]]) { const x = C.rondje(GS, p, L, ele); eq.ok(x, L + ' ' + p); for (let i = 2; i < x.line.length - 1; i++) eq.ok(C.dist(x.line[i], x.line[i - 2]) > .3, 'keert om'); }
  const r = C.rondje(GS, [46.4037, 8.1348], 1000, ele); eq.ok(r && r.m > 700 && r.m < 1350); eq.ok(C.dist(r.line[0], r.line[r.line.length - 1]) < 60);
});
test('makkelijk is echt makkelijk', () => { for (const t of D.paden) if (C.zwaarte(t) === 'makkelijk') { eq.ok(t.up <= 100 && t.km <= 6 && t.down <= 200, t.id); eq.ok(C.length(t.c) / 1000 < t.km * 1.15, t.id); } eq.equal(C.zwaarte(P('greich')), 'middel'); for (const id of ['oberried', 'domo', 'moosfluh', 'chueestall']) eq.equal(C.zwaarte(P(id)), 'zwaar'); });
test('rustige tijd is altijd langer dan de officiële', () => { for (const t of D.paden) if (t.min) eq.ok(C.duur(t) >= t.min * 90); });
test('liften: alleen die waar je te voet in mag', () => { eq.equal(D.liften.length, 12); for (const l of D.liften) { eq.ok(C.LIFTNAAM[l.id]); eq.ok(!NIET.test(C.LIFTNAAM[l.id])); } });
test('liftstatus: vers, oud, tegenstrijdig', () => {
  const l = s => ({ at: nu, lifts: s.map(x => ({ name: 'Fiesch – Fiescheralp', status: x })) }); eq.equal(C.liftStatus('fiescheralp', l(['open']), nu), 'open'); eq.equal(C.liftStatus('fiescheralp', l(['closed']), nu), 'dicht'); eq.equal(C.liftStatus('fiescheralp', l(['open', 'closed']), nu), ''); eq.equal(C.liftStatus('fiescheralp', l(['open']), nu + C.VERS + 1), ''); eq.equal(C.liftStatus('moosfluh', l(['open']), nu), '');
});
test('laatste rit volgt dag en seizoen', () => {
  const d = (m, g) => new Date(2027, m - 1, g, 12); eq.equal(C.laatsteRit('bettmeralp', d(1, 6)), '17:50'); eq.equal(C.laatsteRit('bettmeralp', d(1, 8)), '21:50'); eq.equal(C.laatsteRit('bettmerhorn', d(1, 22)), '16:00'); eq.equal(C.laatsteRit('bettmerhorn', d(1, 23)), '16:30'); eq.equal(C.laatsteRit('moosfluh', d(3, 25)), '16:00'); eq.equal(C.laatsteRit('moosfluh', d(4, 4)), null); eq.equal(C.laatsteRit('fiescheralp', d(7, 1)), null);
});
test('uiterlijk vertrek ligt voor donker en voor de laatste lift', () => { const d = new Date(2027, 0, 15, 9), z = C.zonOnder(d, [46.395, 8.075]), u = C.uiterlijk(P('herrenweg'), d, z, 'moosfluh'); eq.ok(new Date(z).getHours() >= 16 && new Date(z).getHours() <= 18 || process.env.TZ !== 'Europe/Zurich'); eq.ok(u + C.duur(P('herrenweg')) * 1000 <= z - 18e5); });
test('ik ben moe: overal een weg, over winterpaden, en nooit door een dicht stuk als het anders kan', () => {
  for (const t of D.paden) for (let m = 100; m < C.length(t.c); m += 700) {
    const p = C.at(t.c, m), n = C.moe(G, p); eq.ok(n.naar, t.id); const r = [[46.41331, 8.10349], [46.38617, 8.05795], [46.37788, 8.03329], [46.40628, 8.13419], [46.37508, 8.06814], [46.3602, 8.03462], [46.36715, 8.03968]].map(q => n.naar(q)).filter(Boolean).sort((a, b) => a.kost - b.kost)[0]; eq.ok(r, t.id + ' ' + m);
    for (let x = 0; x < r.m - r.los - 1; x += 40) { const q = C.at(r.line, x); eq.ok(D.paden.some(u => C.nearestOn(q, u.c).d < 16), 'buiten het pad: ' + t.id + ' ' + m + ' ' + q); }
  }
  const p = C.at(P('herrenweg').c, 2400), vrij = C.moe(G, p).naar([46.41331, 8.10349]), dicht = C.moe(G, p, { dicht: x => x === 'fiescheralp-hitta' }).naar([46.41331, 8.10349]); eq.equal(vrij.dicht, false); eq.equal(dicht.dicht, true);
});
test('ik ben moe: ver van elk pad geen verzonnen route', () => { eq.equal(C.moe(G, [46.43, 8.05]).naar, undefined); eq.equal(C.moe(G, [52.37, 4.9]).naar, undefined); });
test('voortgang op een heen-en-terugweg springt niet', () => { const l = [[46.4, 8.1], [46.41, 8.1], [46.4, 8.1]], a = C.voortgang(l, [46.402, 8.1], 150); eq.ok(a.at < 300); const z = C.voortgang(l, [46.402, 8.1], 1950); eq.ok(z.at > 1900); });
test('piste-waarschuwing: elk pad dat een piste raakt, heeft er een', () => { for (const t of D.paden) for (let m = 0; m < C.length(t.c); m += 20) { const p = C.at(t.c, m); if (D.pistes.some(c => C.nearestOn(p, c).d < 4)) eq.ok(t.piste.some(q => m > q[0] - 40 && m < q[1] + 40), t.id + ' bij ' + m); } });
test('treintijden: vertraging, uitval en leeg antwoord', () => { const j = { connections: [{ from: { departure: '2027-01-15T10:00:00+0100', delay: 4, platform: '2' }, to: { arrival: '2027-01-15T10:20:00+0100' }, transfers: 0, sections: [{ journey: { category: 'R', number: '43', to: 'Visp', cancelled: true } }] }] }, r = C.ritten(j)[0]; eq.equal(r.laat, 4); eq.equal(r.uitval, true); eq.equal(r.richting, 'Visp'); eq.deepEqual(C.ritten(null), []); });
test('namen botsen niet met de ski-app', () => { const sw = fs.readFileSync(R + 'sw.js', 'utf8'), app = fs.readFileSync(R + 'app.js', 'utf8'); eq.ok(/VERSIE = 'wandel-\d+'/.test(sw)); eq.ok(!/localStorage\.\w+\('ak/.test(app)); for (const f of sw.match(/const APP = \[([^\]]+)/)[1].match(/'[^']+'/g)) eq.ok(fs.existsSync(R + f.slice(1, -1)), f); });

test('treinwandelingen: van station tot station, zonder gaten en niet over een piste', () => {
  const T = require('../docs/data/trein.json'), b = fs.readFileSync(__dirname + '/../docs/data/hoogte-trein.bin'); const st = n => T.stations[n === 'fiesch' ? 'Fiesch' : n];
  eq.ok(T.paden.length >= 12);
  for (const t of T.paden) {
    eq.ok(C.dist(t.c[0], st(t.van)) < 60, t.id + ' begin'); eq.ok(C.dist(t.c[t.c.length - 1], st(t.naar)) < 60, t.id + ' eind');
    for (let i = 1; i < t.c.length; i++) eq.ok(C.dist(t.c[i - 1], t.c[i]) < 600, t.id + ' gat'); eq.ok(Math.abs(C.length(t.c) / 1000 - t.km) < .5, t.id + ' lengte');
    eq.ok(t.piste.reduce((a, x) => a + x[1] - x[0] + 10, 0) <= 150, t.id + ' piste'); eq.ok(t.langs.every(([, i]) => T.plekken[i]), t.id + ' langs');
  }
  eq.equal(T.vakken.reduce((a, v) => a + v.rows * v.cols * 2, 0), b.length);
});
test('status van de paden bij Täsch', () => {
  const { zermatt } = require('../tools/status.js'), p = s => 'x,"Täsch-Randa (n° 131)","Täsch-Randa (Nr. 131)","Täsch-Randa (No. 131)","' + s + '","false","Rondje (No. 132)","Geschlossen"';
  eq.equal(zermatt(p('Geöffnet'), 131), 'open'); eq.equal(zermatt(p('Geschlossen'), 131), 'dicht'); eq.equal(zermatt(p('Unbekannt'), 131), ''); eq.equal(zermatt('', 131), '');
});
test('Google Maps-links: bestemming, vervoer en geen vertrekpunt', () => {
  const u = new URL(C.google([46.06746, 7.77451], 'transit')), q = u.searchParams; eq.equal(u.origin + u.pathname, 'https://www.google.com/maps/dir/'); eq.equal(q.get('destination'), '46.06746,7.77451'); eq.equal(q.get('travelmode'), 'transit'); eq.equal(q.get('origin'), null);
  eq.equal(new URL(C.googleKaart([46.4, 8.1])).searchParams.get('center'), '46.40000,8.10000');
});
test('voorstel: open, niet zwaar, weinig piste, op tijd en niet steeds hetzelfde', () => {
  const x = (id, o) => ({ t: { id }, st: 'open', lift: true, zwaarte: 'makkelijk', piste: 0, zon: 1, start: 1, eind: 5, ...o }), v = (l, g) => { const r = C.voorstel(l, g); return r && r.t.id + (r.morgen ? '!' : ''); };
  eq.equal(v([x('a', { st: 'dicht' }), x('b', { st: '' }), x('c', { zwaarte: 'zwaar' }), x('d', { piste: 600 }), x('e', { lift: false }), x('f')]), 'f');
  eq.equal(v([x('a', { st: '' })]), null); eq.equal(v([]), null); eq.equal(v([x('a', { zwaarte: 'middel' }), x('b')]), 'b'); eq.equal(v([x('a', { zwaarte: 'middel' }), x('b')], ['b']), 'a'); eq.equal(v([x('a'), x('b')], ['a', 'b']), 'a'); eq.equal(v([x('a'), x('b', { zon: 2 })]), 'b');
  eq.equal(v([x('a', { start: 9, st: '' }), x('b', { start: 9, zwaarte: 'zwaar' })]), 'a!');
});
test('berichtje naar familie', () => { const t = C.berichtje([46.4, 8.1], '11:05', 'Promenade'); eq.ok(/Alles goed/.test(t) && /11:05/.test(t) && /Promenade/.test(t) && t.endsWith('q=46.40000,8.10000')); });
test('adres zoeken: juiste nummer, geen vreemde straten, geen dubbele', () => {
  const l = ['Furkastrasse 5 3984 Fiesch', 'Furkastrasse 50 3984 Fiesch', 'Furkastrasse 51 3984 Fiesch', 'Furkastrasse 51 3984 Fiesch', 'Schwand 5 3723 Kiental'].map(n => ({ n })), v = q => C.adressen(q, l).map(x => x.n.split(' ')[1]);
  eq.deepEqual(v('furkastrasse 5'), ['5']); eq.deepEqual(v('Furkastrasse 5 3984 Fiesch'), ['5']); eq.deepEqual(v('furkastrasse 51'), ['51']); eq.deepEqual(v('furkastrasse 9'), ['5', '50', '51']); eq.deepEqual(v('furkastrasse'), ['5', '50', '51']); eq.deepEqual(v('xyzstraat 5'), []);
});
test('op tijd weg: looptijd, speling, uitval en gemiste trein', () => {
  const T = h => Date.UTC(2027, 0, 15, 10, h), l = [{ weg: T(5) }, { weg: T(35), uitval: true }, { weg: T(65) }], a = C.vertrekAdvies(l, 600, T(0));
  eq.equal(a.trein.weg, T(65)); eq.equal(a.ga, T(50)); eq.equal(a.nu, false); eq.equal(C.vertrekAdvies(l, 600, T(49)).nu, true); eq.equal(C.vertrekAdvies(l, 600, T(56)), null); eq.equal(C.vertrekAdvies([], 600, T(0)), null);
});
test('laatste rit terug: geen uitval, liever zonder eerst lopen', () => {
  eq.equal(C.laatsteTerug([{ weg: 1 }, { weg: 3 }, { weg: 4, uitval: true }, { weg: 5, lopen: true }]).weg, 3); eq.equal(C.laatsteTerug([{ weg: 5, lopen: true }]).weg, 5); eq.equal(C.laatsteTerug([]), null);
  const T = Date.UTC(2027, 0, 15, 14, 6); eq.equal(C.kwartier(T), Date.UTC(2027, 0, 15, 14, 0));
});
test('reis met overstap: nummer, richting, spoor en bushalte', () => {
  const s = (category, number, to, platform, name) => ({ journey: { category, number, to }, departure: { departure: '2027-01-04T10:55:00+0100', platform, station: { name } } }), l = C.ritten({ connections: [{ from: { departure: '2027-01-04T10:55:00+0100' }, to: { arrival: '2027-01-04T13:00:00+0100' }, transfers: 1, sections: [s('R', '43', 'Visp', '1', 'Fiesch'), { walk: {} }, s('B', '651', 'Fieschertal, Dorfplatz', 'A', 'Fiesch, Bahnhof'), s('R', '000233', 'Zermatt', null, 'Visp')] }] })[0].delen;
  eq.deepEqual(l.map(x => [x.lijn, x.naar, x.spoor, x.van, x.bus]), [['R43', 'Visp', '1', 'Fiesch', false], ['Bus 651', 'Fieschertal, Dorfplatz', 'A', 'Fiesch, Bahnhof', true], ['Trein', 'Zermatt', '', 'Visp', false]]);
});
