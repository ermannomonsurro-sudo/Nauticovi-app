// FOTO DI PROVA (Wikimedia Commons), anche sul sito vero per scelta del gestore (29/12/2026) finché non carica le sue.
// Riempiono solo i vuoti: appena nel gestionale c'è una foto vera per quella zona o quel posto, la prova sparisce da sola. Quando ci sono tutte: togliere questo file, la sua riga in destinazioni.html e le due chiamate provaFoto in posti.js.
(function () {
    'use strict';
    const P = 'https://commons.wikimedia.org/wiki/', W = n => P + 'Special:Redirect/file/' + encodeURIComponent(n) + '?width=1280', messe = new WeakSet(), vere = f => messe.has(f) ? [] : (f || []).filter(u => !/wikimedia\.org/.test(u)); // messe: gli elenchi riempiti qui, che contano come vuoti
    // Le licenze Creative Commons chiedono autore e fonte: la riga in fondo elenca solo le foto usate in quel momento
    const FONTI = { 'Praia a Mare - Isola di Dino 20160715.jpg': 'DonGatley, CC BY-SA 4.0', 'Isola di Dino 1.jpg': 'Robby111, CC BY-SA 4.0', 'GROTTA ISOLA DI DINO - panoramio.jpg': 'Raimondo Perrina, CC BY-SA 3.0', 'Arco magno.jpg': 'Vega7cnv, CC BY-SA 3.0', 'MarateaMarinaSpiaggia.jpg': '', 'MARATEA calabria e oltre.jpg': '', 'Maratea - View from Cristo Redentore.jpg': '', 'Marina-di-maratea-spiaggia.jpg': '' };
    window.provaFoto = function (zone) {
        const [dino, arco, maratea] = zone, posto = (z, k) => z.posti.find(p => p.carta === k), riempi = (x, finte) => { const v = vere(x.foto); if (!v.length) messe.add(finte); x.foto = v.length ? v : finte; }, a = posto(arco, 'arco');
        riempi(dino, [W('Praia a Mare - Isola di Dino 20160715.jpg'), W('Isola di Dino 1.jpg')]); riempi(posto(dino, 'cascate'), [W('GROTTA ISOLA DI DINO - panoramio.jpg')]);
        if (vere(a.foto).length > 1 && !vere(arco.foto).length) delete arco.foto; // più foto vere nella scheda "Arco Magno": bastano quelle
        else riempi(arco, [...vere(a.foto), 'https://upload.wikimedia.org/wikipedia/commons/b/b4/Arco_magno.jpg']);
        riempi(maratea, [W('MARATEA calabria e oltre.jpg'), W('Maratea - View from Cristo Redentore.jpg')]); riempi(posto(maratea, 'janni'), [W('MarateaMarinaSpiaggia.jpg')]); riempi(posto(maratea, 'vranne'), [W('Marina-di-maratea-spiaggia.jpg')]);
    };
    const s = document.createElement('style');
    s.textContent = ':lang(en) .finta::before{content:"Sample photo"}:lang(es) .finta::before{content:"Foto de muestra"}.finta::before{content:"Foto di prova";position:absolute;z-index:2;top:.9rem;left:1.1rem;padding:.25rem .6rem;border-radius:99px;background:rgba(10,36,48,.85);color:#fff;font:700 13px/1.3 Figtree,sans-serif}.fonti{margin-top:.75rem;font-size:13px;line-height:1.5}.fonti a{display:inline;min-height:0}';
    document.head.append(s);
    const righe = document.createElement('p'); righe.className = 'fonti'; document.querySelector('footer').append(righe);
    const segna = () => {
        const usate = new Set(); document.querySelectorAll('.scatto').forEach(e => { const i = e.querySelector('img[src*="wikimedia"]'); e.classList.toggle('finta', !!i); if (i) usate.add(decodeURIComponent(i.src.split('#')[0].split('?')[0].split('/').pop()).replace(/^Arco_/, 'Arco ').replace(/_/g, ' ')); });
        righe.innerHTML = usate.size ? ({ en: 'Sample photos from Wikimedia Commons: ', es: 'Fotos de muestra de Wikimedia Commons: ' }[document.documentElement.lang] || 'Foto di prova da Wikimedia Commons: ') + [...usate].map(n => `<a href="${P}File:${encodeURIComponent(n.replace(/ /g, '_'))}" target="_blank" rel="noopener">${n.replace(/\.jpg$/, '')}</a>${FONTI[n] ? ' (' + FONTI[n] + ')' : ''}`).join(', ') + '.' : '';
    };
    new MutationObserver(segna).observe(document.getElementById('zone'), { childList: true }); segna();
})();
