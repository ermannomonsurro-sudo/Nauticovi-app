// SOLO ANTEPRIMA: foto di prova (Wikimedia Commons) per vedere Destinazioni finita. Non parte sul sito vero. Da togliere (file, riga in destinazioni.html, chiamata in posti.js) quando ci sono le foto di Nauticovi.
// Autori: "Praia a Mare - Isola di Dino 20160715" DonGatley (CC BY-SA 4.0); "Isola di Dino 1" Robby111 (CC BY-SA 4.0); "GROTTA ISOLA DI DINO" Raimondo Perrina (CC BY-SA 3.0); "Arco magno", "Arco magno 2" Vega7cnv (CC BY-SA 3.0); le altre: pagina del file su commons.wikimedia.org.
(function () {
    'use strict';
    if (location.hostname === 'nauticoviapp.vercel.app') return;
    const W = n => 'https://commons.wikimedia.org/wiki/Special:Redirect/file/' + encodeURIComponent(n) + '?width=1280';
    window.provaFoto = function (zone) {
        const [dino, arco, maratea] = zone, posto = (z, k) => z.posti.find(p => p.carta === k), spiaggia = W('Marina-di-maratea-spiaggia.jpg');
        dino.foto = [(dino.foto || [])[0], W('Praia a Mare - Isola di Dino 20160715.jpg'), W('Isola di Dino 1.jpg')].filter(Boolean);
        posto(dino, 'cascate').foto = [W('GROTTA ISOLA DI DINO - panoramio.jpg')];
        arco.foto = ['https://upload.wikimedia.org/wikipedia/commons/7/72/Arco_magno_2.jpg', posto(arco, 'arco').foto[0], 'https://upload.wikimedia.org/wikipedia/commons/b/b4/Arco_magno.jpg'];
        maratea.foto = [W('MarateaMarinaSpiaggia.jpg'), W('MARATEA calabria e oltre.jpg'), W('Maratea - View from Cristo Redentore.jpg')];
        posto(maratea, 'janni').foto = [spiaggia + '#a']; posto(maratea, 'vranne').foto = [spiaggia + '#b'];
    };
    const s = document.createElement('style');
    s.textContent = 'img[src$="#a"]{object-position:22% 50%}img[src$="#b"]{object-position:88% 50%}.finta::before{content:"Foto di prova";position:absolute;z-index:2;top:.9rem;left:1.1rem;padding:.25rem .6rem;border-radius:99px;background:rgba(10,36,48,.85);color:#fff;font:700 13px/1.3 Figtree,sans-serif}';
    document.head.append(s);
    new MutationObserver(() => document.querySelectorAll('.foto, .cop').forEach(e => { if (e.querySelector('img[src*="wikimedia"]')) e.classList.add('finta'); })).observe(document.getElementById('zone'), { childList: true });
})();
