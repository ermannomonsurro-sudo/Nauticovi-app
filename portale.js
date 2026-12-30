// Portale di bordo: apertura "Dove andiamo oggi?" con i giri sulla carta illustrata, icona sul telefono.
// Usa da guest.html: poiList, itinerariList, trCMS, currentLang, datiNoleggio, BANCHINA_PARTENZA, confermaAvvioNavigazione. Da storie.js: Storie.carta e Storie.rottaStimata.
(function () {
    'use strict';
    const $ = id => document.getElementById(id);
    const esc = v => String(v == null ? '' : v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const LING = () => { try { const l = document.documentElement.lang; return TESTI[l] ? l : 'it'; } catch (e) { return 'it'; } };
    const T = (k, v) => { let s = TESTI[LING()][k] || TESTI.it[k] || ''; for (const x in v || {}) s = s.replace('{' + x + '}', v[x]); return s; };
    const TESTI = {
        it: {
            dove: 'Dove andiamo oggi, {n}?', dove0: 'Dove andiamo oggi?', com: 'Com’è andata, {n}?', com0: 'Com’è andata?', scegli: 'Scegli il giro', parti: 'Parti con questo giro', benzina: 'Benzina: {l} litri, circa {e} €', stima: 'È una stima, non un consumo certo: cambia con mare, velocità, persone a bordo e soste. Al rientro paghi quella che hai usato davvero, anche se è di più.', carta: 'Carta: {g}, partenza e ritorno in banchina. Tappe: {t}.',
            meteo: '{m}, vento {v} nodi', meteo_a: '{m}, vento {v} nodi, acqua {a}°', meteo_na: 'Meteo non disponibile',
            tappa: 'Tappa {i} di {n}', salta: 'Vai alla tappa {i}', prossima: 'Prossima tappa: {p}', fine_giro: 'Giro finito: rientra in banchina', salta_fine: 'Salta e rientra',
            ic_b: 'Salva il portale sul telefono', ic_x: 'Non mostrare più', ic_ios: 'Tocca Condividi, poi “Aggiungi alla schermata Home”.', ic_altro: 'Apri il menu del browser e tocca “Aggiungi a schermata Home”.', ic_ok: 'Salvato: cerca l’icona Nauticovi sul telefono.'
        },
        en: {
            dove: 'Where to today, {n}?', dove0: 'Where to today?', com: 'How was it, {n}?', com0: 'How was it?', scegli: 'Choose your trip', parti: 'Start this trip', benzina: 'Fuel: {l} litres, about €{e}', stima: 'This is an estimate, not a guaranteed figure: it changes with sea, speed, people on board and stops. When you return you pay for what you actually used, even if it is more.', carta: 'Chart: {g}, starting and ending at the dock. Stops: {t}.',
            meteo: '{m}, wind {v} knots', meteo_a: '{m}, wind {v} knots, water {a}°', meteo_na: 'Weather not available',
            tappa: 'Stop {i} of {n}', salta: 'Go to stop {i}', prossima: 'Next stop: {p}', fine_giro: 'Trip complete: back to the dock', salta_fine: 'Skip and head back',
            ic_b: 'Save the portal on your phone', ic_x: 'Don’t show again', ic_ios: 'Tap Share, then “Add to Home Screen”.', ic_altro: 'Open the browser menu and tap “Add to Home screen”.', ic_ok: 'Saved: look for the Nauticovi icon on your phone.'
        },
        es: {
            dove: '¿Adónde vamos hoy, {n}?', dove0: '¿Adónde vamos hoy?', com: '¿Qué tal ha ido, {n}?', com0: '¿Qué tal ha ido?', scegli: 'Elige la ruta', parti: 'Empezar esta ruta', benzina: 'Gasolina: {l} litros, unos {e} €', stima: 'Es una estimación, no un consumo seguro: cambia con el mar, la velocidad, las personas a bordo y las paradas. Al volver pagas la que has usado de verdad, aunque sea más.', carta: 'Carta: {g}, con salida y regreso al muelle. Paradas: {t}.',
            meteo: '{m}, viento {v} nudos', meteo_a: '{m}, viento {v} nudos, agua {a}°', meteo_na: 'Tiempo no disponible',
            tappa: 'Parada {i} de {n}', salta: 'Ir a la parada {i}', prossima: 'Próxima parada: {p}', fine_giro: 'Ruta terminada: vuelve al muelle', salta_fine: 'Saltar y volver',
            ic_b: 'Guarda el portal en tu teléfono', ic_x: 'No mostrar más', ic_ios: 'Toca Compartir y luego «Añadir a pantalla de inicio».', ic_altro: 'Abre el menú del navegador y toca «Añadir a pantalla de inicio».', ic_ok: 'Guardado: busca el icono de Nauticovi en tu teléfono.'
        }
    };

    // ================= GIRI
    // Giri di partenza, usati finché nel CMS non ce ne sono (Sito › Portale di bordo › Itinerario). Litri: gli stessi del catalogo.
    const GIRI_BASE = [
        { id: 'isola', posti: [/leone/i, /azzurra/i], it: ['Giro dell’isola', 'Mezza giornata, 4–7 litri', 'Due grotte da scoprire a nuoto, a pochi minuti dalla banchina.'], en: ['Around the island', 'Half day, 4–7 litres', 'Two caves to explore by swimming, a few minutes from the dock.'], es: ['Vuelta a la isla', 'Medio día, 4–7 litros', 'Dos cuevas para descubrir a nado, a pocos minutos del muelle.'] },
        { id: 'arco', posti: [/leone/i, /azzurra/i, /magno/i], it: ['Isola e Arco Magno', 'Mezza giornata, 10–15 litri', 'Prima le grotte dell’isola, poi l’arco di roccia di San Nicola Arcella.'], en: ['Island and Arco Magno', 'Half day, 10–15 litres', 'The island caves first, then the rock arch of San Nicola Arcella.'], es: ['Isla y Arco Magno', 'Medio día, 10–15 litros', 'Primero las cuevas de la isla y luego el arco de roca de San Nicola Arcella.'] },
        { id: 'tour', posti: [/magno/i, /leone/i, /azzurra/i, /castrocucco|maratea/i], it: ['Tour completo', 'Giornata intera, 22–30 litri', 'Arco Magno, le grotte dell’isola e gran finale nelle acque di Maratea.'], en: ['Full tour', 'Full day, 22–30 litres', 'Arco Magno, the island caves and a grand finale in the waters of Maratea.'], es: ['Tour completo', 'Día completo, 22–30 litros', 'Arco Magno, las cuevas de la isla y gran final en las aguas de Maratea.'] }
    ];
    const breve = p => String(trCMS(p, 'titolo') || '').split(/\s+\(/)[0];
    const conGps = p => p && +p.latitudine && +p.longitudine;
    function giri() {
        const lista = typeof poiList !== 'undefined' ? poiList : [];
        const cms = (typeof itinerariList !== 'undefined' ? itinerariList : []).map(g => {
            const t = (Array.isArray(g.tappe) ? g.tappe : []).map(id => lista.find(p => String(p.id) === String(id))).filter(conGps);
            return { id: String(g.id), titolo: trCMS(g, 'titolo'), info: trCMS(g, 'sottotitolo'), testo: trCMS(g, 'descrizione'), tappe: t.length ? t : (conGps(g) ? [g] : []) };
        }).filter(g => g.tappe.length);
        if (cms.length) return cms;
        const l = LING();
        return GIRI_BASE.map(g => ({ id: g.id, titolo: g[l][0], info: g[l][1], testo: g[l][2], tappe: g.posti.map(r => lista.find(p => r.test(p.titolo || ''))).filter(conGps) })).filter((g, i) => g.tappe.length === GIRI_BASE[i].posti.length);
    }
    let scelto = null, turno = 0;
    const rotte = {};
    function disegna() {
        const box = $('sec-giri'); if (!box) return;
        const G = giri(); box.classList.toggle('sel-vuoto', !G.length); if (!G.length) return;
        const g = G.find(x => x.id === scelto) || G[0]; scelto = g.id;
        $('giri-scelta').style.gridTemplateColumns = G.length <= 3 ? `repeat(${G.length}, minmax(0, 1fr))` : '';
        $('giri-scelta').classList.toggle('giri-molti', G.length > 3);
        $('giri-scelta').setAttribute('aria-label', T('scegli'));
        const fuoco = document.activeElement && document.activeElement.dataset && document.activeElement.dataset.giro;
        $('giri-scelta').innerHTML = G.map(x => `<button type="button" data-giro="${esc(x.id)}" aria-pressed="${x === g}" class="giro-btn">${esc(x.titolo)}</button>`).join('');
        if (fuoco) $('giri-scelta').querySelector(`[data-giro="${CSS.escape(g.id)}"]`)?.focus();
        $('giro-parti-txt').textContent = T('parti');
        // Litri dal gestionale ("… 10–15 litri"), spesa a 2,50 € al litro arrotondata a 5 € (come nel catalogo). Sempre con l'avviso che è una stima
        const l = /(\d+)\s*[–-]\s*(\d+)\s*lit/i.exec(g.info || ''), euro = x => Math.ceil(x * 2.5 / 5) * 5;
        $('giro-benzina').textContent = l ? T('benzina', { l: l[1] + '–' + l[2], e: euro(+l[1]) + '–' + euro(+l[2]) }) : '';
        $('giro-stima').textContent = l ? T('stima') : '';
        $('giro-tappe').innerHTML = g.tappe.map((p, i) => `<li><span aria-hidden="true">${i + 1}</span>${esc(breve(p))}</li>`).join('');
        carta(g);
    }
    async function carta(g) {
        const box = $('giro-carta'), banchina = { lat: +BANCHINA_PARTENZA.latitudine, lng: +BANCHINA_PARTENZA.longitudine };
        const luoghi = g.tappe.map((p, i) => ({ id: String(i), lat: +p.latitudine, lng: +p.longitudine, t: i + 1 }));
        box.setAttribute('aria-label', T('carta', { g: g.titolo, t: g.tappe.map(breve).join(', ') }));
        const chiave = JSON.stringify(luoghi.map(p => [p.lat, p.lng]).concat([[banchina.lat, banchina.lng]]));
        if (box.dataset.chiave === chiave) return; // stessa carta, cambia solo la lingua
        const mio = ++turno;
        const c = window.Storie && Storie.carta && Storie.carta(banchina, luoghi);
        if (!c) { box.dataset.chiave = ''; box.innerHTML = ''; box.classList.add('senza-carta'); return; }
        box.classList.remove('senza-carta'); box.dataset.chiave = chiave;
        const pt = luoghi.map(p => c.punto(p.lat, p.lng)), b = c.punto(banchina.lat, banchina.lng), ys = pt.concat([b]).map(p => p[1]);
        const alto = Math.max(...ys) - Math.min(...ys), y0 = Math.max(0, Math.min(960, (Math.min(...ys) + Math.max(...ys)) / 2 - 480 + (alto < 600 ? 90 : 0))); // giri corti: spazio in basso per il pulsante
        const palla = (p, dentro, cls) => `<g transform="translate(${p[0].toFixed(1)} ${p[1].toFixed(1)})" class="${cls}">${dentro}</g>`;
        box.innerHTML = `<svg viewBox="0 ${y0.toFixed(0)} 1080 960" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><image href="storie/${c.sc}-nv.webp" width="1080" height="1920"/><path class="scia"/><path class="rotta" pathLength="1"/>
            ${palla(b, '<circle r="40"/><text dy="15">\uf13d</text>', 'molo')}${pt.map((p, i) => palla(p, `<circle r="37"/><text dy="17">${i + 1}</text>`, 'tappa')).join('')}</svg>`;
        try {
            const r = rotte[chiave] || (rotte[chiave] = await Storie.rottaStimata(banchina, luoghi));
            if (mio !== turno || !r) return;
            const p = r.punti.map(x => c.punto(x[0], x[1]));
            let d = `M${p[0].map(n => n.toFixed(1))}`; for (let i = 1; i < p.length - 1; i++) d += `Q${p[i].map(n => n.toFixed(1))} ${(p[i][0] + p[i + 1][0]) / 2} ${(p[i][1] + p[i + 1][1]) / 2}`; d += `L${p[p.length - 1].map(n => n.toFixed(1))}`;
            box.querySelectorAll('path').forEach(e => e.setAttribute('d', d)); box.querySelector('svg').classList.add('viva');
        } catch (e) { /* senza rotta restano le tappe numerate */ }
    }

    // ---- Avanzamento: una tappa alla volta nel navigatore
    let giro = null, vicino = false;
    function parti() { const g = giri().find(x => x.id === scelto); if (!g) return; giro = { tappe: g.tappe, i: 0 }; vaiTappa(); }
    function vaiTappa() { vicino = false; destinazioneSelezionata = giro.tappe[giro.i]; confermaAvvioNavigazione(true); aggiornaProssima(); }
    function avanti() { if (!giro) return; if (giro.i < giro.tappe.length - 1) { giro.i++; vaiTappa(); } else { ferma(); rottaRientroBanchina(); } }
    function ferma() { giro = null; aggiornaProssima(); }
    function hud(dist) { if (!giro) return; const v = dist < (vicino ? 400 : 250); if (v !== vicino) { vicino = v; aggiornaProssima(); } }
    function aggiornaProssima() {
        const b = $('hud-prossima'); if (!b) return;
        b.classList.toggle('hidden', !giro); if (!giro) return;
        const ultima = giro.i === giro.tappe.length - 1;
        b.classList.toggle('arrivo', vicino);
        $('hud-prossima-tappa').textContent = T('tappa', { i: giro.i + 1, n: giro.tappe.length });
        $('hud-prossima-txt').textContent = ultima ? T(vicino ? 'fine_giro' : 'salta_fine') : vicino ? T('prossima', { p: breve(giro.tappe[giro.i + 1]) }) : T('salta', { i: giro.i + 2 });
    }

    // ================= ICONA SUL TELEFONO: apre il portale di questo noleggio, non la home del sito
    let invito = null;
    window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); invito = e; });
    const installato = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
    // Una riga sola: chiusa con la X non torna più su questo telefono
    function icona(dove) {
        if (!dove) return; let chiusa = false; try { chiusa = !!localStorage.getItem('nauticovi_icona_chiusa'); } catch (e) {}
        if (chiusa || installato()) { dove.innerHTML = ''; return; }
        dove.innerHTML = `<div class="icona-riga"><button type="button" class="icona-btn"><img src="app-icon-192.png" alt="" width="36" height="36"><span>${esc(T('ic_b'))}</span></button><button type="button" class="icona-via" aria-label="${esc(T('ic_x'))}"><i class="fa-solid fa-xmark" aria-hidden="true"></i></button></div><p class="icona-come" aria-live="polite"></p>`;
        dove.querySelector('.icona-via').onclick = () => { try { localStorage.setItem('nauticovi_icona_chiusa', '1'); } catch (e) {} dove.innerHTML = ''; };
        dove.querySelector('.icona-btn').onclick = async () => {
            const s = dove.querySelector('.icona-come');
            if (invito) { invito.prompt(); const r = await invito.userChoice; invito = null; if (r.outcome === 'accepted') s.textContent = T('ic_ok'); return; }
            s.textContent = T(/iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1) ? 'ic_ios' : 'ic_altro');
        };
    }

    // ================= Testi che cambiano
    let rientrati = false;
    function saluto(nome) { const k = rientrati ? 'com' : 'dove'; return nome ? T(k, { n: nome }) : T(k + '0'); }
    // Il diario avvisa quando la giornata è finita: il saluto passa da "Dove andiamo" a "Com'è andata"
    function finita(si) { if (si === rientrati) return; rientrati = si; const h = $('welcome-nome'); if (h) h.textContent = saluto(typeof nomeClientePersonalizzato !== 'undefined' ? nomeClientePersonalizzato : ''); }
    function meteo(m, mare, livello) {
        const r = $('meteo-riga'); if (!r) return;
        r.querySelector('span').textContent = livello === 'na' || m.vento == null || m.onde == null ? T('meteo_na') : T(m.acqua == null ? 'meteo' : 'meteo_a', { m: mare, v: Math.round(m.vento), a: Math.round(m.acqua || 0) });
        r.classList.remove('hidden');
    }
    function lingua() { disegna(); aggiornaProssima(); icona($('icona-portale')); }
    document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-giro]'); if (b) { scelto = b.dataset.giro; disegna(); } });
    window.Portale = { disegna, parti, avanti, ferma, hud, icona, finita, saluto, meteo, lingua };
})();
