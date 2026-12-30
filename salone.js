// Il "salone" della flotta e di Destinazioni: una scheda per volta, si cambia scorrendo di lato, con le frecce o dalle miniature.
// Una miniatura può valere per più schede (le zone di Destinazioni): la scheda dice a quale appartiene con data-gruppo.
window.Salone = function (mostra, miniature) {
    'use strict';
    let qui = 0, id = '', largo = innerWidth;
    const schede = () => [...mostra.children], frecce = [-1, 1].map(v => { const b = document.createElement('button'); b.type = 'button'; b.className = 'freccia' + (v > 0 ? ' dopo' : ''); b.innerHTML = `<i class="fa-solid fa-chevron-${v > 0 ? 'right' : 'left'}" aria-hidden="true"></i>`; b.addEventListener('click', () => vaiA(qui + v)); mostra.after(b); return b; });
    const vaiA = (i, subito) => mostra.scrollTo({ left: i * mostra.clientWidth, behavior: subito || matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
    const accendi = () => {
        const s = schede(); qui = Math.max(0, Math.min(s.length - 1, Math.round(mostra.scrollLeft / (mostra.clientWidth || 1)))); id = s[qui] ? s[qui].id : '';
        const g = s[qui] && s[qui].dataset.gruppo !== undefined ? +s[qui].dataset.gruppo : qui;
        [...miniature.children].forEach((a, i) => { if (i === g) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
        frecce[0].hidden = qui === 0; frecce[1].hidden = qui >= s.length - 1;
    };
    mostra.addEventListener('scroll', accendi, { passive: true });
    miniature.addEventListener('click', e => { const a = e.target.closest('a'); if (a) { e.preventDefault(); vaiA(schede().findIndex(x => '#' + x.id === a.getAttribute('href'))); } });
    addEventListener('resize', () => { if (innerWidth !== largo) { largo = innerWidth; vaiA(qui, true); } });
    // Dopo ogni ridisegno: resta sulla scheda in vista, o va a quella dell'indirizzo (#id)
    const pronto = (nome, prima, dopo, daIndirizzo) => { mostra.tabIndex = 0; mostra.setAttribute('role', 'group'); mostra.setAttribute('aria-label', nome); frecce[0].setAttribute('aria-label', prima); frecce[1].setAttribute('aria-label', dopo); const cerca = daIndirizzo && location.hash.length > 1 ? location.hash.slice(1) : id, k = schede().findIndex(x => x.id === cerca); vaiA(k < 0 ? 0 : k, true); accendi(); };
    return { pronto };
};
