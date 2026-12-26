// /api/manifest?id=UUID — l'icona salvata sul telefono apre il portale di quel noleggio, non la home del sito
export default function handler(req, res) {
  const id = String((req.query && req.query.id) || ''), ok = /^[0-9a-f-]{36}$/i.test(id), avvio = ok ? `/guest.html?id=${id}` : '/guest.html';
  res.setHeader('Content-Type', 'application/manifest+json; charset=utf-8');
  res.setHeader('Cache-Control', 'private, max-age=3600');
  return res.status(200).send(JSON.stringify({
    id: avvio, name: 'Nauticovi, portale di bordo', short_name: 'Nauticovi', start_url: avvio, scope: '/', display: 'standalone', orientation: 'portrait',
    background_color: '#0A2430', theme_color: '#0A2430',
    icons: [{ src: '/app-icon-192.png', sizes: '192x192', type: 'image/png' }, { src: '/app-icon-512.png', sizes: '512x512', type: 'image/png' }]
  }));
}
