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
