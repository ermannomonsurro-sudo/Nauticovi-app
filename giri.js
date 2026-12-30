// Dati e funzioni comuni a catalogo.html e destinazioni.html: cosa distingue ogni barca, i giri con carburante e durata, la carta illustrata.
// Le frasi sulle barche sono riconosciute dal nome nel CMS; per una barca nuova resta la frase del suo tipo (testi della pagina).
(function () {
    'use strict';
    const EURO_L = 2.5; // costo medio indicativo della benzina al litro
    const BARCHE = [
        // In cima le due che si propongono per prime anche al telefono (gestore, 28/12/2026). Ogni barca ha il suo motivo per essere scelta. x: quale parte della foto resta in vista al telefono (0 sinistra, 100 destra; senza, il centro).
        { k: /coverline/i, maratea: true, it: "Scafo rigido, la più grande: fino a 6", en: "Rigid hull, the biggest: up to 6 people", es: "Casco rígido, el más grande: hasta 6" },
        { k: /canaia/i, maratea: true, generica: true, it: "Gommone comodo, anche in cinque", en: "Comfortable, even for five", es: "Neumática cómoda para cinco" },
        { k: /lancia/i, lenta: true, it: "Prendisole ampio e prezzo più basso", en: "Large sunbathing area and the lowest price", es: "Solárium grande y el precio más bajo"},
        { k: /bosun/i, x: 72, it: "Gommone compatto, facile da manovrare", en: "Compact inflatable, easy to handle", es: "Neumática compacta, fácil de manejar" },
        { k: /fiart|brezza/i, x: 85, it: "Scafo rigido, su misura per due o quattro", en: "Rigid hull, just right for two to four", es: "Casco rígido, a la medida de dos a cuatro" }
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

    // Carta illustrata con la rotta (serve storie.js). La linea si disegna quando la carta entra nello schermo.
    async function carta(box, giro, posto) {
        if (!posto && (giro === 'arcomagno' || giro === 'completo')) box.style.aspectRatio = giro === 'completo' ? '1 / 1.1' : '1'; // giri alti: la carta si allunga, le tappe restano dentro
        const g = GIRI[giro], luoghi = (posto ? [posto] : g.posti).map((p, i) => ({ id: p, lat: POSTI[p].lat, lng: POSTI[p].lng, t: i + 1 })), c = window.Storie && Storie.carta(BANCHINA, luoghi, !!posto);
        if (!c) { box.hidden = true; return; }
        const pt = distanzia(luoghi.map(p => c.punto(p.lat, p.lng)), c.punto(BANCHINA.lat, BANCHINA.lng)), m = c.punto(BANCHINA.lat, BANCHINA.lng), ys = pt.concat([m]).map(p => p[1]), alto = Math.max(...ys) - Math.min(...ys) + 260; if (posto && alto > 864) box.style.aspectRatio = `1080 / ${alto.toFixed(0)}`;
        const h = 1080 * box.clientHeight / box.clientWidth || 800;
        const y0 = Math.max(0, Math.min(1920 - h, (Math.min(...ys) + Math.max(...ys)) / 2 - h / 2));
        const palla = (p, dentro, cls) => `<g transform="translate(${p[0].toFixed(1)} ${p[1].toFixed(1)})" class="${cls}">${dentro}</g>`;
        box.innerHTML = `<svg viewBox="0 ${y0.toFixed(0)} 1080 ${h.toFixed(0)}" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><image href="storie/${c.sc}-nv.webp" width="1080" height="1920"/><path class="scia"/><path class="rotta" pathLength="1"/>
            ${palla(m, '<circle r="36"/><text dy="13">\uf13d</text>', 'molo')}${pt.map((p, i) => palla(p, posto ? '<circle r="38"/><text dy="13">\uf3c5</text>' : `<circle r="38"/><text dy="17">${i + 1}</text>`, posto ? 'tappa meta' : 'tappa')).join('')}</svg>`;
        try {
            const r = await Storie.rottaStimata(BANCHINA, luoghi, !!posto); if (!r) return;
            if (posto) { // solo andata: si taglia nel punto più vicino al posto e ci si ferma a 200 metri
                const km = x => Math.hypot((x[0] - luoghi[0].lat) * 111.03, (x[1] - luoghi[0].lng) * 85.44); let k = 0; r.punti.forEach((x, i) => { if (km(x) < km(r.punti[k]) - .001) k = i; });
                r.punti = r.punti.slice(0, k + 1); while (r.punti.length > 3 && km(r.punti[r.punti.length - 1]) < .2) r.punti.pop();
            }
            const p = r.punti.map(x => c.punto(x[0], x[1])); let d = `M${p[0].map(n => n.toFixed(1))}`; for (let i = 1; i < p.length - 1; i++) d += `Q${p[i].map(n => n.toFixed(1))} ${(p[i][0] + p[i + 1][0]) / 2} ${(p[i][1] + p[i + 1][1]) / 2}`; d += `L${p[p.length - 1].map(n => n.toFixed(1))}`;
            box.querySelectorAll('path').forEach(e => e.setAttribute('d', d));
            const viva = () => box.querySelector('svg').classList.add('viva');
            if (!('IntersectionObserver' in window)) return viva();
            const o = new IntersectionObserver(v => { if (v.some(x => x.isIntersecting)) { o.disconnect(); viva(); } }, { threshold: .35 }); o.observe(box);
        } catch (e) { /* senza rotta restano le tappe numerate */ }
    }
    // Carta di una zona: la banchina e i posti numerati, da toccare. punti: [{ lat, lng, n, nome, dati }] (dati = attributi del pulsante)
    function cartaZona(box, punti, banchina) {
        const c = punti.length && window.Storie && Storie.carta(BANCHINA, punti, true); if (!c) { box.hidden = true; return; }
        const veri = punti.map(p => c.punto(p.lat, p.lng)), m = c.punto(BANCHINA.lat, BANCHINA.lng), xs = veri.concat([m]).map(p => p[0]), ys = veri.concat([m]).map(p => p[1]), sta = (v, a, b) => Math.max(a, Math.min(b, v));
        const dx = Math.max(...xs) - Math.min(...xs), dy = Math.max(...ys) - Math.min(...ys), w = sta(Math.max(dx / .66, dy / .62), 620, 1080), h = Math.max(w * .8, dy + 270); box.style.aspectRatio = `${w.toFixed(0)} / ${h.toFixed(0)}`;
        const x0 = sta((Math.min(...xs) + Math.max(...xs)) / 2 - w / 2, 0, 1080 - w), y0 = sta((Math.min(...ys) + Math.max(...ys)) / 2 - h * .46, 0, 1920 - h), u = w / (box.clientWidth || 344), dentro = l => l.map(p => [sta(p[0], x0 + 30 * u, x0 + w - 30 * u), sta(p[1], y0 + 30 * u, y0 + h - 30 * u)]); let pt = veri; for (let k = 0; k < 6; k++) pt = dentro(distanzia(pt, m, 46 * u));
        const dove = p => `left:${((p[0] - x0) / w * 100).toFixed(1)}%;top:${((p[1] - y0) / h * 100).toFixed(1)}%`;
        box.innerHTML = `<svg viewBox="${[x0, y0, w, h].map(n => n.toFixed(0)).join(' ')}" preserveAspectRatio="none" aria-hidden="true"><image href="storie/${c.sc}-nv.webp" width="1080" height="1920"/></svg><span class="punto molo" style="${dove(m)}"><i class="fa-solid fa-anchor" aria-hidden="true"></i><b>${banchina}</b></span>${punti.map((p, i) => `<button type="button" class="punto" ${p.dati} aria-label="${p.nome}" style="${dove(pt[i])}"><i>${p.n}</i></button>`).join('')}`;
    }
    window.Giri = { GIRI, POSTI, barca, persone, prezzo, benzina, ordina, carta, cartaZona, alta: STAGIONE };
})();
