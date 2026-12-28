// Home: navigatore simulato dentro il telefono. Costa, isola e fascia di sicurezza sono quelle vere (stessa carta delle storie:
// 1 unita' = 1/438,3 km); la barca va dalla banchina alla Grotta del Leone e alla Grotta Azzurra restando a 200 m dalla costa.
// Colori, comandi e frasi sono quelli di guest.html: se cambiano li', aggiornare anche qui.
(function () {
    'use strict';
    const box = document.querySelector('[data-navigatore]'), tela = box && box.querySelector('canvas'), c = tela && tela.getContext('2d');
    if (!c) return;
    const CARTA = {costa: [[602,-600],[601,158],[606,168],[611,190],[608,226],[615,240],[614,296],[617,313],[608,326],[607,343],[597,353],[593,362],[593,371],[597,379],[602,402],[599,426],[581,456],[573,475],[566,483],[562,498],[551,514],[555,528],[557,565],[564,570],[580,566],[599,566],[612,571],[647,601],[659,622],[662,646],[668,653],[676,656],[721,656],[739,661],[748,666],[765,686],[768,693],[768,702],[764,710],[764,717],[769,726],[768,738],[770,741],[780,744],[786,751],[788,763],[801,796],[802,832],[846,891],[879,952],[889,981],[893,1010],[906,1046],[909,1062],[912,1099],[915,1110],[915,1129],[919,1139],[920,1177],[917,1186],[911,1193],[887,1202],[878,1211],[865,1218],[849,1235],[845,1245],[846,1258],[860,1274],[870,1305],[870,1318],[863,1333],[868,1373],[880,1391],[880,1413],[895,1422],[896,1430],[892,1443],[884,1449],[869,1450],[858,1445],[850,1445],[840,1450],[826,1473],[826,1481],[830,1492],[845,1501],[853,1512],[853,1536],[849,1548],[851,1567],[842,1582],[845,1600],[838,1612],[838,1663],[823,1676],[818,1689],[810,1699],[805,1716],[758,1764],[738,1767],[730,1774],[715,1778],[696,1790],[687,1790],[681,1787],[672,1770],[659,1769],[651,1764],[643,1736],[643,1715],[640,1705],[633,1696],[627,1694],[620,1696],[611,1703],[585,1706],[572,1715],[570,1731],[578,1747],[577,1756],[573,1760],[565,1761],[551,1756],[547,1751],[545,1739],[541,1735],[532,1735],[502,1746],[486,1743],[464,1746],[453,1755],[451,1769],[447,1775],[439,1776],[429,1773],[421,1777],[414,1797],[415,1805],[420,1810],[432,1812],[436,1820],[425,1840],[397,1864],[393,1877],[367,1903],[359,1915],[358,2519],[1679,2519],[1679,-600]],costaF: [[537,-600],[536,163],[545,196],[543,231],[550,259],[550,290],[545,313],[533,332],[528,357],[534,404],[491,484],[486,523],[498,597],[510,613],[529,628],[559,635],[583,633],[597,649],[603,678],[615,694],[638,713],[671,721],[700,723],[708,768],[728,792],[737,815],[742,862],[786,921],[822,989],[834,1044],[844,1070],[853,1145],[819,1170],[801,1189],[786,1211],[780,1240],[785,1285],[802,1310],[798,1350],[806,1393],[788,1408],[766,1443],[761,1486],[768,1518],[785,1542],[773,1607],[773,1633],[750,1669],[746,1682],[724,1704],[708,1707],[700,1675],[679,1648],[661,1635],[621,1629],[555,1646],[521,1672],[495,1679],[470,1678],[434,1686],[402,1713],[393,1715],[377,1727],[361,1747],[349,1792],[351,1816],[299,1885],[293,1914],[293,2519],[1679,2519],[1679,-600]],dino: [[56,588],[59,605],[56,641],[70,645],[88,659],[98,662],[130,658],[151,646],[168,645],[187,640],[216,646],[233,646],[242,643],[259,632],[284,637],[320,630],[334,630],[368,614],[401,607],[422,609],[439,617],[445,623],[447,637],[444,649],[447,655],[453,655],[476,643],[480,643],[489,651],[496,646],[492,640],[480,639],[476,631],[476,610],[483,592],[483,571],[486,559],[486,517],[483,510],[457,485],[452,470],[444,457],[437,454],[428,463],[424,464],[405,457],[392,456],[371,458],[355,455],[337,458],[320,457],[313,452],[308,440],[295,438],[290,433],[287,425],[281,421],[265,422],[258,425],[253,436],[237,448],[198,445],[181,449],[173,454],[153,453],[144,457],[139,465],[116,485],[107,508],[89,529],[91,557],[89,567],[82,574],[59,584]],dinoF: [[-4,558],[-9,583],[-7,618],[-10,629],[-4,671],[8,687],[28,703],[40,705],[60,720],[93,727],[160,718],[189,706],[211,711],[238,711],[274,701],[289,702],[369,689],[384,681],[398,700],[417,715],[442,720],[496,716],[521,711],[539,698],[556,676],[561,651],[556,614],[547,602],[551,512],[546,487],[531,464],[516,450],[492,411],[469,394],[444,389],[416,393],[351,390],[315,363],[286,356],[235,362],[209,380],[187,381],[114,397],[98,409],[56,455],[49,474],[28,501],[23,529],[9,540]],scoglio: [[826,1354],[804,1352],[789,1359],[779,1373],[779,1381],[783,1388],[789,1393],[800,1394],[821,1382],[831,1370],[831,1359]]};
    const KM = 438.3, NODI = 10, LW = 390, LH = 800, CX = 150, CY = 505, ZOOM = .98, INCL = .82, FUOCO = 760, SENO = Math.sin(INCL), COSENO = Math.cos(INCL);
    const T = {
        it: { leone: 'Grotta del Leone', azzurra: 'Grotta Azzurra', arco: 'Arco Magno', dritto: 'Dritto così', destra: 'Gira a destra', sinistra: 'Gira a sinistra', vicino: 'Quasi arrivato', arrivo: 'Ancora qui, poi a nuoto', nodi: 'nodi', fine: 'Fine', rientro: 'Rientro', rotta: 'ROTTA', v: ',' },
        en: { leone: 'Lion\'s Cave', azzurra: 'Blue Grotto', arco: 'Arco Magno', dritto: 'Keep straight', destra: 'Turn right', sinistra: 'Turn left', vicino: 'Almost there', arrivo: 'Anchor here, then swim', nodi: 'kn', fine: 'End', rientro: 'Return', rotta: 'ROUTE', v: '.' },
        es: { leone: 'Gruta del León', azzurra: 'Gruta Azul', arco: 'Arco Magno', dritto: 'Sigue recto', destra: 'Gira a la derecha', sinistra: 'Gira a la izquierda', vicino: 'Casi has llegado', arrivo: 'Ancla aquí y ve a nado', nodi: 'nudos', fine: 'Fin', rientro: 'Volver', rotta: 'RUTA', v: ',' }
    };
    const testi = () => T[document.documentElement.lang] || T.it, $ = k => box.querySelector('[data-n="' + k + '"]');
    // Tappe: rotta in mare, punto di sosta (fine della rotta) e grotta, che si raggiunge a nuoto (tratteggio)
    const TRATTE = [
        { id: 'leone', via: [[796, 884], [735, 888], [672, 868], [618, 815], [560, 766], [470, 750]], posto: [470, 640], sec: 9 },
        { id: 'azzurra', via: [[470, 750], [400, 758], [310, 760], [225, 754], [150, 744]], posto: [146, 640], sec: 8 }
    ], SOSTA = 2.6, PIN = { leone: [470, 640], azzurra: [146, 640], arco: [885, 1439] }, foto = {};
    // curva morbida fra i punti, a passo costante
    TRATTE.forEach(t => {
        const p = t.via, q = [];
        for (let i = 0; i < p.length - 1; i++) { const a = p[i - 1] || p[i], b = p[i], d = p[i + 1], e = p[i + 2] || d; for (let k = 0; k < 24; k++) { const s = k / 24, f = j => .5 * (2 * b[j] + (d[j] - a[j]) * s + (2 * a[j] - 5 * b[j] + 4 * d[j] - e[j]) * s * s + (3 * b[j] - a[j] - 3 * d[j] + e[j]) * s * s * s); q.push([f(0), f(1)]); } }
        q.push(p[p.length - 1]); t.p = q; t.l = [0]; for (let i = 1; i < q.length; i++) t.l.push(t.l[i - 1] + Math.hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1])); t.tot = t.l[t.l.length - 1];
    });
    const DURATA = TRATTE.reduce((s, t) => s + t.sec + SOSTA, 0);
    const lungo = (t, s) => { s = Math.max(0, Math.min(t.tot, s)); let i = 1; while (i < t.l.length - 1 && t.l[i] < s) i++; const f = (s - t.l[i - 1]) / (t.l[i] - t.l[i - 1] || 1), a = t.p[i - 1], b = t.p[i]; return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, i]; };
    const verso = (a, b) => Math.atan2(b[0] - a[0], a[1] - b[1]), diff = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));
    // direzione della barca: media su un tratto, cosi' la carta gira senza scatti
    const rottaBarca = (t, s) => verso(lungo(t, Math.min(s, t.tot - 40) - 25), lungo(t, Math.min(s, t.tot - 40) + 40));

    let W = 0, H = 0, K = 1, vista = { x: 0, y: 0, r: 0 };
    function misura() { const w = tela.clientWidth, h = tela.clientHeight, d = Math.min(2, window.devicePixelRatio || 1); if (!w) return false; W = Math.round(w * d); H = Math.round(h * d); if (tela.width !== W || tela.height !== H) { tela.width = W; tela.height = H; } K = W / LW; return true; }
    // dal mare allo schermo: ruota con la prua in alto, poi inclina (3D)
    const ruota = p => { const dx = (p[0] - vista.x) * ZOOM, dy = (p[1] - vista.y) * ZOOM, a = Math.cos(vista.r), b = Math.sin(vista.r); return [dx * a + dy * b, dx * b - dy * a]; };
    const LIMITE = -FUOCO / SENO * .72, inclina = p => { const s = FUOCO / (FUOCO + p[1] * SENO); return [CX + p[0] * s, CY - p[1] * COSENO * s, s]; };
    function poligono(pt) { // taglia cio' che sta dietro all'occhio
        const r = pt.map(ruota); c.beginPath(); let n = 0;
        const metti = p => { const q = inclina(p); n++ ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]); };
        r.forEach((p, i) => { const o = r[(i || r.length) - 1], din = p[1] > LIMITE, pri = o[1] > LIMITE; if (din !== pri) { const f = (LIMITE - o[1]) / (p[1] - o[1]); metti([o[0] + (p[0] - o[0]) * f, LIMITE]); } if (din) metti(p); });
        c.closePath();
    }
    const linea = pt => { c.beginPath(); let su = false; pt.map(ruota).forEach(p => { if (p[1] < LIMITE) { su = false; return; } const q = inclina(p); su ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]); su = true; }); };
    const etichetta = (t, x, y) => { c.font = '700 17px Figtree, sans-serif'; const w = c.measureText(t).width + 20; c.fillStyle = 'rgba(10,36,48,.92)'; c.beginPath(); c.roundRect ? c.roundRect(x - w / 2, y, w, 27, 14) : c.rect(x - w / 2, y, w, 27); c.fill(); c.fillStyle = '#fff'; c.textAlign = 'center'; c.fillText(t, x, y + 19); };

    let ultimo = '';
    function disegna(sec) {
        if (!W && !misura()) return;
        let n = 0, r = sec % DURATA; while (r >= TRATTE[n].sec + SOSTA) r -= TRATTE[n++].sec + SOSTA;
        const t = TRATTE[n], L = testi(), u = Math.min(1, r / t.sec), e = u < .12 ? u * u / .24 : u > .88 ? .94 - (1 - u) * (1 - u) / .24 : u - .06, s = e / .94 * t.tot * (u >= 1 ? 0 : 1) + (u >= 1 ? t.tot : 0), b = lungo(t, s);
        // alla ripartenza la carta gira verso la nuova meta
        let dir = rottaBarca(t, s); if (n && r < 1) dir = rottaBarca(TRATTE[n - 1], TRATTE[n - 1].tot) + diff(dir, rottaBarca(TRATTE[n - 1], TRATTE[n - 1].tot)) * r;
        vista = { x: b[0], y: b[1], r: dir };
        c.setTransform(K, 0, 0, K, 0, 0); c.fillStyle = '#A9E3E8'; c.fillRect(0, 0, LW, LH); c.lineJoin = c.lineCap = 'round';
        const riempi = (k, col, bordo, w) => { poligono(CARTA[k]); c.fillStyle = col; c.fill(); if (bordo) { c.strokeStyle = bordo; c.lineWidth = w; c.stroke(); } };
        riempi('costaF', '#FFD7AE', '#F08A24', 2); riempi('dinoF', '#FFB4BC', '#E11D48', 2);
        riempi('costa', '#F3EFE6', '#D9D2C2', 1.5); riempi('dino', '#F3EFE6', '#D9D2C2', 1.5); riempi('scoglio', '#F3EFE6');
        // rotta che resta da fare e ultimo tratto a nuoto
        const resto = [[b[0], b[1]], ...t.p.slice(b[2])]; linea(resto); c.strokeStyle = '#0A2430'; c.lineWidth = 13; c.stroke(); c.strokeStyle = '#3CD6C6'; c.lineWidth = 7.5; c.stroke();
        linea([t.p[t.p.length - 1], t.posto]); c.setLineDash([3, 9]); c.lineWidth = 4; c.strokeStyle = '#0A2430'; c.stroke(); c.setLineDash([]);
        // posti, dal piu' lontano
        Object.keys(PIN).map(k => ({ k, p: ruota(PIN[k]) })).filter(x => x.p[1] > LIMITE).sort((a, z) => z.p[1] - a.p[1]).forEach(({ k, p }) => {
            const q = inclina(p), qui = k === t.id, R = (qui ? 33 : 25) * Math.max(.72, Math.min(1.1, q[2])); if (q[1] < 150 || q[1] > LH || q[0] < -60 || q[0] > LW + 60) return;
            c.save(); c.shadowColor = 'rgba(5,24,32,.45)'; c.shadowBlur = 12 * K; c.shadowOffsetY = 5 * K; c.beginPath(); c.arc(q[0], q[1], R + 4, 0, 7); c.fillStyle = qui ? '#3CD6C6' : '#fff'; c.fill(); c.restore();
            c.save(); c.beginPath(); c.arc(q[0], q[1], R, 0, 7); c.clip(); const i = foto[k]; if (i && i.naturalWidth) c.drawImage(i, q[0] - R, q[1] - R, 2 * R, 2 * R); else { c.fillStyle = '#0C6779'; c.fill(); } c.restore();
            etichetta(L[k], q[0], q[1] + R + 8);
        });
        // barca, con il cono della prua
        c.save(); c.translate(CX, CY); c.scale(1.35, 1.35); c.fillStyle = 'rgba(60,214,198,.38)'; c.beginPath(); c.moveTo(0, -58); c.lineTo(20, -18); c.lineTo(-20, -18); c.fill();
        c.translate(-17, -24); c.save(); c.shadowColor = 'rgba(5,24,32,.5)'; c.shadowBlur = 10 * K; c.shadowOffsetY = 4 * K; const via = new Path2D('M17 2C11 10 6 20 6 32C6 40 9 45 17 45C25 45 28 40 28 32C28 20 23 10 17 2Z'); c.fillStyle = '#3CD6C6'; c.fill(via); c.restore(); c.strokeStyle = '#fff'; c.lineWidth = 3; c.stroke(via); c.fillStyle = '#0A2430'; c.fill(new Path2D('M11 30C11 26 13 23 17 23C21 23 23 26 23 30V35H11Z')); c.fill(new Path2D('M17 9L20.5 17H13.5Z')); c.restore();
        // riquadro in alto: metri, minuti e indicazione come nel navigatore vero
        const m = (t.tot - s) / KM * 1000, arrivato = m < 6, ang = arrivato ? 0 : diff(verso(b, lungo(t, s + 70)), dir) * 180 / Math.PI, fermo = u < .05 || u > .97, v = NODI + Math.sin(sec * 1.7) * .3, dist = m > 1000 ? (m / 1000).toFixed(1).replace('.', L.v) : String(Math.round(m / 10) * 10);
        const msg = arrivato ? L.arrivo : (m <= 200 ? L.vicino : Math.abs(ang) <= 8 ? L.dritto : ang > 0 ? L.destra : L.sinistra) + (fermo ? '' : ' · ' + v.toFixed(0) + ' ' + L.nodi);
        const firma = [t.id, dist, msg, L.v, L.fine].join('|');
        if (firma !== ultimo) {
            ultimo = firma; $('meta').textContent = L[t.id]; $('dist').textContent = dist; $('u').textContent = m > 1000 ? 'km' : 'm'; $('eta').textContent = arrivato ? '0' : String(Math.max(1, Math.round(m / (NODI * .5144) / 60)));
            $('msg').textContent = msg; $('fine').textContent = L.fine; $('rientro').textContent = L.rientro; $('rotta').textContent = L.rotta; $('freccia').className = 'fa-solid ' + (arrivato ? 'fa-flag-checkered' : 'fa-arrow-up');
        }
        $('freccia').style.transform = arrivato ? '' : 'rotate(' + ang.toFixed(1) + 'deg)';
        // dissolvenza quando il giro ricomincia
        const g = sec % DURATA, velo = Math.max(0, g > DURATA - .45 ? (g - DURATA + .45) / .45 : g < .45 && sec > 1 ? 1 - g / .45 : 0); if (velo) { c.fillStyle = 'rgba(234,240,241,' + velo + ')'; c.fillRect(0, 0, LW, LH); }
    }

    // Si muove solo quando si vede; fermo su un momento di navigazione per chi ha tolto le animazioni
    const FERMO = 3.4, calmo = window.matchMedia('(prefers-reduced-motion: reduce)'); let tempo = FERMO, prima = 0, giro = 0, inVista = false;
    const passo = ora => { giro = 0; if (!inVista || document.hidden || calmo.matches) return; const d = ora - prima; if (d > 30) { tempo += Math.min(d, 100) / 1000; prima = ora; disegna(tempo); } giro = requestAnimationFrame(passo); };
    const avvia = () => { if (giro || !inVista || document.hidden || calmo.matches) return; prima = performance.now(); giro = requestAnimationFrame(passo); };
    const fermoImmagine = () => { if (misura()) { ultimo = ''; disegna(tempo); } };
    function prepara() {
        ['leone', 'azzurra', 'arco'].forEach(k => { const i = new Image(); i.onload = () => { if (!giro) fermoImmagine(); }; i.src = 'sito/pin-' + k + '.webp'; foto[k] = i; });
        fermoImmagine(); if (document.fonts && document.fonts.ready) document.fonts.ready.then(fermoImmagine);
        if (window.ResizeObserver) new ResizeObserver(fermoImmagine).observe(tela);
        new MutationObserver(fermoImmagine).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
        document.addEventListener('visibilitychange', avvia); if (calmo.addEventListener) calmo.addEventListener('change', () => { tempo = calmo.matches ? FERMO : tempo; fermoImmagine(); avvia(); });
    }
    if (!('IntersectionObserver' in window)) return prepara();
    let pronto = false;
    new IntersectionObserver(v => { const e = v[v.length - 1]; if (e.isIntersecting && !pronto) { pronto = true; prepara(); } inVista = e.isIntersecting; avvia(); }, { rootMargin: '120px' }).observe(box);
    window.NavigatoreDemo = { mostra: s => { inVista = false; tempo = s; fermoImmagine(); } }; // per le prove
})();
