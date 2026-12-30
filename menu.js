// Barra in alto delle pagine cliente: scelta della lingua (tutte) e menu del sito (solo pagine pubbliche).
// In pagina: <div data-barra="menu"></div> oppure <div data-barra="lingua"></div>, subito seguito da questo script.
// Nuova lingua: aggiungerla a LINGUE, BANDIERE e VOCI, poi ai testi delle pagine (translations) e del CMS.
(function () {
    'use strict';
    const LINGUE = { it: 'Italiano', en: 'English', es: 'Español' };
    const BANDIERE = {
        it: '<svg viewBox="0 0 3 2" preserveAspectRatio="xMidYMid slice"><rect width="1" height="2" fill="#009246"/><rect x="1" width="1" height="2" fill="#fff"/><rect x="2" width="1" height="2" fill="#ce2b37"/></svg>',
        en: '<svg viewBox="0 0 60 30" preserveAspectRatio="xMidYMid slice"><path d="M0,0 v30 h60 v-30 z" fill="#012169"/><path d="M0,0 L60,30 M60,0 L0,30" stroke="#fff" stroke-width="6"/><path d="M0,0 L60,30 M60,0 L0,30" stroke="#C8102E" stroke-width="2.4"/><path d="M30,0 v30 M0,15 h60" stroke="#fff" stroke-width="10"/><path d="M30,0 v30 M0,15 h60" stroke="#C8102E" stroke-width="6"/></svg>',
        es: '<svg viewBox="0 0 3 2" preserveAspectRatio="xMidYMid slice"><rect width="3" height="2" fill="#AA151B"/><rect y=".5" width="3" height="1" fill="#F1BF00"/></svg>'
    };
    const VOCI = {
        it: { lingua: 'Lingua', menu: 'Menu', chiudi: 'Chiudi', home: 'Home', barche: 'Barche e prezzi', posti: 'Destinazioni', sup: 'SUP', giornata: 'La tua giornata in barca', dove: 'Dove siamo', faq: 'Domande frequenti', wa: 'Scrivici su WhatsApp', mare: 'Adesso in mare: {m}, vento {v} nodi, acqua {a}°', stati: ['calmo', 'poco mosso', 'mosso'], privacy: 'Privacy e cookie' },
        en: { lingua: 'Language', menu: 'Menu', chiudi: 'Close', home: 'Home', barche: 'Boats and prices', posti: 'Destinations', sup: 'SUP', giornata: 'Your day on the boat', dove: 'Where we are', faq: 'FAQ', wa: 'Message us on WhatsApp', mare: 'At sea now: {m}, wind {v} knots, water {a}°', stati: ['calm', 'slight', 'rough'], privacy: 'Privacy and cookies' },
        es: { lingua: 'Idioma', menu: 'Menú', chiudi: 'Cerrar', home: 'Inicio', barche: 'Barcos y precios', posti: 'Destinos', sup: 'SUP', giornata: 'Tu día en barco', dove: 'Dónde estamos', faq: 'Preguntas frecuentes', wa: 'Escríbenos por WhatsApp', mare: 'Ahora en el mar: {m}, viento {v} nudos, agua {a}°', stati: ['calma', 'marejadilla', 'marejada'], privacy: 'Privacidad y cookies' }
    };
    const LINK = [['home', 'index.html'], ['barche', 'catalogo.html'], ['posti', 'destinazioni.html'], ['giornata', 'giornata.html'], ['sup', 'sup.html'], ['dove', 'dove-siamo.html'], ['faq', 'index.html#domande']];
    const box = document.querySelector('[data-barra]'); if (!box) return;
    const conMenu = box.dataset.barra === 'menu', qui = location.pathname.split('/').pop().replace(/\.html$/, '') || 'index';

    const stile = document.createElement('style');
    stile.textContent = `
        [data-barra] { display: flex; gap: .5rem; position: relative; }
        /* Pagine lunghe: quando risali un po' il pulsante torna in alto a destra */
        [data-barra].torna { position: fixed; z-index: 90; right: max(1rem, env(safe-area-inset-right)); top: calc(.75rem + env(safe-area-inset-top)); animation: barra-torna .2s ease-out; } [data-barra].torna .barra-btn { background: #0A2430; box-shadow: 0 6px 20px rgba(5,24,32,.4); } @keyframes barra-torna { from { transform: translateY(-72px); } }
        .barra-btn { min-width: 48px; height: 48px; padding: 0 .85rem; border-radius: 999px; border: 2px solid rgba(255,255,255,.45); background: rgba(10,36,48,.6); color: #fff; font: 700 16px/1 Figtree, system-ui, sans-serif; display: inline-flex; align-items: center; justify-content: center; gap: .45rem; cursor: pointer; }
        .barra-bandiera { display: block; flex: none; width: 28px; height: 28px; border-radius: 50%; overflow: hidden; box-shadow: 0 0 0 1.5px rgba(255,255,255,.7); } .barra-bandiera svg { display: block; width: 100% !important; height: 100% !important; } .barra-lingue .nome { flex: 1; } .barra-lingue .barra-bandiera { box-shadow: 0 0 0 1px #B5C4C8; }
        .barra-btn:hover, .barra-btn[aria-expanded=true] { border-color: #3CD6C6; }
        .barra-btn svg { width: 22px; height: 22px; flex: none; } .barra-btn .giu { width: 12px; height: 12px; }
        .barra-lingue { position: absolute; right: 0; top: 56px; z-index: 80; min-width: 190px; max-height: 60vh; overflow-y: auto; background: #fff; border-radius: 1.25rem; padding: .4rem; box-shadow: 0 18px 40px rgba(5,24,32,.35); }
        .barra-lingue[hidden] { display: none; }
        .barra-lingue button { display: flex; width: 100%; min-height: 48px; align-items: center; justify-content: space-between; gap: 1rem; padding: 0 .9rem; border: 0; border-radius: .9rem; background: none; color: #0A2430; font: 600 17px/1.2 Figtree, system-ui, sans-serif; text-align: left; cursor: pointer; }
        .barra-lingue button:hover { background: #EAF0F1; } .barra-lingue [aria-current] { font-weight: 800; background: #EAF0F1; } .barra-lingue [aria-current]::after { content: '✓'; }
        /* Menu: la carta della costa. Le pagine sono tappe sulla rotta, l'ancora segna dove sei */
        #menu-sito { margin: 0 0 0 auto; width: 100vw; max-width: 460px; height: 100vh; height: 100dvh; max-height: none; border: 0; padding: 0; color: #fff; overflow: hidden; background: #0A2430 url(storie/lontano-nv.webp) right -21vh bottom / auto 150% no-repeat; }
        #menu-sito::backdrop { background: rgba(5,24,32,.65); } html:has(#menu-sito[open]) { overflow: hidden; }
        #menu-sito[open] { animation: menu-entra .24s cubic-bezier(.2,.8,.3,1); } @keyframes menu-entra { from { transform: translateX(48px); opacity: 0; } }
        .menu-dentro { box-sizing: border-box; height: 100%; overflow-y: auto; display: flex; flex-direction: column; padding: 1rem 1.25rem calc(1.25rem + env(safe-area-inset-bottom)); background: linear-gradient(90deg, rgba(10,36,48,.86) 0%, rgba(10,36,48,.8) 58%, rgba(10,36,48,.55) 76%, rgba(10,36,48,0) 96%); }
        .menu-cima { display: flex; justify-content: space-between; align-items: center; gap: .75rem; }
        .menu-lingue { display: flex; flex-wrap: wrap; gap: .5rem; } .menu-lingue button { width: 48px; height: 48px; padding: 0; border: 3px solid transparent; border-radius: 50%; background: #0A2430; display: flex; align-items: center; justify-content: center; cursor: pointer; } .menu-lingue .barra-bandiera { width: 34px; height: 34px; } .menu-lingue .nome { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
        .menu-lingue [aria-current] { border-color: #3CD6C6; }
        .menu-cima .barra-btn { flex: none; background: #0A2430; }
        #menu-sito nav { position: relative; margin: clamp(1rem, 5vh, 2.75rem) 0 1rem; } .menu-rotta { position: absolute; left: 0; top: 0; width: 64px; height: 100%; overflow: visible; pointer-events: none; }
        .menu-rotta path { fill: none; stroke-linejoin: round; stroke-linecap: round; } .menu-rotta .bordo { stroke: #0A2430; stroke-width: 9; } .menu-rotta .linea { stroke: #fff; stroke-width: 4; stroke-dasharray: 1; stroke-dashoffset: 0; } #menu-sito[open] .linea { animation: menu-rotta .7s ease-out; } @keyframes menu-rotta { from { stroke-dashoffset: 1; } to { stroke-dashoffset: 0; } }
        #menu-sito nav a { position: relative; display: flex; align-items: center; min-height: 48px; padding-left: 50px; width: fit-content; color: #fff; text-decoration: none; font: 700 17px/1.2 Figtree, system-ui, sans-serif; }
        #menu-sito nav a.tappa { min-height: 60px; font: 900 34px/.95 "Big Shoulders Display", Impact, sans-serif; } #menu-sito nav a:hover { color: #3CD6C6; }
        .menu-segno { position: absolute; left: var(--x, 4px); top: 50%; width: 32px; height: 32px; margin-top: -16px; border-radius: 50%; background: #3CD6C6; border: 3px solid #0A2430; display: flex; align-items: center; justify-content: center; color: #0A2430; z-index: 1; } .menu-segno svg { width: 18px; height: 18px; display: none; }
        a:not(.tappa) > .menu-segno { width: 14px; height: 14px; margin: -7px 0 0 9px; background: #fff; border-width: 2px; } #menu-sito nav [aria-current] .menu-segno { width: 40px; height: 40px; margin: -20px 0 0 -4px; background: #fff; } #menu-sito nav [aria-current] svg { display: block; width: 22px; height: 22px; }
        .menu-fondo { margin-top: auto; } .menu-mare { margin: 0 0 .9rem; max-width: 21ch; font: 500 16px/1.45 Figtree, system-ui, sans-serif; color: #EAF0F1; }
        #menu-sito .wa { display: flex; align-items: center; justify-content: center; min-height: 56px; border-radius: 999px; background: #3CD6C6; color: #0A2430; text-decoration: none; font: 700 17px/1.2 Figtree, system-ui, sans-serif; }
        #menu-sito .chiama { display: flex; align-items: center; justify-content: center; min-height: 52px; margin-top: .6rem; border-radius: 999px; border: 2px solid #fff; background: rgba(10,36,48,.85); color: #fff; text-decoration: none; font: 700 17px/1.2 Figtree, system-ui, sans-serif; }
        .menu-privacy { display: inline-flex; align-items: center; min-height: 44px; margin-top: .4rem; color: #D3E0E4; font: 500 15px/1.2 Figtree, system-ui, sans-serif; text-underline-offset: 4px; }
        #menu-sito :focus-visible { outline: 3px solid #fff; outline-offset: 3px; box-shadow: none; }
        @media (max-height: 700px) { #menu-sito nav a.tappa { min-height: 48px; font-size: 30px; } #menu-sito nav a { min-height: 44px; } }
        @media (prefers-reduced-motion: reduce) { #menu-sito[open], #menu-sito[open] .linea, [data-barra].torna { animation: none; } }`;
    document.head.appendChild(stile);

    const svg = (d, c) => `<svg viewBox="0 0 24 24" class="${c || ''}" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
    const LINEE = 'M3 6h18M3 12h18M3 18h18', ANCORA = 'M12 8v13M12 8a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5zM7.5 11.5h9M4 14c.6 4.2 3.8 7 8 7s7.4-2.8 8-7';
    const bandiera = l => `<span class="barra-bandiera" aria-hidden="true">${BANDIERE[l]}</span>`;
    const tasti = () => Object.keys(LINGUE).map(l => `<button type="button" lang="${l}" data-lingua="${l}">${bandiera(l)}<span class="nome">${LINGUE[l]}</span></button>`).join('');
    // Pagine pubbliche: un solo pulsante con la lingua e le tre linee. Check-in e portale: solo la lingua, niente che porti fuori strada
    box.innerHTML = conMenu ? `<button type="button" class="barra-btn" id="barra-menu" aria-haspopup="dialog"><span class="sigla"></span>${svg(LINEE)}</button>`
        : `<button type="button" class="barra-btn" id="barra-lingua" aria-expanded="false" aria-controls="barra-lingue"><span class="sigla"></span>${svg('M4 8l8 8 8-8', 'giu')}</button><div class="barra-lingue" id="barra-lingue" hidden>${tasti()}</div>`;
    const bl = box.querySelector('#barra-lingua'), lista = box.querySelector('#barra-lingue'), bm = box.querySelector('#barra-menu');
    if (bl) {
        const apri = si => { lista.hidden = !si; bl.setAttribute('aria-expanded', String(si)); };
        bl.addEventListener('click', () => { apri(lista.hidden); if (!lista.hidden) (lista.querySelector('[aria-current]') || lista.firstElementChild).focus({ preventScroll: true }); });
        lista.addEventListener('click', e => { const b = e.target.closest('[data-lingua]'); if (!b) return; apri(false); bl.focus({ preventScroll: true }); window.setLanguage(b.dataset.lingua); });
        document.addEventListener('click', e => { if (!lista.hidden && !box.contains(e.target)) apri(false); });
        document.addEventListener('keydown', e => { if (e.key === 'Escape' && !lista.hidden) { apri(false); bl.focus(); } });
    }

    let menu = null;
    if (conMenu) {
        menu = document.createElement('dialog'); menu.id = 'menu-sito';
        menu.innerHTML = `<div class="menu-dentro"><div class="menu-cima"><div class="menu-lingue" role="group">${tasti()}</div><button type="button" class="barra-btn chiudi">${svg('M5 5l14 14M19 5L5 19')}</button></div>
            <nav><svg class="menu-rotta" aria-hidden="true"><path class="bordo"/><path class="linea" pathLength="1"/></svg>${LINK.map(([k, u], i) => `<a href="${u}" class="${i < 3 ? 'tappa' : ''}" style="--x:${[2, 14, 0, 8, 2, 10, 4][i]}px"${u === qui + '.html' ? ' aria-current="page"' : ''}><span class="menu-segno" aria-hidden="true">${svg(ANCORA)}</span><span data-voce="${k}"></span></a>`).join('')}</nav>
            <div class="menu-fondo"><p class="menu-mare" hidden></p><a class="wa" data-wa="generico" data-voce="wa" href="https://wa.me/393484364498" target="_blank" rel="noopener"></a><a class="chiama" href="tel:+393484364498" data-chiama>Chiama 348 436 4498</a><a class="menu-privacy" href="privacy.html" data-voce="privacy"></a></div></div>`;
        document.body.appendChild(menu);
        // La rotta passa per tutte le tappe
        const rotta = () => { const n = menu.querySelector('nav'), a = n.getBoundingClientRect(), d = 'M' + [...n.querySelectorAll('.menu-segno')].map(x => { const r = x.getBoundingClientRect(); return (r.left - a.left + r.width / 2).toFixed(1) + ' ' + (r.top - a.top + r.height / 2).toFixed(1); }).join('L'); n.querySelectorAll('path.bordo, path.linea').forEach(p => p.setAttribute('d', d)); };
        bm.addEventListener('click', () => { menu.showModal(); rotta(); caricaMare(); });
        addEventListener('resize', () => { if (menu.open) rotta(); });
        let prima = scrollY; addEventListener('scroll', () => { if (menu.open) return; const y = scrollY, d = y - prima; if (y < 500) box.classList.remove('torna'); else if (Math.abs(d) < 12) return; else box.classList.toggle('torna', d < 0 && d > -innerHeight / 2); prima = y; }, { passive: true });
        menu.addEventListener('click', e => { const b = e.target.closest('[data-lingua]'); if (b) { window.setLanguage(b.dataset.lingua); rotta(); return; } if (e.target === menu || e.target.closest('a, .chiudi')) menu.close(); });
    }
    // Mare di adesso, dalla stessa fonte del portale: solo dati, nessun consiglio. Se manca un valore la riga non esce
    let mare = null, chiesto = false, lingua = 'it';
    async function caricaMare() { if (chiesto) return; chiesto = true; try { const r = await fetch('api/meteo'); const m = r.ok ? await r.json() : {}; if ([m.vento, m.onde, m.acqua].every(x => typeof x === 'number')) { mare = m; scriviMare(); } } catch (e) { chiesto = false; } }
    function scriviMare() { const p = menu.querySelector('.menu-mare'), v = VOCI[lingua]; p.hidden = !mare; if (mare) p.textContent = v.mare.replace('{m}', v.stati[mare.onde <= .5 ? 0 : mare.onde <= 1.25 ? 1 : 2]).replace('{v}', Math.round(mare.vento)).replace('{a}', Math.round(mare.acqua)); }
    function aggiorna(l) {
        lingua = VOCI[l] ? l : 'it'; const v = VOCI[lingua];
        box.querySelector('.sigla').innerHTML = bandiera(lingua);
        (menu || box).querySelectorAll('[data-lingua]').forEach(b => b.dataset.lingua === lingua ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current'));
        if (bl) bl.setAttribute('aria-label', v.lingua + ': ' + LINGUE[lingua]);
        if (!menu) return;
        bm.setAttribute('aria-label', v.menu + ', ' + v.lingua + ': ' + LINGUE[lingua]); menu.setAttribute('aria-label', v.menu); menu.querySelector('.chiudi').setAttribute('aria-label', v.chiudi); menu.querySelector('.menu-lingue').setAttribute('aria-label', v.lingua);
        menu.querySelectorAll('[data-voce]').forEach(a => { a.textContent = v[a.dataset.voce]; });
        scriviMare();
    }
    let l = 'it'; try { l = localStorage.getItem('nauticovi_lang') || 'it'; } catch (e) {}
    aggiorna(LINGUE[l] ? l : 'it');
    window.Barra = { aggiorna };
})();
