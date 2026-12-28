// Dati e funzioni comuni a catalogo.html e destinazioni.html: cosa distingue ogni barca, i giri con carburante e durata, la carta illustrata.
// Le frasi sulle barche sono riconosciute dal nome nel CMS; per una barca nuova resta la frase del suo tipo (testi della pagina).
(function () {
    'use strict';
    const EURO_L = 2.5; // costo medio indicativo della benzina al litro
    const BARCHE = [
        // In cima le due che si propongono per prime anche al telefono (gestore, 28/12/2026). Ogni barca ha il suo motivo per essere scelta.
        { k: /coverline/i, maratea: true, it: "La più grande: fino a 6 persone", en: "The biggest: up to 6 people", es: "El más grande: hasta 6 personas" },
        { k: /canaia/i, maratea: true, generica: true, it: "Gommone per cinque, comodo per tutta la giornata", en: "Inflatable for five, comfortable all day long", es: "Neumática para cinco, cómoda para todo el día" },
        { k: /lancia/i, lenta: true, it: "Prendisole ampio e prezzo più basso", en: "Large sunbathing area and the lowest price", es: "Solárium grande y el precio más bajo"},
        { k: /bosun/i, it: "Il più compatto, facile da manovrare", en: "The most compact, easy to handle", es: "La más compacta, fácil de manejar" },
        { k: /fiart|brezza/i, it: "Scafo rigido, su misura per due o quattro", en: "Rigid hull, just right for two to four", es: "Casco rígido, a la medida de dos a cuatro" }
    ];
    // euro: spesa indicativa di carburante decisa dal gestore il 28/12/2026 (a mano: cambia con il prezzo della benzina)
    // Litri e durata: gli stessi del vecchio calcolatore, confermati dal gestore il 26/12/2026
    const GIRI = {
        dino: { litri: [4, 7], euro: [10, 20], durata: 'mezza', posti: ['leone', 'azzurra'] },
        arcomagno: { litri: [10, 15], euro: [25, 40], durata: 'mezza', posti: ['leone', 'azzurra', 'arco'] },
        maratea: { litri: [15, 20], euro: [40, 60], durata: 'intera', posti: ['castrocucco'], lontano: true },
        completo: { litri: [22, 30], durata: 'intera', posti: ['arco', 'leone', 'azzurra', 'castrocucco'], lontano: true }
    };
    const POSTI = {
        leone: { k: /leone/i, lat: 39.8724, lng: 15.7799, it: 'Grotta del Leone', en: 'Lion\'s Cave', es: 'Gruta del León' },
        azzurra: { k: /azzurra/i, lat: 39.8716, lng: 15.7712, it: 'Grotta Azzurra', en: 'Blue Grotto', es: 'Gruta Azul' },
        arco: { k: /magno/i, lat: 39.8552, lng: 15.791, it: 'Arco Magno', en: 'Arco Magno', es: 'Arco Magno' },
        castrocucco: { k: /castrocucco/i, lat: 39.9381, lng: 15.7385, it: 'Secca di Castrocucco', en: 'Castrocucco Shoal', es: 'Bajo de Castrocucco' },
        // Posizioni date dal gestore il 28/12/2026 (solo per la pagina Destinazioni)
        cascate: { k: /cascat/i, lat: 39.871389, lng: 15.770207, it: 'Grotta delle Cascate', en: 'Waterfall Cave', es: 'Gruta de las Cascadas' },
        sardine: { k: /sardin/i, lat: 39.875655, lng: 15.776593, it: 'Baia delle Sardine', en: 'Sardine Bay', es: 'Bahía de las Sardinas' },
        janni: { k: /janni/i, lat: 39.967289, lng: 15.715867, it: 'Isolotto di Santo Janni', en: 'Santo Janni islet', es: 'Islote de Santo Janni' },
        vranne: { k: /vranne/i, lat: 39.975966, lng: 15.720556, it: 'Spiaggia d’i Vranne', en: 'Vranne beach', es: 'Playa d’i Vranne' }
    };
    const BANCHINA = { lat: 39.8691, lng: 15.7887 };

    const barca = b => { const i = BARCHE.findIndex(x => x.k.test(b.titolo || '')); return i < 0 ? { ordine: 99 } : Object.assign({ ordine: i }, BARCHE[i]); };
    const persone = b => +((/m[aá]x\.?\s*(\d+)/i.exec(b.sottotitolo || '') || [])[1] || 0);
    const prezzo = (b, alta, durata) => Number(b['prezzo_' + (alta ? 'alta' : 'bassa') + '_' + durata]) || null;
    // Alta stagione: luglio e agosto, ora italiana (gestore, 28/12/2026). Decide quale prezzo si vede per primo in home, flotta e destinazioni.
    // Per provarla in altri mesi: ?stagione=alta (o bassa) in fondo all'indirizzo
    const STAGIONE = (() => { const q = new URLSearchParams(location.search).get('stagione'); if (q === 'alta' || q === 'bassa') return q === 'alta'; let m = new Date().getMonth() + 1; try { m = +new Intl.DateTimeFormat('en', { month: 'numeric', timeZone: 'Europe/Rome' }).format(new Date()); } catch (e) {} return m === 7 || m === 8; })();
    const benzina = giro => GIRI[giro].euro || GIRI[giro].litri.map(l => l * EURO_L);
    // Prima le barche consigliate; per i giri lunghi quella lenta va in fondo
    const ordina = (lista, giro) => lista.slice().sort((a, b) => { const x = barca(a), y = barca(b); return (GIRI[giro] && GIRI[giro].lontano ? !!x.lenta - !!y.lenta : 0) || x.ordine - y.ordine || String(a.titolo).localeCompare(String(b.titolo), 'it', { numeric: true }); });

    // Numeri troppo vicini sulla carta: si allontanano quel tanto che basta per leggerli tutti (la rotta non cambia)
    function distanzia(punti, molo, MIN = 84) {
        const p = punti.map((x, i) => [x[0], x[1] + i]); // un punto più in basso: due posti nello stesso punto si separano
        for (let giro = 0; giro < 12; giro++) for (let i = 0; i < p.length; i++) for (let j = i + 1; j <= p.length; j++) {
            const fermo = j === p.length, a = p[i], b = fermo ? molo : p[j], dx = a[0] - b[0], dy = a[1] - b[1], d = Math.hypot(dx, dy) || 1, s = (MIN - d) / (fermo ? 1 : 2);
            if (d >= MIN) continue;
            a[0] += dx / d * s; a[1] += dy / d * s; if (!fermo) { b[0] -= dx / d * s; b[1] -= dy / d * s; }
        }
        return p;
    }

    const tratto = (c, punti) => { const p = punti.map(x => c.punto(x[0], x[1])); let d = `M${p[0].map(n => n.toFixed(1))}`; for (let i = 1; i < p.length - 1; i++) d += `Q${p[i].map(n => n.toFixed(1))} ${(p[i][0] + p[i + 1][0]) / 2} ${(p[i][1] + p[i + 1][1]) / 2}`; return d + `L${p[p.length - 1].map(n => n.toFixed(1))}`; };
    // Carta a tutto schermo di Destinazioni: banchina, posti numerati e la rotta che li unisce. Il disegno riempie il riquadro; i posti stanno nella parte alta, sopra il testo
    async function cartaGiro(box, luoghi) {
        const c = luoghi.length && window.Storie && Storie.carta(BANCHINA, luoghi, true), W = box.clientWidth, H = box.clientHeight; if (!c || !W || !H) return;
        // Sola andata: dalla banchina all'ultimo posto, fermandosi a 200 metri
        let rotta = []; try { const r = await Storie.rottaStimata(BANCHINA, luoghi, true), fine = luoghi[luoghi.length - 1], km = x => Math.hypot((x[0] - fine.lat) * 111.03, (x[1] - fine.lng) * 85.44); if (r) { let k = 0; r.punti.forEach((x, i) => { if (km(x) < km(r.punti[k]) - .001) k = i; }); rotta = r.punti.slice(0, k + 1); while (rotta.length > 3 && km(rotta[rotta.length - 1]) < .2) rotta.pop(); } } catch (e) { /* senza rotta restano i segnaposto */ }
        const veri = luoghi.map(p => c.punto(p.lat, p.lng)), m = c.punto(BANCHINA.lat, BANCHINA.lng), tutti = veri.concat([m], rotta.map(p => c.punto(p[0], p[1]))), xs = tutti.map(p => p[0]), ys = tutti.map(p => p[1]), sta = (v, a, b) => Math.max(a, Math.min(b, v));
        // Telefono: la rotta sta sopra il testo (dal 9% al 60% dello schermo). Computer: al centro del riquadro
        const a = W / H, tel = innerWidth < 900, [su, giu] = tel ? [.09, .6] : [.12, .88], h = Math.min(Math.max((Math.max(...xs) - Math.min(...xs)) / (tel ? .78 : .62) / a, (Math.max(...ys) - Math.min(...ys)) / (giu - su), 900), 1080 / a), w = h * a;
        const x0 = sta((Math.min(...xs) + Math.max(...xs)) / 2 - w * (tel ? .5 : .54), tel ? 0 : -w * .28, 1080 - w), y0 = Math.max(0, (Math.min(...ys) + Math.max(...ys)) / 2 - h * (su + giu) / 2), u = h / H, dove = p => `left:${((p[0] - x0) / w * 100).toFixed(1)}%;top:${((p[1] - y0) / h * 100).toFixed(1)}%`;
        box.innerHTML = `<svg viewBox="${[x0, y0, w, h].map(n => n.toFixed(1)).join(' ')}" preserveAspectRatio="none"><image href="storie/${c.sc}-nv.webp" width="1080" height="1920"/><path class="scia"/><path class="rotta" pathLength="1"/></svg><i class="segno molo fa-solid fa-anchor" style="${dove(m)}"></i>${distanzia(veri, m, 42 * u).map((p, i) => `<span class="segno" style="${dove(p)}">${i + 1}</span>`).join('')}`;
        if (rotta.length > 1) { const d = tratto({ punto: (la, ln) => { const p = c.punto(la, ln); return [Math.max(p[0], x0 + 12 * u), p[1]]; } }, rotta); box.querySelectorAll('path').forEach(e => e.setAttribute('d', d)); }
    }
    window.Giri = { GIRI, POSTI, barca, persone, prezzo, benzina, ordina, cartaGiro, alta: STAGIONE };
})();
