// Storie Instagram del Diario di bordo (1080x1920), disegnate sul telefono del cliente.
// Quattro storie (Sopra e sotto, Mappa, Francobolli, Capitano), quattro serie di colori, frase a scelta.
// Si adattano a quante tappe (0, 1, 2, 3, 4 o piu') e quante foto (0-4) ci sono.
// Sfondi e oggetti sono immagini pronte in /storie; qui si aggiungono solo i dati e le foto della giornata.
// Usato da diario.js, che lo carica quando si apre il diario: Storie.disegna(scelta, dati, scala) -> canvas.
(function () {
    'use strict';
    const W = 1080, H = 1920, FT = '"Big Shoulders Display", sans-serif', FB = 'Figtree, system-ui, sans-serif', TAG = '@noleggio_barche_praia';

    const PAL = {
        nv: { ink: '#0A2430', acc: '#3CD6C6', acc2: '#3CD6C6', w1: '#E4FFFB', w2: '#45CFC6', nome: '#3CD6C6', cap: '#FFFFFF', st: [['#0A2430', '#FFFFFF'], ['#3CD6C6', '#0A2430'], ['#0C6779', '#FFFFFF'], ['#B4F0EA', '#0A2430']], punto: ['#0A2430', '#3CD6C6'] },
        f: { ink: '#5B2440', acc: '#EF6F6C', acc2: '#FFC2B0', w1: '#FFF1EC', w2: '#FFB3A6', nome: '#FFC9BC', cap: '#5B2440', st: [['#EF6F6C', '#FFF6F0'], ['#F9C5B5', '#5B2440'], ['#7DB8A8', '#FFFFFF'], ['#B5688C', '#FFF6F0']], punto: ['#5B2440', '#EF6F6C'] },
        m: { ink: '#0B3A54', acc: '#FF6B2C', acc2: '#FFC64A', w1: '#EAF8FF', w2: '#9ADCF8', nome: '#FFC64A', cap: '#0B3A54', st: [['#E4572E', '#FFF6E6'], ['#F2B134', '#2A2118'], ['#3E7C6B', '#FFF6E6'], ['#1F4E79', '#FFF6E6']], punto: ['#0B3A54', '#FF6B2C'] },
        n: { ink: '#2B3335', acc: '#5E7F80', acc2: '#E9DCC6', w1: '#FFFFFF', w2: '#D5DED6', nome: '#FFFFFF', cap: '#2B3335', st: [['#2B3335', '#FFFFFF'], ['#E2C79F', '#2B3335'], ['#6F8F8E', '#FFFFFF'], ['#8C8478', '#FFFFFF']], punto: ['#5E7F80', '#E9DCC6'] }
    };
    const L = {
        it: { t1: 'La mia giornata in', t2: 'Barca', cap: 'Capitan', cap1: 'Per un giorno', cap2: 'Capitano', miglia: 'miglia', inmare: '{d} in mare', banchina: 'Banchina', ore: 'Ore {h}', altri: 'e altri {n}', barca: 'In barca', mesi: 'GEN FEB MAR APR MAG GIU LUG AGO SET OTT NOV DIC', posto: ['posto', 'posti'], loc: 'it-IT', frasi: ['L’ufficio di oggi', 'Niente ombrellone, grazie'] },
        en: { t1: 'My day on the', t2: 'Boat', cap: 'Captain', cap1: 'For one day', cap2: 'Captain', miglia: 'miles', inmare: '{d} at sea', banchina: 'Dock', ore: '{h}', altri: 'and {n} more', barca: 'On board', mesi: 'JAN FEB MAR APR MAY JUN JUL AUG SEP OCT NOV DEC', posto: ['place', 'places'], loc: 'en-GB', frasi: ['Today’s office', 'No sunbed, thanks'] },
        es: { t1: 'Mi día en', t2: 'Barco', cap: 'Capitán', cap1: 'Por un día', cap2: 'Capitán', miglia: 'millas', inmare: '{d} en el mar', banchina: 'Muelle', ore: '{h}', altri: 'y {n} más', barca: 'A bordo', mesi: 'ENE FEB MAR ABR MAY JUN JUL AGO SEP OCT NOV DIC', posto: ['lugar', 'lugares'], loc: 'es-ES', frasi: ['La oficina de hoy', 'Sin sombrilla, gracias'] }
    };
    // Tipo di posto, riconosciuto dal titolo italiano del CMS: serve per "2 grotte, 1 arco"
    const TIPI = [[/grott/i, { it: ['grotta', 'grotte'], en: ['cave', 'caves'], es: ['cueva', 'cuevas'] }], [/\barc(o|hi)\b/i, { it: ['arco', 'archi'], en: ['arch', 'arches'], es: ['arco', 'arcos'] }], [/secc[ah]/i, { it: ['secca', 'secche'], en: ['shoal', 'shoals'], es: ['bajo', 'bajos'] }], [/spiagg/i, { it: ['spiaggia', 'spiagge'], en: ['beach', 'beaches'], es: ['playa', 'playas'] }], [/\b(cala|baia)\b/i, { it: ['baia', 'baie'], en: ['bay', 'bays'], es: ['cala', 'calas'] }], [/isol/i, { it: ['isola', 'isole'], en: ['island', 'islands'], es: ['isla', 'islas'] }]];
    const PRONTI = [[/leone/i, 'leone'], [/azzurra/i, 'azzurra'], [/magno/i, 'arco']]; // posti con lo sfondo gia' preparato
    // Linea dell'acqua di "Sopra e sotto", un valore ogni 20 px
    const ONDA = [994.6, 996.3, 995.4, 992.3, 989.2, 988.1, 989.1, 990.7, 991.2, 990.4, 989.8, 990.9, 993.2, 994.5, 993.1, 989.1, 984.6, 981.3, 979.6, 978.1, 975.4, 972.1, 970.1, 971.1, 974.5, 978.3, 980.3, 980.6, 980.8, 982.1, 984.3, 985.6, 984.7, 982.2, 980.4, 981.1, 984.1, 987.4, 989.5, 990.5, 992, 994.9, 998.6, 1000.9, 1000, 996.6, 992.8, 990.3, 989.1, 987.6, 984.7, 981.1, 978.9, 979.5, 981.8];

    // ---- Immagini
    const memoria = {};
    function img(src, cross) {
        if (!src) return Promise.resolve(null);
        return memoria[src] || (memoria[src] = new Promise(ok => {
            const i = new Image(); if (cross) i.crossOrigin = 'anonymous';
            const fine = r => { clearTimeout(t); if (!r) delete memoria[src]; ok(r); }, t = setTimeout(() => fine(null), 9000);
            i.onload = () => fine(i); i.onerror = () => fine(null); i.src = src;
        }));
    }
    async function pronta(n) { const i = await img('storie/' + n + '.webp'); if (!i) throw new Error('storie/' + n); return i; }
    const chiave = l => { const p = l && PRONTI.find(x => x[0].test(l.titolo || '')); return p ? p[1] : null; };
    // Foto di un posto: dal CMS; se non arriva, quella preparata
    async function fotoPosto(l) { const k = chiave(l); return (await img(l.img, true)) || (k ? await img('storie/posto-' + k + '.webp') : null) || await pronta('posto-leone'); }

    // ---- Attrezzi di disegno
    const misura = document.createElement('canvas').getContext('2d');
    const largo = (t, fs, f) => { misura.font = f ? f + ' 100px ' + FB : '900 100px ' + FT; return misura.measureText(t).width * fs / 100; };
    const corpo = (t, w, max, f) => Math.min(max, w / Math.max(1, largo(t, 1, f)));
    const su = t => String(t).toLocaleUpperCase();
    const ombra = (c, x, y, b, col) => { const s = c._s; c.shadowOffsetX = x * s; c.shadowOffsetY = y * s; c.shadowBlur = b * s; c.shadowColor = col; };
    const via = c => { c.shadowColor = 'transparent'; c.shadowBlur = c.shadowOffsetX = c.shadowOffsetY = 0; };
    function gira(c, cx, cy, gradi, fn) { c.save(); c.translate(cx, cy); c.rotate(gradi * Math.PI / 180); fn(); c.restore(); }
    const vert = i => i.height > i.width * 1.05; // foto verticale: il soggetto di solito sta un po' sopra il centro
    function copri(c, i, x, y, w, h, px, py) { if (vert(i) && h < w * 1.2) py = .4; const s = Math.max(w / i.width, h / i.height), a = w / s, b = h / s; c.drawImage(i, (i.width - a) * (px == null ? .5 : px), (i.height - b) * (py == null ? .5 : py), a, b, x, y, w, h); }
    // y = linea di base. f = peso Figtree, altrimenti il carattere dei titoli (altezza maiuscole = 0.80 del corpo)
    function scrivi(c, t, x, y, fs, col, al, f) { c.font = f ? f + ' ' + fs + 'px ' + FB : '900 ' + fs + 'px ' + FT; c.textAlign = al || 'left'; c.textBaseline = 'alphabetic'; c.fillStyle = col; c.fillText(t, x, y); }
    function tondo(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
    function cerchio(c, x, y, r) { c.beginPath(); c.arc(x, y, r, 0, 7); }
    function sfuma(c, x0, y0, x1, y1, st) { const g = c.createLinearGradient(x0, y0, x1, y1); st.forEach(s => g.addColorStop(s[0], s[1])); return g; }
    // Spezza la frase in 1-3 righe e sceglie la divisione che viene piu' grande nel riquadro
    function righe(t, w, h, max, inter) {
        const p = su(t).split(' '), prove = []; let best = null;
        for (let m = 0; m < 1 << (p.length - 1); m++) { const r = [p[0]]; for (let i = 1; i < p.length; i++) { if (m >> (i - 1) & 1) r.push(p[i]); else r[r.length - 1] += ' ' + p[i]; } if (r.length <= 3) prove.push(r); }
        prove.forEach(r => { const pi = r.slice(1).some(x => /[À-Ü]/.test(x)) ? inter + .16 : r.slice(0, -1).some(x => /[,?]$/.test(x)) ? inter + .08 : inter, fs = Math.min(max, h / (r.length * pi), ...r.map(x => corpo(x, w, max))); if (!best || fs > best.fs + .5 || (fs > best.fs - .5 && r.length < best.r.length)) best = { r, fs, i: pi }; }); // virgole a fine riga e lettere accentate vogliono piu' aria
        return best;
    }
    const data2 = d => String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
    const ora = t => t ? data2(new Date(t * 1000)) : '';
    function dataLunga(d, l) { try { return new Date(d * 1000).toLocaleDateString(l.loc, { day: 'numeric', month: 'long', year: 'numeric' }); } catch (e) { return ''; } }
    const numero = (n, lingua) => n.toFixed(1).replace('.', lingua === 'en' ? '.' : ',');

    async function firma(c, tipo, x, y, w, col, destra, top, sh) {
        const lg = await pronta('logo-' + tipo); c.save(); if (sh) ombra(c, 0, 2, 20, 'rgba(4,20,30,.6)'); c.drawImage(lg, x, y, w, w);
        if (sh) ombra(c, 0, 2, 16, 'rgba(4,20,30,.8)'); else via(c); scrivi(c, TAG, W - destra, top + 32, 34, col, 'right', 800); c.restore();
    }
    // Il posto della giornata (sosta piu' lunga); senza soste, il piu' vicino
    const principale = d => d.luoghi.slice().sort((a, b) => (b.sec || 0) - (a.sec || 0))[0] || d.vicino || null;
    const senzaFoto = d => d.luoghi.filter(l => !d.foto.slice(0, 4).some(f => f.luogo === l.id)); // tappe visitate senza una foto del cliente
    const fotoDi = (d, l) => d.foto.find(f => f.luogo === l.id);

    // ================= 1. SOPRA E SOTTO
    async function sopra(c, d, q, k, frase, l) {
        const P = principale(d), pk = P ? chiave(P) : 'leone';
        if (pk) c.drawImage(await pronta('posto-' + pk), 0, 0, W, 1020);
        else {
            copri(c, await fotoPosto(P), 0, 0, W, 1020, .5, .4);
            c.fillStyle = sfuma(c, 0, 0, 0, 520, [[0, 'rgba(6,24,34,.55)'], [1, 'rgba(6,24,34,0)']]); c.fillRect(0, 0, W, 520);
            c.fillStyle = sfuma(c, 0, 560, 0, 1020, [[0, 'rgba(6,24,34,0)'], [.6, 'rgba(6,24,34,.5)'], [1, 'rgba(6,24,34,.35)']]); c.fillRect(0, 560, W, 460);
        }
        const onda = (dy) => ONDA.forEach((v, i) => i ? c.lineTo(i * 20, v + dy) : c.moveTo(0, v + dy));
        c.save(); c.beginPath(); onda(0); c.lineTo(W, H); c.lineTo(0, H); c.closePath(); c.clip(); c.drawImage(await pronta('acqua-' + k), 0, 960, W, 960); c.restore();
        // titolo a meta' nell'acqua
        const t2 = su(l.t2), t1 = su(l.t1), f2 = corpo(t2, 948, 460), f1 = corpo(t1, 948, 200), b1 = 1182 - .8 * f2 - 27;
        c.save(); ombra(c, 0, 6, 34, 'rgba(3,16,26,.85)'); scrivi(c, t1, 64, b1, f1, '#fff'); c.restore();
        c.save(); c.beginPath(); c.moveTo(0, 0); onda(0); c.lineTo(W, 0); c.closePath(); c.clip(); ombra(c, 0, 10, 44, 'rgba(3,18,26,.75)'); scrivi(c, t2, 58, 1182, f2, '#fff'); c.restore();
        c.save(); c.beginPath(); onda(0); c.lineTo(W, H); c.lineTo(0, H); c.closePath(); c.clip(); c.globalAlpha = .9; scrivi(c, t2, 58, 1182, f2, sfuma(c, 0, 985, 0, 1200, [[0, q.w1], [1, q.w2]])); c.restore();
        c.save(); c.beginPath(); onda(0); c.lineWidth = 6; c.strokeStyle = '#fff'; c.stroke(); c.beginPath(); onda(10); c.globalAlpha = .5; c.lineWidth = 8; c.strokeStyle = q.w2; c.stroke(); c.restore();
        // bolle: le foto del cliente, poi quelle nostre delle tappe rimaste senza (la principale e' gia' lo sfondo)
        const b = d.foto.slice(0, 4).map(f => [f.im, .5, .45]);
        for (const x of senzaFoto(d).filter(x => !P || x.id !== P.id)) if (b.length < 4) b.push([await fotoPosto(x), .5, .5]);
        const POS = { 1: [[66, 1196, 318]], 2: [[60, 1200, 306], [364, 1300, 168]], 3: [[60, 1200, 306], [362, 1222, 144], [384, 1378, 126]], 4: [[60, 1200, 306], [362, 1218, 140], [408, 1364, 116], [322, 1412, 90]] }[b.length] || [];
        POS.forEach(([x, y, s], i) => {
            const r = s / 2, cx = x + r, cy = y + r; c.save(); ombra(c, 0, 22, 44, 'rgba(2,24,24,.6)'); cerchio(c, cx, cy, r); c.fillStyle = '#0A4A50'; c.fill(); via(c); cerchio(c, cx, cy, r); c.clip(); copri(c, b[i][0], x, y, s, s, b[i][1], b[i][2]);
            const g = c.createRadialGradient(cx, cy - s * .06, r * .72, cx, cy, r); g.addColorStop(0, 'rgba(8,90,84,0)'); g.addColorStop(1, 'rgba(8,90,84,.55)'); c.fillStyle = g; c.fillRect(x, y, s, s);
            c.fillStyle = sfuma(c, 0, y, 0, y + s * .2, [[0, 'rgba(255,255,255,.35)'], [1, 'rgba(255,255,255,0)']]); c.fillRect(x, y, s, s);
            cerchio(c, cx, cy, r - 1.5); c.lineWidth = 3; c.strokeStyle = 'rgba(255,255,255,.8)'; c.stroke(); c.restore();
        });
        c.save(); c.lineWidth = 2; c.strokeStyle = 'rgba(255,255,255,.7)'; [[520, 1330, 22], [548, 1290, 14], [40, 1500, 20], [520, 1470, 16], [388, 1196, 16]].forEach(([x, y, s]) => { cerchio(c, x + s / 2, y + s / 2, s / 2); c.stroke(); }); c.restore();
        // senza bolle la tartaruga prende il centro
        const tt = await pronta('tartaruga'), tw = b.length ? 480 : 540, tx = b.length ? 796 : 560, ty = b.length ? 1344 : 1362, th = tw * tt.height / tt.width;
        gira(c, tx, ty, -12, () => { ombra(c, 0, 0, 52, 'rgba(170,240,235,.35)'); c.drawImage(tt, -tw / 2, -th / 2, tw, th); });
        c.save(); ombra(c, 0, 2, 14, 'rgba(2,28,28,.75)'); const fr = su(frase); scrivi(c, fr, 70, 1572, corpo(fr, 936, 64), '#fff');
        const n = d.luoghi.length; let nomi = n === 1 ? d.luoghi[0].nome + (d.luoghi[0].t ? ', ' + l.ore.replace('{h}', ora(d.luoghi[0].t)).toLowerCase() : '') : d.luoghi.map(x => x.nome).join(', ');
        if (n > 4) nomi = d.luoghi.slice(0, 3).map(x => x.nome).join(', ') + ' ' + l.altri.replace('{n}', n - 3);
        if (nomi) scrivi(c, nomi, 72, 1612, corpo(nomi, 936, 31, 500), '#fff', 'left', 500);
        scrivi(c, dataLunga(d.giorno, l), W - 72, 350, 32, '#fff', 'right', 700); c.restore();
        await firma(c, 'bianco', 66, 254, 150, '#fff', 72, 276, true);
    }

    // ================= 2. MAPPA
    const merc = (lat, lng) => { const M = 384 * 8192, s = Math.sin(lat * Math.PI / 180); return [((lng + 180) / 360 * M - 1709969.626) * .86, ((.5 - Math.log((1 + s) / (1 - s)) / (4 * Math.PI)) * M - 1190917.386) * .86]; };
    const PRO = { vicino: (lat, lng) => [799 + (lng - 15.7887) * 85.44 * 438.3, 881 + (39.866667 - lat) * 111.03 * 438.3], lontano: merc };
    const scalaMappa = d => d.rotta.every(p => { const [x, y] = PRO.vicino(p[0], p[1]); return x > 30 && x < 1050 && y > 570 && y < 1570; }) ? 'vicino' : 'lontano';
    function liscia(p) {
        let r = [p[0]]; p.forEach(x => { const u = r[r.length - 1]; if (Math.hypot(x[0] - u[0], x[1] - u[1]) > 7) r.push(x); });
        for (let g = 0; g < 4; g++) r = r.map((x, i) => i && i < r.length - 1 ? [(r[i - 1][0] + 2 * x[0] + r[i + 1][0]) / 4, (r[i - 1][1] + 2 * x[1] + r[i + 1][1]) / 4] : x);
        return r;
    }
    async function mappa(c, d, q, k, frase, l) {
        const sc = scalaMappa(d), lon = sc === 'lontano', pro = PRO[sc], via_ = liscia(d.rotta.map(p => pro(p[0], p[1]))), z = lon ? .74 : 1;
        c.drawImage(await pronta(sc + '-' + k), 0, 0, W, H);
        // tutto quello che non va coperto: [x, y, w, h, peso]
        const occ = [[56, 252, 150, 150, 9], [600, 262, 420, 50, 9]], dentro = (x, y, w, h, a) => Math.max(0, Math.min(x + w, a[0] + a[2]) - Math.max(x, a[0])) * Math.max(0, Math.min(y + h, a[1] + a[3]) - Math.max(y, a[1]));
        const passi = []; via_.forEach((p, i) => { if (!i) return; const o = via_[i - 1], n = Math.ceil(Math.hypot(p[0] - o[0], p[1] - o[1]) / 12); for (let j = 1; j <= n; j++) passi.push([o[0] + (p[0] - o[0]) * j / n, o[1] + (p[1] - o[1]) * j / n]); });
        const costo = (x, y, w, h, m, duro) => { let s = 0; for (const a of occ) s += dentro(x, y, w, h, a) / 900 * a[4] * (duro || 1); for (const p of passi) if (p[0] > x - m && p[0] < x + w + m && p[1] > y - m && p[1] < y + h + m) s += 3; const f = Math.max(0, 24 - x) + Math.max(0, x + w - 1056) + Math.max(0, 420 - y) + Math.max(0, y + h - 1625); return s + f * 4; };
        // miglia giganti
        const N = numero(d.miglia, d.lingua), sp = .019, fn = Math.min(418, lon ? 500 / (largo(N, 1) - sp * (N.length - 1)) : 470 / (largo(N, 1) - sp * (N.length - 1)));
        const wn = largo(N, fn) - sp * fn * (N.length - 1), bn = 1613; occ.push([26, bn - .8 * fn, wn, .8 * fn + 20, 9]);
        const numeroGrande = (dy, col) => { let x = 26; for (const ch of N) { scrivi(c, ch, x, bn + dy, fn, col); x += largo(ch, fn) - sp * fn; } };
        c.save(); ombra(c, 0, 30, 40, 'rgba(3,16,24,.65)'); numeroGrande(8, q.acc); c.restore(); numeroGrande(3, q.acc); numeroGrande(0, q.acc2);
        const dur = l.inmare.replace('{d}', d.durata);
        c.save(); ombra(c, 0, 2, 12, 'rgba(3,16,24,.9)');
        if (lon) { const y = bn - .8 * fn - 26, m = l.miglia + (d.durata ? ', ' + dur : ''); scrivi(c, m, 36, y, 36, '#fff', 'left', 800); occ.push([36, y - 34, largo(m, 36, 800), 44, 9]); }
        else { const x = 26 + wn + 14; scrivi(c, l.miglia, x, 1486, 44, '#fff', 'left', 800); if (d.durata) scrivi(c, dur, x, 1527, 31, '#fff', 'left', 700); occ.push([x, 1448, Math.max(largo(l.miglia, 44, 800), largo(dur, 31, 700)), 90, 9]); }
        c.restore();
        // titolo sulla terra, a destra
        const T = righe(frase, 402, 330, 122, .86); T.r.forEach((r, i) => scrivi(c, r, W - 64, 336 + (.845 + T.i * i) * T.fs, T.fs, q.ink, 'right')); occ.push([600, 330, 420, T.r.length * T.fs * T.i + 26, 9]);
        scrivi(c, '© OpenStreetMap', W - 64, 1611, 24, q.ink, 'right', 700); occ.push([820, 1584, 200, 34, 6]);
        // rotta
        const traccia = (w, col, tr) => { c.beginPath(); via_.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.lineWidth = w * z; c.strokeStyle = col; c.setLineDash(tr ? tr.map(v => v * z) : []); c.stroke(); };
        c.save(); c.lineJoin = 'round'; c.lineCap = 'round'; ombra(c, 0, 0, 60, '#fff'); traccia(40, 'rgba(255,255,255,.55)'); via(c); traccia(30, q.ink); traccia(17, '#fff'); c.lineCap = 'butt'; traccia(17, q.acc, [34, 20]); c.setLineDash([]);
        const B = pro(d.banchina.lat, d.banchina.lng), b0 = via_[0], ban = Math.hypot(b0[0] - B[0], b0[1] - B[1]) < 90 ? b0 : B; cerchio(c, ban[0], ban[1], 22 * z); c.fillStyle = '#fff'; c.fill(); c.lineWidth = 10 * z; c.strokeStyle = q.ink; c.stroke(); c.restore();
        // tappe: il punto della rotta piu' vicino al posto; se due numeri si toccano si allontanano
        const R = (d.luoghi.length > 5 ? 32 : 40) * (lon ? .85 : 1), tap = d.luoghi.map(x => { const p = pro(x.lat, x.lng); let m = p, md = 1e9; passi.forEach(s => { const e = Math.hypot(s[0] - p[0], s[1] - p[1]); if (e < md) { md = e; m = s; } }); return { l: x, x: m[0], y: m[1] }; });
        const fissi = tap.concat([{ x: ban[0], y: ban[1], fermo: true }]);
        for (let g = 0; g < 40; g++) for (let i = 0; i < fissi.length; i++) for (let j = i + 1; j < fissi.length; j++) { const a = fissi[i], b = fissi[j], dx = b.x - a.x || .5, dy = b.y - a.y, e = Math.hypot(dx, dy), m = (b.fermo ? R + 26 * z : 2 * R) + 6; if (e < m) { const v = (m - e) / 2 * (b.fermo ? 2 : 1); a.x -= dx / e * v; a.y -= dy / e * v; if (!b.fermo) { b.x += dx / e * v; b.y += dy / e * v; } } }
        fissi.forEach(t => occ.push([t.x - R, t.y - R, 2 * R, 2 * R, 8]));
        // etichette: la posizione piu' libera intorno al numero
        const etich = [], posa = (t, w, h, r) => { let best = null; for (let k = 0; k < 96; k++) { const g = k % 24 * Math.PI / 12, lungi = k / 24 | 0, a = Math.cos(g), b = Math.sin(g), q_ = Math.min((w / 2 + r + 8) / Math.max(.001, Math.abs(a)), (h / 2 + r + 6) / Math.max(.001, Math.abs(b))) + lungi * 14, x = t.x - w / 2 + a * q_, y = t.y - h / 2 + b * q_, v = costo(x, y, w, h, 14, 5) + lungi * 6 + Math.abs(q_ * a) * .015; if (!best || v < best.v) best = { x, y, w, h, v }; } occ.push([best.x, best.y, w, h, 8]); return best; };
        const fe = d.luoghi.length > 4 ? 25 : 29;
        tap.forEach(t => { const h = ora(t.l.t), w = largo(t.l.nome + (h ? ' ' + h : ''), fe, 800) + 32; etich.push(Object.assign(posa(t, w, fe + 18, R), { t })); });
        const wb = largo(l.banchina, 32 * (lon ? .85 : 1), 800), eb = posa({ x: ban[0], y: ban[1] }, wb, 34, 26 * z);
        // polaroid: le foto del cliente, poi quelle nostre delle tappe rimaste senza
        let ph = []; for (const f of d.foto.slice(0, 4)) { const lu = d.luoghi.find(x => x.id === f.luogo); ph.push({ im: f.im, t: lu ? lu.nome : f.t ? l.ore.replace('{h}', ora(f.t)) : l.barca, a: f.lat ? pro(f.lat, f.lng) : null }); }
        for (const x of senzaFoto(d)) if (ph.length < 4) ph.push({ im: await fotoPosto(x), t: x.nome, a: pro(x.lat, x.lng) });
        const lati = { 1: [430, 380, 330, 280], 2: [320, 280, 240], 3: [270, 236, 200], 4: [236, 208, 180] }[ph.length] || [], giri = [-7, 6, 4, 7], fatte = [];
        ph.forEach((p, i) => {
            let best = null; lati.forEach((s, g) => { const w = s + 40, h = s * (vert(p.im) ? 1.25 : 1) + 88, a = p.a || [330, 1000]; for (let x = 22; x + w <= 1062; x += 20) for (let y = 480; y + h <= 1640; y += 20) { const v = costo(x, y, w, h, 12) + Math.hypot(x + w / 2 - a[0], y + h / 2 - a[1]) * .02 + g * 5; if (!best || v < best.v) best = { x: x + 6, y: y + 10, s, v, w, h }; } });
            occ.push([best.x - 6, best.y - 10, best.w, best.h, 5]); fatte.push(Object.assign(best, p, { r: giri[i] }));
        });
        fatte.forEach(p => gira(c, p.x + p.s / 2 + 14, p.y + p.s * (vert(p.im) ? 1.25 : 1) / 2 + 36, p.r, () => {
            const sh = p.s * (vert(p.im) ? 1.25 : 1), w = p.s + 28, fs = Math.max(27, Math.round(p.s / 8.4)), h = sh + 28 + fs + 20, x = -w / 2, y = -h / 2; ombra(c, 0, 20, 36, 'rgba(4,20,30,.5)'); c.fillStyle = '#fff'; c.fillRect(x, y, w, h); via(c);
            copri(c, p.im, x + 14, y + 14, p.s, sh, .5, .5); const t = su(p.t); scrivi(c, t, x + 14, y + sh + 28 + fs * .92, corpo(t, p.s, fs), '#0A2430');
            c.save(); c.translate(0, y - 1); c.rotate(-.052); c.globalAlpha = .88; c.fillStyle = q.acc; c.fillRect(-56, -19, 112, 38); c.restore();
        }));
        c.save(); ombra(c, 0, 1, 10, 'rgba(255,255,255,.7)'); scrivi(c, l.banchina, eb.x, eb.y + 27, 32 * (lon ? .85 : 1), q.ink, 'left', 800); c.restore();
        tap.forEach((t, i) => { cerchio(c, t.x, t.y, R); c.fillStyle = q.ink; c.fill(); cerchio(c, t.x, t.y, R * .825); c.fillStyle = '#fff'; c.fill(); scrivi(c, String(i + 1), t.x, t.y + R * .5, R * 1.25, q.ink, 'center'); });
        etich.forEach(e => gira(c, e.x + e.w / 2, e.y + e.h / 2, -2, () => { ombra(c, 0, 8, 16, 'rgba(4,20,30,.4)'); c.fillStyle = q.ink; c.fillRect(-e.w / 2, -e.h / 2, e.w, e.h); via(c); scrivi(c, e.t.l.nome, -e.w / 2 + 16, fe * .34, fe, '#fff', 'left', 800); if (e.t.l.t) scrivi(c, ora(e.t.l.t), e.w / 2 - 16, fe * .34, fe, q.acc2, 'right', 800); }));
        await firma(c, 'bianco', 56, 252, 150, q.ink, 64, 270, false);
    }

    // ================= 3. FRANCOBOLLI
    function dentelli(c, x, y, w, h, r, p) {
        const nx = Math.round(w / p), ny = Math.round(h / p), px = w / nx, py = h / ny; c.beginPath(); c.moveTo(x, y);
        for (let i = 0; i < nx; i++) c.arc(x + (i + .5) * px, y, r, Math.PI, 0, true); c.lineTo(x + w, y);
        for (let i = 0; i < ny; i++) c.arc(x + w, y + (i + .5) * py, r, -Math.PI / 2, Math.PI / 2, true); c.lineTo(x + w, y + h);
        for (let i = 0; i < nx; i++) c.arc(x + w - (i + .5) * px, y + h, r, 0, Math.PI, true); c.lineTo(x, y + h);
        for (let i = 0; i < ny; i++) c.arc(x, y + h - (i + .5) * py, r, Math.PI / 2, -Math.PI / 2, true); c.closePath();
    }
    function bollo(c, x, y, w, h, giro, grande, fn) {
        gira(c, x + w / 2, y + h / 2, giro, () => { const m = grande ? 28 : 18; ombra(c, 0, 18, 44, 'rgba(40,35,20,.45)'); dentelli(c, -w / 2, -h / 2, w, h, grande ? 11 : 8, grande ? 33 : 23); c.fillStyle = '#FFFDF6'; c.fill(); via(c); c.beginPath(); c.rect(-w / 2 + m, -h / 2 + m, w - 2 * m, h - 2 * m); c.clip(); fn(-w / 2 + m, -h / 2 + m, w - 2 * m, h - 2 * m); });
    }
    function arcoTesto(c, t, r, fs, sotto, sp) {
        c.font = '900 ' + fs + 'px ' + FT; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; const lw = [...t].map(x => c.measureText(x).width + sp), tot = lw.reduce((a, b) => a + b, 0); let a = -tot / 2 / r;
        [...t].forEach((x, i) => { const m = (a + lw[i] / 2 / r) * (sotto ? -1 : 1); c.save(); c.rotate(m); c.fillText(x, 0, sotto ? r : -r); c.restore(); a += lw[i] / r; });
    }
    function timbro(c, x, y, g, l) {
        const s = c._s * .896, o = document.createElement('canvas'); o.width = Math.ceil(440 * s); o.height = Math.ceil(230 * s); const t = o.getContext('2d'), gg = new Date(g * 1000); t.scale(s, s); t.fillStyle = t.strokeStyle = '#1D2430';
        t.save(); t.translate(115, 115); cerchio(t, 0, 0, 105); t.lineWidth = 6; t.stroke(); cerchio(t, 0, 0, 66); t.lineWidth = 3.5; t.stroke(); arcoTesto(t, 'PRAIA A MARE', 76, 26, false, 2); arcoTesto(t, 'NAUTICOVI', 93, 26, true, 2);
        scrivi(t, gg.getDate() + ' ' + l.mesi.split(' ')[gg.getMonth()], 0, 3, 50, '#1D2430', 'center'); scrivi(t, String(gg.getFullYear()), 0, 35, 32, '#1D2430', 'center'); t.restore();
        t.lineWidth = 6; for (let i = 0; i < 4; i++) { t.beginPath(); for (let u = 0; u <= 176; u += 4) { const yy = 78 + i * 26 - 8 * Math.sin(u / 44 * Math.PI); u ? t.lineTo(250 + u, yy) : t.moveTo(250, yy); } t.stroke(); }
        let z = 7; const cas = () => (z = z * 16807 % 2147483647) / 2147483647; t.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 420; i++) { t.globalAlpha = .25 + .6 * cas(); cerchio(t, cas() * 440, cas() * 230, .6 + 2.4 * cas() * cas()); t.fill(); } // inchiostro consumato
        gira(c, x + 197, y + 103, 5, () => { c.globalCompositeOperation = 'multiply'; c.globalAlpha = .84; c.drawImage(o, -197, -103, 394, 206); });
    }
    function riassunto(d, l) {
        const n = d.luoghi.length, conta = new Map(); let tutti = true; d.luoghi.forEach(x => { const t = TIPI.find(y => y[0].test(x.titolo || '')); if (t) conta.set(t, (conta.get(t) || 0) + 1); else tutti = false; });
        const p = !n ? [] : tutti && conta.size < 4 ? [...conta].map(([t, k]) => k + ' ' + t[1][d.lingua][k > 1 ? 1 : 0]) : [n + ' ' + l.posto[n > 1 ? 1 : 0]];
        if (d.miglia >= .1) p.push((d.stima ? '~' : '') + numero(d.miglia, d.lingua) + ' ' + l.miglia); return p.join(', ') || 'Praia a Mare';
    }
    async function francobolli(c, d, q, k, frase, l) {
        c.drawImage(await pronta('busta-' + k), 0, 0, W, H);
        const P = principale(d), pk = P ? chiave(P) : 'leone', piccoli = [];
        for (const x of d.luoghi.filter(x => !P || x.id !== P.id)) { const f = fotoDi(d, x); piccoli.push({ im: f ? f.im : await fotoPosto(x), t: ora(x.t), n: x.nome, o: x.t, f }); if (piccoli.length === 4) break; }
        for (const f of d.foto) if (piccoli.length < 3 && !piccoli.some(p => p.f === f)) { const lu = d.luoghi.find(x => x.id === f.luogo); piccoli.push({ im: f.im, t: ora(f.t), n: lu ? lu.nome : l.barca, o: f.t, f }); }
        piccoli.sort((a, b) => (a.o || Infinity) - (b.o || Infinity) || 0);
        const n = piccoli.length, solo = !n, G = solo ? [92, 404, 896, 1096, -3] : [84, 392, 1100, 800, -3.5], im = pk === 'leone' ? await pronta('leone-cielo') : pk ? await pronta('posto-' + pk) : await fotoPosto(P);
        bollo(c, ...G, true, (x, y, w, h) => {
            copri(c, im, x, y, w, h, .5, pk === 'leone' ? .74 : .5); c.fillStyle = sfuma(c, 0, y, 0, y + 420, [[0, 'rgba(6,40,70,.42)'], [1, 'rgba(6,40,70,0)']]); c.fillRect(x, y, w, 420);
            const T = righe(frase, 600, 400, 176, .84); c.save(); ombra(c, 0, 5, 30, 'rgba(6,40,70,.55)'); T.r.forEach((r, i) => scrivi(c, r, x + 30, y + 30 + (.82 + T.i * i) * T.fs, T.fs, '#fff')); c.restore();
            if (P && d.luoghi.length) { const o = ora(P.t), wo = Math.max(largo(o, 108), largo(P.nome, 33, 800)) + 44, dx = x + w - (solo ? 0 : 92), ho = o ? 154 : 64; c.fillStyle = q.st[0][0]; c.fillRect(dx - wo, y + h - ho, wo + (solo ? 0 : 0), ho); if (o) scrivi(c, o, dx - 22, y + h - 58, 108, q.st[0][1], 'right'); scrivi(c, P.nome, dx - 22, y + h - 19, 33, q.st[0][1], 'right', 800); }
        });
        const POS = { 1: [[66, 1050, 540, 450, -5]], 2: [[52, 1056, 450, 440, -6], [530, 1142, 450, 390, 4]], 3: [[34, 1060, 380, 384, -7], [376, 1094, 400, 420, 3], [716, 1140, 336, 384, -4]], 4: [[28, 1086, 282, 350, -6], [284, 1120, 282, 354, 4], [540, 1092, 278, 352, -3], [786, 1136, 270, 350, 5]] }[n] || [], COL = [1, 3, 2, 0];
        piccoli.forEach((p, i) => bollo(c, ...POS[i], false, (x, y, w, h) => {
            const [bg, ink] = q.st[COL[i]], fo = w < 270 ? 62 : 74, ph = h - fo - 44; c.fillStyle = bg; c.fillRect(x, y, w, h); copri(c, p.im, x + 12, y + 12, w - 24, ph, .5, .5);
            if (p.t) scrivi(c, p.t, x + 14, y + h - 41, fo, ink); scrivi(c, p.n, x + 15, y + h - 11, corpo(p.n, w - 28, 27, 800), ink, 'left', 800);
        }));
        timbro(c, 676, 380, d.giorno, l);
        const r = su(riassunto(d, l)); scrivi(c, r, 84, 1613, corpo(r, 900, 60), q.ink);
        await firma(c, 'blu', 70, 250, 140, q.ink, 78, 282, false);
    }

    // ================= 4. CAPITANO
    async function oblo(c, x, y, s, giro, l, im, q, k) {
        const an = await pronta('oblo'), z = s / 320;
        gira(c, x + s / 2, y + s * .547, giro, () => {
            c.scale(z, z); c.translate(-160, -175); c._s *= z; ombra(c, 0, 14, 32, 'rgba(20,14,0,.42)'); c.drawImage(an, 0, 0, 320, 320); via(c);
            c.save(); cerchio(c, 160, 160, 111); c.clip(); copri(c, im, 49, 49, 222, 222, .5, .5); c.fillStyle = sfuma(c, 70, 60, 200, 210, [[0, 'rgba(255,255,255,.42)'], [.4, 'rgba(255,255,255,.3)'], [.75, 'rgba(255,255,255,0)']]); c.fillRect(49, 49, 222, 222);
            const g = c.createRadialGradient(160, 170, 88, 160, 160, 112); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.55)'); c.fillStyle = g; c.fillRect(49, 49, 222, 222); c.restore();
            ombra(c, 0, 4, 8, 'rgba(0,0,0,.35)'); tondo(c, 14, 262, 292, 58, 9); c.fillStyle = q.ink; c.fill(); via(c); const n = su(l.nome), fs = corpo(n, 268, 41); scrivi(c, n, 160, 291 + fs * .4, fs, '#fff', 'center');
            const o = ora(l.t); if (o) { tondo(c, 106, 318, 108, 40, 7); c.fillStyle = q.acc2; c.fill(); scrivi(c, o, 160, 351.5, 34, q.ink, 'center'); }
            c._s /= z;
        });
    }
    async function capitano(c, d, q, k, frase, l) {
        c.drawImage(await pronta('capitano-' + k), 0, 0, W, H);
        const lu = d.luoghi.slice(0, 4), n = lu.length, f0 = d.foto.find(f => !f.luogo) || d.foto[0], P = principale(d);
        const a = su(d.nome ? l.cap : l.cap1), b = su(d.nome || l.cap2), fa = corpo(a, 660, 218), fb = corpo(b, 930, 430), giu = Math.max(0, 340 - .8 * fb) * .62;
        gira(c, 394, 490 + giu, -3, () => { ombra(c, 0, 4, 24, 'rgba(4,30,50,.75)'); scrivi(c, a, -330, .4 * fa - 4, fa, '#fff'); });
        const solo = n === 1 && !f0; // una tappa e nessuna foto: un solo oblo' grande al centro
        if (!solo) {
            const im = f0 ? f0.im : P ? await fotoPosto(P) : await pronta('posto-leone');
            gira(c, 540, 1071, 2.5, () => { ombra(c, 0, 26, 50, 'rgba(50,30,0,.45)'); c.fillStyle = '#fff'; c.fillRect(-422, -235, 844, 470); via(c); copri(c, im, -404, -217, 808, 434, .5, .42); });
        }
        const yb = 579 + giu + .8 * fb;
        gira(c, 535, yb - .4 * fb, -3, () => { c.save(); ombra(c, 0, 15, 40, 'rgba(4,20,30,.5)'); scrivi(c, b, -465, .4 * fb + 11, fb, q.ink); c.restore(); [7, 3].forEach(v => scrivi(c, b, -465, .4 * fb + v, fb, q.ink)); scrivi(c, b, -465, .4 * fb, fb, q.nome); });
        const POS = solo ? [[280, 868, 520, 0]] : { 1: [[598, 990, 410, 5]], 2: [[124, 1048, 360, -5], [596, 1048, 360, 5]], 3: [[28, 1088, 320, -5], [380, 1106, 320, 2], [732, 1084, 320, 5]], 4: [[14, 1128, 262, -5], [277, 1156, 262, 2], [540, 1128, 262, -2], [804, 1154, 262, 5]] }[n] || [];
        for (let i = 0; i < n; i++) { const f = d.foto.length > 1 || n > 1 ? d.foto.find(x => x.luogo === lu[i].id && (x !== f0 || d.foto.length === 1 && n > 1)) : null; await oblo(c, ...POS[i], lu[i], f ? f.im : await fotoPosto(lu[i]), q, k); }
        const t = su(frase), fs = corpo(t, 936, 122); scrivi(c, t, 540, 1508 + (96 - .8 * fs) / 2 + .8 * fs, fs, q.cap, 'center');
        // grado: un gallone per tappa, da 1 a 4
        gira(c, 942, 414, 8, () => { ombra(c, 0, 12, 22, 'rgba(4,20,30,.4)'); cerchio(c, 0, 0, 78); c.fillStyle = '#fff'; c.fill(); via(c); cerchio(c, 0, 0, 70); c.fillStyle = q.ink; c.fill(); const g = Math.max(1, Math.min(4, d.luoghi.length)); c.translate(0, -1); c.scale(.92, .92); for (let i = 0; i < 4; i++) { const y = i * 24 - 54; c.beginPath(); c.moveTo(-46, y); c.lineTo(0, y + 22); c.lineTo(46, y); c.lineTo(46, y + 14); c.lineTo(0, y + 36); c.lineTo(-46, y + 14); c.closePath(); c.fillStyle = i >= 4 - g ? q.acc2 : 'rgba(255,255,255,.27)'; c.fill(); } });
        await firma(c, 'bianco', 62, 250, 140, '#fff', 72, 276, true);
    }

    const TIPO = { sopra, mappa, francobolli, capitano };
    let caratteri = null;
    // dati: { lingua, nome, giorno (s), luoghi [{id,titolo,nome,lat,lng,t,sec,img}], vicino, rotta [[lat,lng]], banchina, miglia, durata, foto [{im,t,lat,lng,luogo}] }
    async function disegna(s, d, scala) {
        caratteri = caratteri || Promise.all(['900 100px "Big Shoulders Display"', '500 40px Figtree', '700 40px Figtree', '800 40px Figtree'].map(f => document.fonts.load(f))).catch(() => {});
        await caratteri;
        const k = scala || 1, o = document.createElement('canvas'); o.width = Math.round(W * k); o.height = Math.round(H * k);
        const c = o.getContext('2d'); c._s = k; c.scale(k, k); c.imageSmoothingQuality = 'high';
        const l = L[d.lingua] || L.it, p = PAL[s.pal] ? s.pal : 'nv';
        await TIPO[s.tipo](c, d, PAL[p], p, l.frasi[s.frase] || l.frasi[0], l);
        return o;
    }
    window.Storie = {
        disegna, PAL, frasi: x => (L[x] || L.it).frasi,
        tipi: d => ['sopra', 'mappa', 'francobolli', 'capitano'].filter(t => t !== 'mappa' || (!d.stima && d.rotta.length > 5 && d.miglia >= .2)) // senza percorso niente mappa
    };
})();
