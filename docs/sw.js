// Verhoog VERSIE bij elke wijziging: dan halen telefoons de nieuwe bestanden op.
// De ski-app (Aletsch Kompas, namen met "ak") staat op hetzelfde webadres. Deze app raakt alleen namen aan die met "wandel-" beginnen.
const VERSIE = 'wandel-11', TEGELS = 'wandel-tegels', MAX = 2500;
const APP = ['./', 'style.css', 'core.js', 'drie.js', 'app.js', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png', 'data/wandel.json', 'data/straten.json', 'data/trein.json', 'data/hoogte-trein.bin', 'data/hoogte.bin', 'data/horizon.bin', 'data/toppen.json', 'data/huizen.json', 'data/land.jpg', 'data/land2.jpg', 'data/relief.png',
  'vendor/maplibre-gl.js', 'vendor/maplibre-gl.css', 'vendor/barlow-latin-500-normal.woff2', 'vendor/barlow-latin-700-normal.woff2', 'vendor/barlow-condensed-latin-700-normal.woff2'];
const vul = async (c, l) => { for (const u of l) await c.add(new Request(u, { cache: 'reload' })); };
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(VERSIE).then(c => vul(c, APP))); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => /^wandel-/.test(x) && x !== VERSIE && x !== TEGELS).map(x => caches.delete(x)))).then(() => clients.claim())));
// Zijn er bestanden gewist (door de telefoon of een oude ski-app)? Dan vult de app ze bij het openen weer aan.
self.addEventListener('message', e => { if (e.data === 'aanvullen') e.waitUntil(caches.open(VERSIE).then(async c => { const mist = []; for (const u of APP) if (!await c.match(u)) mist.push(u); await vul(c, mist); }).catch(() => {})); });
let n = 0;
async function tegel(req) {
  const c = await caches.open(TEGELS), hit = await c.match(req.url); if (hit) return hit; const r = await fetch(req);
  if (r.ok) { c.put(req.url, r.clone()).catch(() => {}); if (++n % 100 === 0) c.keys().then(k => k.slice(0, Math.max(0, k.length - MAX)).forEach(x => c.delete(x))); } return r;
}
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET') return;
  if (u.host === 'wmts.geo.admin.ch') return e.respondWith(tegel(e.request));
  if (u.origin !== location.origin) return;
  e.respondWith(caches.open(VERSIE).then(c => c.match(e.request.mode === 'navigate' ? './' : e.request, { ignoreSearch: true })).then(r => r || fetch(e.request)));
});
