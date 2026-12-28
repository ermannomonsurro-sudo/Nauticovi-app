// Il "salone" di Barche e prezzi e di Destinazioni: una scheda per volta a tutto schermo, si cambia scorrendo di lato o dalle miniature.
window.Salone = function (mostra, miniature) {
    'use strict';
    let qui = 0, largo = innerWidth;
    const accendi = () => { qui = Math.round(mostra.scrollLeft / (mostra.clientWidth || 1)); [...miniature.children].forEach((a, i) => { if (i === qui) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); }); };
    const vaiA = (i, subito) => mostra.scrollTo({ left: i * mostra.clientWidth, behavior: subito || matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
    mostra.addEventListener('scroll', accendi, { passive: true });
    miniature.addEventListener('click', e => { const a = e.target.closest('a'); if (a) { e.preventDefault(); vaiA([...miniature.children].indexOf(a)); } });
    addEventListener('resize', () => { if (innerWidth !== largo) { largo = innerWidth; vaiA(qui, true); } });
    // Dopo ogni ridisegno: resta sulla scheda in vista, o va a quella dell'indirizzo (#id)
    const pronto = (nome, daIndirizzo) => { mostra.tabIndex = 0; mostra.setAttribute('role', 'group'); mostra.setAttribute('aria-label', nome); const k = daIndirizzo && location.hash.length > 1 ? [...mostra.children].findIndex(x => '#' + x.id === location.hash) : -1; vaiA(k < 0 ? qui : k, true); accendi(); };
    return { pronto };
};
