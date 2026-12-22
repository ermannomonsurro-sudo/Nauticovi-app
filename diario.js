// Diario di bordo del portale (guest.html).
// Registra il percorso, i posti raggiunti e le foto scattate dall'app SOLO sul telefono del cliente
// (localStorage + IndexedDB): niente va a Supabase. A fine giornata mostra il diario, crea l'immagine
// 1080x1920 per le storie Instagram e invita alla recensione. Si cancella da solo dopo 10 giorni.
(function () {
    'use strict';
    const HANDLE = '@noleggio_barche_praia';
    const LINK_RECENSIONE = 'https://share.google/x81whRHwldPZQKUrw';
    const MAX_FOTO = 30, LATO_FOTO = 1400, GIORNI = 10;
    const OGNI_S = 30, OGNI_M = 50, RAGGIO_POSTO = 500, LONTANO_M = 500, VICINO_BANCHINA = 150;

    const TESTI = {
        it: {
            titolo: 'Diario di bordo', giornata: 'La tua giornata', giornata_nome: 'La tua giornata, {nome}', chiudi: 'Chiudi',
            miglia: 'miglia', in_mare: 'in mare', posti: 'posti', puntuale: 'Rientrato puntuale',
            vuoto: 'Il percorso compare qui mentre navighi con il portale aperto.',
            passato: 'Sei passato da', sosta: 'sosta {d}', nessun_posto: 'Nessuna meta raggiunta, per ora.',
            foto_t: 'Le tue foto', foto_p: 'Ogni foto finisce nel diario, nel punto in cui l\'hai scattata. Restano solo sul tuo telefono.',
            foto_vuoto: 'Nessuna foto: tocca «Scatta» nel navigatore quando sei fermo.', aggiungi: 'Aggiungi una foto', elimina: 'Elimina foto',
            foto_max: 'Hai raggiunto 30 foto: eliminane una per aggiungerne altre.', foto_err: 'Non sono riuscito a salvare la foto. Riprova.',
            scatta: 'Scatta', scatta_fermo: 'Per scattare fermati: guida sempre con gli occhi sul mare.',
            storia_t: 'Condividi: -10%', storia_p: 'Pubblica la storia e tagga ' + HANDLE + ': ti mandiamo il 10% di sconto sul prossimo noleggio, entro la stagione.',
            condividi: 'Condividi nelle storie', preparo: 'Preparo la storia…', scaricata: 'Storia salvata: aprila dalla galleria e pubblicala su Instagram.',
            grazie: 'Grazie, {nome}!', grazie_anon: 'Grazie!', grazie_p: 'Speriamo che la giornata in mare ti sia piaciuta. Ti va di raccontarla?',
            recensione: 'Scrivi una recensione', due_min: 'Bastano due minuti e ci aiuti tantissimo.',
            privacy: 'Il diario resta solo su questo telefono e si cancella da solo dopo 10 giorni.', apri: 'Il tuo diario di bordo',
            storia_titolo: 'La mia giornata\nin mare', banchina: 'Banchina', h: 'h', min: 'min'
        },
        en: {
            titolo: 'Logbook', giornata: 'Your day', giornata_nome: 'Your day, {nome}', chiudi: 'Close',
            miglia: 'miles', in_mare: 'at sea', posti: 'places', puntuale: 'Back on time',
            vuoto: 'Your route appears here while you sail with the portal open.',
            passato: 'You passed by', sosta: 'stop {d}', nessun_posto: 'No destination reached yet.',
            foto_t: 'Your photos', foto_p: 'Each photo goes in the logbook, where you took it. They stay on your phone only.',
            foto_vuoto: 'No photos yet: tap “Photo” in the navigator when you are stopped.', aggiungi: 'Add a photo', elimina: 'Delete photo',
            foto_max: 'You have 30 photos: delete one to add more.', foto_err: 'The photo could not be saved. Try again.',
            scatta: 'Photo', scatta_fermo: 'Stop before taking a photo: keep your eyes on the sea.',
            storia_t: 'Share: 10% off', storia_p: 'Post the story and tag ' + HANDLE + ': we will send you 10% off your next rental, this season.',
            condividi: 'Share to stories', preparo: 'Preparing your story…', scaricata: 'Story saved: open it from your gallery and post it on Instagram.',
            grazie: 'Thank you, {nome}!', grazie_anon: 'Thank you!', grazie_p: 'We hope you enjoyed your day at sea. Would you tell others about it?',
            recensione: 'Write a review', due_min: 'It takes two minutes and helps us a lot.',
            privacy: 'Your logbook stays on this phone only and deletes itself after 10 days.', apri: 'Your logbook',
            storia_titolo: 'My day\nat sea', banchina: 'Dock', h: 'h', min: 'min'
        },
        es: {
            titolo: 'Diario de a bordo', giornata: 'Tu día', giornata_nome: 'Tu día, {nome}', chiudi: 'Cerrar',
            miglia: 'millas', in_mare: 'en el mar', posti: 'lugares', puntuale: 'Regreso puntual',
            vuoto: 'Tu ruta aparece aquí mientras navegas con el portal abierto.',
            passato: 'Pasaste por', sosta: 'parada {d}', nessun_posto: 'Aún no has llegado a ningún destino.',
            foto_t: 'Tus fotos', foto_p: 'Cada foto va al diario, en el punto donde la hiciste. Se quedan solo en tu teléfono.',
            foto_vuoto: 'Sin fotos: toca «Foto» en el navegador cuando estés parado.', aggiungi: 'Añadir una foto', elimina: 'Borrar foto',
            foto_max: 'Tienes 30 fotos: borra una para añadir más.', foto_err: 'No se pudo guardar la foto. Inténtalo de nuevo.',
            scatta: 'Foto', scatta_fermo: 'Detente para hacer fotos: mira siempre el mar.',
            storia_t: 'Comparte: -10%', storia_p: 'Publica la historia y etiqueta a ' + HANDLE + ': te enviamos un 10% de descuento en el próximo alquiler, esta temporada.',
            condividi: 'Compartir en historias', preparo: 'Preparando la historia…', scaricata: 'Historia guardada: ábrela desde la galería y publícala en Instagram.',
            grazie: '¡Gracias, {nome}!', grazie_anon: '¡Gracias!', grazie_p: 'Esperamos que hayas disfrutado del día en el mar. ¿Nos lo cuentas?',
            recensione: 'Escribir una reseña', due_min: 'Son dos minutos y nos ayudas mucho.',
            privacy: 'El diario se queda solo en este teléfono y se borra solo a los 10 días.', apri: 'Tu diario de a bordo',
            storia_titolo: 'Mi día\nen el mar', banchina: 'Muelle', h: 'h', min: 'min'
        }
    };
    const lingua = () => { try { return (typeof currentLang !== 'undefined' && currentLang) || localStorage.getItem('nauticovi_lang') || 'it'; } catch (e) { return 'it'; } };
    const T = k => (TESTI[lingua()] || TESTI.it)[k] || TESTI.it[k] || k;
    const esc = v => String(v == null ? '' : v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
    const num = (n, d) => n.toFixed(d).replace('.', lingua() === 'en' ? '.' : ',');

    // ---- Chiave del noleggio (?id=UUID, altrimenti la data)
    const qs = new URLSearchParams(location.search);
    const CHIAVE = 'nauticovi_diario_' + ((qs.get('id') || '').trim() || ('giorno_' + (qs.get('date') || new Date().toISOString().slice(0, 10))));

    function pulisciVecchi() {
        try {
            const limite = Date.now() - GIORNI * 864e5;
            for (let i = localStorage.length - 1; i >= 0; i--) {
                const k = localStorage.key(i);
                if (!k || !k.startsWith('nauticovi_diario_')) continue;
                let r = null; try { r = JSON.parse(localStorage.getItem(k)); } catch (e) {}
                if (!r || (r.creato || 0) < limite) { localStorage.removeItem(k); eliminaFotoDi(k); }
            }
        } catch (e) {}
    }

    let rec = null;
    function carica() {
        if (rec) return rec;
        try { rec = JSON.parse(localStorage.getItem(CHIAVE) || 'null'); } catch (e) { rec = null; }
        if (!rec || rec.v !== 1) rec = { v: 1, creato: Date.now(), punti: [], posti: {}, lontano: false, arrivo: null, aperto: false };
        return rec;
    }
    let timerSalva = null;
    function salva(subito) {
        clearTimeout(timerSalva);
        const f = () => { try { localStorage.setItem(CHIAVE, JSON.stringify(rec)); } catch (e) { if (rec.punti.length > 500) { rec.punti = rec.punti.filter((_, i) => i % 2 === 0); try { localStorage.setItem(CHIAVE, JSON.stringify(rec)); } catch (e2) {} } } };
        if (subito) f(); else timerSalva = setTimeout(f, 2000);
    }

    // ---- Calcoli
    function metri(a, b, c, d) {
        const R = 6371000, r = Math.PI / 180, x = (c - a) * r, y = (d - b) * r;
        const h = Math.sin(x / 2) ** 2 + Math.cos(a * r) * Math.cos(c * r) * Math.sin(y / 2) ** 2;
        return 2 * R * Math.asin(Math.sqrt(h));
    }
    function banchina() {
        try { return { lat: +BANCHINA_PARTENZA.latitudine, lng: +BANCHINA_PARTENZA.longitudine }; } catch (e) { return { lat: 39.882, lng: 15.776 }; }
    }
    function coordsPosto(p) {
        try { const c = parseSmartCoords(p.latitudine, p.longitudine, p.sottotitolo); if (c && c.lat && c.lng) return c; } catch (e) {}
        return (+p.latitudine && +p.longitudine) ? { lat: +p.latitudine, lng: +p.longitudine } : null;
    }
    function titoloPosto(o) { try { return trCMS(o, 'titolo') || o.titolo; } catch (e) { return o.titolo || ''; } }
    function durata(sec) {
        const m = Math.round(sec / 60);
        if (m < 60) return m + ' ' + T('min');
        const h = Math.floor(m / 60), r = m % 60;
        return h + ' ' + T('h') + (r ? ' ' + String(r).padStart(2, '0') : '');
    }
    function oraDa(t) { const d = new Date(t * 1000); return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); }
    function nome() {
        try { const n = (datiNoleggio.cliente || '').trim().split(' ')[0]; return n ? n.charAt(0).toUpperCase() + n.slice(1).toLowerCase() : ''; } catch (e) { return ''; }
    }
    function numeri() {
        const p = carica().punti, B = banchina();
        let m = 0, primo = null, ultimo = null;
        for (let i = 0; i < p.length; i++) {
            if (i) { const d = metri(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1]); if (d < 3000) m += d; }
            if (metri(B.lat, B.lng, p[i][0], p[i][1]) > 200) { if (primo == null) primo = p[i][2]; ultimo = p[i][2]; }
        }
        let puntuale = false;
        try {
            const mR = /^([01]?\d|2[0-3]):([0-5]\d)/.exec((datiNoleggio.rientro || '').trim());
            if (mR && rec.arrivo) { const a = new Date(rec.arrivo * 1000); puntuale = a.getHours() * 60 + a.getMinutes() <= (+mR[1]) * 60 + (+mR[2]) + 5; }
        } catch (e) {}
        return { miglia: m / 1852, sec: primo != null ? ultimo - primo : 0, posti: Object.keys(rec.posti).length, puntuale };
    }
    function postiInOrdine() { return Object.values(carica().posti).sort((a, b) => a.t0 - b.t0); }

    // ---- Ogni nuova posizione (chiamata da dopoPosizione in guest.html)
    function punto(lat, lng, v) {
        if (!isFinite(lat) || !isFinite(lng)) return;
        carica();
        const ora = Math.round(Date.now() / 1000), p = rec.punti, u = p[p.length - 1];
        const d = u ? metri(u[0], u[1], lat, lng) : Infinity;
        if (u && d > 2000 && ora - u[2] < 60) return; // salto del GPS
        if (!u || ora - u[2] >= OGNI_S || d >= OGNI_M) { p.push([+lat.toFixed(5), +lng.toFixed(5), ora]); if (p.length > 2500) p.splice(1, 1); salva(); }

        // Posti raggiunti
        try {
            (poiList || []).forEach(o => {
                const c = coordsPosto(o); if (!c || metri(c.lat, c.lng, lat, lng) > RAGGIO_POSTO) return;
                const id = String(o.id), x = rec.posti[id];
                if (!x) rec.posti[id] = { id, titolo: o.titolo || '', tr: o.traduzioni || null, img: o.immagine_url || '', lat: c.lat, lng: c.lng, t0: ora, ult: ora, sec: 0 };
                else { x.sec += Math.min(ora - x.ult, 120); x.ult = ora; }
                salva();
            });
        } catch (e) {}

        // Rientro in banchina: il diario si apre da solo una volta
        const B = banchina(), dB = metri(B.lat, B.lng, lat, lng);
        if (dB > LONTANO_M && !rec.lontano) { rec.lontano = true; salva(); }
        if (rec.lontano && dB < VICINO_BANCHINA && (v || 0) < 1.5 && !rec.arrivo) {
            rec.arrivo = ora; salva(true);
            setTimeout(() => { if (!document.getElementById('diario')) apri(); }, 1500);
        }
        aggiornaScatta(v);
        aggiornaPulsante();
    }

    function aggiornaScatta(v) {
        const b = document.getElementById('hud-scatta'); if (!b) return;
        b.classList.toggle('hidden', (v || 0) >= 0.8);
    }
    function aggiornaPulsante() {
        const b = document.getElementById('btn-diario'); if (!b) return;
        const c = carica(); contaFoto().then(n => b.classList.toggle('hidden', !(c.punti.length >= 2 || n > 0)));
    }

    // ---- Foto (IndexedDB, solo sul telefono)
    let dbP = null;
    function db() {
        if (!dbP) dbP = new Promise((ok, ko) => {
            if (!('indexedDB' in window)) return ko(new Error('no idb'));
            const r = indexedDB.open('nauticovi_diario', 1);
            r.onupgradeneeded = () => { const s = r.result.createObjectStore('foto', { keyPath: 'id', autoIncrement: true }); s.createIndex('chiave', 'chiave'); };
            r.onsuccess = () => ok(r.result); r.onerror = () => ko(r.error);
        });
        return dbP;
    }
    async function listaFoto() {
        try {
            const d = await db();
            return await new Promise(ok => { const q = d.transaction('foto').objectStore('foto').index('chiave').getAll(CHIAVE); q.onsuccess = () => ok(q.result || []); q.onerror = () => ok([]); });
        } catch (e) { return []; }
    }
    async function contaFoto() { return (await listaFoto()).length; }
    async function salvaFoto(o) { const d = await db(); return new Promise((ok, ko) => { const t = d.transaction('foto', 'readwrite'); t.objectStore('foto').add(o); t.oncomplete = ok; t.onerror = () => ko(t.error); }); }
    async function eliminaFoto(id) { try { const d = await db(); await new Promise(ok => { const t = d.transaction('foto', 'readwrite'); t.objectStore('foto').delete(id); t.oncomplete = ok; t.onerror = ok; }); } catch (e) {} }
    async function eliminaFotoDi(chiave) {
        try { const d = await db(); const t = d.transaction('foto', 'readwrite'); const q = t.objectStore('foto').index('chiave').getAllKeys(chiave); q.onsuccess = () => (q.result || []).forEach(k => t.objectStore('foto').delete(k)); } catch (e) {}
    }
    function riduci(file) {
        return new Promise((ok, ko) => {
            const url = URL.createObjectURL(file), img = new Image();
            img.onload = () => {
                const s = Math.min(1, LATO_FOTO / Math.max(img.naturalWidth, img.naturalHeight));
                const c = document.createElement('canvas'); c.width = Math.round(img.naturalWidth * s); c.height = Math.round(img.naturalHeight * s);
                c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url);
                c.toBlob(b => b ? ok(b) : ko(new Error('blob')), 'image/jpeg', 0.82);
            };
            img.onerror = () => { URL.revokeObjectURL(url); ko(new Error('img')); };
            img.src = url;
        });
    }
    let inputFoto = null;
    function scatta() {
        if (!inputFoto) {
            inputFoto = document.createElement('input'); inputFoto.type = 'file'; inputFoto.accept = 'image/*'; inputFoto.setAttribute('capture', 'environment'); inputFoto.hidden = true;
            inputFoto.addEventListener('change', async () => {
                const f = inputFoto.files && inputFoto.files[0]; inputFoto.value = ''; if (!f) return;
                try {
                    if (await contaFoto() >= MAX_FOTO) return avviso(T('foto_max'));
                    const blob = await riduci(f); let lat = null, lng = null;
                    try { if (posBarca) { lat = posBarca[0]; lng = posBarca[1]; } } catch (e) {}
                    await salvaFoto({ chiave: CHIAVE, blob, lat, lng, t: Math.round(Date.now() / 1000) });
                    avviso('✓'); aggiornaPulsante(); if (document.getElementById('diario')) disegnaFoto();
                } catch (e) { avviso(T('foto_err')); }
            });
            document.body.appendChild(inputFoto);
        }
        let v = 0; try { v = (posRientro && posRientro.v) || 0; } catch (e) {}
        if (v >= 0.8) return avviso(T('scatta_fermo'));
        inputFoto.click();
    }
    function avviso(t) {
        let el = document.getElementById('diario-avviso');
        if (!el) { el = document.createElement('div'); el.id = 'diario-avviso'; el.setAttribute('role', 'status'); el.setAttribute('aria-live', 'polite'); el.className = 'fixed left-1/2 -translate-x-1/2 z-[120] bg-slate-900 text-white font-bold text-[15px] px-5 py-3 rounded-full shadow-2xl max-w-[90vw] text-center'; el.style.bottom = 'calc(11rem + env(safe-area-inset-bottom, 0px))'; document.body.appendChild(el); }
        el.textContent = t; el.classList.remove('hidden'); clearTimeout(el._t); el._t = setTimeout(() => el.classList.add('hidden'), 3500);
    }

    // ---- Finestra del diario
    let mappaDiario = null, urlFoto = [];
    function apri() {
        carica(); rec.aperto = true; salva(true);
        chiudi(true);
        const n = nome(), x = numeri();
        const el = document.createElement('div');
        el.id = 'diario'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-labelledby', 'diario-titolo');
        el.className = 'fixed inset-0 z-[110] overflow-y-auto'; el.style.background = '#EAF0F1';
        const stat = (v, l) => `<div class="rounded-2xl p-3 text-white" style="background:#0A2430"><p class="font-display font-black text-[30px] leading-none whitespace-nowrap">${esc(v)}</p><p class="text-[13px] font-bold mt-1" style="color:#B4F0EA">${esc(l)}</p></div>`;
        const posti = postiInOrdine().map(p => `
            <li class="bg-white rounded-3xl overflow-hidden flex shadow">
                ${p.img ? `<img src="${esc(p.img)}" alt="" class="w-28 h-28 object-cover shrink-0" loading="lazy" onerror="this.remove()">` : ''}
                <div class="p-3 flex flex-col justify-center gap-1 min-w-0">
                    <p class="text-[13px] font-extrabold" style="color:#0C6779">${oraDa(p.t0)}${p.sec >= 300 ? ' · ' + esc(T('sosta').replace('{d}', durata(p.sec))) : ''}</p>
                    <h3 class="font-display font-black uppercase text-[24px] leading-none text-slate-900">${esc(titoloPosto({ titolo: p.titolo, traduzioni: p.tr }))}</h3>
                </div>
            </li>`).join('');
        el.innerHTML = `
            <div class="max-w-md mx-auto min-h-full flex flex-col">
                <header class="sticky top-0 z-10 flex items-center justify-between px-4 py-3" style="background:#0A2430;border-bottom:3px solid #3CD6C6;padding-top:calc(.75rem + env(safe-area-inset-top,0px))">
                    <span class="font-bold text-[15px]" style="color:#B4F0EA">${esc(T('titolo'))}</span>
                    <button type="button" data-azione="chiudi" class="min-h-[44px] px-4 rounded-full bg-white/10 text-white font-bold flex items-center gap-2"><i class="fa-solid fa-xmark" aria-hidden="true"></i> ${esc(T('chiudi'))}</button>
                </header>
                <main class="p-4 space-y-4 pb-10">
                    <h2 id="diario-titolo" class="font-display font-black uppercase text-[42px] leading-[.95] text-slate-900">${esc(n ? T('giornata_nome').replace('{nome}', n) : T('giornata'))}</h2>
                    <div class="relative rounded-3xl overflow-hidden shadow" style="height:320px;background:#A9E3E8">
                        <div id="diario-mappa" class="absolute inset-0"></div>
                        ${rec.punti.length < 2 ? `<p class="absolute inset-x-4 bottom-4 bg-white/95 rounded-2xl p-3 text-[15px] text-slate-700">${esc(T('vuoto'))}</p>` : ''}
                    </div>
                    <div class="grid grid-cols-3 gap-2">${stat(num(x.miglia, 1), T('miglia'))}${stat(x.sec ? durata(x.sec) : '–', T('in_mare'))}${stat(String(x.posti), T('posti'))}</div>
                    ${x.puntuale ? `<p class="inline-flex items-center gap-2 rounded-full px-4 py-2 text-[15px] font-bold" style="background:#ECFDF5;color:#065F46"><i class="fa-solid fa-check" aria-hidden="true"></i> ${esc(T('puntuale'))}</p>` : ''}
                    <section class="space-y-2">
                        <h2 class="font-display font-black uppercase text-[30px] leading-none text-slate-900">${esc(T('passato'))}</h2>
                        ${posti ? `<ul class="space-y-2">${posti}</ul>` : `<p class="text-[15px] text-slate-600">${esc(T('nessun_posto'))}</p>`}
                    </section>
                    <section class="space-y-2">
                        <h2 class="font-display font-black uppercase text-[30px] leading-none text-slate-900">${esc(T('foto_t'))}</h2>
                        <p class="text-[15px] text-slate-600">${esc(T('foto_p'))}</p>
                        <div id="diario-foto" class="grid grid-cols-3 gap-1.5"></div>
                        <button type="button" data-azione="scatta" class="w-full min-h-[48px] rounded-full border-2 border-slate-900 text-slate-900 font-bold flex items-center justify-center gap-2"><i class="fa-solid fa-camera" aria-hidden="true"></i> ${esc(T('aggiungi'))}</button>
                    </section>
                    <section class="rounded-3xl p-4 text-white space-y-3" style="background:#0A2430">
                        <h2 class="font-display font-black uppercase text-[30px] leading-none">${esc(T('storia_t'))}</h2>
                        <p class="text-[15px] leading-relaxed text-slate-200">${esc(T('storia_p'))}</p>
                        <button type="button" data-azione="storia" class="w-full min-h-[52px] rounded-full font-extrabold text-[17px] flex items-center justify-center gap-2" style="background:#3CD6C6;color:#0A2430"><i class="fa-solid fa-share-from-square" aria-hidden="true"></i> ${esc(T('condividi'))}</button>
                    </section>
                    <section class="rounded-3xl p-4 bg-white space-y-3 shadow text-center">
                        <h2 class="font-display font-black uppercase text-[34px] leading-none text-slate-900">${esc(n ? T('grazie').replace('{nome}', n) : T('grazie_anon'))}</h2>
                        <p class="text-[16px] text-slate-700">${esc(T('grazie_p'))}</p>
                        <a href="${LINK_RECENSIONE}" target="_blank" rel="noopener" class="w-full min-h-[52px] rounded-full bg-slate-900 text-white font-extrabold text-[17px] flex items-center justify-center gap-2"><i class="fa-brands fa-google" aria-hidden="true"></i> ${esc(T('recensione'))}</a>
                        <p class="text-[14px] text-slate-600">${esc(T('due_min'))}</p>
                    </section>
                    <p class="text-[13px] text-slate-600 flex gap-2"><i class="fa-solid fa-mobile-screen mt-0.5" aria-hidden="true"></i> ${esc(T('privacy'))}</p>
                </main>
            </div>`;
        el.addEventListener('click', e => {
            const b = e.target.closest('[data-azione]'); if (!b) return;
            const a = b.dataset.azione;
            if (a === 'chiudi') chiudi(); else if (a === 'scatta') scatta(); else if (a === 'storia') storia(b);
            else if (a === 'elimina') eliminaFoto(+b.dataset.id).then(() => { disegnaFoto(); aggiornaPulsante(); });
        });
        el.addEventListener('keydown', e => { if (e.key === 'Escape') chiudi(); });
        document.body.appendChild(el);
        document.documentElement.style.overflow = 'hidden';
        el.querySelector('[data-azione="chiudi"]').focus();
        disegnaMappa(); disegnaFoto();
    }
    function chiudi(silenzioso) {
        const el = document.getElementById('diario'); if (!el) return;
        try { if (mappaDiario) mappaDiario.remove(); } catch (e) {} mappaDiario = null;
        urlFoto.forEach(u => URL.revokeObjectURL(u)); urlFoto = [];
        el.remove(); document.documentElement.style.overflow = '';
        if (!silenzioso) document.getElementById('btn-diario')?.focus();
    }
    function disegnaMappa() {
        const box = document.getElementById('diario-mappa'); if (!box || typeof maplibregl === 'undefined') return;
        const p = rec.punti, B = banchina(), posti = postiInOrdine();
        const tutti = p.map(x => [x[1], x[0]]).concat(posti.map(x => [x.lng, x.lat])).concat([[B.lng, B.lat]]);
        try {
            mappaDiario = new maplibregl.Map({ container: box, style: 'https://tiles.openfreemap.org/styles/positron', center: [B.lng, B.lat], zoom: 12.5, attributionControl: { compact: true }, dragRotate: false, pitchWithRotate: false });
            mappaDiario.on('load', () => {
                if (p.length >= 2) {
                    mappaDiario.addSource('giro', { type: 'geojson', data: { type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: p.map(x => [x[1], x[0]]) } } });
                    mappaDiario.addLayer({ id: 'giro-bordo', type: 'line', source: 'giro', layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': '#0A2430', 'line-width': 8 } });
                    mappaDiario.addLayer({ id: 'giro', type: 'line', source: 'giro', layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': '#3CD6C6', 'line-width': 5 } });
                }
                const bb = tutti.reduce((b, c) => b.extend(c), new maplibregl.LngLatBounds(tutti[0], tutti[0]));
                mappaDiario.fitBounds(bb, { padding: 48, maxZoom: 14.5, duration: 0 });
            });
            const pin = (html) => { const d = document.createElement('div'); d.innerHTML = html; return d.firstElementChild; };
            new maplibregl.Marker({ element: pin(`<div class="flex flex-col items-center"><span class="w-4 h-4 rounded-full border-[3px] border-white" style="background:#0A2430"></span><span class="mt-1 text-[12px] font-bold text-white px-2 rounded-full" style="background:#0A2430">${esc(T('banchina'))}</span></div>`), anchor: 'top' }).setLngLat([B.lng, B.lat]).addTo(mappaDiario);
            posti.forEach(x => new maplibregl.Marker({ element: pin(x.img ? `<img src="${esc(x.img)}" alt="" class="w-10 h-10 rounded-full object-cover border-[3px] border-white shadow" style="background:#3CD6C6" onerror="this.removeAttribute('src')">` : `<span class="block w-5 h-5 rounded-full border-[3px] border-white" style="background:#3CD6C6"></span>`) }).setLngLat([x.lng, x.lat]).addTo(mappaDiario));
            listaFoto().then(f => f.forEach(o => { if (o.lat && mappaDiario) new maplibregl.Marker({ element: pin('<span class="flex w-7 h-7 rounded-full bg-white shadow items-center justify-center text-slate-900 text-[13px]"><i class="fa-solid fa-camera" aria-hidden="true"></i></span>') }).setLngLat([o.lng, o.lat]).addTo(mappaDiario); }));
        } catch (e) { console.warn('[diario] mappa', e); }
    }
    async function disegnaFoto() {
        const box = document.getElementById('diario-foto'); if (!box) return;
        urlFoto.forEach(u => URL.revokeObjectURL(u)); urlFoto = [];
        const f = (await listaFoto()).sort((a, b) => a.t - b.t);
        if (!f.length) { box.innerHTML = `<p class="col-span-3 text-[15px] text-slate-600">${esc(T('foto_vuoto'))}</p>`; return; }
        box.innerHTML = f.map(o => { const u = URL.createObjectURL(o.blob); urlFoto.push(u); return `<div class="relative"><img src="${u}" alt="" class="w-full aspect-square object-cover rounded-xl"><span class="absolute left-1 bottom-1 text-[12px] font-bold text-white bg-slate-900/80 px-1.5 rounded">${oraDa(o.t)}</span><button type="button" data-azione="elimina" data-id="${o.id}" aria-label="${esc(T('elimina'))}" class="absolute top-0 right-0 w-11 h-11 flex items-center justify-center"><span class="w-7 h-7 rounded-full bg-slate-900/80 text-white flex items-center justify-center text-[13px]"><i class="fa-solid fa-xmark" aria-hidden="true"></i></span></button></div>`; }).join('');
    }

    // ---- Storia 1080x1920 (creata sul telefono)
    const caricaImg = (src, cross) => new Promise(ok => { const i = new Image(); if (cross) i.crossOrigin = 'anonymous'; const t = setTimeout(() => ok(null), 5000); i.onload = () => { clearTimeout(t); ok(i); }; i.onerror = () => { clearTimeout(t); ok(null); }; i.src = src; });
    function tondo(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
    function copri(ctx, img, x, y, w, h) { const s = Math.max(w / img.width, h / img.height), sw = w / s, sh = h / s; ctx.drawImage(img, (img.width - sw) / 2, (img.height - sh) / 2, sw, sh, x, y, w, h); }
    async function disegnaStoria(conFotoPosti) {
        const W = 1080, H = 1920, c = document.createElement('canvas'); c.width = W; c.height = H;
        const ctx = c.getContext('2d'), F = '"Big Shoulders Display", "Figtree", sans-serif', FB = 'Figtree, system-ui, sans-serif';
        try { await Promise.all([document.fonts.load('900 150px "Big Shoulders Display"'), document.fonts.load('700 40px Figtree')]); } catch (e) {}
        ctx.fillStyle = '#0A2430'; ctx.fillRect(0, 0, W, H);
        const logo = await caricaImg('logo.png'); if (logo) ctx.drawImage(logo, 72, 190, 130, 130);
        let data = ''; try { data = dataLungaStato(datiNoleggio.date, lingua()) || ''; } catch (e) {}
        ctx.fillStyle = '#B4F0EA'; ctx.font = '700 38px ' + FB; ctx.textBaseline = 'middle'; ctx.fillText(data + (data ? ' · ' : '') + 'Praia a Mare', 228, 255);
        ctx.fillStyle = '#FFFFFF'; ctx.textBaseline = 'alphabetic';
        const righe = T('storia_titolo').toUpperCase().split('\n'); let fs = 150;
        do { ctx.font = '900 ' + fs + 'px ' + F; } while (fs-- > 60 && Math.max(...righe.map(r => ctx.measureText(r).width)) > W - 144);
        righe.forEach((r, i) => ctx.fillText(r, 72, 480 + i * 140));
        // Mappa del giro
        const MX = 72, MY = 680, MW = 936, MH = 560;
        ctx.fillStyle = '#0F3442'; tondo(ctx, MX, MY, MW, MH, 48); ctx.fill();
        const p = rec.punti, B = banchina(), posti = postiInOrdine();
        const pts = p.map(x => [x[0], x[1]]).concat(posti.map(x => [x.lat, x.lng])).concat([[B.lat, B.lng]]);
        const k = Math.cos(B.lat * Math.PI / 180);
        let a = Infinity, b = -Infinity, cc = Infinity, d = -Infinity;
        pts.forEach(([la, ln]) => { a = Math.min(a, la); b = Math.max(b, la); cc = Math.min(cc, ln * k); d = Math.max(d, ln * k); });
        const pad = 90, sx = (MW - 2 * pad) / Math.max(d - cc, 1e-6), sy = (MH - 2 * pad) / Math.max(b - a, 1e-6), s = Math.min(sx, sy);
        const ox = MX + (MW - (d - cc) * s) / 2, oy = MY + (MH - (b - a) * s) / 2;
        const P = (la, ln) => [ox + (ln * k - cc) * s, oy + (b - la) * s];
        if (p.length >= 2) {
            ctx.strokeStyle = '#3CD6C6'; ctx.lineWidth = 14; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath();
            p.forEach((x, i) => { const [X, Y] = P(x[0], x[1]); i ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y); }); ctx.stroke();
        }
        const [bx, by] = P(B.lat, B.lng); ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.arc(bx, by, 18, 0, 7); ctx.fill();
        for (const x of posti.slice(0, 6)) {
            const [X, Y] = P(x.lat, x.lng), r = 54;
            const img = conFotoPosti && x.img ? await caricaImg(x.img, true) : null;
            ctx.save(); ctx.beginPath(); ctx.arc(X, Y, r, 0, 7); ctx.closePath();
            if (img) { ctx.clip(); copri(ctx, img, X - r, Y - r, 2 * r, 2 * r); } else { ctx.fillStyle = '#3CD6C6'; ctx.fill(); }
            ctx.restore(); ctx.strokeStyle = '#3CD6C6'; ctx.lineWidth = 9; ctx.beginPath(); ctx.arc(X, Y, r, 0, 7); ctx.stroke();
        }
        // Foto del cliente (fino a 3)
        let y = MY + MH + 40;
        const foto = (await listaFoto()).sort((m, n) => m.t - n.t).slice(-3);
        if (foto.length) {
            const L = (MW - 2 * 24) / 3;
            for (let i = 0; i < foto.length; i++) {
                const u = URL.createObjectURL(foto[i].blob), img = await caricaImg(u); URL.revokeObjectURL(u);
                if (!img) continue;
                ctx.save(); tondo(ctx, MX + i * (L + 24), y, L, L, 32); ctx.clip(); copri(ctx, img, MX + i * (L + 24), y, L, L); ctx.restore();
            }
            y += L + 50;
        } else y += 20;
        // Posti e numeri
        ctx.fillStyle = '#FFFFFF'; ctx.font = '700 40px ' + FB; ctx.textBaseline = 'alphabetic';
        let riga = posti.map(x => titoloPosto({ titolo: x.titolo, traduzioni: x.tr }).replace(/\s*\(.*\)\s*/, '')).join(' · ');
        while (riga && ctx.measureText(riga).width > MW) riga = riga.slice(0, -2).trim() + '…';
        if (riga) { ctx.fillText(riga, MX, y + 30); y += 80; }
        const x = numeri(), voci = [[num(x.miglia, 1), T('miglia')], [x.sec ? durata(x.sec) : '–', T('in_mare')], [String(x.posti), T('posti')]];
        let px = MX;
        voci.forEach(([v, l]) => { ctx.fillStyle = '#FFFFFF'; ctx.font = '900 110px ' + F; ctx.fillText(v, px, y + 100); const w = ctx.measureText(v).width; ctx.fillStyle = '#B4F0EA'; ctx.font = '700 36px ' + FB; ctx.fillText(l, px, y + 150); px += Math.max(w, ctx.measureText(l).width) + 70; });
        // Tag in alto a destra
        ctx.font = '800 38px ' + FB; const tw = ctx.measureText(HANDLE).width;
        ctx.fillStyle = '#3CD6C6'; tondo(ctx, W - 72 - tw - 56, 120, tw + 56, 72, 36); ctx.fill();
        ctx.fillStyle = '#0A2430'; ctx.textBaseline = 'middle'; ctx.fillText(HANDLE, W - 72 - tw - 28, 157);
        return new Promise((ok, ko) => { try { c.toBlob(bl => bl ? ok(bl) : ko(new Error('blob')), 'image/jpeg', 0.9); } catch (e) { ko(e); } });
    }
    async function storia(btn) {
        const testo = btn.innerHTML; btn.disabled = true; btn.textContent = T('preparo');
        try {
            let blob; try { blob = await disegnaStoria(true); } catch (e) { blob = await disegnaStoria(false); } // foto dei posti non disponibili: senza
            const file = new File([blob], 'diario-nauticovi.jpg', { type: 'image/jpeg' });
            if (navigator.canShare && navigator.canShare({ files: [file] })) {
                try { await navigator.share({ files: [file], text: HANDLE }); } catch (e) {}
            } else {
                const u = URL.createObjectURL(blob), a = document.createElement('a'); a.href = u; a.download = file.name; document.body.appendChild(a); a.click(); a.remove();
                setTimeout(() => URL.revokeObjectURL(u), 10000); avviso(T('scaricata'));
            }
        } catch (e) { console.warn('[diario] storia', e); avviso(T('foto_err')); }
        btn.disabled = false; btn.innerHTML = testo;
    }

    // ---- Pulsanti e lingua
    function lingua_() {
        const b = document.getElementById('btn-diario-txt'); if (b) b.textContent = T('apri');
        const s = document.getElementById('hud-scatta-txt'); if (s) s.textContent = T('scatta');
        if (document.getElementById('diario')) apri();
    }
    // Schermata "Noleggio terminato" (dopo le 22:00 o nei giorni seguenti)
    function pulsanteTerminato(box) {
        carica(); if (!box) return;
        contaFoto().then(n => {
            if (rec.punti.length < 2 && !n) return;
            box.innerHTML = `<button type="button" class="w-full min-h-[52px] rounded-xl font-black text-[17px] flex items-center justify-center gap-2" style="background:#3CD6C6;color:#0A2430"><i class="fa-solid fa-book-open" aria-hidden="true"></i> ${esc(T('apri'))}</button>`;
            box.firstElementChild.addEventListener('click', apri);
        });
    }

    pulisciVecchi();
    window.Diario = { punto, apri, chiudi, scatta, lingua: lingua_, aggiornaPulsante, pulsanteTerminato };
    window.addEventListener('load', () => { lingua_(); aggiornaPulsante(); });
})();
