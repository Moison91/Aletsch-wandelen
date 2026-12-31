// Leest het statusbericht van de Aletsch Arena en maakt er status.json van. Draait in GitHub Actions. Gebruik: node tools/status.js uit.json [bestand.html]
const fs = require('fs'), { execFileSync } = require('child_process');
const URL = 'https://www.aletscharena.ch/hier-jetzt/live/statusbericht/statusbericht-winter';
const NAMEN = { 'moosfluh-hohfluh': /^moosfluhhohfluh$/, 'hohfluh-riederfurka': /^hohfluhriederfurka$/, 'riederalp-bettmeralp': /^riederalpbettmeralp/, 'bodu-riederalp': /^scheenebodu.?riederalp/, 'bodu-bettmeralp': /^scheenebodu.?bettmeralp/, 'bettmeralp-hitta': /^bettmeralpbattmerhitta/, 'fiescheralp-hitta': /^fiescheralpbattmerhitta/ };
const plat = s => s.toLowerCase().normalize('NFD').replace(/[^a-z0-9]/g, '');
function lees(html) {
  const regels = html.replace(/<(script|style|svg)[\s\S]*?<\/\1>/g, '').replace(/<[^>]+>/g, '\n').replace(/&amp;/g, '&').replace(/&#(\d+);/g, (_, n) => String.fromCharCode(n)).replace(/&ndash;/g, '–').replace(/&nbsp;/g, ' ').replace(/&auml;/g, 'ä').split(/\s*\n\s*/).map(s => s.trim()).filter(Boolean);
  const begin = regels.lastIndexOf('Top Winterwanderungen'); if (begin < 0) throw Error('kopje Top Winterwanderungen niet gevonden');
  const eind = regels.findIndex((r, i) => i > begin && /^(Alle Winterwanderrouten|Schneeschuhtrails)$/.test(r)), stuk = regels.slice(begin + 1, eind < 0 ? begin + 40 : eind), paden = {};
  stuk.forEach((r, i) => { for (const [id, re] of Object.entries(NAMEN)) if (re.test(plat(r))) { const w = (stuk[i + 1] || '').toLowerCase(); paden[id] = w === 'offen' ? 'open' : /^(geschlossen|ausser betrieb|in vorbereitung)$/.test(w) ? 'dicht' : ''; } });
  if (Object.keys(paden).length < 4) throw Error('te weinig paden herkend: ' + JSON.stringify(stuk)); return paden;
}
module.exports = { lees };
if (require.main === module) {
  const [uit, bestand] = process.argv.slice(2), html = bestand ? fs.readFileSync(bestand, 'utf8') : execFileSync('curl', ['-sSfL', '-m', '40', '--retry', '2', URL], { maxBuffer: 5e7, encoding: 'utf8' });
  const s = { at: Date.now(), bron: URL, paden: lees(html) }; fs.writeFileSync(uit, JSON.stringify(s)); console.log(s);
}
