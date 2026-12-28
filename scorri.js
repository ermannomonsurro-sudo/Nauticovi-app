// Le foto di una barca in Barche e prezzi: scorrono col dito, con i puntini; col mouse ci sono le frecce.
// Uso: Scorri.foto([{ f: indirizzo, alt }], { gruppo, prima, dopo, subito }) dà l'HTML; gli eventi sono qui sotto.
window.Scorri = (function () {
    'use strict';
    const esc = v => String(v == null ? '' : v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const foto = (x, o) => { const n = x.length > 1; return `<div class="scorri"><div class="rullo"${n ? ` tabindex="0" role="group" aria-label="${esc(o.gruppo)}"` : ''}>${x.map((y, j) => `<img src="${esc(y.f)}" alt="${esc(y.alt)}"${o.subito && !j ? '' : ' loading="lazy"'}>`).join('')}</div>${n ? `<span class="punti" aria-hidden="true">${x.map((y, j) => `<i${j ? '' : ' class="qui"'}></i>`).join('')}</span><button type="button" class="freccia" data-verso="-1" aria-label="${esc(o.prima)}"><i class="fa-solid fa-chevron-left" aria-hidden="true"></i></button><button type="button" class="freccia dopo" data-verso="1" aria-label="${esc(o.dopo)}"><i class="fa-solid fa-chevron-right" aria-hidden="true"></i></button>` : ''}</div>`; };
    const qui = r => Math.round(r.scrollLeft / (r.clientWidth || 1));
    document.addEventListener('scroll', e => {
        const r = e.target; if (!r.classList || !r.classList.contains('rullo')) return;
        const k = qui(r);
        r.parentNode.querySelectorAll('.punti i').forEach((x, j) => x.classList.toggle('qui', j === k));
    }, { capture: true, passive: true });
    document.addEventListener('click', e => {
        const b = e.target.closest('.scorri [data-verso]'); if (!b) return;
        const r = b.parentNode.querySelector('.rullo'), n = r.children.length;
        r.scrollTo({ left: (qui(r) + +b.dataset.verso + n) % n * r.clientWidth, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    });
    return { foto };
})();
