// Leest het statusbericht van de Aletsch Arena en maakt er status.json van. Draait in GitHub Actions. Gebruik: node tools/status.js uit.json [bestand.html]
const fs = require('fs'), { LIFTNAAM } = require('../docs/core.js'), { execFileSync } = require('child_process');
const URL = 'https://www.aletscharena.ch/hier-jetzt/live/statusbericht/statusbericht-winter';
const NAMEN = { 'moosfluh-hohfluh': /^moosfluhhohfluh$/, 'hohfluh-riederfurka': /^hohfluhriederfurka$/, 'riederalp-bettmeralp': /^riederalpbettmeralp/, 'bodu-riederalp': /^scheenebodu.?riederalp/, 'bodu-bettmeralp': /^scheenebodu.?bettmeralp/, 'bettmeralp-hitta': /^bettmeralpbattmerhitta/, 'fiescheralp-hitta': /^fiescheralpbattmerhitta/ };
const plat = s => s.toLowerCase().normalize('NFD').replace(/[^a-z0-9]/g, '');
const regelsVan = html => html.replace(/<(script|style|svg)[\s\S]*?<\/\1>/g, '').replace(/<[^>]+>/g, '\n').replace(/&amp;/g, '&').replace(/&#(\d+);/g, (_, n) => String.fromCharCode(n)).replace(/&ndash;/g, '–').replace(/&nbsp;/g, ' ').replace(/&auml;/g, 'ä').split(/\s*\n\s*/).map(s => s.trim()).filter(Boolean);
/* Liften: naam, soms de openingstijden, dan offen of geschlossen. Niet gevonden of iets anders: niet melden, dan zegt de app 'niet bekend'. */
function liften(html) {
  const r = regelsVan(html), a = r.lastIndexOf('Anlagen-Status'), b = r.indexOf('Skipisten', a), stuk = a < 0 ? [] : r.slice(a, b < 0 ? a + 170 : b), uit = {};
  for (const [id, naam] of Object.entries(LIFTNAAM)) { const i = stuk.findIndex(x => plat(x) === plat(naam)); if (i < 0) continue; const w = (/^\d/.test(stuk[i + 1] || '') ? stuk[i + 2] : stuk[i + 1] || '').toLowerCase(); if (w === 'offen') uit[id] = 'open'; else if (w === 'geschlossen' || w === 'ausser betrieb') uit[id] = 'dicht'; }
  return uit;
}
function lees(html) {
  const regels = regelsVan(html), begin = regels.lastIndexOf('Top Winterwanderungen'); if (begin < 0) throw Error('kopje Top Winterwanderungen niet gevonden');
  const eind = regels.findIndex((r, i) => i > begin && /^(Alle Winterwanderrouten|Schneeschuhtrails)$/.test(r)), stuk = regels.slice(begin + 1, eind < 0 ? begin + 40 : eind), paden = {};
  stuk.forEach((r, i) => { for (const [id, re] of Object.entries(NAMEN)) if (re.test(plat(r))) { const w = (stuk[i + 1] || '').toLowerCase(); paden[id] = w === 'offen' ? 'open' : /^(geschlossen|ausser betrieb|in vorbereitung)$/.test(w) ? 'dicht' : ''; } });
  if (Object.keys(paden).length < 4) throw Error('te weinig paden herkend: ' + JSON.stringify(stuk)); return paden;
}
/* Paden bij Täsch (trein R42): de pagina van Zermatt Tourismus zegt Geöffnet of Geschlossen. Iets anders of geen antwoord: niet melden. */
const ZERMATT = { taeschranda: ['taesch-randa-nr-131-01tVj000005Ew9SIAS', 131], taeschrond: ['rundwanderung-taesch-nr-132-01tVj000005EwNpIAK', 132], taeschpanorama: ['panoramaweg-taesch-nr-130-01tVj000005EufJIAS', 130] };
const zermatt = (html, nr) => { const u = new Set([...html.matchAll(/"[^"]*\((?:Nr|No|n)[.°] ?(\d+)\)","(Geöffnet|Geschlossen)"/g)].filter(m => +m[1] === nr).map(m => m[2])); return u.size !== 1 ? '' : u.has('Geöffnet') ? 'open' : 'dicht'; };
module.exports = { lees, liften, zermatt };
if (require.main === module) {
  const [uit, bestand] = process.argv.slice(2), html = bestand ? fs.readFileSync(bestand, 'utf8') : execFileSync('curl', ['-sSfL', '-m', '40', '--retry', '2', URL], { maxBuffer: 5e7, encoding: 'utf8' });
  const extra = {}; if (!bestand) for (const [id, [u, nr]] of Object.entries(ZERMATT)) try { const w = zermatt(execFileSync('curl', ['-sSfL', '-m', '30', '--retry', '1', 'https://zermatt.swiss/p/' + u], { maxBuffer: 5e7, encoding: 'utf8' }), nr); if (w) extra[id] = w; } catch (e) { console.log('geen status voor', id); }
  const s = { at: Date.now(), bron: URL, paden: { ...lees(html), ...extra }, liften: liften(html) }; fs.writeFileSync(uit, JSON.stringify(s)); console.log(s);
}
