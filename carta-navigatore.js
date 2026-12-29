// Destinazioni: la carta del navigatore con tutti i posti della pagina. Si tocca un posto e si disegna la rotta dalla banchina, come in guest.html (stessi colori).
// Costa vera (dalla carta delle storie, 88 unità = 1 km) e rotte già calcolate: a 200 m dalla costa, senza passare tra Dino e la terraferma; il tratteggio è l'ultimo tratto, a nuoto.
// Un posto nuovo compare qui solo se si aggiunge una riga in POSTI (x, y = punto sulla carta; ex, ey = attacco dell'etichetta) e il nome della riga in "carta" dentro posti.js.
(function () {
    'use strict';
    const LARGA = 824, ALTA = 1440, BANCHINA = [628, 1144], TERRA = 'M477 1118 481 1122 490 1124 503 1119 515 1120 518 1118 531 1118 545 1113 552 1113 558 1116 562 1116 568 1104 568 1098 566 1094 554 1084 539 1084 531 1080 521 1080 520 1079 503 1081 495 1084 492 1089 488 1092 483 1106 478 1111zM75 174 74 180 76 185 84 189 86 187 86 182 84 178 78 173zM45 -20 43 -14 44 4 42 7 42 15 46 24 51 28 52 31 57 33 60 36 61 49 63 51 69 53 84 69 88 69 94 73 103 74 105 79 115 88 118 94 118 101 121 108 127 116 128 127 134 140 134 152 133 153 134 169 152 171 158 167 162 167 165 170 166 189 171 192 183 190 187 194 192 210 194 212 201 213 203 216 204 230 202 233 198 235 195 240 195 243 201 249 203 249 214 257 212 263 213 268 220 270 226 279 226 297 227 298 226 310 228 317 231 321 230 327 226 329 220 335 218 339 217 352 227 364 231 377 239 385 248 387 251 390 253 395 253 402 247 408 228 407 222 410 220 413 221 423 227 427 242 426 244 428 242 438 242 446 247 457 265 472 266 479 271 489 276 493 278 500 281 504 293 503 297 505 302 510 303 515 306 520 313 519 323 506 331 506 335 508 344 517 356 541 356 545 367 570 371 585 374 590 386 625 396 639 401 650 405 654 414 672 420 679 442 718 444 719 447 728 460 747 462 753 473 767 473 769 488 791 494 803 498 807 499 811 506 819 506 821 526 851 527 855 537 869 550 897 554 902 558 913 564 924 566 934 578 968 582 992 586 1005 586 1011 589 1017 589 1023 591 1029 592 1062 590 1067 590 1074 588 1080 585 1083 579 1095 579 1099 582 1102 586 1102 593 1105 603 1120 607 1122 617 1122 620 1124 622 1131 628 1140 628 1148 630 1157 635 1163 638 1172 644 1179 647 1185 652 1206 653 1228 643 1238 642 1246 643 1247 643 1265 646 1272 650 1275 651 1279 648 1283 641 1285 639 1287 640 1316 638 1324 633 1334 624 1344 613 1351 604 1351 600 1349 595 1337 593 1336 588 1336 586 1338 586 1346 584 1348 576 1344 571 1344 567 1346 565 1351 558 1357 557 1360 553 1362 542 1373 541 1376 534 1381 528 1391 510 1408 506 1417 496 1429 494 1441 492 1445 486 1451 483 1459 843 1459 843 -20z';
    const POSTI = {
        vranne: { x: 116, y: 97, lato: 'd', ex: 165, ey: 97, rotta: 'M628 1144Q610 1146 597 1155Q584 1164 523 1166Q462 1168 448 1153Q434 1138 433 964Q432 790 390 722Q348 654 342 640Q336 626 289 579Q242 532 234 517Q226 502 202 473Q178 444 175 395Q172 346 105 279Q38 212 34 205Q30 198 30 177Q30 156 51 135Q72 114 100 100', nuoto: 'M100 100L116 97' },
        janni: { x: 81, y: 182, lato: 'd', ex: 130, ey: 182, rotta: 'M628 1144Q610 1146 597 1155Q584 1164 523 1166Q462 1168 449 1155Q436 1142 434 1135Q432 1128 432 959Q432 790 390 722Q348 654 342 640Q336 626 289 579Q242 532 234 517Q226 502 202 473Q178 444 175 392Q172 340 118 286Q64 232 64 198', nuoto: 'M64 198L81 182' },
        castrocucco: { x: 251, y: 468, lato: 'd', ex: 300, ey: 468, rotta: 'M628 1144Q610 1146 597 1155Q584 1164 523 1166Q462 1168 449 1155Q436 1142 434 1135Q432 1128 432 959Q432 790 390 722Q348 654 342 640Q336 626 287 576Q238 526 237 505Q236 484 242 478', nuoto: 'M242 478L251 468' },
        sardine: { x: 537, y: 1080, lato: 's', ex: 392, ey: 930, rotta: 'M628 1144Q610 1146 597 1155Q584 1164 523 1166Q462 1168 449 1155Q436 1142 435 1112Q434 1082 454 1062Q474 1042 478 1040Q482 1038 499 1038Q516 1038 544 1066', nuoto: 'M544 1066L537 1080' },
        cascate: { x: 489, y: 1122, lato: 's', ex: 392, ey: 1024, rotta: 'M628 1144Q610 1146 597 1155Q584 1164 548 1164Q512 1164 490 1142', nuoto: 'M490 1142L489 1122' },
        azzurra: { x: 496, y: 1120, lato: 's', ex: 392, ey: 1118, rotta: 'M628 1144Q610 1146 598 1154Q586 1162 557 1162Q528 1162 504 1138', nuoto: 'M504 1138L496 1120' },
        leone: { x: 562, y: 1112, lato: 's', ex: 392, ey: 1212, rotta: 'M628 1144Q610 1146 606 1146Q602 1146 580 1122', nuoto: 'M580 1122L562 1112' },
        enea: { x: 637, y: 1294, lato: 's', ex: 520, ey: 1398, rotta: 'M628 1144Q610 1146 602 1154Q594 1162 594 1203Q594 1244 626 1274', nuoto: 'M626 1274L645 1280' },
        arco: { x: 645, y: 1280, lato: 's', ex: 520, ey: 1306, rotta: 'M628 1144Q610 1146 602 1154Q594 1162 594 1203Q594 1244 626 1274', nuoto: 'M626 1274L645 1280' }
    };
    const T = {
        it: { banchina: 'Banchina', rotta: 'Rotta indicativa dalla banchina', carta: 'Posti sulla carta del navigatore' },
        en: { banchina: 'Dock', rotta: 'Approximate route from the dock', carta: 'Places on the navigator chart' },
        es: { banchina: 'Muelle', rotta: 'Ruta orientativa desde el muelle', carta: 'Lugares en la carta del navegador' }
    };
    const pc = (v, t) => (v / t * 100).toFixed(2) + '%', fermo = matchMedia('(prefers-reduced-motion: reduce)');
    let scelto = 'castrocucco', visto = false;
    // posti: [{ id, nome, frase }] nella lingua in uso; box: dove disegnare
    window.CartaNavigatore = function (box, posti) {
        const t = T[document.documentElement.lang] || T.it, suCarta = posti.filter(p => POSTI[p.id]); if (!suCarta.length) return;
        if (!suCarta.some(p => p.id === scelto)) scelto = suCarta[0].id;
        box.innerHTML = `<p class="cn-guida" aria-live="polite"><i class="fa-solid fa-location-arrow" aria-hidden="true"></i><span><b></b><span></span></span></p>
            <div class="cn-carta"><svg viewBox="0 0 ${LARGA} ${ALTA}" aria-hidden="true"><path class="cn-terra" d="${TERRA}"/>
                <text class="cn-luogo" x="430" y="330">Maratea</text><text class="cn-luogo" x="800" y="850" text-anchor="end">Praia a Mare</text>
                ${suCarta.map(({ id }) => { const p = POSTI[id]; return `<path class="cn-filo" d="M${p.x} ${p.y}L${p.ex} ${p.ey}"/>`; }).join('')}
                <path class="cn-bordo" pathLength="1"/><path class="cn-rotta" pathLength="1"/><path class="cn-nuoto"/>
                ${suCarta.map(({ id }) => `<circle data-id="${id}" cx="${POSTI[id].x}" cy="${POSTI[id].y}" r="11"/>`).join('')}</svg>
                <span class="cn-molo" style="left:${pc(BANCHINA[0], LARGA)};top:${pc(BANCHINA[1], ALTA)}"><img src="logo.png" alt="">${t.banchina}</span><span class="cn-nota">${t.rotta}</span>
                <ul aria-label="${t.carta}"></ul></div>`;
        const ul = box.querySelector('ul');
        suCarta.forEach(({ id, nome }) => {
            const p = POSTI[id], li = document.createElement('li'), b = document.createElement('button'); li.className = p.lato === 's' ? 'sin' : ''; li.style.left = pc(p.ex, LARGA); li.style.top = pc(p.ey, ALTA);
            b.type = 'button'; b.dataset.id = id; b.innerHTML = '<span></span>'; b.firstChild.textContent = nome; b.onclick = () => { scelto = id; visto = true; mostra(true); }; li.append(b); ul.append(li);
        });
        function mostra(anima) {
            const p = POSTI[scelto], x = suCarta.find(q => q.id === scelto), g = box.querySelector('.cn-guida span');
            g.children[0].textContent = x.nome; g.children[1].textContent = x.frase;
            box.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.id === scelto)); box.querySelectorAll('circle').forEach(c => c.classList.toggle('qui', c.dataset.id === scelto));
            box.querySelector('.cn-nuoto').setAttribute('d', p.nuoto);
            box.querySelectorAll('.cn-bordo, .cn-rotta').forEach(r => { r.setAttribute('d', p.rotta); if (anima && !fermo.matches && r.animate) r.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: 1100, easing: 'cubic-bezier(.3,0,.2,1)' }); });
        }
        mostra(false);
        // la prima volta la rotta si disegna quando la carta entra nello schermo
        if (!visto && window.IntersectionObserver) { const o = new IntersectionObserver(v => { if (!v[0].isIntersecting) return; o.disconnect(); if (!visto && box.contains(ul)) { visto = true; mostra(true); } }, { threshold: .55 }); o.observe(box.querySelector('.cn-carta')); }
    };
})();
