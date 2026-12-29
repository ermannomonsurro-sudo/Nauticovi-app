// ANTEPRIMA per il futuro (ramo scia-futuro, scia.html): non è collegata al sito e non va portata in main senza decisione del gestore.
// Il mare visto dall'alto con la costa vera (la stessa di carta-navigatore.js, 88 unità = 1 km). Scorrendo si guida la barca da Maratea all'Arco Magno; la scia resta e in fondo si vede tutta.
(function () {
    'use strict';
    const TERRA = 'M587 1158 591 1162 600 1164 613 1159 625 1160 628 1158 641 1158 655 1153 662 1153 668 1156 672 1156 678 1144 678 1138 676 1134 664 1124 649 1124 641 1120 631 1120 630 1119 613 1121 605 1124 602 1129 598 1132 593 1146 588 1151zM185 214 184 220 186 225 194 229 196 227 196 222 194 218 188 213zM85 -20 85 -18 95 -8 97 2 106 3 115 8 122 9 125 11 129 11 133 8 139 8 142 10 143 13 151 14 154 16 155 18 153 26 154 44 152 47 152 55 156 64 161 68 162 71 167 73 170 76 171 89 173 91 179 93 194 109 198 109 204 113 213 114 215 119 225 128 228 134 228 141 231 148 237 156 238 167 244 180 244 192 243 193 244 209 262 211 268 207 272 207 275 210 276 229 281 232 293 230 297 234 302 250 304 252 309 252 312 254 314 260 314 270 312 273 308 275 305 280 305 283 311 289 313 289 324 297 322 303 323 308 330 310 336 319 336 337 337 338 336 350 338 357 341 361 340 367 336 369 330 375 328 379 327 392 337 404 341 417 349 425 358 427 361 430 363 435 363 442 357 448 338 447 332 450 330 453 331 463 337 467 352 466 354 468 352 478 352 486 357 497 375 512 376 519 381 529 386 533 388 540 391 544 403 543 407 545 412 550 413 555 416 560 423 559 433 546 441 546 445 548 454 557 466 581 466 585 477 610 481 625 484 630 496 665 506 679 511 690 515 694 524 712 530 719 552 758 554 759 557 768 570 787 572 793 583 807 583 809 598 831 604 843 608 847 609 851 616 859 616 861 636 891 637 895 647 909 672 959 688 1008 688 1012 690 1015 692 1032 695 1040 696 1051 699 1057 699 1063 701 1069 702 1102 700 1107 700 1114 698 1120 695 1123 689 1135 689 1139 692 1142 696 1142 703 1145 713 1160 717 1162 727 1162 730 1164 732 1171 738 1180 738 1188 740 1197 745 1203 748 1212 754 1219 757 1225 762 1246 763 1268 752 1280 753 1305 756 1312 760 1315 761 1319 758 1323 751 1325 749 1327 750 1356 748 1364 743 1374 734 1384 723 1391 714 1391 710 1389 705 1377 698 1376 696 1378 696 1386 694 1388 686 1384 681 1384 677 1386 675 1391 662 1404 1099 1404 1099 -20z';
    // Rotta: le stesse curve già calcolate per la carta, percorse da nord a sud. Al largo di Dino, mai tra l'isola e la terraferma
    const TAPPE_ROTTA = [[176, 150], [146, 190], [141, 232], [172, 280], [226, 330], [276, 378], [286, 436], [306, 500], [341, 548], [399, 619], [452, 680], [500, 762], [538, 850], [543, 960], [543, 1090], [556, 1180], [600, 1207], [655, 1205], [698, 1212], [704, 1252], [716, 1290], [738, 1316]];
    const POSTI = [{ id: 'maratea', nome: 'Maratea', x: 361, y: 508, i: 8, lab: [255, 508] }, { id: 'dino', nome: 'Isola di Dino', x: 632, y: 1141, i: 16, lab: [250, 1150] }, { id: 'arco', nome: 'Arco Magno', x: 755, y: 1320, i: 21, lab: [330, 1335] }];
    // Tempi in schermate di scorrimento: apre, aperta, chiude, chiusa
    const FOTO = [[.75, 1.15, 1.6, 1.95], [2.75, 3.15, 3.6, 3.95], [4.45, 4.85, 5.3, 5.65]], NAVIGA = [[0, 0], [.95, 1], [1.7, 1], [2.95, 2], [3.7, 2], [4.65, 3], [9, 3]], LARGO = [5.4, 6.25];
    const $ = i => document.getElementById(i), giro = $('giro'), palco = $('palco'), tela = $('mare'), c = tela.getContext('2d'), schede = POSTI.map(p => $('p-' + p.id)), fine = $('fine'), testa = $('testa');
    const calmo = matchMedia('(prefers-reduced-motion: reduce)'); let fermo = calmo.matches;
    const lim = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), dolce = v => v * v * (3 - 2 * v), tra = (s, a, b) => dolce(lim((s - a) / (b - a))), mix = (a, b, t) => a + (b - a) * t, caso = n => { const x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x); };

    // Costa smussata; oltre i bordi della carta continua dritta
    const costa = new Path2D(), riva = new Path2D(), scogli = []; TERRA.split('z').filter(Boolean).forEach(s => {
        const n = s.match(/-?\d+(\.\d+)?/g).map(Number), p = []; for (let i = 0; i < n.length; i += 2) p.push([n[i] > 1090 ? 9000 : n[i], n[i + 1] <= -19 ? -4000 : n[i + 1] >= 1403 ? 5000 : n[i + 1]]);
        const xs = p.map(q => q[0]), ys = p.map(q => q[1]), dx = Math.max(...xs) - Math.min(...xs), dy = Math.max(...ys) - Math.min(...ys), piccolo = Math.max(dx, dy) < 40; if (piccolo) scogli.push([Math.min(...xs) + dx / 2, Math.min(...ys) + dy / 2, (dx + dy) / 4]); // attorno a uno scoglio i fondali sono cerchi pieni: il tratto largo lascerebbe anelli vuoti
        const forma = new Path2D(), m = i => { const a = p[i % p.length], b = p[(i + 1) % p.length]; return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; }; forma.moveTo(...m(0)); for (let i = 1; i <= p.length; i++) { const a = p[i % p.length], lungo = Math.abs(a[1]) > 3000 || a[1] > 3000 || a[0] > 3000; if (lungo) forma.lineTo(...a); else forma.quadraticCurveTo(...a, ...m(i)); } forma.closePath(); costa.addPath(forma); if (!piccolo) riva.addPath(forma);
    });
    // Rotta campionata a passo costante
    const R = [], A = []; { const t = TAPPE_ROTTA, P = i => t[lim(i, 0, t.length - 1)]; let l = 0, u = null; for (let i = 0; i < t.length - 1; i++) { for (let k = 0; k < 40; k++) { const q = k / 40, [a, b, d, e] = [P(i - 1), P(i), P(i + 1), P(i + 2)], f = j => .5 * (2 * b[j] + (d[j] - a[j]) * q + (2 * a[j] - 5 * b[j] + 4 * d[j] - e[j]) * q * q + (3 * b[j] - a[j] - 3 * d[j] + e[j]) * q * q * q), x = f(0), y = f(1); if (u) l += Math.hypot(x - u[0], y - u[1]); u = [x, y]; if (!k) A[i] = l; R.push([x, y, l]); } } const z = t[t.length - 1]; l += Math.hypot(z[0] - u[0], z[1] - u[1]); R.push([...z, l]); A[t.length - 1] = l; }
    const LUNGA = R[R.length - 1][2], FERMATE = [0, ...POSTI.map(p => A[p.i])], KM = Math.round(LUNGA / 88);
    const punto = l => { l = lim(l, 0, LUNGA); let a = 0, b = R.length - 1; while (b - a > 1) { const m = (a + b) >> 1; R[m][2] <= l ? a = m : b = m; } const p = R[a], q = R[b], t = (l - p[2]) / (q[2] - p[2] || 1); return [mix(p[0], q[0], t), mix(p[1], q[1], t)]; };
    const verso = l => { const a = punto(l - 4), b = punto(l + 4); return Math.atan2(b[1] - a[1], b[0] - a[0]); };
    const lungo = s => { let i = 0; while (i < NAVIGA.length - 2 && s > NAVIGA[i + 1][0]) i++; const [a, u] = NAVIGA[i], [b, v] = NAVIGA[i + 1]; return mix(FERMATE[u], FERMATE[v], u === v ? 0 : (t => t < .5 ? 2 * t * t * .6 + t * .4 : 1 - (2 * (1 - t) * (1 - t) * .6 + (1 - t) * .4))(lim((s - a) / (b - a)))); };

    let W = 0, H = 0, D = 1, S = 0, segui = 0, forza = 0, rotta = 0, senso = 1, prima = 0, giri = 0, ultimo = 0, massimo = 0;
    function misura() { W = palco.clientWidth; H = palco.clientHeight; D = Math.min(2, devicePixelRatio || 1); tela.width = W * D; tela.height = H * D; chiedi(); }

    // Barca vista dall'alto: tubolari, tendalino blu, motore. La prua guarda a destra
    function barca(px, ang, t) {
        c.save(); c.rotate(ang); c.scale(px / 100, px / 100); if (!fermo) c.rotate(Math.sin(t / 700) * .025);
        c.save(); c.translate(-5, 9); c.fillStyle = 'rgba(3,18,26,.38)'; scafo(1.02); c.fill(); c.restore();
        c.fillStyle = '#0A2430'; c.beginPath(); c.roundRect(-60, -6, 16, 12, 4); c.fill(); c.fillStyle = '#5E747C'; c.beginPath(); c.roundRect(-57, -4, 9, 8, 3); c.fill();
        scafo(1); c.fillStyle = '#fff'; c.fill(); c.lineWidth = 2; c.strokeStyle = '#B5C4C8'; c.stroke(); scafo(.72); c.fillStyle = '#D6E0E2'; c.fill();
        c.fillStyle = '#F5F8F8'; c.beginPath(); c.moveTo(18, -11); c.quadraticCurveTo(36, -8, 39, 0); c.quadraticCurveTo(36, 8, 18, 11); c.closePath(); c.fill(); c.fillStyle = '#0C6779'; c.beginPath(); c.roundRect(-33, -14, 9, 28, 4); c.fill();
        c.fillStyle = 'rgba(3,18,26,.22)'; c.beginPath(); c.roundRect(-20, -14, 34, 34, 5); c.fill(); c.fillStyle = '#1B63B5'; c.beginPath(); c.roundRect(-18, -18, 34, 36, 5); c.fill(); c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 1.6; for (const x of [-7, 5]) { c.beginPath(); c.moveTo(x, -17); c.lineTo(x, 17); c.stroke(); }
        c.restore();
        function scafo(k) { c.beginPath(); c.moveTo(-46 * k, -21 * k); c.lineTo(16 * k, -22 * k); c.quadraticCurveTo(44 * k, -19 * k, 56 * k, 0); c.quadraticCurveTo(44 * k, 19 * k, 16 * k, 22 * k); c.lineTo(-46 * k, 21 * k); c.quadraticCurveTo(-51 * k, 0, -46 * k, -21 * k); c.closePath(); }
    }
    const FONDALI = [[170, '#0A2C3A'], [124, '#0A3848'], [88, '#0B485A'], [60, '#0C5F70'], [38, '#0E7F8C'], [21, '#1FA79F'], [10, '#5FDCCF'], [4.5, '#C9F5EF']];

    function dipingi(t) {
        const largo = tra(S, ...LARGO), l = segui, b = punto(l), stretto = W < 700, alto = stretto ? H - fine.offsetHeight + 40 : H;
        const s1 = stretto ? W / 165 : Math.min(W / 270, 4.8), s2 = Math.min(W / (stretto ? 800 : 2200), alto * (stretto ? 1 : .84) / 1290), z = Math.exp(mix(Math.log(s1), Math.log(s2), largo));
        const cx = mix(b[0], stretto ? 445 : 130, largo), cy = mix(b[1], 735, largo), sx = W * mix(stretto ? .36 : .42, stretto ? .5 : .26, largo), sy = mix(H * .5, alto * .5, largo), X = x => (x - cx) * z + sx, Y = y => (y - cy) * z + sy;
        c.setTransform(D, 0, 0, D, 0, 0); c.fillStyle = '#0A2430'; c.fillRect(0, 0, W, H);
        c.save(); c.translate(sx, sy); c.scale(z, z); c.translate(-cx, -cy); c.lineJoin = c.lineCap = 'round';
        for (const [w, col] of FONDALI) { c.lineWidth = w * 2 * mix(1, .8, largo); c.strokeStyle = c.fillStyle = col; c.stroke(riva); for (const [x, y, r] of scogli) { c.beginPath(); c.arc(x, y, r + w * mix(1, .8, largo), 0, 7); c.fill(); } }
        // Increspature leggere, ferme se il movimento è spento
        if (largo < .6) { const passo = 17, x0 = Math.floor((cx - sx / z) / passo), y0 = Math.floor((cy - sy / z) / passo), nx = W / z / passo + 2, ny = H / z / passo + 2, tt = fermo ? 0 : t / 1000; c.lineWidth = 1.3 / z; for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) { const n = (x0 + i) * 57 + (y0 + j) * 131, r = caso(n); if (r < .45) continue; const x = (x0 + i + caso(n + 1)) * passo, y = (y0 + j + caso(n + 2)) * passo + Math.sin(tt * .8 + r * 9) * 1.1, a = (Math.sin(tt * 1.1 + r * 40) + 1) * .11 * (1 - largo / .6); c.strokeStyle = `rgba(214,245,242,${a.toFixed(3)})`; c.beginPath(); c.moveTo(x - 3, y); c.quadraticCurveTo(x - 1.5, y - 1.3, x, y); c.quadraticCurveTo(x + 1.5, y + 1.3, x + 3, y); c.stroke(); } }
        scia(l, z, largo, t);
        c.fillStyle = '#F3EFE6'; c.fill(costa); c.save(); c.clip(costa); for (const [w, col] of [[52, 'rgba(203,192,164,.16)'], [34, 'rgba(203,192,164,.18)'], [18, 'rgba(203,192,164,.24)']]) { c.lineWidth = w * 2; c.strokeStyle = col; c.stroke(costa); } c.restore(); c.lineWidth = 1.6 / z; c.strokeStyle = '#fff'; c.stroke(costa); c.restore();
        // Posti: un punto sulla costa e, nella vista larga, il nome
        POSTI.forEach((p, k) => { const x = X(p.x), y = Y(p.y), r = mix(9, 6, largo); c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = massimo >= FERMATE[k + 1] - 2 ? '#3CD6C6' : '#fff'; c.fill(); c.lineWidth = 3; c.strokeStyle = '#0A2430'; c.stroke();
            if (largo > .5) { c.globalAlpha = tra(largo, .5, 1); c.font = `900 ${stretto ? 21 : 28}px "Big Shoulders Display", Impact, sans-serif`; c.fillStyle = '#fff'; c.textAlign = 'right'; c.textBaseline = 'middle'; const dx = X(p.lab[0]) , ty = Y(p.lab[1]) ; c.fillText(p.nome.toUpperCase(), Math.max(dx, c.measureText(p.nome.toUpperCase()).width + 14), ty); c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(Math.max(dx, c.measureText(p.nome.toUpperCase()).width + 14) + 8, ty); c.lineTo(x - 10, y); c.stroke(); c.globalAlpha = 1; } });
        c.save(); c.translate(X(b[0]), Y(b[1])); barca(mix(stretto ? 78 : 112, stretto ? 30 : 44, largo), rotta, t); c.restore();
        return POSTI.map(p => [X(p.x), Y(p.y)]);
    }
    // La scia: una traccia turchese che resta per sempre e, dietro la barca, la V di schiuma che si apre. Più si corre, più è larga
    function scia(l, z, largo, t) {
        const fin = Math.max(l, massimo), linea = new Path2D(); let primo = true; for (let i = 0; i < R.length && R[i][2] <= fin; i++) { primo ? linea.moveTo(R[i][0], R[i][1]) : linea.lineTo(R[i][0], R[i][1]); primo = false; } linea.lineTo(...punto(fin));
        c.lineWidth = mix(15, 11, largo) / z; c.strokeStyle = `rgba(180,240,234,${mix(.16, .28, largo)})`; c.stroke(linea); c.lineWidth = mix(4, 5, largo) / z; c.strokeStyle = `rgba(60,214,198,${mix(.6, 1, largo)})`; c.stroke(linea);
        const px = 1 / z, coda = (190 + 170 * forza) * px * (1 - largo), n = 46; if (coda < 1) return;
        const lati = [[], []]; for (let i = 0; i <= n; i++) { const d = i / n * coda, q = l - senso * (d + 26 * px); if (q < 0 || q > LUNGA) break; const [x, y] = punto(q), a = verso(q) + Math.PI / 2, w = (9 + d / px * (.17 + .13 * forza)) * px; for (const k of [0, 1]) { const g = k ? 1 : -1; lati[k].push([x + Math.cos(a) * w * g, y + Math.sin(a) * w * g, i / n]); } }
        if (lati[0].length < 3) return; const [x0, y0] = punto(l), fine = lati[0][lati[0].length - 1], g = c.createRadialGradient(x0, y0, 0, x0, y0, coda * 1.05); g.addColorStop(0, `rgba(255,255,255,${.5 + .3 * forza})`); g.addColorStop(.35, `rgba(200,246,241,${.2 + .16 * forza})`); g.addColorStop(1, 'rgba(180,240,234,0)');
        c.beginPath(); lati[0].forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); lati[1].slice().reverse().forEach(p => c.lineTo(p[0], p[1])); c.closePath(); c.fillStyle = g; c.fill();
        c.lineCap = 'butt'; for (const lato of lati) for (let i = 1; i < lato.length; i++) { const [a, b, q] = lato[i], [d, e] = lato[i - 1]; c.strokeStyle = `rgba(255,255,255,${((1 - q) * (.55 + .4 * forza)).toFixed(3)})`; c.lineWidth = (4.2 - 2.6 * q) * px; c.beginPath(); c.moveTo(d, e); c.lineTo(a, b); c.stroke(); }
        c.lineCap = 'round';
        // Bollicine: ognuna nasce in un punto della rotta e lì rimane, si allarga e svanisce
        const passo = 3.4 * px, da = Math.floor(l / passo); for (let i = 0; i < coda / passo; i++) { const k = da - senso * i, q = k * passo - senso * 24 * px; if (q < 0 || q > LUNGA) continue; const e = i * passo / coda, r = caso(Math.round(q * 9)), r2 = caso(Math.round(q * 9) + 7), [x, y] = punto(q), a = verso(q) + Math.PI / 2, w = (r - .5) * 2 * (8 + i * 3.4 * (.17 + .13 * forza)) * px; c.fillStyle = `rgba(255,255,255,${((1 - e) * (.35 + .5 * r2)).toFixed(3)})`; c.beginPath(); c.arc(x + Math.cos(a) * w, y + Math.sin(a) * w, (.9 + r2 * 2.5) * px, 0, 7); c.fill(); }
    }

    function quadro(t) {
        giri = 0; const dt = Math.min(50, t - ultimo || 16); ultimo = t; const vero = lim((scrollY - giro.offsetTop) / H, 0, 7), passo = fermo ? 1 : 1 - Math.pow(.86, dt / 16); S = Math.abs(vero - S) > 1.6 ? vero : mix(S, vero, passo); if (Math.abs(vero - S) < .0004) S = vero;
        prima = segui; segui = lungo(S); massimo = Math.max(massimo, segui); const v = segui - prima; if (Math.abs(v) > .02) senso = v > 0 ? 1 : -1; forza = mix(forza, lim(Math.abs(v) / (dt * .28)), .1);
        let g = verso(segui) + (senso < 0 ? Math.PI : 0) - rotta; g = Math.atan2(Math.sin(g), Math.cos(g)); rotta += g * (fermo || !t ? 1 : .16);
        const coperto = FOTO.some(([, a, b]) => S > a + .02 && S < b - .02), dove = coperto ? null : dipingi(t);
        FOTO.forEach(([a, b, d, e], i) => { const f = schede[i], k0 = S < d ? tra(S, a, b) : 1 - tra(S, d, e), k = fermo ? +(k0 > .5) : k0, [x, y] = dove ? dove[i] : f.dove || [W / 2, H / 2]; if (dove) f.dove = [x, y]; f.style.clipPath = k >= 1 ? 'none' : `circle(${(k * Math.hypot(Math.max(x, W - x), Math.max(y, H - y)) + (k ? 8 : 0)).toFixed(1)}px at ${x.toFixed(1)}px ${y.toFixed(1)}px)`; f.style.setProperty('--k', k.toFixed(3)); f.classList.toggle('aperta', k > .6); });
        testa.style.opacity = 1 - tra(S, .12, .45); testa.classList.toggle('via', S > .45); const q = tra(S, 5.95, 6.35); fine.style.opacity = q; fine.style.transform = `translateY(${(1 - q) * 24}px)`; fine.classList.toggle('via', q < .5);
        const vivo = palco.getBoundingClientRect().bottom > 0 && !document.hidden; if (vivo && (S !== vero || Math.abs(g) > .004 || forza > .01 || (!fermo && !coperto && S < 6.2))) chiedi();
    }
    function chiedi() { giri = giri || requestAnimationFrame(quadro); }
    addEventListener('scroll', chiedi, { passive: true }); addEventListener('resize', misura); document.addEventListener('visibilitychange', chiedi); document.fonts?.ready.then(chiedi);
    // Si arriva a una tappa anche senza scorrere: con i pulsanti in apertura o con il tasto Tab
    const vai = i => scrollTo({ top: giro.offsetTop + (FOTO[i][1] + .12) * H, behavior: fermo ? 'instant' : 'smooth' });
    document.querySelectorAll('[data-vai]').forEach(b => b.addEventListener('click', () => { vai(+b.dataset.vai); schede[+b.dataset.vai].querySelector('h2').focus({ preventScroll: true }); }));
    schede.forEach((f, i) => f.addEventListener('focusin', () => { if (S < FOTO[i][1] || S > FOTO[i][2]) vai(i); })); fine.addEventListener('focusin', () => { if (S < 6.2) scrollTo({ top: giro.offsetTop + 6.6 * H, behavior: 'instant' }); });
    palco.addEventListener('scroll', () => { palco.scrollTop = 0; });
    const tasto = $('moto'), scrivi = () => { tasto.setAttribute('aria-pressed', fermo); tasto.querySelector('span').textContent = fermo ? 'Movimento spento' : 'Ferma il mare'; }; tasto.onclick = () => { fermo = !fermo; scrivi(); chiedi(); }; calmo.addEventListener?.('change', () => { fermo = calmo.matches; scrivi(); chiedi(); }); scrivi();
    $('km').textContent = KM; rotta = verso(0); misura();
})();
