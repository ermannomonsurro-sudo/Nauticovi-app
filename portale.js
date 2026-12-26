// Portale di bordo: apertura "Dove andiamo oggi?" con i giri sulla carta illustrata, lista "Pronti a partire?", icona sul telefono.
// Usa da guest.html: poiList, itinerariList, trCMS, currentLang, datiNoleggio, BANCHINA_PARTENZA, confermaAvvioNavigazione, apriSOS. Da storie.js: Storie.carta e Storie.rottaStimata.
(function () {
    'use strict';
    const $ = id => document.getElementById(id), idNol = (new URLSearchParams(location.search).get('id') || '').trim();
    const esc = v => String(v == null ? '' : v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const LING = () => { try { const l = document.documentElement.lang; return TESTI[l] ? l : 'it'; } catch (e) { return 'it'; } };
    const T = (k, v) => { let s = TESTI[LING()][k] || TESTI.it[k] || ''; for (const x in v || {}) s = s.replace('{' + x + '}', v[x]); return s; };
    const TESTI = {
        it: {
            dove: 'Dove andiamo oggi, {n}?', dove0: 'Dove andiamo oggi?', scegli: 'Scegli il giro', parti: 'Parti con questo giro', indicativa: 'Rotta indicativa: in mare segui il navigatore.', carta: 'Carta del giro {g}, partenza e ritorno in banchina. Tappe: {t}.',
            meteo: '{m}, vento {v} nodi', meteo_a: '{m}, vento {v} nodi, acqua {a}°', meteo_na: 'Meteo non disponibile: guarda il mare e chiedi a noi.',
            tappa: 'Tappa {i} di {n}', salta: 'Vai alla tappa {i}', prossima: 'Prossima tappa: {p}', fine_giro: 'Giro finito: rientra in banchina', salta_fine: 'Salta e rientra',
            pr_t: 'Pronti a partire?', pr_p: 'Quattro cose da sapere, un minuto. In banchina te le facciamo vedere dal vivo.', pr_vai: 'Siamo pronti, apri il portale', pr_mancano: 'Tocca “Ho capito” su ogni punto: ne mancano {n}.', pr_manca: 'Tocca “Ho capito” anche sull’ultimo punto.', pr_ok: 'Ho capito', pr_salta: 'Sono già in mare: apri subito', pr_sos: 'SOS', pr_letto: 'Sei pronto: il giorno dell’uscita si apre subito il portale.', pr_leggi: 'Intanto, preparati',
            m1: 'Motore', m1p: 'Leva in folle (N) e stacco di sicurezza agganciato. Solo dopo giri la chiave.', m2: 'Ancora', m2p: 'Calala dove vedi sabbia chiara. Mai su rocce o posidonia.', m3: 'Distanze', m3p: 'Almeno 200 metri dalle spiagge con bagnanti e 150 dalla costa rocciosa. Se il navigatore segnala una zona vietata, allontanati.', m4: 'Rientro e carburante', m4p: 'Torna in banchina entro le {o}. Il carburante si paga lì, in base al consumo.', m4p0: 'Torna in banchina all’ora concordata. Il carburante si paga lì, in base al consumo.',
            ic_b: 'Salva il portale sul telefono', ic_p: 'Lo ritrovi con un tocco, senza cercare il messaggio.', ic_ios: 'Tocca Condividi, poi “Aggiungi alla schermata Home”.', ic_altro: 'Apri il menu del browser e tocca “Aggiungi a schermata Home”.', ic_ok: 'Salvato: cerca l’icona Nauticovi sul telefono.'
        },
        en: {
            dove: 'Where to today, {n}?', dove0: 'Where to today?', scegli: 'Choose your trip', parti: 'Start this trip', indicativa: 'Approximate route: at sea, follow the navigator.', carta: 'Chart of the trip {g}, starting and ending at the dock. Stops: {t}.',
            meteo: '{m}, wind {v} knots', meteo_a: '{m}, wind {v} knots, water {a}°', meteo_na: 'Weather not available: check the sea and ask us.',
            tappa: 'Stop {i} of {n}', salta: 'Go to stop {i}', prossima: 'Next stop: {p}', fine_giro: 'Trip complete: back to the dock', salta_fine: 'Skip and head back',
            pr_t: 'Ready to go?', pr_p: 'Four things to know, one minute. We will show you everything at the dock too.', pr_vai: 'We are ready, open the portal', pr_mancano: 'Tap “Got it” on each point: {n} left.', pr_manca: 'Tap “Got it” on the last point too.', pr_ok: 'Got it', pr_salta: 'Already at sea: open now', pr_sos: 'SOS', pr_letto: 'You are ready: on the day, the portal opens straight away.', pr_leggi: 'Meanwhile, get ready',
            m1: 'Engine', m1p: 'Lever in neutral (N) and safety cord attached. Only then turn the key.', m2: 'Anchor', m2p: 'Drop it where you see light sand. Never on rocks or posidonia.', m3: 'Distances', m3p: 'Stay at least 200 metres from beaches with swimmers and 150 from the rocky coast. If the navigator warns of a restricted area, move away.', m4: 'Return and fuel', m4p: 'Be back at the dock by {o}. Fuel is paid there, based on what you used.', m4p0: 'Be back at the dock at the agreed time. Fuel is paid there, based on what you used.',
            ic_b: 'Save the portal on your phone', ic_p: 'Find it in one tap, without looking for the message.', ic_ios: 'Tap Share, then “Add to Home Screen”.', ic_altro: 'Open the browser menu and tap “Add to Home screen”.', ic_ok: 'Saved: look for the Nauticovi icon on your phone.'
        },
        es: {
            dove: '¿Adónde vamos hoy, {n}?', dove0: '¿Adónde vamos hoy?', scegli: 'Elige la ruta', parti: 'Empezar esta ruta', indicativa: 'Ruta aproximada: en el mar sigue el navegador.', carta: 'Carta de la ruta {g}, con salida y regreso al muelle. Paradas: {t}.',
            meteo: '{m}, viento {v} nudos', meteo_a: '{m}, viento {v} nudos, agua {a}°', meteo_na: 'Tiempo no disponible: observa el mar y pregúntanos.',
            tappa: 'Parada {i} de {n}', salta: 'Ir a la parada {i}', prossima: 'Próxima parada: {p}', fine_giro: 'Ruta terminada: vuelve al muelle', salta_fine: 'Saltar y volver',
            pr_t: '¿Listos para zarpar?', pr_p: 'Cuatro cosas que saber, un minuto. En el muelle también te las enseñamos.', pr_vai: 'Estamos listos, abrir el portal', pr_mancano: 'Toca «Entendido» en cada punto: faltan {n}.', pr_manca: 'Toca «Entendido» también en el último punto.', pr_ok: 'Entendido', pr_salta: 'Ya estoy en el mar: abrir ahora', pr_sos: 'SOS', pr_letto: 'Todo listo: el día de la salida el portal se abre directamente.', pr_leggi: 'Mientras tanto, prepárate',
            m1: 'Motor', m1p: 'Palanca en punto muerto (N) y cordón de seguridad enganchado. Solo entonces gira la llave.', m2: 'Ancla', m2p: 'Échala donde veas arena clara. Nunca sobre rocas o posidonia.', m3: 'Distancias', m3p: 'Al menos 200 metros de las playas con bañistas y 150 de la costa rocosa. Si el navegador avisa de una zona prohibida, aléjate.', m4: 'Regreso y combustible', m4p: 'Vuelve al muelle antes de las {o}. El combustible se paga allí, según el consumo.', m4p0: 'Vuelve al muelle a la hora acordada. El combustible se paga allí, según el consumo.',
            ic_b: 'Guarda el portal en tu teléfono', ic_p: 'Lo encuentras con un toque, sin buscar el mensaje.', ic_ios: 'Toca Compartir y luego «Añadir a pantalla de inicio».', ic_altro: 'Abre el menú del navegador y toca «Añadir a pantalla de inicio».', ic_ok: 'Guardado: busca el icono de Nauticovi en tu teléfono.'
        }
    };

    // ================= GIRI
    // Giri di partenza, usati finché nel CMS non ce ne sono (Sito › Portale di bordo › Itinerario). Litri: gli stessi del catalogo.
    const GIRI_BASE = [
        { id: 'isola', posti: [/leone/i, /azzurra/i], it: ['Giro dell’isola', 'Mezza giornata, 4–7 litri', 'Le due grotte più belle dell’Isola di Dino, a pochi minuti dalla banchina.'], en: ['Around the island', 'Half day, 4–7 litres', 'The two finest caves of Dino Island, a few minutes from the dock.'], es: ['Vuelta a la isla', 'Medio día, 4–7 litros', 'Las dos cuevas más bonitas de la Isla de Dino, a pocos minutos del muelle.'] },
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
        $('giro-info').textContent = g.info || '';
        $('giro-testo').textContent = g.testo || '';
        $('giro-tappe').innerHTML = g.tappe.map((p, i) => `<li><span aria-hidden="true">${i + 1}</span>${esc(breve(p))}</li>`).join('');
        $('giro-nota').textContent = T('indicativa');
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

    // ================= PRONTI A PARTIRE?
    const CH = 'nauticovi_pronti_' + (idNol || 'prova'), ICO = ['fa-key', 'fa-anchor', 'fa-ruler-horizontal', 'fa-gas-pump'];
    let capiti = [false, false, false, false], quando = null;
    const fatto = () => { try { return !!localStorage.getItem(CH); } catch (e) { return false; } };
    const segna = () => { try { localStorage.setItem(CH, String(Date.now())); } catch (e) {} };
    // dove: elemento che ospita la lista. prima = true il giorno prima dell'uscita (il portale è ancora chiuso)
    function lista(dove, prima) {
        const o = ((typeof datiNoleggio !== 'undefined' && datiNoleggio.rientro) || '').trim(), n = capiti.filter(x => !x).length;
        dove.innerHTML = `<div class="pronti">
            <${prima ? 'h2' : 'h1'} class="font-display font-black uppercase text-[44px] leading-[0.9] text-slate-900" id="pronti-t" tabindex="-1">${esc(prima ? T('pr_leggi') : T('pr_t'))}</${prima ? 'h2' : 'h1'}>
            <p class="text-[16px] text-slate-700 leading-relaxed mt-3">${esc(T('pr_p'))}</p>
            <ul class="mt-5">${[1, 2, 3, 4].map((k, i) => `<li class="${capiti[i] ? 'fatto' : ''}">
                <i class="fa-solid ${ICO[i]}" aria-hidden="true"></i>
                <div><${prima ? 'h3' : 'h2'} class="font-display font-black text-[26px] leading-none text-slate-900" id="pr-${k}">${esc(T('m' + k))}</${prima ? 'h3' : 'h2'}><p class="text-[16px] text-slate-700 leading-snug mt-1.5">${esc(k === 4 ? (o ? T('m4p', { o }) : T('m4p0')) : T('m' + k + 'p'))}</p>
                <button type="button" data-ok="${i}" aria-pressed="${capiti[i]}" aria-describedby="pr-${k}"><span class="tacca" aria-hidden="true"><i class="fa-solid fa-check"></i></span>${esc(T('pr_ok'))}</button></div></li>`).join('')}</ul>
            <p id="pronti-stato" role="status" class="text-[15px] font-bold text-slate-700 text-center mt-5">${n ? esc(n === 1 ? T('pr_manca') : T('pr_mancano', { n })) : (prima ? esc(T('pr_letto')) : '')}</p>
            ${prima ? '' : `<button type="button" id="pronti-vai" class="mt-3 w-full min-h-[56px] rounded-full bg-onda text-slate-900 font-extrabold text-[18px]" aria-disabled="${n > 0}">${esc(T('pr_vai'))}</button>
            <div class="mt-3 flex gap-2"><button type="button" id="pronti-salta" class="flex-1 min-h-[48px] rounded-full border-2 border-slate-900 text-slate-900 font-bold text-[15px] px-3">${esc(T('pr_salta'))}</button><button type="button" onclick="apriSOS()" class="min-h-[48px] min-w-[76px] rounded-full bg-red-700 text-white font-black text-[16px]">${esc(T('pr_sos'))}</button></div>`}
        </div>`;
        dove.querySelectorAll('[data-ok]').forEach(b => b.onclick = () => { const i = +b.dataset.ok; capiti[i] = !capiti[i]; if (capiti.every(Boolean)) segna(); lista(dove, prima); dove.querySelector(`[data-ok="${i}"]`).focus({ preventScroll: true }); });
        const vai = $('pronti-vai'); if (vai) vai.onclick = () => { if (capiti.every(Boolean)) { segna(); chiudi(); } else dove.querySelector('[data-ok][aria-pressed="false"]').focus(); };
        const salta = $('pronti-salta'); if (salta) salta.onclick = () => { segna(); chiudi(); };
        quando = () => lista(dove, prima);
    }
    function chiudi() { quando = null; $('sec-pronti').innerHTML = ''; document.body.classList.remove('da-preparare'); window.scrollTo(0, 0); $('welcome-nome')?.focus({ preventScroll: true }); }
    // Prima apertura nel giorno dell'uscita: la lista viene prima del portale (?pronti=1 la rimostra, per provarla)
    function prepara() {
        const rifai = new URLSearchParams(location.search).get('pronti') === '1';
        if (fatto() && !rifai) return;
        document.body.classList.add('da-preparare'); lista($('sec-pronti'), false);
    }
    function prepiPrima(dove) { if (dove) { if (fatto()) capiti = [true, true, true, true]; lista(dove, true); } }

    // ================= ICONA SUL TELEFONO: apre il portale di questo noleggio, non la home del sito
    let invito = null;
    window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); invito = e; });
    const installato = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
    function icona(dove) {
        if (!dove) return; if (installato()) { dove.innerHTML = ''; return; }
        dove.innerHTML = `<button type="button" class="icona-btn"><img src="app-icon-192.png" alt="" width="48" height="48"><span><b>${esc(T('ic_b'))}</b><small aria-live="polite">${esc(T('ic_p'))}</small></span></button>`;
        dove.firstElementChild.onclick = async () => {
            const s = dove.querySelector('small');
            if (invito) { invito.prompt(); const r = await invito.userChoice; invito = null; if (r.outcome === 'accepted') s.textContent = T('ic_ok'); return; }
            s.textContent = T(/iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1) ? 'ic_ios' : 'ic_altro');
        };
    }

    // ================= Testi che cambiano
    function saluto(nome) { return nome ? T('dove', { n: nome }) : T('dove0'); }
    function meteo(m, mare, livello) {
        const r = $('meteo-riga'); if (!r) return;
        r.querySelector('span').textContent = livello === 'na' || m.vento == null || m.onde == null ? T('meteo_na') : T(m.acqua == null ? 'meteo' : 'meteo_a', { m: mare, v: Math.round(m.vento), a: Math.round(m.acqua || 0) });
        r.dataset.livello = livello; r.classList.remove('hidden');
    }
    function lingua() { disegna(); aggiornaProssima(); if (quando) quando(); icona($('icona-portale')); }
    document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-giro]'); if (b) { scelto = b.dataset.giro; disegna(); } });
    window.Portale = { disegna, parti, avanti, ferma, hud, prepara, prepiPrima, icona, saluto, meteo, lingua };
})();
