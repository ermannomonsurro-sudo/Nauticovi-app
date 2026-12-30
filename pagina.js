// Lingua delle pagine informative: l'italiano è scritto nella pagina, inglese e spagnolo in <script id="testi">.
(function () {
    const testi = JSON.parse(document.getElementById('testi').textContent), it = { titolo: document.title };
    document.querySelectorAll('[data-t]').forEach(e => { it[e.dataset.t] = e.innerHTML; });
    window.setLanguage = function (l) {
        if (l !== 'it' && !testi[l]) l = 'it';
        try { localStorage.setItem('nauticovi_lang', l); } catch (e) {}
        document.documentElement.lang = l;
        const v = l === 'it' ? it : testi[l];
        document.querySelectorAll('[data-t]').forEach(e => { e.innerHTML = v[e.dataset.t] || it[e.dataset.t]; });
        document.title = v.titolo || it.titolo;
        if (window.Barra) Barra.aggiorna(l);
        if (window.Contatti) Contatti.aggiorna();
        document.dispatchEvent(new CustomEvent('lingua', { detail: l }));
    };
    let l = 'it'; try { l = localStorage.getItem('nauticovi_lang') || 'it'; } catch (e) {}
    const via = () => setLanguage(l); document.readyState === 'loading' ? addEventListener('DOMContentLoaded', via) : via();
})();
