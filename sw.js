// Service Worker Nauticovi: installazione PWA + funzionamento senza campo per il portale di bordo.
// Pagine e file del sito: prima la rete, se manca il campo la copia salvata.
// Mappa (OpenStreetMap / OpenSeaMap) e librerie: prima la copia salvata, poi la rete (le tessere viste restano sul telefono).
const VERSIONE = 'nauticovi-v3';
const PAGINE = ['guest.html', 'diario.html', 'diario.js', 'storie.js', 'portale.js', 'menu.js', 'tema.css', 'tema.js', 'logo.png', 'app-icon-192.png'];
const HOST_MAPPA = ['tile.openstreetmap.org', 'tiles.openseamap.org', 'tiles.openfreemap.org'];
const HOST_LIBRERIE = ['unpkg.com', 'cdnjs.cloudflare.com', 'cdn.tailwindcss.com', 'cdn.jsdelivr.net', 'fonts.googleapis.com', 'fonts.gstatic.com'];
const MAX_TESSERE = 3000; // spazio per la mappa offline della zona Nauticovi + le zone viste

self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(caches.open(VERSIONE).then(c => c.addAll(PAGINE).catch(() => {})));
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    for (const k of await caches.keys()) if (!k.startsWith(VERSIONE)) await caches.delete(k);
    await self.clients.claim();
  })());
});

async function limitaTessere(cache) {
  const chiavi = await cache.keys();
  for (let i = 0; i < chiavi.length - MAX_TESSERE; i++) await cache.delete(chiavi[i]);
}

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.pathname.startsWith('/video/')) return; // i video non si salvano sul telefono: sono pesanti e arrivano a pezzi

  // Tessere della mappa: copia salvata subito, aggiornata in sottofondo
  if (HOST_MAPPA.some(h => url.hostname.endsWith(h))) {
    event.respondWith((async () => {
      const cache = await caches.open(VERSIONE + '-mappa');
      const salvata = await cache.match(req);
      const rete = fetch(req).then(r => { if (r && (r.ok || r.type === 'opaque')) { cache.put(req, r.clone()); limitaTessere(cache); } return r; }).catch(() => null);
      return salvata || (await rete) || new Response('', { status: 504 });
    })());
    return;
  }

  // Librerie e caratteri da CDN: copia salvata, poi rete
  if (HOST_LIBRERIE.some(h => url.hostname.endsWith(h))) {
    event.respondWith((async () => {
      const cache = await caches.open(VERSIONE + '-librerie');
      const salvata = await cache.match(req);
      if (salvata) return salvata;
      try { const r = await fetch(req); if (r && (r.ok || r.type === 'opaque')) cache.put(req, r.clone()); return r; }
      catch (e) { return new Response('', { status: 504 }); }
    })());
    return;
  }

  // Pagine e file del sito (stesso indirizzo): rete, se manca il campo la copia salvata. Supabase, meteo e API restano solo online.
  if (url.origin === self.location.origin && !url.pathname.startsWith('/api/')) {
    event.respondWith((async () => {
      const cache = await caches.open(VERSIONE);
      try {
        const r = await fetch(req);
        if (r && r.ok) cache.put(req, r.clone());
        return r;
      } catch (e) {
        return (await cache.match(req)) || (await cache.match(req, { ignoreSearch: true })) || new Response('Sei senza campo: riapri la pagina quando torna la rete.', { status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
      }
    })());
  }
});
