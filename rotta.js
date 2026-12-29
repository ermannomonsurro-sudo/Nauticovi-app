// La rotta del sito: uguale in tutte le pagine pubbliche. Nel margine destro una barchetta scende con la pagina e lascia la scia; i pallini sono le sezioni (gli h2 in <main>).
// Sta dentro il margine di 20 px, quindi non copre i testi. Si vede all'apertura e mentre si scorre, poi sfuma. È solo un segno: non si tocca e i lettori di schermo la saltano.
(function () {
    'use strict';
    const LARGA = 22, X = 11, ONDA = 2.6, SU = 92, GIU = 26, fermo = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const css = document.createElement('style');
    css.textContent = `.rotta-sito { position: fixed; z-index: 30; right: 0; top: ${SU}px; bottom: ${GIU}px; width: ${LARGA}px; pointer-events: none; opacity: 0; transition: opacity .7s; } .rotta-sito.viva { opacity: 1; transition-duration: .2s; } .rotta-sito svg { display: block; width: 100%; height: 100%; overflow: visible; } .rotta-sito path { fill: none; stroke-linecap: round; }
        .rotta-sito .invito { animation: rotta-invito 1.5s ease-in-out .8s 3; } @keyframes rotta-invito { 45% { transform: translateY(26px); } } @media print { .rotta-sito { display: none; } } @media (min-width: 768px) { .rotta-sito { right: 14px; } }`;
    document.head.append(css);
    const box = document.createElement('div'); box.className = 'rotta-sito'; box.setAttribute('aria-hidden', 'true'); document.body.append(box);
    let alta = 0, corsa = 0, tappe = [], spegni = 0, f = 0, barca, scia, bordo, sfuma, lunga = 0, via;
    const x = y => X + Math.sin(y / 46 * Math.PI) * ONDA;
    function disegna() {
        alta = box.clientHeight; corsa = document.documentElement.scrollHeight - innerHeight; box.hidden = corsa < innerHeight * .4 || alta < 200; if (box.hidden) return;
        let d = `M${x(0)} 0`; for (let y = 4; y <= alta; y += 4) d += `L${x(y).toFixed(2)} ${y}`;
        tappe = [...document.querySelectorAll('main h2')].filter(h => h.offsetHeight).map(h => Math.min(1, Math.max(0, (h.getBoundingClientRect().top + scrollY - innerHeight * .45) / corsa))).filter((p, i, t) => p > .03 && p < .97 && t.findIndex(q => Math.abs(q - p) < .035) === i);
        box.innerHTML = `<svg><defs><linearGradient id="rotta-sfuma" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="0" y2="1"><stop stop-color="#3CD6C6" stop-opacity=".15"/><stop offset=".6" stop-color="#3CD6C6"/></linearGradient></defs>
            <path d="${d}" stroke="#0A2430" stroke-opacity=".38" stroke-width="4.5" stroke-dasharray=".1 9"/><path d="${d}" stroke="#fff" stroke-width="2.6" stroke-dasharray=".1 9"/>
            <path class="bordo" d="${d}" stroke="#0A2430" stroke-opacity=".3" stroke-width="6"/><path class="scia" d="${d}" stroke="url(#rotta-sfuma)" stroke-width="4"/>
            ${tappe.map(p => `<circle cx="${x(p * alta).toFixed(1)}" cy="${(p * alta).toFixed(1)}" r="4" fill="#fff" stroke="#0A2430" stroke-width="2"/>`).join('')}
            <g class="${scrollY < 40 && !fermo ? 'invito' : ''}"><g class="barca"><path d="M-10-5.5H2.5Q10-4.5 13 0Q10 4.5 2.5 5.5H-10Q-11.5 0-10-5.5Z" style="fill:#fff" stroke="#0A2430" stroke-width="2.2"/><path d="M-6-2H2V2H-6Z" style="fill:#3CD6C6"/></g></g></svg>`;
        barca = box.querySelector('.barca'); scia = box.querySelector('.scia'); bordo = box.querySelector('.bordo'); sfuma = box.querySelector('#rotta-sfuma'); lunga = scia.getTotalLength(); muovi();
    }
    function muovi() {
        f = 0; if (box.hidden || !barca) return; const p = Math.min(1, Math.max(0, scrollY / corsa)), y = 12 + p * (alta - 24), pend = Math.cos(y / 46 * Math.PI) * ONDA * Math.PI / 46;
        barca.setAttribute('transform', `translate(${x(y).toFixed(2)} ${y.toFixed(1)}) rotate(${(90 - Math.atan(pend) * 180 / Math.PI).toFixed(1)}) scale(.88)`);
        for (const s of [scia, bordo]) s.setAttribute('stroke-dasharray', `${(lunga * (y - 8) / alta).toFixed(1)} ${lunga + 9}`); sfuma.setAttribute('y2', y.toFixed(1));
        box.querySelectorAll('circle').forEach((c, i) => c.setAttribute('fill', tappe[i] <= p + .01 ? '#3CD6C6' : '#fff'));
    }
    const accendi = ms => { box.classList.add('viva'); clearTimeout(spegni); spegni = setTimeout(() => { if (scrollY > 40) box.classList.remove('viva'); }, ms); };
    addEventListener('scroll', () => { box.querySelector('.invito')?.classList.remove('invito'); accendi(1600); f = f || requestAnimationFrame(muovi); }, { passive: true });
    // La pagina cambia altezza quando arrivano foto, prezzi e recensioni
    let attesa = 0; const rifai = () => { clearTimeout(attesa); attesa = setTimeout(disegna, 150); }; addEventListener('resize', rifai); window.ResizeObserver ? new ResizeObserver(rifai).observe(document.body) : addEventListener('load', rifai);
    disegna(); accendi(4000);
})();
