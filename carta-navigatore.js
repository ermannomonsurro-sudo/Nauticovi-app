// Destinazioni: la carta del navigatore con i posti principali della pagina. Si tocca un posto e si disegna la rotta dalla banchina, come in guest.html (stessi colori).
// Costa vera (dalla carta delle storie, 88 unità = 1 km) e rotte già calcolate: a 200 m dalla costa, senza passare tra Dino e la terraferma; il tratteggio è l'ultimo tratto, a nuoto.
// Un posto nuovo compare qui solo se si aggiunge una riga in POSTI (x, y = punto sulla carta; ex, ey = attacco dell'etichetta) e il nome della riga in "carta" dentro posti.js.
(function () {
    'use strict';
    const LARGA = 1200, ALTA = 1385, BANCHINA = [738, 1184], TERRA = 'M587 1158 591 1162 600 1164 613 1159 625 1160 628 1158 641 1158 655 1153 662 1153 668 1156 672 1156 678 1144 678 1138 676 1134 664 1124 649 1124 641 1120 631 1120 630 1119 613 1121 605 1124 602 1129 598 1132 593 1146 588 1151zM185 214 184 220 186 225 194 229 196 227 196 222 194 218 188 213zM85 -20 85 -18 95 -8 97 2 106 3 115 8 122 9 125 11 129 11 133 8 139 8 142 10 143 13 151 14 154 16 155 18 153 26 154 44 152 47 152 55 156 64 161 68 162 71 167 73 170 76 171 89 173 91 179 93 194 109 198 109 204 113 213 114 215 119 225 128 228 134 228 141 231 148 237 156 238 167 244 180 244 192 243 193 244 209 262 211 268 207 272 207 275 210 276 229 281 232 293 230 297 234 302 250 304 252 309 252 312 254 314 260 314 270 312 273 308 275 305 280 305 283 311 289 313 289 324 297 322 303 323 308 330 310 336 319 336 337 337 338 336 350 338 357 341 361 340 367 336 369 330 375 328 379 327 392 337 404 341 417 349 425 358 427 361 430 363 435 363 442 357 448 338 447 332 450 330 453 331 463 337 467 352 466 354 468 352 478 352 486 357 497 375 512 376 519 381 529 386 533 388 540 391 544 403 543 407 545 412 550 413 555 416 560 423 559 433 546 441 546 445 548 454 557 466 581 466 585 477 610 481 625 484 630 496 665 506 679 511 690 515 694 524 712 530 719 552 758 554 759 557 768 570 787 572 793 583 807 583 809 598 831 604 843 608 847 609 851 616 859 616 861 636 891 637 895 647 909 672 959 688 1008 688 1012 690 1015 692 1032 695 1040 696 1051 699 1057 699 1063 701 1069 702 1102 700 1107 700 1114 698 1120 695 1123 689 1135 689 1139 692 1142 696 1142 703 1145 713 1160 717 1162 727 1162 730 1164 732 1171 738 1180 738 1188 740 1197 745 1203 748 1212 754 1219 757 1225 762 1246 763 1268 752 1280 753 1305 756 1312 760 1315 761 1319 758 1323 751 1325 749 1327 750 1356 748 1364 743 1374 734 1384 723 1391 714 1391 710 1389 705 1377 698 1376 696 1378 696 1386 694 1388 686 1384 681 1384 677 1386 675 1391 662 1404 1099 1404 1099 -20z';
    const POSTI = {
        vranne: { x: 226, y: 137, lato: 'd', ex: 300, ey: 75, rotta: 'M738 1184Q720 1186 707 1195Q694 1204 633 1206Q572 1208 558 1193Q544 1178 543 1004Q542 830 500 762Q458 694 452 680Q446 666 399 619Q352 572 344 557Q336 542 312 513Q288 484 285 435Q282 386 215 319Q148 252 144 245Q140 238 140 217Q140 196 161 175Q182 154 210 140', nuoto: 'M210 140L226 137' },
        janni: { x: 191, y: 222, lato: 'd', ex: 300, ey: 232, rotta: 'M738 1184Q720 1186 707 1195Q694 1204 633 1206Q572 1208 559 1195Q546 1182 544 1175Q542 1168 542 999Q542 830 500 762Q458 694 452 680Q446 666 399 619Q352 572 344 557Q336 542 312 513Q288 484 285 432Q282 380 228 326Q174 272 174 238', nuoto: 'M174 238L191 222' },
        castrocucco: { x: 361, y: 508, lato: 'd', ex: 430, ey: 508, rotta: 'M738 1184Q720 1186 707 1195Q694 1204 633 1206Q572 1208 559 1195Q546 1182 544 1175Q542 1168 542 999Q542 830 500 762Q458 694 452 680Q446 666 397 616Q348 566 347 545Q346 524 352 518', nuoto: 'M352 518L361 508' },
        azzurra: { x: 606, y: 1160, lato: 's', ex: 500, ey: 1080, rotta: 'M738 1184Q720 1186 708 1194Q696 1202 667 1202Q638 1202 614 1178', nuoto: 'M614 1178L606 1160' },
        leone: { x: 672, y: 1152, lato: 's', ex: 500, ey: 1237, rotta: 'M738 1184Q720 1186 716 1186Q712 1186 690 1162', nuoto: 'M690 1162L672 1152' },
        arco: { x: 755, y: 1320, lato: 'd', ex: 830, ey: 1330, rotta: 'M738 1184Q720 1186 712 1194Q704 1202 704 1243Q704 1284 736 1314', nuoto: 'M736 1314L755 1320' }
    };
    const T = {
        it: { banchina: 'Banchina', foto: 'Foto', rotta: 'Rotta indicativa dalla banchina', carta: 'Posti sulla carta del navigatore' },
        en: { banchina: 'Dock', foto: 'Photos', rotta: 'Approximate route from the dock', carta: 'Places on the navigator chart' },
        es: { banchina: 'Muelle', foto: 'Fotos', rotta: 'Ruta orientativa desde el muelle', carta: 'Lugares en la carta del navegador' }
    };
    const pc = (v, t) => (v / t * 100).toFixed(2) + '%', fermo = matchMedia('(prefers-reduced-motion: reduce)');
    let scelto = 'castrocucco', visto = false, aggiorna = null;
    // posti: [{ id, nome, frase, foto }] nella lingua in uso; box: dove disegnare
    window.CartaNavigatore = function (box, posti) {
        const t = T[document.documentElement.lang] || T.it, suCarta = posti.filter(p => POSTI[p.id]); if (!suCarta.length) return;
        if (!suCarta.some(p => p.id === scelto)) scelto = suCarta[0].id;
        box.innerHTML = `<div class="cn-guida"><i class="fa-solid fa-location-arrow" aria-hidden="true"></i><span aria-live="polite"><b></b><span></span></span><button type="button" class="cn-foto" hidden>${t.foto}</button></div>
            <div class="cn-carta"><svg viewBox="0 0 ${LARGA} ${ALTA}" aria-hidden="true"><path class="cn-terra" d="${TERRA}"/><rect fill="#F3EFE6" x="1050" y="-10" width="170" height="1420"/>
                <text class="cn-luogo" x="1150" y="330" text-anchor="end">Maratea</text><text class="cn-luogo" x="1150" y="860" text-anchor="end">Praia a Mare</text>
                ${suCarta.map(({ id }) => { const p = POSTI[id]; return `<path class="cn-filo" d="M${p.x} ${p.y}L${p.ex} ${p.ey}"/>`; }).join('')}
                <path class="cn-bordo" pathLength="1"/><path class="cn-rotta" pathLength="1"/><path class="cn-nuoto"/>
                ${suCarta.map(({ id }) => `<circle data-id="${id}" cx="${POSTI[id].x}" cy="${POSTI[id].y}" r="15"/>`).join('')}</svg>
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
            box.querySelector('.cn-foto').hidden = !x.foto; ul.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.id === scelto)); box.querySelectorAll('circle').forEach(c => c.classList.toggle('qui', c.dataset.id === scelto));
            box.querySelector('.cn-nuoto').setAttribute('d', p.nuoto);
            box.querySelectorAll('.cn-bordo, .cn-rotta').forEach(r => { r.setAttribute('d', p.rotta); if (anima && !fermo.matches && r.animate) r.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: 1100, easing: 'cubic-bezier(.3,0,.2,1)' }); });
        }
        box.querySelector('.cn-foto').onclick = () => document.dispatchEvent(new CustomEvent('carta-foto', { detail: scelto }));
        aggiorna = id => { if (!suCarta.some(p => p.id === id)) return; scelto = id; visto = true; mostra(true); };
        mostra(false);
        // la prima volta la rotta si disegna quando la carta entra nello schermo
        if (!visto && window.IntersectionObserver) { const o = new IntersectionObserver(v => { if (!v[0].isIntersecting) return; o.disconnect(); if (!visto && box.contains(ul)) { visto = true; mostra(true); } }, { threshold: .55 }); o.observe(box.querySelector('.cn-carta')); }
    };
    window.CartaNavigatore.ha = id => !!POSTI[id];
    window.CartaNavigatore.scegli = id => aggiorna && aggiorna(id); // da un posto della pagina
})();
