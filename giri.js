// Dati e funzioni comuni a catalogo.html e destinazioni.html: cosa distingue ogni barca, i giri con carburante e durata, la carta illustrata.
// Le frasi sulle barche sono riconosciute dal nome nel CMS; per una barca nuova resta la frase del suo tipo (testi della pagina).
(function () {
    'use strict';
    const EURO_L = 2.5; // costo medio indicativo della benzina al litro
    const BARCHE = [
        { k: /canaia/i, maratea: true, it: ['Il miglior gommone', 'Se non sai quale scegliere, parti da questa: va bene per tutti i giri.'], en: ['Our best RIB', 'Not sure which one to pick? Start here: it suits every trip.'], es: ['La mejor neumática', 'Si no sabes cuál elegir, empieza por esta: sirve para todas las rutas.'] },
        { k: /coverline/i, maratea: true, it: ['Il miglior scafo', 'È quella che porta più persone e va bene per tutti i giri.'], en: ['Our best motorboat', 'It carries the most people and suits every trip.'], es: ['La mejor lancha', 'Es la que lleva más personas y sirve para todas las rutas.'] },
        { k: /lancia/i, lenta: true, it: ['La più spaziosa', 'Va più piano e costa meno: per goderti il mare senza fretta.'], en: ['The most spacious', 'Slower and cheaper: for enjoying the sea without rushing.'], es: ['La más espaciosa', 'Va más despacio y cuesta menos: para disfrutar del mar sin prisas.'] },
        { k: /bosun/i, it: ['Gommone per tutti i giri', 'Compatto, cinque metri: isola, Arco Magno e anche Maratea.'], en: ['A RIB for every trip', 'Compact, five metres: the island, Arco Magno and Maratea too.'], es: ['Neumática para todas las rutas', 'Compacta, cinco metros: la isla, Arco Magno y también Maratea.'] },
        { k: /fiart|brezza/i, it: ['Scafo per tutti i giri', 'Per coppie e famiglie fino a quattro persone.'], en: ['A motorboat for every trip', 'For couples and families of up to four.'], es: ['Lancha para todas las rutas', 'Para parejas y familias de hasta cuatro personas.'] }
    ];
    // Litri e durata: gli stessi del vecchio calcolatore, confermati dal gestore il 26/12/2026
    const GIRI = {
        dino: { litri: [4, 7], durata: 'mezza', posti: ['leone', 'azzurra'] },
        arcomagno: { litri: [10, 15], durata: 'mezza', posti: ['leone', 'azzurra', 'arco'] },
        maratea: { litri: [15, 20], durata: 'intera', posti: ['castrocucco'], lontano: true },
        completo: { litri: [22, 30], durata: 'intera', posti: ['arco', 'leone', 'azzurra', 'castrocucco'], lontano: true }
    };
    const POSTI = {
        leone: { k: /leone/i, lat: 39.8724, lng: 15.7799, it: 'Grotta del Leone', en: 'Lion\'s Cave', es: 'Gruta del León' },
        azzurra: { k: /azzurra/i, lat: 39.8716, lng: 15.7712, it: 'Grotta Azzurra', en: 'Blue Grotto', es: 'Gruta Azul' },
        arco: { k: /magno/i, lat: 39.8552, lng: 15.791, it: 'Arco Magno', en: 'Arco Magno', es: 'Arco Magno' },
        castrocucco: { k: /castrocucco/i, lat: 39.9381, lng: 15.7385, it: 'Secca di Castrocucco', en: 'Castrocucco Shoal', es: 'Bajo de Castrocucco' }
    };
    const BANCHINA = { lat: 39.8691, lng: 15.7887 };

    const barca = b => { const i = BARCHE.findIndex(x => x.k.test(b.titolo || '')); return i < 0 ? { ordine: 99 } : Object.assign({ ordine: i }, BARCHE[i]); };
    const persone = b => +((/m[aá]x\.?\s*(\d+)/i.exec(b.sottotitolo || '') || [])[1] || 0);
    const prezzo = (b, alta, durata) => Number(b['prezzo_' + (alta ? 'alta' : 'bassa') + '_' + durata]) || null;
    const benzina = giro => GIRI[giro].litri.map(l => l * EURO_L);
    // Prima le barche consigliate; per i giri lunghi quella lenta va in fondo
    const ordina = (lista, giro) => lista.slice().sort((a, b) => { const x = barca(a), y = barca(b); return (GIRI[giro] && GIRI[giro].lontano ? !!x.lenta - !!y.lenta : 0) || x.ordine - y.ordine || String(a.titolo).localeCompare(String(b.titolo), 'it', { numeric: true }); });

    // Carta illustrata con la rotta (serve storie.js). La linea si disegna quando la carta entra nello schermo.
    async function carta(box, giro) {
        if (giro === 'arcomagno' || giro === 'completo') box.style.aspectRatio = giro === 'completo' ? '1 / 1.1' : '1'; // giri alti: la carta si allunga, le tappe restano dentro
        const g = GIRI[giro], luoghi = g.posti.map((p, i) => ({ id: p, lat: POSTI[p].lat, lng: POSTI[p].lng, t: i + 1 })), c = window.Storie && Storie.carta(BANCHINA, luoghi);
        if (!c) { box.hidden = true; return; }
        const pt = luoghi.map(p => c.punto(p.lat, p.lng)), m = c.punto(BANCHINA.lat, BANCHINA.lng), ys = pt.concat([m]).map(p => p[1]), h = 1080 * box.clientHeight / box.clientWidth || 800;
        const y0 = Math.max(0, Math.min(1920 - h, (Math.min(...ys) + Math.max(...ys)) / 2 - h / 2));
        const palla = (p, dentro, cls) => `<g transform="translate(${p[0].toFixed(1)} ${p[1].toFixed(1)})" class="${cls}">${dentro}</g>`;
        box.innerHTML = `<svg viewBox="0 ${y0.toFixed(0)} 1080 ${h.toFixed(0)}" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><image href="storie/${c.sc}-nv.webp" width="1080" height="1920"/><path class="scia"/><path class="rotta" pathLength="1"/>
            ${palla(m, '<circle r="36"/><text dy="13">\uf13d</text>', 'molo')}${pt.map((p, i) => palla(p, `<circle r="38"/><text dy="17">${i + 1}</text>`, 'tappa')).join('')}</svg>`;
        try {
            const r = await Storie.rottaStimata(BANCHINA, luoghi); if (!r) return;
            const p = r.punti.map(x => c.punto(x[0], x[1])); let d = `M${p[0].map(n => n.toFixed(1))}`; for (let i = 1; i < p.length - 1; i++) d += `Q${p[i].map(n => n.toFixed(1))} ${(p[i][0] + p[i + 1][0]) / 2} ${(p[i][1] + p[i + 1][1]) / 2}`; d += `L${p[p.length - 1].map(n => n.toFixed(1))}`;
            box.querySelectorAll('path').forEach(e => e.setAttribute('d', d));
            const viva = () => box.querySelector('svg').classList.add('viva');
            if (!('IntersectionObserver' in window)) return viva();
            const o = new IntersectionObserver(v => { if (v.some(x => x.isIntersecting)) { o.disconnect(); viva(); } }, { threshold: .35 }); o.observe(box);
        } catch (e) { /* senza rotta restano le tappe numerate */ }
    }
    window.Giri = { GIRI, POSTI, barca, persone, prezzo, benzina, ordina, carta };
})();
