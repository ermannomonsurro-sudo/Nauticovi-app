// Diario di bordo del portale (guest.html).
// Registra il percorso, i posti raggiunti e le foto scattate dall'app SOLO sul telefono del cliente
// (localStorage + IndexedDB): niente va a Supabase. A fine giornata mostra il diario, crea l'immagine
// 1080x1920 per le storie Instagram e invita alla recensione. Si cancella da solo dopo 10 giorni.
(function () {
    'use strict';
    const HANDLE = '@noleggio_barche_praia';
    const LINK_RECENSIONE = 'https://search.google.com/local/writereview?placeid=ChIJy7s6Rb4fPxMR6PBVQGBxJyw'; // apre direttamente il modulo della recensione
    const MAX_FOTO = 30, LATO_FOTO = 1400, GIORNI = 10;
    const OGNI_S = 30, OGNI_M = 50, RAGGIO_POSTO = 500, LONTANO_M = 500, VICINO_BANCHINA = 150;

    const TESTI = {
        it: {
            titolo: 'Diario di bordo', giornata: 'La tua giornata', giornata_nome: 'La tua giornata, {nome}', chiudi: 'Chiudi',
            miglia: 'miglia', in_mare: 'in mare', posti: 'posti', puntuale: 'Rientrato puntuale',
            vuoto: 'Il percorso compare qui mentre navighi con il portale aperto.',
            passato: 'Sei passato da', sosta: 'sosta {d}', nessun_posto: 'Nessuna meta raggiunta, per ora.',
            foto_t: 'Le tue foto', foto_p: 'Ogni foto finisce nel diario, nel punto in cui l\'hai scattata. Restano solo sul tuo telefono.',
            foto_vuoto: 'Nessuna foto: tocca «Foto» nel navigatore quando sei fermo.', aggiungi: 'Aggiungi foto dalla galleria', in_storia: 'Metti nella storia', anteprima: 'Anteprima della storia da condividere', max_storia: 'Nella storia ci stanno 4 foto: togline una.', elimina: 'Elimina foto', elimina_chiedi: 'Eliminare questa foto dal diario?', aggiunte: '{n} foto aggiunte al diario', mappa_a: 'Mappa del percorso della giornata',
            foto_max: 'Hai raggiunto 30 foto: eliminane una per aggiungerne altre.', foto_err: 'Non sono riuscito a salvare la foto. Riprova.', saltate: '{n} foto non aggiunte: il telefono non è riuscito ad aprirle.',
            scatta: 'FOTO', scatta_a: 'Scatta una foto', giro: 'Tappe e foto', partenza: 'Partenza dalla banchina', rientro_b: 'Rientro in banchina', foto_ora: 'Foto delle {t}', scatta_fermo: 'Per scattare fermati: guida sempre con gli occhi sul mare.',
            storia_t: 'Condividi: -10%', storia_p: 'Pubblica la storia e tagga ' + HANDLE + ': ti mandiamo il 10% di sconto sul prossimo noleggio, entro la stagione.',
            condividi: 'Condividi nelle storie', preparo: 'Preparo la storia…', scaricata: 'Storia salvata: aprila dalla galleria e pubblicala su Instagram.',
            grazie: 'Grazie, {nome}!', grazie_anon: 'Grazie!', grazie_p: 'Speriamo che la giornata in mare ti sia piaciuta. Ti va di raccontarla?',
            recensione: 'Scrivi una recensione', due_min: 'Bastano due minuti e ci aiuti tantissimo.',
            sub_prima: 'Naviga con il portale aperto: al rientro trovi la storia pronta da condividere.', sub_vuoto: 'Il percorso si sta registrando', sub: '{p} su {tot}', sub_posti: '{n} posti', sub_posto: '1 posto', sub_foto: '{n} foto', sub_fine: 'La tua storia è pronta: condividila', privacy: 'Il diario resta solo su questo telefono e si cancella da solo dopo 10 giorni.', apri: 'Il tuo diario di bordo',
            storia_titolo: 'La mia giornata\nin mare', banchina: 'Banchina', dove_t: 'Dove sei stato?', dove_p: 'Se il portale era chiuso, qualche tappa può mancare. Tocca i posti dove ti sei fermato.', dove_ok: 'Continua', dove_apri: 'Manca una tappa? Aggiungila', dove_gia: 'Già nel diario', foto_senza: 'Foto dalla galleria', vista_storia: 'La tua storia', vista_giro: 'La tua giornata', crea: 'Crea la tua storia', tappe_vuote: 'Dove sei stato? Aggiungi le tappe', tappe_cambia: 'Cambia', frase_cambia: 'Cambia frase', foto_titolo: 'Foto nella storia', foto_su: '{n} su {tot}', foto_nostre: 'Per ora ci sono le nostre', foto_piu: 'Aggiungi foto', foto_tolta: 'Nella storia ci stanno 4 foto: ho tolto la prima.', foto_scattata: 'Foto salvata: è già nella tua storia', foto_scattata_no: 'Foto salvata nel diario', aggiunta_1: 'Foto aggiunta', promo: 'Tagga Nauticovi: -10% sul prossimo noleggio', mappa_vuota: 'Dicci dove sei stato e disegniamo la tua rotta', mappa_btn: 'Aggiungi le tappe', dove_salta: 'Continua senza tappe', colore: 'Colori', storie_a: 'Tipo di storia', st_anima: 'Animata', st_ferma: 'Ferma', st_modo: 'Storia ferma o animata', st_condividi_v: 'Condividi animata', st_video: 'Creo il video: {n}%', st_video_no: 'Su questo telefono il video non riesce: puoi condividere la mappa ferma.', dove_foto: 'Aggiungi le tue foto', vuoto_fine: 'Aggiungi le tue foto: finiscono nella storia al posto delle nostre.', st_scegli: 'Scegli la tua storia', st_apri: 'Crea la tua storia', st_storia: 'Storia', st_colori: 'Colori', st_frase: 'Frase', st_foto: 'Foto', st_salva: 'Salva', st_condividi: 'Condividi', st_tag: 'Tag copiato: incollalo nella storia', st_foto_p: 'Tocca le foto da mettere nella storia, al massimo 4.', foto_err_st: 'Non sono riuscito a preparare la storia. Riprova.', st_foto_no: 'Senza foto usiamo quelle dei posti che hai visto.', st_tipi: { sopra: 'Sopra e sotto', mappa: 'Mappa', francobolli: 'Francobolli', capitano: 'Capitano' }, st_pal: { nv: 'Nauticovi', f: 'Corallo', m: 'Mare', n: 'Sabbia' }, h: 'h', min: 'min'
        },
        en: {
            titolo: 'Logbook', giornata: 'Your day', giornata_nome: 'Your day, {nome}', chiudi: 'Close',
            miglia: 'miles', in_mare: 'at sea', posti: 'places', puntuale: 'Back on time',
            vuoto: 'Your route appears here while you sail with the portal open.',
            passato: 'You passed by', sosta: 'stop {d}', nessun_posto: 'No destination reached yet.',
            foto_t: 'Your photos', foto_p: 'Each photo goes in the logbook, where you took it. They stay on your phone only.',
            foto_vuoto: 'No photos yet: tap “Photo” in the navigator when you are stopped.', aggiungi: 'Add photos from your gallery', in_storia: 'Put in the story', anteprima: 'Preview of the story to share', max_storia: 'The story holds 4 photos: remove one first.', elimina: 'Delete photo', elimina_chiedi: 'Delete this photo from your logbook?', aggiunte: '{n} photos added to your logbook', mappa_a: 'Map of your route today',
            foto_max: 'You have 30 photos: delete one to add more.', foto_err: 'The photo could not be saved. Try again.', saltate: '{n} photos not added: your phone could not open them.',
            scatta: 'PHOTO', scatta_a: 'Take a photo', giro: 'Stops and photos', partenza: 'Left the dock', rientro_b: 'Back at the dock', foto_ora: 'Photo at {t}', scatta_fermo: 'Stop before taking a photo: keep your eyes on the sea.',
            storia_t: 'Share: 10% off', storia_p: 'Post the story and tag ' + HANDLE + ': we will send you 10% off your next rental, this season.',
            condividi: 'Share to stories', preparo: 'Preparing your story…', scaricata: 'Story saved: open it from your gallery and post it on Instagram.',
            grazie: 'Thank you, {nome}!', grazie_anon: 'Thank you!', grazie_p: 'We hope you enjoyed your day at sea. Would you tell others about it?',
            recensione: 'Write a review', due_min: 'It takes two minutes and helps us a lot.',
            sub_prima: 'Keep the portal open while you sail: your story will be ready to share when you get back.', sub_vuoto: 'Recording your route', sub: '{p} su {tot}', sub_posti: '{n} places', sub_posto: '1 place', sub_foto: '{n} photos', sub_fine: 'Your story is ready: share it', privacy: 'Your logbook stays on this phone only and deletes itself after 10 days.', apri: 'Your logbook',
            storia_titolo: 'My day\nat sea', banchina: 'Dock', dove_t: 'Where did you stop?', dove_p: 'If the portal was closed, some stops may be missing. Tap the places where you stopped.', dove_ok: 'Continue', dove_apri: 'Missing a stop? Add it', dove_gia: 'Already in your logbook', foto_senza: 'Photo from your gallery', vista_storia: 'Your story', vista_giro: 'Your day', crea: 'Create your story', tappe_vuote: 'Where did you stop? Add your stops', tappe_cambia: 'Change', frase_cambia: 'Change caption', foto_titolo: 'Photos in the story', foto_su: '{n} of {tot}', foto_nostre: 'These are ours for now', foto_piu: 'Add photos', foto_tolta: 'The story holds 4 photos: the first one was removed.', foto_scattata: 'Photo saved: it is already in your story', foto_scattata_no: 'Photo saved in your logbook', aggiunta_1: 'Photo added', promo: 'Tag Nauticovi: 10% off your next rental', mappa_vuota: 'Tell us where you stopped and we will draw your route', mappa_btn: 'Add your stops', dove_salta: 'Continue without stops', colore: 'Colours', storie_a: 'Story type', st_anima: 'Animated', st_ferma: 'Still', st_modo: 'Still or animated story', st_condividi_v: 'Share animated', st_video: 'Creating the video: {n}%', st_video_no: 'This phone cannot create the video: you can share the still map.', dove_foto: 'Add your photos', vuoto_fine: 'Add your photos: they replace ours in the story.', st_scegli: 'Choose your story', st_apri: 'Create your story', st_storia: 'Story', st_colori: 'Colours', st_frase: 'Caption', st_foto: 'Photos', st_salva: 'Save', st_condividi: 'Share', st_tag: 'Tag copied: paste it in your story', st_foto_p: 'Tap the photos to put in the story, 4 at most.', foto_err_st: 'The story could not be prepared. Try again.', st_foto_no: 'With no photos we use those of the places you saw.', st_tipi: { sopra: 'Above and below', mappa: 'Map', francobolli: 'Stamps', capitano: 'Captain' }, st_pal: { nv: 'Nauticovi', f: 'Coral', m: 'Sea', n: 'Sand' }, h: 'h', min: 'min'
        },
        es: {
            titolo: 'Diario de a bordo', giornata: 'Tu día', giornata_nome: 'Tu día, {nome}', chiudi: 'Cerrar',
            miglia: 'millas', in_mare: 'en el mar', posti: 'lugares', puntuale: 'Regreso puntual',
            vuoto: 'Tu ruta aparece aquí mientras navegas con el portal abierto.',
            passato: 'Pasaste por', sosta: 'parada {d}', nessun_posto: 'Aún no has llegado a ningún destino.',
            foto_t: 'Tus fotos', foto_p: 'Cada foto va al diario, en el punto donde la hiciste. Se quedan solo en tu teléfono.',
            foto_vuoto: 'Sin fotos: toca «Foto» en el navegador cuando estés parado.', aggiungi: 'Añadir fotos de la galería', in_storia: 'Poner en la historia', anteprima: 'Vista previa de la historia', max_storia: 'En la historia caben 4 fotos: quita una.', elimina: 'Borrar foto', elimina_chiedi: '¿Borrar esta foto del diario?', aggiunte: '{n} fotos añadidas al diario', mappa_a: 'Mapa de tu recorrido de hoy',
            foto_max: 'Tienes 30 fotos: borra una para añadir más.', foto_err: 'No se pudo guardar la foto. Inténtalo de nuevo.', saltate: '{n} fotos no añadidas: el teléfono no pudo abrirlas.',
            scatta: 'FOTO', scatta_a: 'Hacer una foto', giro: 'Paradas y fotos', partenza: 'Salida del muelle', rientro_b: 'Regreso al muelle', foto_ora: 'Foto de las {t}', scatta_fermo: 'Detente para hacer fotos: mira siempre el mar.',
            storia_t: 'Comparte: -10%', storia_p: 'Publica la historia y etiqueta a ' + HANDLE + ': te enviamos un 10% de descuento en el próximo alquiler, esta temporada.',
            condividi: 'Compartir en historias', preparo: 'Preparando la historia…', scaricata: 'Historia guardada: ábrela desde la galería y publícala en Instagram.',
            grazie: '¡Gracias, {nome}!', grazie_anon: '¡Gracias!', grazie_p: 'Esperamos que hayas disfrutado del día en el mar. ¿Nos lo cuentas?',
            recensione: 'Escribir una reseña', due_min: 'Son dos minutos y nos ayudas mucho.',
            sub_prima: 'Navega con el portal abierto: al volver tendrás la historia lista para compartir.', sub_vuoto: 'Grabando tu recorrido', sub: '{p} su {tot}', sub_posti: '{n} lugares', sub_posto: '1 lugar', sub_foto: '{n} fotos', sub_fine: 'Tu historia está lista: compártela', privacy: 'El diario se queda solo en este teléfono y se borra solo a los 10 días.', apri: 'Tu diario de a bordo',
            storia_titolo: 'Mi día\nen el mar', banchina: 'Muelle', dove_t: '¿Dónde paraste?', dove_p: 'Si el portal estaba cerrado, puede faltar alguna parada. Toca los lugares donde paraste.', dove_ok: 'Continuar', dove_apri: '¿Falta una parada? Añádela', dove_gia: 'Ya está en el diario', foto_senza: 'Foto de la galería', vista_storia: 'Tu historia', vista_giro: 'Tu día', crea: 'Crea tu historia', tappe_vuote: '¿Dónde paraste? Añade tus paradas', tappe_cambia: 'Cambiar', frase_cambia: 'Cambiar frase', foto_titolo: 'Fotos en la historia', foto_su: '{n} de {tot}', foto_nostre: 'Por ahora están las nuestras', foto_piu: 'Añadir fotos', foto_tolta: 'En la historia caben 4 fotos: se quitó la primera.', foto_scattata: 'Foto guardada: ya está en tu historia', foto_scattata_no: 'Foto guardada en el diario', aggiunta_1: 'Foto añadida', promo: 'Etiqueta a Nauticovi: -10% en el próximo alquiler', mappa_vuota: 'Dinos dónde paraste y dibujamos tu ruta', mappa_btn: 'Añadir paradas', dove_salta: 'Continuar sin paradas', colore: 'Colores', storie_a: 'Tipo de historia', st_anima: 'Animada', st_ferma: 'Fija', st_modo: 'Historia fija o animada', st_condividi_v: 'Compartir animada', st_video: 'Creando el vídeo: {n}%', st_video_no: 'Este teléfono no puede crear el vídeo: puedes compartir el mapa fijo.', dove_foto: 'Añade tus fotos', vuoto_fine: 'Añade tus fotos: sustituyen a las nuestras en la historia.', st_scegli: 'Elige tu historia', st_apri: 'Crea tu historia', st_storia: 'Historia', st_colori: 'Colores', st_frase: 'Frase', st_foto: 'Fotos', st_salva: 'Guardar', st_condividi: 'Compartir', st_tag: 'Etiqueta copiada: pégala en la historia', st_foto_p: 'Toca las fotos para la historia, 4 como máximo.', foto_err_st: 'No se pudo preparar la historia. Inténtalo de nuevo.', st_foto_no: 'Sin fotos usamos las de los lugares que has visto.', st_tipi: { sopra: 'Arriba y abajo', mappa: 'Mapa', francobolli: 'Sellos', capitano: 'Capitán' }, st_pal: { nv: 'Nauticovi', f: 'Coral', m: 'Mar', n: 'Arena' }, h: 'h', min: 'min'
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
        const f = () => { clearTimeout(timerSalva); timerSalva = null; try { localStorage.setItem(CHIAVE, JSON.stringify(rec)); } catch (e) { if (rec.punti.length > 500) { rec.punti = rec.punti.filter((_, i) => i % 2 === 0); try { localStorage.setItem(CHIAVE, JSON.stringify(rec)); } catch (e2) {} } } };
        // il conto dei 2 secondi non riparte a ogni posizione: vicino a una meta ne arriva una al secondo e non si salverebbe mai
        if (subito) f(); else if (!timerSalva) timerSalva = setTimeout(f, 2000);
    }

    // pagina chiusa, ricaricata o telefono bloccato: si salva subito
    window.addEventListener('pagehide', () => { if (timerSalva) salva(true); });
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden' && timerSalva) salva(true); });

    // portale e pagina del diario aperti insieme: si tiene l'ultima versione salvata
    window.addEventListener('storage', e => { if (e.key === CHIAVE && e.newValue && !timerSalva) try { const r = JSON.parse(e.newValue); if (r && r.v === 1) rec = r; } catch (x) {} });

    // ---- Calcoli
    function metri(a, b, c, d) {
        const R = 6371000, r = Math.PI / 180, x = (c - a) * r, y = (d - b) * r;
        const h = Math.sin(x / 2) ** 2 + Math.cos(a * r) * Math.cos(c * r) * Math.sin(y / 2) ** 2;
        return 2 * R * Math.asin(Math.sqrt(h));
    }
    function banchina() {
        try { if (!poiList.length && carica().banchina) return rec.banchina; } catch (e) {} // schermata delle 22:00: il CMS non e' caricato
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
    function oraDa(t) { if (!t) return ''; const d = new Date(t * 1000); return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); }
    function nome() {
        try { const n = (datiNoleggio.cliente || '').trim().split(' ')[0]; return n ? n.charAt(0).toUpperCase() + n.slice(1).toLowerCase() : ''; } catch (e) { return ''; }
    }
    const APERTO = Math.round(Date.now() / 1000), giornoDi = t => { const d = new Date(t * 1000); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
    // Prima apertura del portale nel giorno del noleggio, e posizione della banchina per la sera
    function segnaApertura() {
        carica(); let c = false;
        try { if (!rec.apertura && datiNoleggio.date === giornoDi(APERTO)) { rec.apertura = APERTO; c = true; } } catch (e) {}
        try { if (poiList.length) { const B = banchina(); if (!rec.banchina || rec.banchina.lat !== B.lat || rec.banchina.lng !== B.lng) { rec.banchina = B; c = true; } } } catch (e) {}
        if (c) salva();
    }
    // Destinazione impostata nel navigatore: da sola non vale come tappa, ma e' gia' selezionata in "Dove sei stato?"
    function meta(o) { if (!o || o.id == null) return; carica(); rec.mete = rec.mete || {}; const id = String(o.id); if (!rec.mete[id]) { rec.mete[id] = Math.round(Date.now() / 1000); salva(true); } }
    function stimaOre(primo) {
        const p = rec.punti; if (!rec.apertura) return 0;
        try {
            const alle = s => { const m = /^([01]?\d|2[0-3]):([0-5]\d)/.exec((s || '').trim()), g = (datiNoleggio.date || '').split('-'); return m && g.length === 3 ? new Date(+g[0], g[1] - 1, +g[2], +m[1], +m[2]).getTime() / 1000 : 0; };
            const B = banchina(), da = primo && metri(B.lat, B.lng, p[0][0], p[0][1]) <= 500 ? primo : Math.max(rec.apertura, alle(datiNoleggio.uscita)), a = rec.arrivo || Math.min(alle(datiNoleggio.rientro), Date.now() / 1000);
            return a - da >= 300 ? a - da : 0;
        } catch (e) { return 0; }
    }
    // Distanze in mare tra banchina e destinazioni, calcolate una alla volta appena il navigatore e' pronto e tenute sul telefono:
    // servono la sera, quando la griglia del mare non c'e' piu'
    const luogoRotta = () => { const B = banchina(); return [['B', B]].concat((poiList || []).map(o => [String(o.id), coordsPosto(o)]).filter(x => x[1]).slice(0, 8)); };
    let inCorso = false;
    function preparaTratte() {
        try {
            if (inCorso || !G || !poiList.length) return; carica(); rec.tratte = rec.tratte || {};
            const L = luogoRotta(), da = []; L.forEach((a, i) => L.slice(i + 1).forEach(b => { const k = [a[0], b[0]].sort().join('>'); if (!(k in rec.tratte)) da.push([k, a[1], b[1]]); }));
            if (!da.length) return; inCorso = true;
            const passo = () => {
                const x = da.shift(); if (!x) { inCorso = false; salva(true); return; }
                let m = 0; try { const r = rottaAuto(x[1].lat, x[1].lng, x[2].lat, x[2].lng); if (r && r.punti) for (let i = 1; i < r.punti.length; i++) m += metri(...r.punti[i - 1], ...r.punti[i]); } catch (e) {}
                rec.tratte[x[0]] = Math.round(m); setTimeout(passo, 800);
            };
            passo();
        } catch (e) { inCorso = false; }
    }
    function stimaMiglia() {
        const t = rec.tratte, q = postiInOrdine(); if (!t || !q.length) return 0;
        const giro = ['B'].concat(q.map(p => p.id), 'B'); let m = 0;
        for (let i = 1; i < giro.length; i++) { const d = t[[giro[i - 1], giro[i]].sort().join('>')]; if (!d) return 0; m += d; }
        return m / 1852;
    }
    // Portale chiuso: il GPS si ferma e nel percorso resta un buco. Li' non si inventano ne' linea ne' miglia.
    function buco(a, b) { return b[2] - a[2] > 180 && metri(a[0], a[1], b[0], b[1]) > 500; }
    function buchi() {
        const p = carica().punti, B = banchina(), lon = q => metri(B.lat, B.lng, q[0], q[1]) > 500; if (!p.length) return { si: true, estremi: true };
        const u = p[p.length - 1], estremi = lon(p[0]) || (lon(u) && Date.now() / 1000 - u[2] > 1800); // partenza o rientro non registrati
        return { si: estremi || p.some((q, i) => i && buco(p[i - 1], q)), estremi };
    }
    function tratti() { const o = [[]]; carica().punti.forEach((q, i, p) => { if (i && buco(p[i - 1], q)) o.push([]); o[o.length - 1].push([q[1], q[0]]); }); return o.filter(t => t.length > 1); }
    function numeri() {
        const p = carica().punti, B = banchina();
        let m = 0, primo = null, ultimo = null; const b = buchi();
        for (let i = 0; i < p.length; i++) {
            if (i && !buco(p[i - 1], p[i])) { const d = metri(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1]); if (d < 3000) m += d; }
            if (metri(B.lat, B.lng, p[i][0], p[i][1]) > 200) { if (primo == null) primo = p[i][2]; ultimo = p[i][2]; }
        }
        let puntuale = false;
        try {
            const mR = /^([01]?\d|2[0-3]):([0-5]\d)/.exec((datiNoleggio.rientro || '').trim());
            if (mR && rec.arrivo) { const a = new Date(rec.arrivo * 1000); puntuale = a.getHours() * 60 + a.getMinutes() <= (+mR[1]) * 60 + (+mR[2]) + 5; }
        } catch (e) {}
        // GPS incompleto: miglia dalla rotta in mare fra le tappe confermate, ore dall'apertura del portale (non prima dell'uscita) al rientro
        const st = b.si, ms = st ? stimaMiglia() || rec.migliaRotta || 0 : m / 1852, ss = st ? stimaOre(primo) : primo != null ? ultimo - primo : 0;
        return { miglia: ms, stima: st, buchi: st, sec: ss, posti: postiInOrdine().length, puntuale, partenza: primo };
    }
    // Una tappa conta se la barca e' andata piano (sotto 3 nodi) almeno 1 minuto entro 250 m o 3 minuti entro 500 m:
    // passare e basta non conta. Contano anche una foto scattata li' (daFoto) e la risposta a "Dove sei stato?" (mano).
    function gps(p) { return p.lento == null ? p.sec > 0 && ((p.min == null ? 0 : p.min) <= 250 || p.sec >= 180) : p.vicino >= 60 || p.lento >= 180; }
    function postiInOrdine() { return Object.values(carica().posti).filter(p => gps(p) || p.daFoto || p.mano).map(p => gps(p) ? p : Object.assign({}, p, { t0: p.daFoto || null, sec: 0 })).sort((a, b) => ordine(a) - ordine(b) || 0); }
    const ordine = p => p.t0 || (rec.mete || {})[p.id] || Infinity; // senza orario: l'ordine in cui le ha impostate nel navigatore
    const nuovoPosto = (o, c) => ({ id: String(o.id), titolo: o.titolo || '', tr: o.traduzioni || null, img: o.immagine_url || '', lat: c.lat, lng: c.lng, t0: null, ult: 0, sec: 0, min: null, lento: 0, vicino: 0 });
    // Tappe riconosciute dalle foto: scattate il giorno del noleggio entro 400 m da una destinazione
    async function postiDaFoto() {
        const P = carica().posti, giorno = t => { const d = new Date(t * 1000); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
        let oggi = ''; try { oggi = /^\d{4}-\d\d-\d\d$/.test(datiNoleggio.date || '') ? datiNoleggio.date : ''; } catch (e) {} if (!oggi) oggi = giorno(rec.punti.length ? rec.punti[0][2] : rec.creato / 1000);
        const f = await listaFoto(), prima = JSON.stringify(P); Object.values(P).forEach(x => { delete x.daFoto; });
        try {
            f.filter(o => o.lat && o.t && !o.senzaOra && giorno(o.t) === oggi).sort((a, b) => b.t - a.t).forEach(o => {
                let m = 400, v = null; (poiList || []).forEach(q => { const c = coordsPosto(q), d = c ? metri(c.lat, c.lng, o.lat, o.lng) : Infinity; if (d < m) { m = d; v = [q, c]; } });
                if (v) { const id = String(v[0].id); (P[id] = P[id] || nuovoPosto(...v)).daFoto = o.t; }
            });
        } catch (e) {}
        if (JSON.stringify(P) !== prima) salva();
    }

    // ---- Ogni nuova posizione (chiamata da dopoPosizione in guest.html)
    // Si registra solo l'uscita in barca: dentro la zona Nauticovi e non sulla terraferma
    // (chi apre il portale in albergo o in auto non deve trovarsi il tragitto a terra nel diario).
    function inMare(lat, lng) {
        try { if (lat > AREA.nord || lat < AREA.sud || lng < AREA.ovest || lng > AREA.est) return false; } catch (e) {}
        const B = banchina(); if (metri(B.lat, B.lng, lat, lng) < 300) return true; // la banchina è sulla riva
        try {
            if (typeof G !== 'undefined' && G) { const x = Math.floor(lng2px(lng) - G.x0), y = Math.floor(lat2px(lat) - G.y0); if (x >= 0 && y >= 0 && x < G.w && y < G.h) return !G.terra[y * G.w + x]; }
        } catch (e) {}
        return true; // griglia del mare non ancora pronta: si tiene il punto
    }
    let rif = null;
    function punto(lat, lng, v) {
        if (!isFinite(lat) || !isFinite(lng)) return;
        carica();
        if (!inMare(lat, lng)) { aggiornaScatta(v); return; }
        const ora = Math.round(Date.now() / 1000), p = rec.punti, u = p[p.length - 1];
        const d = u ? metri(u[0], u[1], lat, lng) : Infinity;
        if (u && d > 2000 && ora - u[2] < 60) return; // salto del GPS
        if (!u || ora - u[2] >= OGNI_S || d >= OGNI_M) { p.push([+lat.toFixed(5), +lng.toFixed(5), ora]); if (p.length > 2500) p.splice(1, 1); salva(); }

        // Posti raggiunti
        if (!rif) rif = u || [lat, lng, ora];
        const dt = ora - rif[2], passo = dt >= 10, piano = passo && metri(rif[0], rif[1], lat, lng) / dt < 1.5; if (passo) rif = [lat, lng, ora];
        try {
            (poiList || []).forEach(o => {
                const c = coordsPosto(o); if (!c || metri(c.lat, c.lng, lat, lng) > RAGGIO_POSTO) return;
                const id = String(o.id), x = rec.posti[id];
                const dd = metri(c.lat, c.lng, lat, lng);
                if (!x || !x.ult) rec.posti[id] = Object.assign(nuovoPosto(o, c), { t0: ora, ult: ora, min: dd }, x && { mano: x.mano, daFoto: x.daFoto });
                else {
                    x.sec += Math.min(ora - x.ult, 120); x.ult = ora; x.min = Math.min(x.min == null ? dd : x.min, dd);
                    if (piano && x.lento != null) { if (!x.lento) x.t0 = ora; x.lento += Math.min(dt, 120); if (dd <= 250) x.vicino += Math.min(dt, 120); }
                }
                salva();
            });
        } catch (e) {}

        // Rientro in banchina: il diario si apre da solo una volta
        const B = banchina(), dB = metri(B.lat, B.lng, lat, lng);
        if (dB > LONTANO_M && !rec.lontano) { rec.lontano = true; salva(); }
        if (rec.lontano && dB < VICINO_BANCHINA && (v || 0) < 1.5) {
            // ogni rientro aggiorna l'orario; dopo, se si riparte, il prossimo rientro lo sostituisce
            rec.arrivo = ora; rec.lontano = false; salva(true);
            let finale = true;
            try { const m = /^([01]?\d|2[0-3]):([0-5]\d)/.exec((datiNoleggio.rientro || '').trim()), d = new Date(); if (m) finale = d.getHours() * 60 + d.getMinutes() >= (+m[1]) * 60 + (+m[2]) - 60; } catch (e) {}
            const emergenza = ['sos-modal', 'conferma-fine'].some(id => { const e = document.getElementById(id); return e && !e.classList.contains('hidden'); });
            if (finale && !emergenza && !rec.apertoAlRientro) { rec.apertoAlRientro = true; salva(true); setTimeout(() => { if (!document.getElementById('diario')) apri(true); }, 1500); }
        }
        aggiornaScatta(v);
        aggiornaPulsante();
    }

    function aggiornaScatta(v) {
        const b = document.getElementById('hud-scatta'); if (!b) return;
        b.classList.toggle('hidden', (v || 0) >= 0.8);
    }
    // Pulsante sotto il benvenuto: durante l'uscita è secondario (bianco) e dice cosa contiene;
    // al rientro in banchina, o dopo l'orario di rientro, diventa turchese e invita a rivivere la giornata.
    function aggiornaPulsante() {
        segnaApertura(); preparaTratte();
        const b = document.getElementById('btn-diario'); if (!b) return;
        const c = carica();
        contaFoto().then(n => {
            const np = postiInOrdine().length;
            let fine = !!c.arrivo;
            try { const m = /^([01]?\d|2[0-3]):([0-5]\d)/.exec((datiNoleggio.rientro || '').trim()), d = new Date(); if (m && d.getHours() * 60 + d.getMinutes() >= (+m[1]) * 60 + (+m[2])) fine = true; } catch (e) {}
            // Sempre visibile: prima di partire dice cosa si trova al rientro; quando la barca e' tornata in banchina sale in cima, sotto il saluto (non basta l'orario: chi e' in ritardo deve prima rientrare)
            const vuoto = c.punti.length < 2 && !n, casa = document.querySelector(c.arrivo ? '#guest-hero .colonna' : '#sec-diario');
            if (casa && b.parentNode !== casa) casa.prepend(b); if (casa && casa.id !== 'sec-diario') casa.append(b);
            if (window.Portale) Portale.finita(!!c.arrivo);
            const parti = []; if (np) parti.push(np === 1 ? T('sub_posto') : T('sub_posti').replace('{n}', np)); if (n) parti.push(T('sub_foto').replace('{n}', n));
            const sub = document.getElementById('btn-diario-sub'); if (sub) sub.textContent = fine ? T('sub_fine') : vuoto ? T('sub_prima') : (parti.length ? parti.join(lingua() === 'en' ? ' and ' : (lingua() === 'es' ? ' y ' : ' e ')) : T('sub_vuoto'));
            b.style.background = fine ? '#3CD6C6' : '#FFFFFF';
            const fr = b.querySelector('.fa-chevron-right'); if (fr) fr.style.color = fine ? '#0A2430' : '';
            if (sub) sub.style.color = fine ? '#0A2430' : '';
        });
    }
    setInterval(aggiornaPulsante, 60000);

    function giornataFinita() { // rientrati, orario di rientro passato o giorni dopo
        if (carica().arrivo) return true;
        try { const g = datiNoleggio.date || '', o = giornoDi(Date.now() / 1000), m = /^([01]?\d|2[0-3]):([0-5]\d)/.exec((datiNoleggio.rientro || '').trim()), d = new Date(); return (g && g < o) || (g === o && !!m && d.getHours() * 60 + d.getMinutes() >= +m[1] * 60 + +m[2]); } catch (e) { return false; }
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
    async function aggiornaFoto(o) { try { const d = await db(); await new Promise(ok => { const t = d.transaction('foto', 'readwrite'); t.objectStore('foto').put(o); t.oncomplete = ok; t.onerror = ok; }); } catch (e) {} }
    async function eliminaFoto(id) { try { const d = await db(); await new Promise(ok => { const t = d.transaction('foto', 'readwrite'); t.objectStore('foto').delete(id); t.oncomplete = ok; t.onerror = ok; }); } catch (e) {} }
    async function eliminaFotoDi(chiave) {
        try { const d = await db(); const t = d.transaction('foto', 'readwrite'); const q = t.objectStore('foto').index('chiave').getAllKeys(chiave); q.onsuccess = () => (q.result || []).forEach(k => t.objectStore('foto').delete(k)); } catch (e) {}
    }
    // Foto HEIF/HEIC (iPhone, Samsung con "alta efficienza"): Chrome su Android non le apre, le convertiamo in JPEG.
    async function eHeic(file) {
        if (/hei[cf]/i.test(file.type || '') || /\.hei[cf]$/i.test(file.name || '')) return true;
        try { const h = new Uint8Array(await file.slice(4, 12).arrayBuffer()); const s = String.fromCharCode(...h); return s.slice(0, 4) === 'ftyp' && /hei[cxsm]|hev[cx]|mif1|msf1/.test(s.slice(4)); } catch (e) { return false; }
    }
    let heicPronto = null;
    function caricaHeic() {
        if (window.heic2any) return Promise.resolve();
        return heicPronto || (heicPronto = new Promise((ok, ko) => { const sc = document.createElement('script'); sc.src = 'https://cdn.jsdelivr.net/npm/heic2any@0.0.4/dist/heic2any.min.js'; sc.onload = ok; sc.onerror = () => { heicPronto = null; ko(new Error('heic2any')); }; document.head.appendChild(sc); }));
    }
    async function inJpeg(file) { await caricaHeic(); const out = await window.heic2any({ blob: file, toType: 'image/jpeg', quality: 0.85 }); return Array.isArray(out) ? out[0] : out; }
    function suTela(src, w, h) {
        const s = Math.min(1, LATO_FOTO / Math.max(w, h));
        const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w * s)); c.height = Math.max(1, Math.round(h * s));
        c.getContext('2d').drawImage(src, 0, 0, c.width, c.height);
        return new Promise((ok, ko) => c.toBlob(b => b ? ok(b) : ko(new Error('blob')), 'image/jpeg', 0.82));
    }
    function conImg(file) {
        return new Promise((ok, ko) => {
            const url = URL.createObjectURL(file), img = new Image();
            img.onload = () => { suTela(img, img.naturalWidth, img.naturalHeight).then(ok, ko).finally(() => URL.revokeObjectURL(url)); };
            img.onerror = () => { URL.revokeObjectURL(url); ko(new Error('img')); };
            img.src = url;
        });
    }
    // Foto grandi (50-200 MP): le apriamo già ridotte, per non riempire la memoria del telefono
    async function conBitmap(file) {
        if (!window.createImageBitmap) throw new Error('bitmap');
        const bm = await createImageBitmap(file, { resizeWidth: LATO_FOTO, resizeQuality: 'high', imageOrientation: 'from-image' });
        try { return await suTela(bm, bm.width, bm.height); } finally { try { bm.close(); } catch (e) {} }
    }
    async function riduci(file) {
        let src = file;
        if (await eHeic(file)) src = await inJpeg(file);
        const piccola = src.size < 4 * 1024 * 1024;
        try { return piccola ? await conImg(src) : await conBitmap(src); }
        catch (e) { return piccola ? await conBitmap(src) : await conImg(src); }
    }
    // Data e posizione dall'EXIF dei JPEG (foto scattate fuori dall'app). Se mancano: ora attuale, nessuna posizione.
    async function leggiExif(file) {
        try {
            const v = new DataView(await file.slice(0, 256 * 1024).arrayBuffer());
            if (v.getUint16(0) !== 0xFFD8) return {};
            let o = 2;
            while (o < v.byteLength - 4) {
                const m = v.getUint16(o), l = v.getUint16(o + 2);
                if (m === 0xFFE1 && v.getUint32(o + 4) === 0x45786966) {
                    const b = o + 10, le = v.getUint16(b) === 0x4949, u16 = x => v.getUint16(x, le), u32 = x => v.getUint32(x, le);
                    const tag = (ifd, want) => { const n = u16(b + ifd); for (let i = 0; i < n; i++) { const e = b + ifd + 2 + i * 12; if (u16(e) === want) return e; } return 0; };
                    const str = e => { const c = u32(e + 4), off = c > 4 ? b + u32(e + 8) : e + 8; let r = ''; for (let i = 0; i < c - 1; i++) r += String.fromCharCode(v.getUint8(off + i)); return r; };
                    const rat = (off, i) => u32(off + i * 8) / (u32(off + i * 8 + 4) || 1);
                    const ifd0 = u32(b + 4), out = {};
                    const ex = tag(ifd0, 0x8769);
                    if (ex) { const d = tag(u32(ex + 8), 0x9003); const m2 = d && /^(\d{4}):(\d\d):(\d\d) (\d\d):(\d\d):(\d\d)/.exec(str(d)); if (m2) out.t = Math.round(new Date(+m2[1], m2[2] - 1, +m2[3], +m2[4], +m2[5], +m2[6]).getTime() / 1000); }
                    const g = tag(ifd0, 0x8825);
                    if (g) {
                        const gi = u32(g + 8), la = tag(gi, 2), lo = tag(gi, 4), lr = tag(gi, 1), lor = tag(gi, 3);
                        if (la && lo) {
                            const dms = e => { const off = b + u32(e + 8); return rat(off, 0) + rat(off, 1) / 60 + rat(off, 2) / 3600; };
                            out.lat = dms(la) * (lr && String.fromCharCode(v.getUint8(lr + 8)) === 'S' ? -1 : 1);
                            out.lng = dms(lo) * (lor && String.fromCharCode(v.getUint8(lor + 8)) === 'W' ? -1 : 1);
                        }
                    }
                    return out;
                }
                if ((m & 0xFF00) !== 0xFF00) break;
                o += 2 + l;
            }
        } catch (e) {}
        return {};
    }
    function posizioneVicina(t) {
        // Foto senza GPS: la mettiamo dove eravamo a quell'ora, se il percorso c'è
        const p = carica().punti; let best = null, bd = 900;
        p.forEach(x => { const d = Math.abs(x[2] - t); if (d < bd) { bd = d; best = x; } });
        return best ? { lat: best[0], lng: best[1] } : null;
    }
    const input = {};
    function chiediFoto(camera) {
        const k = camera ? 'c' : 'g';
        if (!input[k]) {
            const el = document.createElement('input'); el.type = 'file'; el.accept = 'image/*'; el.hidden = true;
            if (camera) el.setAttribute('capture', 'environment'); else el.multiple = true;
            el.addEventListener('change', async () => {
                const files = Array.from(el.files || []); el.value = ''; if (!files.length) return;
                let n = await contaFoto(), aggiunte = 0, saltate = 0;
                for (const f of files) {
                    if (n >= MAX_FOTO) { avviso(T('foto_max')); break; }
                    try {
                        const ex = camera ? {} : await leggiExif(f), blob = await riduci(f);
                        const t = ex.t || Math.round(Date.now() / 1000), senzaOra = !camera && !ex.t; // ora sconosciuta: non si mostra
                        let lat = ex.lat || null, lng = ex.lng || null;
                        if (lat == null && camera) { try { if (posBarca) { lat = posBarca[0]; lng = posBarca[1]; } } catch (e) {} }
                        if (lat == null && !senzaOra) { const q = posizioneVicina(t); if (q) { lat = q.lat; lng = q.lng; } }
                        await salvaFoto({ chiave: CHIAVE, blob, lat, lng, t, senzaOra, storia: false }); n++; aggiunte++;
                    } catch (e) { console.warn('[diario] foto', f.type, f.size, e); saltate++; }
                }
                if (saltate) avviso(files.length === 1 ? T('foto_err') : T('saltate').replace('{n}', saltate));
                if (aggiunte) {
                    await postiDaFoto(); if (sc || rec.fotoScelte) await nuoveInStoria(aggiunte, !!sc);
                    const dentro = camera && (await fotoStoria()).length >= n; // con piu' di 4 foto si sceglie da soli: non si promette che c'e'
                    setTimeout(() => avviso(camera ? T(dentro ? 'foto_scattata' : 'foto_scattata_no') : aggiunte === 1 ? T('aggiunta_1') : T('aggiunte').replace('{n}', aggiunte)), saltate ? 2600 : 0);
                    aggiornaPulsante(); if (doveFoto) await doveFoto(); if (document.getElementById('diario')) { disegnaFoto(); anteprima(); } if (sc) ridisegna(true);
                }
            });
            document.body.appendChild(el); input[k] = el;
        }
        input[k].click();
    }
    function scatta() {
        let v = 0; try { v = (posRientro && posRientro.v) || 0; } catch (e) {}
        if (v >= 0.8) return avviso(T('scatta_fermo'));
        chiediFoto(true);
    }
    function avviso(t) {
        let el = document.getElementById('diario-avviso');
        if (!el) { el = document.createElement('div'); el.id = 'diario-avviso'; el.setAttribute('role', 'status'); el.setAttribute('aria-live', 'polite'); el.className = 'fixed left-1/2 -translate-x-1/2 z-[120] bg-slate-900 text-white font-bold text-[15px] px-5 py-3 rounded-full shadow-2xl text-center'; el.style.width = 'max-content'; el.style.maxWidth = '88vw'; el.style.bottom = 'calc(11rem + env(safe-area-inset-bottom, 0px))'; document.body.appendChild(el); }
        el.textContent = t; el.classList.remove('hidden'); clearTimeout(el._t); el._t = setTimeout(() => el.classList.add('hidden'), 3500);
    }

    // ---- Storie tra cui scegliere (storie.js, caricato quando si apre il diario). Se non arriva resta la storia semplice qui sotto.
    function storiaSemplice() {
        return `<div class="mx-auto w-[62%] aspect-[9/16] rounded-2xl overflow-hidden" style="background:#0F3442"><img id="diario-anteprima" alt="${esc(T('anteprima'))}" class="w-full h-full object-cover hidden"></div>
            <button type="button" data-azione="storia" class="w-full min-h-[52px] rounded-full font-extrabold text-[17px] flex items-center justify-center gap-2" style="background:#3CD6C6;color:#0A2430"><i class="fa-brands fa-instagram" aria-hidden="true"></i> ${esc(T('condividi'))}</button>`;
    }
    // ---- Finestra del diario
    // Impaginazione: mappa a tutta larghezza, poi la giornata come una sola linea turchese (orari a sinistra,
    // tappe e foto a destra, nell'ordine in cui sono successe), poi storia da condividere e ringraziamento.
    let mappaDiario = null, urlFoto = [];
    // miglia, ore, posti; ~ = stima (GPS incompleto)
    function numeriHtml(x) {
        const voce = (v, l) => `<div class="min-w-0"><p class="font-display font-black text-[40px] leading-none whitespace-nowrap">${esc(v)}</p><p class="text-[14px] font-bold mt-1">${esc(l)}</p></div>`;
        return `${voce(x.stima ? (x.miglia ? '~' + num(x.miglia, 1) : '–') : num(x.miglia, 1), T('miglia'))}${voce(x.sec ? (x.stima ? '~' : '') + durata(x.sec) : '–', T('in_mare'))}${voce(String(x.posti), T('posti'))}`;
    }
    // Un percorso solo: "La tua giornata" (mappa, tappe, foto) e, da lì, "Crea la tua storia". La freccia riporta alla giornata.
    // Si apre la giornata; a giornata finita il pulsante turchese e il link di ringraziamento aprono subito la storia.
    let senzaStorie = false; // storie.js non disponibile: resta la storia semplice dentro il giro
    const testata = attr => { const st = attr === 'data-sc'; return `<header class="shrink-0 sticky top-0 z-10 flex items-center gap-2 px-3 py-1.5" style="${st ? 'background:#0A2430;border-bottom:3px solid #3CD6C6' : 'height:0;overflow:visible;align-items:flex-start;padding-block:0;padding-top:0'}${st ? ';padding-top:calc(.375rem + env(safe-area-inset-top,0px))' : ''}">${st ? `<button type="button" data-sc="vista-giro" class="min-h-[44px] pr-3 pl-1 flex items-center gap-2.5 text-white font-bold text-[16px]"><i class="fa-solid fa-chevron-left" aria-hidden="true"></i> ${esc(T('vista_giro'))}</button>` : ''}<button type="button" ${attr}="chiudi" data-esci aria-label="${esc(T('chiudi'))}" class="ml-auto w-12 h-12 shrink-0 rounded-full ${st ? 'bg-white/10' : 'bg-slate-900/80 mt-3'} text-white flex items-center justify-center text-[18px]"><i class="fa-solid fa-xmark" aria-hidden="true"></i></button></header>`; };
    async function apri(vista) {
        if (vista !== 'giro' && !senzaStorie && (vista || giornataFinita())) { apriGiro(true); return apriScelta(); }
        apriGiro();
    }
    function apriGiro(sotto) {
        carica(); rec.aperto = true; salva(true);
        chiudi(true);
        const n = nome(), x = numeri();
        const el = document.createElement('div');
        el.id = 'diario'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-labelledby', 'diario-titolo');
        el.className = 'fixed inset-0 z-[110] overflow-y-auto'; el.style.background = '#EAF0F1';
        let data = ''; try { data = dataLungaStato(datiNoleggio.date, lingua()) || ''; } catch (e) {}
        const barca = (() => { try { return datiNoleggio.barca || ''; } catch (e) { return ''; } })();
        el.innerHTML = `
            <div class="max-w-md mx-auto min-h-full flex flex-col">
                ${testata('data-azione')}
                <div class="relative flex flex-col justify-end text-white" style="min-height:min(74svh,620px);background:#0A2430">
                    <img id="diario-foto" alt="" class="absolute inset-0 w-full h-full object-cover" style="object-position:50% 40%" onerror="this.src='storie/posto-leone.webp';this.onerror=null">
                    <span class="absolute inset-0" style="background:linear-gradient(to top,#0A2430 1rem,rgba(8,30,40,.9) 11rem,rgba(5,24,32,.62) 21rem,rgba(5,24,32,0) 30rem)" aria-hidden="true"></span>
                    <div class="relative px-5 pb-5 pt-28">
                        <p class="text-[16px] font-bold">${esc([data, barca].filter(Boolean).join(', '))}</p>
                        <h2 id="diario-titolo" class="font-display font-black uppercase text-white mt-1.5" style="font-size:clamp(46px,14.5vw,64px);line-height:.86;text-wrap:balance">${esc(n ? T('giornata_nome').replace('{nome}', n) : T('giornata'))}</h2>
                        ${rec.punti.length < 2 && !postiInOrdine().length && !giornataFinita() ? `<p class="text-[17px] leading-snug mt-3">${esc(T('sub_prima'))}</p>` : `<div id="diario-numeri" class="flex gap-7 mt-4">${numeriHtml(x)}</div>`}
                        ${senzaStorie ? '' : `<button type="button" data-azione="vista-storia" class="w-full mt-5 min-h-[60px] rounded-full px-5 flex items-center justify-center gap-3 font-extrabold text-[18px]" style="background:#3CD6C6;color:#0A2430"><i class="fa-brands fa-instagram text-[24px]" aria-hidden="true"></i>${esc(T('crea'))}</button><p class="text-center text-[15px] mt-2.5">${esc(T('promo'))}</p>`}
                    </div>
                </div>
                ${rec.punti.length < 2 && !postiInOrdine().length ? '' : `<div class="relative" style="height:300px;background:#A9E3E8"><div id="diario-mappa" class="absolute inset-0"></div></div>`}
                <main class="px-5 pt-8 pb-10 space-y-10">
                    ${!senzaStorie ? '' : `<section class="rounded-[2rem] p-5 text-white space-y-3" style="background:#0A2430">
                        <h2 class="font-display font-black text-[34px] leading-none">${esc(T('storia_t'))}</h2>
                        <p class="text-[16px] leading-relaxed text-slate-200">${esc(T('storia_p'))}</p>
                        <div id="diario-storia">${storiaSemplice()}</div>
                    </section>`}
                    <section aria-labelledby="diario-giro-t">
                        <h2 id="diario-giro-t" class="font-display font-black text-[36px] leading-none text-slate-900 mb-4">${esc(T('giro'))}</h2>
                        <ol id="diario-giro" class="space-y-3 mb-4"></ol>
                        ${mancaDove() ? `<button type="button" data-azione="dove" class="w-full min-h-[48px] rounded-full bg-slate-900 text-white font-bold flex items-center justify-center gap-2"><i class="fa-solid fa-location-dot" aria-hidden="true"></i> ${esc(T('dove_apri'))}</button>` : ''}
                        <button type="button" data-azione="galleria" class="mt-2 w-full min-h-[48px] rounded-full border-2 border-slate-900 text-slate-900 font-bold flex items-center justify-center gap-2"><i class="fa-regular fa-images" aria-hidden="true"></i> ${esc(T('aggiungi'))}</button>
                    </section>
                    ${!giornataFinita() ? '' : `<section class="space-y-3">
                        <h2 class="font-display font-black text-[40px] leading-none text-slate-900">${esc(n ? T('grazie').replace('{nome}', n) : T('grazie_anon'))}</h2>
                        <p class="text-[17px] leading-relaxed text-slate-700">${esc(T('grazie_p'))}</p>
                        <a href="${LINK_RECENSIONE}" target="_blank" rel="noopener" class="w-full min-h-[52px] rounded-full bg-slate-900 text-white font-extrabold text-[17px] flex items-center justify-center gap-2"><i class="fa-brands fa-google" aria-hidden="true"></i> ${esc(T('recensione'))}</a>
                        <p class="text-[14px] text-slate-600 text-center">${esc(T('due_min'))}</p>
                    </section>`}
                    <p class="text-[13px] text-slate-600 flex gap-2 pt-2 border-t-2 border-slate-900/10"><i class="fa-solid fa-mobile-screen mt-1" aria-hidden="true"></i> <span class="pt-1">${esc(T('privacy'))}</span></p>
                </main>
            </div>`;
        el.addEventListener('click', e => {
            const b = e.target.closest('[data-azione]'); if (!b) return;
            const a = b.dataset.azione;
            if (a === 'chiudi') chiudi(); else if (a === 'vista-storia') apriScelta(); else if (a === 'galleria') chiediFoto(false); else if (a === 'storia') storia(b); else if (a === 'dove') chiediDove();
            else if (a === 'elimina' && confirm(T('elimina_chiedi'))) eliminaFoto(+b.dataset.id).then(postiDaFoto).then(() => { disegnaFoto(); aggiornaPulsante(); anteprima(); });
        });
        el.addEventListener('keydown', e => { if (e.key === 'Escape') chiudi(); });
        Array.from(document.body.children).forEach(c => { if (c !== el && !c.inert && c.id !== 'diario-avviso' && c.tagName !== 'INPUT' && c.tagName !== 'SCRIPT') { c.inert = true; c.dataset.diarioInerte = '1'; } });
        document.body.appendChild(el);
        document.documentElement.style.overflow = 'hidden';
        if (sotto) { el.inert = true; el.dataset.sotto = '1'; } else el.querySelector('[data-esci]').focus();
        if (!sotto) disegnaMappa(); postiDaFoto().then(() => { disegnaFoto(); anteprima(); });
    }
    // La giornata in ordine: partenza, posti e foto mescolati per orario, rientro.
    async function disegnaFoto() {
        const box = document.getElementById('diario-giro'); if (!box) return;
        urlFoto.forEach(u => URL.revokeObjectURL(u)); urlFoto = [];
        const x = numeri(), foto = await listaFoto(), voci = [], nu = document.getElementById('diario-numeri'); if (nu) nu.innerHTML = numeriHtml(x);
        if (x.partenza) voci.push({ t: x.partenza, tipo: 'banchina', testo: T('partenza') });
        postiInOrdine().forEach(p => voci.push({ t: p.t0, tipo: 'posto', p }));
        foto.forEach(o => voci.push({ t: o.senzaOra ? null : o.t, tipo: 'foto', o }));
        if (rec.arrivo) voci.push({ t: rec.arrivo, tipo: 'banchina', testo: T('rientro_b'), puntuale: x.puntuale });
        voci.sort((a, b) => (a.t || Infinity) - (b.t || Infinity) || 0);
        fotoApertura();
        if (!voci.length) { box.innerHTML = `<li class="text-[15px] text-slate-600">${esc(T(giornataFinita() ? 'vuoto_fine' : 'foto_vuoto'))}</li>`; return; }
        const ora = (t, scura) => !t ? '' : `<time datetime="${new Date(t * 1000).toISOString()}" class="${scura ? 'absolute top-3 left-3 rounded-full px-3 py-1 text-[16px]' : 'text-[16px]'} font-bold leading-tight" style="${scura ? 'background:#3CD6C6;color:#0A2430' : 'color:#0C6779'}">${oraDa(t)}</time>`;
        const banda = v => `<li class="flex items-center gap-3 py-1.5"><span class="w-10 h-10 shrink-0 rounded-full flex items-center justify-center" style="background:#0A2430;color:#3CD6C6"><i class="fa-solid ${v.testo === T('partenza') ? 'fa-anchor' : 'fa-flag-checkered'}" aria-hidden="true"></i></span><span class="flex-1 text-[17px] font-bold text-slate-900 leading-tight">${esc(v.testo)}${v.puntuale ? `<span class="block text-[15px]" style="color:#065F46"><i class="fa-solid fa-check" aria-hidden="true"></i> ${esc(T('puntuale'))}</span>` : ''}</span>${ora(v.t)}</li>`;
        const cestino = o => `<button type="button" data-azione="elimina" data-id="${o.id}" aria-label="${esc(T('elimina'))}" class="absolute top-0 right-0 w-12 h-12 flex items-center justify-center"><span class="w-8 h-8 rounded-full bg-slate-900/80 text-white flex items-center justify-center text-[14px]"><i class="fa-solid fa-trash-can" aria-hidden="true"></i></span></button>`;
        const url = o => { const u = URL.createObjectURL(o.blob); urlFoto.push(u); return u; };
        const tappa = (p, o) => `<li class="relative -mx-5 overflow-hidden" style="aspect-ratio:4/3;background:#0C6779">${o || p.img ? `<img src="${o ? url(o) : esc(p.img)}" alt="" class="absolute inset-0 w-full h-full object-cover" loading="lazy" onerror="this.remove()">` : ''}<span class="absolute inset-0" style="background:linear-gradient(to top,rgba(10,36,48,.92),rgba(5,24,32,.35) 45%,rgba(5,24,32,0) 70%)" aria-hidden="true"></span>${ora(p.t0, true)}${o ? cestino(o) : ''}<div class="absolute left-5 right-5 bottom-4 text-white"><h3 class="font-display font-black uppercase leading-[.88]" style="font-size:clamp(38px,12vw,52px)">${esc(titoloPosto({ titolo: p.titolo, traduzioni: p.tr }).split(/\s+\(/)[0])}</h3>${p.sec >= 300 ? `<p class="text-[16px] font-bold mt-1.5">${esc(T('sosta').replace('{d}', durata(p.sec)))}</p>` : ''}</div></li>`;
        const scatto = o => `<div class="relative"><img src="${url(o)}" alt="${esc(o.senzaOra ? T('foto_senza') : T('foto_ora').replace('{t}', oraDa(o.t)))}" class="w-full aspect-square object-cover rounded-2xl">${cestino(o)}</div>`;
        const righe = []; voci.forEach(v => { const u = righe[righe.length - 1]; if (v.tipo !== 'foto') righe.push(v); else if (u && u.tipo === 'posto' && !u.mia && v.o.lat && metri(u.p.lat, u.p.lng, v.o.lat, v.o.lng) < 600) u.mia = v.o; else if (u && u.foto) u.foto.push(v.o); else righe.push({ foto: [v.o] }); });
        box.innerHTML = righe.map(v => v.foto ? `<li class="grid gap-3 ${v.foto.length > 1 ? 'grid-cols-2' : ''}">${v.foto.map(scatto).join('')}</li>` : v.tipo === 'posto' ? tappa(v.p, v.mia) : banda(v)).join('');
    }
    // Foto di apertura: la prima del cliente, altrimenti il posto dove si e' fermato di piu'
    async function fotoApertura() {
        const f = (await fotoStoria())[0], im = document.getElementById('diario-foto'); if (!im) return;
        if (f) { const u = URL.createObjectURL(f.blob); urlFoto.push(u); im.src = u; return; }
        const p = postiInOrdine().filter(q => q.img).sort((a, b) => b.sec - a.sec)[0]; im.src = p ? p.img : 'storie/posto-leone.webp';
    }
    function chiudi(silenzioso) {
        chiudiScelta(true); document.getElementById('diario-dove')?.remove();
        const el = document.getElementById('diario'); if (!el) return;
        try { if (mappaDiario) mappaDiario.remove(); } catch (e) {} mappaDiario = null;
        urlFoto.forEach(u => URL.revokeObjectURL(u)); urlFoto = [];
        el.remove(); document.documentElement.style.overflow = '';
        document.querySelectorAll('[data-diario-inerte]').forEach(c => { c.inert = false; delete c.dataset.diarioInerte; });
        if (!silenzioso) document.getElementById('btn-diario')?.focus();
    }
    function disegnaMappa() {
        const box = document.getElementById('diario-mappa'); if (!box || typeof maplibregl === 'undefined') return;
        const p = rec.punti, B = banchina(), posti = postiInOrdine();
        const tutti = p.map(x => [x[1], x[0]]).concat(posti.map(x => [x.lng, x.lat])).concat([[B.lng, B.lat]]);
        try {
            // mappa ferma: dentro una finestra che scorre, una mappa trascinabile ruberebbe lo scorrimento col dito
            mappaDiario = new maplibregl.Map({ container: box, style: 'https://tiles.openfreemap.org/styles/positron', center: [B.lng, B.lat], zoom: 12.5, attributionControl: { compact: true }, interactive: false });
            const tela = mappaDiario.getCanvas(); tela.setAttribute('role', 'img'); tela.setAttribute('aria-label', T('mappa_a')); tela.removeAttribute('tabindex');
            mappaDiario.on('load', () => {
                // stessi colori del navigatore: mare turchese, terra sabbia; le fonti della mappa partono chiuse
                mappaDiario.getStyle().layers.forEach(l => { if (l.type === 'background') mappaDiario.setPaintProperty(l.id, 'background-color', '#F3EFE6'); if (l.type === 'fill' && /water/.test(l.id)) mappaDiario.setPaintProperty(l.id, 'fill-color', '#A9E3E8'); });
                box.querySelector('.maplibregl-ctrl-attrib')?.classList.remove('maplibregl-compact-show'); box.querySelector('details.maplibregl-ctrl-attrib')?.removeAttribute('open');
                if (p.length >= 2) {
                    mappaDiario.addSource('giro', { type: 'geojson', data: { type: 'Feature', properties: {}, geometry: { type: 'MultiLineString', coordinates: tratti() } } });
                    mappaDiario.addLayer({ id: 'giro-bordo', type: 'line', source: 'giro', layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': '#0A2430', 'line-width': 8 } });
                    mappaDiario.addLayer({ id: 'giro', type: 'line', source: 'giro', layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': '#3CD6C6', 'line-width': 5 } });
                }
                const bb = tutti.reduce((b, c) => b.extend(c), new maplibregl.LngLatBounds(tutti[0], tutti[0]));
                mappaDiario.fitBounds(bb, { padding: { top: 56, bottom: 64, left: 48, right: 48 }, maxZoom: 14.5, duration: 0 });
            });
            const pin = (html) => { const d = document.createElement('div'); d.innerHTML = html; return d.firstElementChild; };
            new maplibregl.Marker({ element: pin(`<div class="flex flex-col items-center"><span class="w-4 h-4 rounded-full border-[3px] border-white" style="background:#0A2430"></span><span class="mt-1 text-[12px] font-bold text-white px-2 rounded-full" style="background:#0A2430">${esc(T('banchina'))}</span></div>`), anchor: 'top' }).setLngLat([B.lng, B.lat]).addTo(mappaDiario);
            posti.forEach(x => new maplibregl.Marker({ element: pin(x.img ? `<img src="${esc(x.img)}" alt="" class="w-10 h-10 rounded-full object-cover border-[3px] border-white shadow" style="background:#3CD6C6" onerror="this.removeAttribute('src')">` : `<span class="block w-5 h-5 rounded-full border-[3px] border-white" style="background:#3CD6C6"></span>`) }).setLngLat([x.lng, x.lat]).addTo(mappaDiario));
            listaFoto().then(f => f.forEach(o => { if (o.lat && mappaDiario && !posti.some(q => metri(q.lat, q.lng, o.lat, o.lng) < 600)) new maplibregl.Marker({ element: pin('<span class="flex w-7 h-7 rounded-full bg-white shadow items-center justify-center text-slate-900 text-[13px]"><i class="fa-solid fa-camera" aria-hidden="true"></i></span>') }).setLngLat([o.lng, o.lat]).addTo(mappaDiario); }));
        } catch (e) { console.warn('[diario] mappa', e); }
    }
    // Foto della storia: quelle scelte dal cliente, altrimenti fino a 4 sparse lungo la giornata
    async function fotoStoria() {
        const f = (await listaFoto()).sort((a, b) => a.t - b.t), sc = f.filter(x => x.storia);
        if (sc.length || carica().fotoScelte) return sc.slice(0, 4);
        if (f.length <= 4) return f;
        return [0, 1, 2, 3].map(i => f[Math.round(i * (f.length - 1) / 3)]);
    }
    let ultimaStoria = null, urlAnteprima = null, giroAnteprima = 0;
    async function anteprimaSemplice() {
        const img = document.getElementById('diario-anteprima'); if (!img) return;
        const mio = ++giroAnteprima;
        try { const b = await disegnaStoria(true).catch(() => disegnaStoria(false)); if (mio !== giroAnteprima) return; ultimaStoria = b; if (urlAnteprima) URL.revokeObjectURL(urlAnteprima); urlAnteprima = URL.createObjectURL(b); img.src = urlAnteprima; img.classList.remove('hidden'); } catch (e) {}
    }

    let storiePronte = null;
    function caricaStorie() {
        if (window.Storie) return Promise.resolve();
        return storiePronte || (storiePronte = new Promise((ok, ko) => { const s = document.createElement('script'); s.src = 'storie.js'; s.onload = ok; s.onerror = () => { storiePronte = null; s.remove(); ko(new Error('storie.js')); }; document.head.appendChild(s); }));
    }
    const immaginiFoto = new Map(); // foto del cliente gia' aperte, per ridisegnare in fretta
    async function apriFoto(o) {
        if (!immaginiFoto.has(o.id)) { const u = URL.createObjectURL(o.blob), im = await caricaImg(u); URL.revokeObjectURL(u); if (!im) return null; immaginiFoto.set(o.id, im); }
        return immaginiFoto.get(o.id);
    }
    // Tutto quello che serve a storie.js: solo dati veri della giornata
    let rottaFatta = {};
    async function datiStoria() {
        await postiDaFoto();
        let x = numeri(); const corto = t => t.replace(/\s*\(.*\)\s*/, '').replace(/\s*&.*$/, '');
        let luoghi = postiInOrdine().map(p => ({ id: p.id, titolo: p.titolo, nome: corto(titoloPosto({ titolo: p.titolo, traduzioni: p.tr })), lat: p.lat, lng: p.lng, t: p.t0, sec: p.sec, img: p.img }));
        const foto = [];
        for (const o of await fotoStoria()) {
            const im = await apriFoto(o); if (!im) continue;
            let lu = null, m = 400; if (o.lat) luoghi.forEach(l => { const d = metri(l.lat, l.lng, o.lat, o.lng); if (d < m) { m = d; lu = l.id; } });
            foto.push({ im, t: o.senzaOra ? null : o.t, lat: o.lat, lng: o.lng, luogo: lu });
        }
        const B = banchina(); let vicino = null, rotta = rec.punti;
        if (x.stima) { // percorso non registrato per intero: rotta indicativa in mare fra le tappe confermate
            let r = null; try { const k = JSON.stringify([B, luoghi.map(l => [l.id, l.lat, l.lng, l.t])]); if (rottaFatta.k !== k) rottaFatta = { k, r: await Storie.rottaStimata(B, luoghi) }; r = rottaFatta.r; } catch (e) { console.warn('[diario] rotta stimata', e); }
            rotta = r ? r.punti : []; if (r) luoghi = r.ordine.map(id => luoghi.find(l => l.id === id));
            const mi = r ? r.miglia : 0; if (rec.migliaRotta !== mi) { rec.migliaRotta = mi; salva(); } x = numeri();
            const nu = document.getElementById('diario-numeri'); if (nu) nu.innerHTML = numeriHtml(x);
        }
        if (!luoghi.length) { // nessuna sosta: lo sfondo e' la meta piu' vicina alle foto o alla banchina
            const rif = foto.filter(f => f.lat).concat([B]); let m = Infinity;
            try { (poiList || []).forEach(p => { const c = coordsPosto(p); if (!c || !p.immagine_url) return; const d = Math.min(...rif.map(r => metri(r.lat, r.lng, c.lat, c.lng))); if (d < m) { m = d; vicino = { id: String(p.id), titolo: p.titolo || '', nome: corto(titoloPosto(p)), lat: c.lat, lng: c.lng, img: p.immagine_url }; } }); } catch (e) {}
        }
        return { lingua: lingua(), nome: nome(), giorno: x.partenza || (() => { try { return Date.parse(datiNoleggio.date + 'T12:00') / 1000; } catch (e) { return 0; } })() || Math.round(Date.now() / 1000), luoghi, vicino, rotta, banchina: B, miglia: x.miglia, stima: x.stima, durata: x.sec >= 300 ? durata(x.sec) : '', foto };
    }
    function anteprima() { if (senzaStorie) anteprimaSemplice(); }

    let sc = null; // schermata della storia aperta
    // "Dove sei stato?": solo se manca un pezzo di percorso o non risulta nessuna tappa. Le destinazioni sono quelle del navigatore.
    function mancaDove() { let n = 0; try { n = (poiList || []).filter(coordsPosto).length; } catch (e) {} return n > 0 && (buchi().si || !postiInOrdine().length || Object.values(carica().posti).some(p => p.mano)); }
    let doveFoto = null; // foto aggiunte da "Dove sei stato?": le tappe riconosciute si segnano da sole
    function chiediDove(poi) {
        document.getElementById('diario-dove')?.remove();
        const gia = new Set(postiInOrdine().filter(p => gps(p) || p.daFoto).map(p => p.id)), scelti = new Set(rec.dove ? Object.values(rec.posti).filter(p => p.mano).map(p => p.id) : Object.keys(rec.mete || {}).filter(i => !gia.has(i))), dia = document.getElementById('diario');
        const el = document.createElement('div'); el.id = 'diario-dove'; el.className = 'fixed inset-0 z-[116] flex flex-col'; el.style.cssText = 'background:#EAF0F1;height:100dvh'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-labelledby', 'dove-t');
        el.innerHTML = `<div class="flex-1 min-h-0 overflow-y-auto"><div class="max-w-md mx-auto px-5 pb-5 space-y-4" style="padding-top:calc(1.5rem + env(safe-area-inset-top,0px))"><h2 id="dove-t" class="font-display font-black text-[44px] leading-none text-slate-900">${esc(T('dove_t'))}</h2><p class="text-[17px] leading-relaxed text-slate-700">${esc(T('dove_p'))}</p><div class="space-y-2">${poiList.filter(coordsPosto).map(o => { const id = String(o.id), g = gia.has(id); return `<button type="button" data-id="${esc(id)}" ${g ? 'disabled' : ''} aria-pressed="${g || scelti.has(id)}" class="w-full min-h-[72px] p-2 rounded-2xl bg-white border-2 flex items-center gap-3 text-left text-slate-900">${o.immagine_url ? `<img src="${esc(o.immagine_url)}" alt="" class="w-14 h-14 rounded-xl object-cover shrink-0" onerror="this.remove()">` : ''}<span class="flex-1 min-w-0"><span class="block text-[17px] font-bold leading-tight">${esc(titoloPosto(o))}</span>${g ? `<span class="block text-[14px] text-slate-600">${esc(T('dove_gia'))}</span>` : ''}</span><span data-segno class="w-8 h-8 mr-1 rounded-full border-2 border-slate-900 flex items-center justify-center shrink-0"><i class="fa-solid fa-check" aria-hidden="true"></i></span></button>`; }).join('')}</div></div></div>
            <div class="shrink-0 max-w-md w-full mx-auto px-5 pt-3" style="padding-bottom:calc(1rem + env(safe-area-inset-bottom,0px))"><button type="button" data-foto class="mb-2 w-full min-h-[48px] rounded-full border-2 border-slate-900 text-slate-900 font-bold flex items-center justify-center gap-2"><i class="fa-regular fa-images" aria-hidden="true"></i> <span>${esc(T('dove_foto'))}</span></button><button type="button" data-ok class="w-full min-h-[52px] rounded-full font-extrabold text-[17px]" style="background:#3CD6C6;color:#0A2430">${esc(T('dove_ok'))}</button></div>`;
        const segna = () => { el.querySelectorAll('[data-id]').forEach(b => { const on = b.disabled || scelti.has(b.dataset.id), c = b.querySelector('[data-segno]'); b.setAttribute('aria-pressed', on); b.style.borderColor = on ? '#0A2430' : 'transparent'; c.style.background = on ? '#0A2430' : 'transparent'; c.style.color = on ? '#fff' : 'transparent'; }), el.querySelector('[data-ok]').textContent = T(el.querySelector('[data-id][aria-pressed="true"]') ? 'dove_ok' : 'dove_salta'); };
        const fine = ok => {
            if (ok) { poiList.forEach(o => { const id = String(o.id), c = coordsPosto(o); if (scelti.has(id)) (rec.posti[id] = rec.posti[id] || nuovoPosto(o, c)).mano = true; else if (rec.posti[id]) delete rec.posti[id].mano; }); rec.dove = true; salva(true); }
            doveFoto = null; el.remove(); if (dia) dia.inert = false; if (!ok) return; if (poi) poi(); else apri('giro');
        };
        doveFoto = async () => { const n = await contaFoto(), t = el.querySelector('[data-foto] span'); if (t && n) t.textContent = T('dove_foto') + ' (' + n + ')'; postiInOrdine().filter(p => p.daFoto).forEach(p => scelti.add(p.id)); segna(); }; doveFoto();
        el.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if ('foto' in b.dataset) return chiediFoto(false); if ('ok' in b.dataset) return fine(true); scelti.has(b.dataset.id) ? scelti.delete(b.dataset.id) : scelti.add(b.dataset.id); segna(); });
        el.addEventListener('keydown', e => { if (e.key === 'Escape') { e.stopPropagation(); fine(false); } });
        if (dia) dia.inert = true; document.body.appendChild(el); segna(); (el.querySelector('[data-id]:not([disabled])') || el.querySelector('[data-ok]')).focus();
    }
    // Schermata "La storia": tutto in vista, niente schede. Le quattro storie si scorrono col dito, sotto colori, frase e foto.
    // Appena si apre c'e' gia' una storia pronta: ogni scelta e' facoltativa.
    const TIPI_STORIA = ['sopra', 'mappa', 'francobolli', 'capitano'];
    async function apriScelta() {
        await postiDaFoto(); const dia = document.getElementById('diario'); if (!dia) return;
        // si chiede dove e' stato solo a giornata finita e se non risulta nessuna tappa
        if (!rec.dove && giornataFinita() && !postiInOrdine().length && mancaDove()) return chiediDove(() => apriScelta());
        chiudiScelta(true);
        const el = document.createElement('div'); el.id = 'diario-scelta'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', T('vista_storia'));
        el.className = 'fixed inset-0 z-[115] flex flex-col text-white'; el.style.cssText = 'background:#051820;height:100dvh';
        el.innerHTML = testata('data-sc') + `
            <style>#sc-palco::-webkit-scrollbar,#sc-foto [data-riga]::-webkit-scrollbar{display:none}@media(max-height:740px){#sc-nome{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}#sc-modo{bottom:-6px;padding:2px}#sc-modo button{padding:0 10px;font-size:14px}}</style>
            <button type="button" data-sc="dove" id="sc-tappe" class="shrink-0 min-h-[44px] max-w-md w-full mx-auto px-4 flex items-center justify-center gap-2 text-[15px] min-w-0"></button>
            <div class="relative flex-1 min-h-0">
                <div id="sc-palco" role="group" aria-label="${esc(T('storie_a'))}" class="absolute inset-0 flex items-center gap-3 overflow-x-auto overflow-y-hidden" style="scroll-snap-type:x mandatory;scrollbar-width:none;overscroll-behavior-x:contain"></div>
                <div id="sc-modo" role="group" aria-label="${esc(T('st_modo'))}" class="absolute bottom-2 left-1/2 -translate-x-1/2 p-1 rounded-full" style="display:none;background:#0A2430;box-shadow:0 0 0 2px #3CD6C6">${['ferma', 'anima'].map(k => `<button type="button" data-sc="${k}" class="min-h-[44px] px-3.5 rounded-full font-bold text-[15px] whitespace-nowrap flex items-center gap-1.5">${k === 'anima' ? '<i class="fa-solid fa-play text-[12px]" aria-hidden="true"></i>' : ''}${esc(T('st_' + k))}</button>`).join('')}</div>
            </div>
            <p id="sc-nome" aria-live="polite" class="shrink-0 h-8 flex items-center justify-center gap-2 text-[15px] font-bold"></p>
            <div class="shrink-0 max-w-md w-full mx-auto px-3 flex items-center justify-between gap-1">
                <div id="sc-colori" role="group" aria-label="${esc(T('colore'))}" class="flex">${['nv', 'f', 'm', 'n'].map(k => `<button type="button" data-sc="pal" data-v="${k}" aria-label="${esc(T('st_pal')[k])}" class="w-11 h-11 flex items-center justify-center"><span class="block w-8 h-8 rounded-full"></span></button>`).join('')}</div>
                <button type="button" data-sc="frase" class="min-h-[44px] px-4 rounded-full border-2 border-white/70 text-[15px] font-bold whitespace-nowrap flex items-center gap-2"><i class="fa-solid fa-rotate" aria-hidden="true"></i> ${esc(T('frase_cambia'))}</button>
            </div>
            <div id="sc-foto" class="shrink-0 max-w-md w-full mx-auto pt-2"></div>
            <p class="shrink-0 pt-2 px-3 text-center text-[14px]" style="color:#B4F0EA">${esc(T('promo'))}</p>
            <footer class="shrink-0 grid grid-cols-[1fr_auto] gap-2 px-3 pt-1.5 max-w-md w-full mx-auto" style="padding-bottom:calc(.75rem + env(safe-area-inset-bottom,0px))"><button type="button" data-sc="condividi" class="min-h-[52px] rounded-full font-extrabold text-[17px] flex items-center justify-center gap-2" style="background:#3CD6C6;color:#0A2430"><i class="fa-brands fa-instagram" aria-hidden="true"></i> <span>${esc(T('st_condividi'))}</span></button><button type="button" data-sc="salva" class="min-h-[52px] px-5 rounded-full font-bold text-[16px] border-2 border-white/70 flex items-center gap-2"><i class="fa-solid fa-download" aria-hidden="true"></i> ${esc(T('st_salva'))}</button></footer>`;
        const io = sc = { el, d: null, tipi: [], s: Object.assign({ tipo: 'sopra', pal: 'nv', frase: 0 }, rec.storia), giro: 0, file: null, url: [], copie: {}, versione: 0 }; io.vista = io.s.tipo;
        el.addEventListener('click', tocco);
        el.addEventListener('keydown', e => { if (e.key === 'Escape') { e.stopPropagation(); chiudi(); } });
        const p = el.querySelector('#sc-palco'); let fermo = null;
        p.addEventListener('scroll', () => { clearTimeout(fermo); fermo = setTimeout(() => { if (sc === io) fermata(); }, 130); }, { passive: true });
        dia.inert = true; document.body.appendChild(el); statoControlli(); el.querySelector('[data-sc="vista-giro"]').focus({ preventScroll: true });
        io.osserva = new ResizeObserver(() => { if (sc === io) misure(); }); io.osserva.observe(p);
        try { await caricaStorie(); if (sc === io) await ridisegna(true); }
        catch (e) { console.warn('[diario] storie', e); if (sc === io) { senzaStorie = true; apri('giro'); } }
    }
    function chiudiScelta() {
        if (!sc) return; sc.url.forEach(u => URL.revokeObjectURL(u)); if (sc.osserva) sc.osserva.disconnect(); sc.el.remove(); sc = null;
    }
    function mostraGiro() { // dalla storia al giro: la mappa si carica solo se serve
        chiudiScelta(); const dia = document.getElementById('diario'); if (!dia) return apri('giro');
        dia.inert = false; if (!mappaDiario) disegnaMappa(); disegnaFoto(); anteprima(); dia.querySelector('[data-esci]')?.focus({ preventScroll: true });
    }
    // Le schede del palco: le storie possibili e, se mancano le tappe, un invito al posto della Mappa
    const voci = () => TIPI_STORIA.filter(t => sc.tipi.includes(t) || (t === 'mappa' && !sc.d.luoghi.length && (poiList || []).some(coordsPosto)));
    function componi() {
        const io = sc, p = io.el.querySelector('#sc-palco'), v = voci(); if (io.tipi.includes(io.vista) && io.s.tipo !== io.vista) { io.s.tipo = io.vista; ricorda(); } // la Mappa appena sbloccata resta scelta
        const firma = v.map(t => t + io.tipi.includes(t)).join(); if (io.firma === firma) return; io.firma = firma;
        if (!v.includes(io.vista)) io.vista = v[0]; if (!io.tipi.includes(io.s.tipo)) io.s.tipo = io.tipi[0];
        p.innerHTML = v.map(t => `<button type="button" data-sc="tipo" data-v="${t}" aria-label="${esc(T('st_tipi')[t])}" class="relative shrink-0 rounded-2xl overflow-hidden" style="scroll-snap-align:center;background:#0B5262;outline-offset:-4px">${io.tipi.includes(t) ? '<canvas width="540" height="960" aria-hidden="true" class="w-full h-full block"></canvas>' : `<span class="absolute inset-0 flex flex-col items-center justify-center gap-4 p-6 text-center"><i class="fa-solid fa-route text-[44px]" style="color:#3CD6C6" aria-hidden="true"></i><span class="font-display font-black text-[30px] leading-none">${esc(T('mappa_vuota'))}</span></span>`}</button>`).join('');
        misure();
    }
    const scheda = t => sc.el.querySelector(`#sc-palco [data-v="${t}"]`);
    function misure() { // la storia sta intera e ai lati si vedono le vicine
        const p = sc.el.querySelector('#sc-palco'), w = Math.max(120, Math.min(p.clientWidth - 72, (p.clientHeight - 8) * 9 / 16)), lato = (p.clientWidth - w) / 2;
        p.style.paddingInline = lato + 'px'; Array.from(p.children).forEach((b, i, a) => { b.style.width = w + 'px'; b.style.height = w * 16 / 9 + 'px'; b.style.marginRight = i === a.length - 1 ? lato + 'px' : ''; });
        if (p.children.length) vaiA(sc.vista, true);
    }
    function vaiA(t, subito) { const p = sc.el.querySelector('#sc-palco'), b = scheda(t); if (!b) return; p.scrollTo({ left: b.offsetLeft - (p.clientWidth - b.offsetWidth) / 2, behavior: subito || matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); }
    function fermata() { // storia al centro dopo lo scorrimento
        const p = sc.el.querySelector('#sc-palco'), c = p.scrollLeft + p.clientWidth / 2; let t = null, m = 1e9; Array.from(p.children).forEach(b => { const e = Math.abs(b.offsetLeft + b.offsetWidth / 2 - c); if (e < m) { m = e; t = b.dataset.v; } });
        if (!t || t === sc.vista) return; sc.vista = t; if (sc.tipi.includes(t)) { sc.s.tipo = t; ricorda(); } ridisegna();
    }
    function ricorda() { rec.storia = Object.assign({}, sc.s); salva(); }
    function statoControlli() {
        const io = sc, q = x => io.el.querySelector(x), vuota = io.d && !io.tipi.includes(io.vista);
        io.el.querySelectorAll('[data-sc="pal"]').forEach(b => { const c = window.Storie ? Storie.PAL[b.dataset.v].punto : ['#0A2430', '#3CD6C6'], on = b.dataset.v === io.s.pal; b.setAttribute('aria-pressed', on); b.firstElementChild.style.cssText = `background:linear-gradient(135deg,${c[0]} 50%,${c[1]} 50%);box-shadow:0 0 0 2px #051820,0 0 0 ${on ? '5px #fff' : '3px rgba(255,255,255,.45)'}`; });
        const c = q('[data-sc="condividi"]'); c.querySelector('span').textContent = T(vuota ? 'mappa_btn' : 'st_condividi'); c.querySelector('i').className = vuota ? 'fa-solid fa-location-dot' : 'fa-brands fa-instagram'; q('[data-sc="salva"]').style.display = vuota ? 'none' : ''; c.style.gridColumn = vuota ? '1 / -1' : '';
        if (!io.d) { q('#sc-tappe').innerHTML = ''; return; }
        const v = voci(); q('#sc-nome').innerHTML = `<span>${esc(T('st_tipi')[io.vista])}</span><span class="sr-only">${v.indexOf(io.vista) + 1} / ${v.length}</span><span class="flex gap-1.5" aria-hidden="true">${v.map(t => `<span class="block h-2 rounded-full" style="width:${t === io.vista ? 20 : 8}px;background:${t === io.vista ? '#3CD6C6' : 'rgba(255,255,255,.45)'}"></span>`).join('')}</span>`;
        io.el.querySelectorAll('#sc-palco [data-sc="tipo"]').forEach(b => { b.setAttribute('aria-pressed', b.dataset.v === io.vista); b.tabIndex = 0; b.style.opacity = b.dataset.v === io.vista ? 1 : .6; });
        const n = io.d.luoghi.map(l => l.nome).join(', '); q('#sc-tappe').innerHTML = `<i class="fa-solid fa-location-dot shrink-0" style="color:#3CD6C6" aria-hidden="true"></i><span class="truncate ${n ? '' : 'font-bold underline underline-offset-4'}">${esc(n || T('tappe_vuote'))}</span>${n ? `<span class="shrink-0 font-bold underline underline-offset-4">${esc(T('tappe_cambia'))}</span>` : ''}`; q('#sc-tappe').style.visibility = (poiList || []).some(coordsPosto) ? '' : 'hidden';
    }
    async function statoFoto() {
        const io = sc, box = io.el.querySelector('#sc-foto'), tutte = (await listaFoto()).sort((a, b) => a.t - b.t), su = (await fotoStoria()).map(f => f.id); if (sc !== io) return;
        const riga = box.querySelector('[data-riga]'), pos = riga ? riga.scrollLeft : 0, fu = box.contains(document.activeElement) ? document.activeElement.dataset.v : null;
        io.url.forEach(u => URL.revokeObjectURL(u)); io.url = tutte.map(f => URL.createObjectURL(f.blob));
        const piu = largo => `<button type="button" data-sc="galleria" ${largo ? '' : `aria-label="${esc(T('foto_piu'))}"`} class="shrink-0 h-14 ${largo ? 'flex-1' : 'w-14'} rounded-xl border-2 border-dashed border-white/70 text-[16px] font-bold flex items-center justify-center gap-2"><i class="fa-solid fa-plus" aria-hidden="true"></i>${largo ? ' ' + esc(T('dove_foto')) : ''}</button>`;
        box.innerHTML = `<p class="px-3 pb-1 text-[14px] flex justify-between"><span class="font-bold">${esc(T('foto_titolo'))}</span><span class="text-slate-200">${esc(su.length ? T('foto_su').replace('{n}', su.length).replace('{tot}', tutte.length) : T('foto_nostre'))}</span></p>
            <div data-riga class="flex gap-2 px-3 py-1 overflow-x-auto" style="scrollbar-width:none">${tutte.length ? piu(false) : piu(true)}${tutte.map((f, i) => { const on = su.includes(f.id); return `<button type="button" data-sc="foto" data-v="${f.id}" aria-pressed="${on}" aria-label="${esc(f.senzaOra ? T('foto_senza') : T('foto_ora').replace('{t}', oraDa(f.t)))}" class="relative shrink-0 w-14 h-14 rounded-xl overflow-hidden" style="${on ? 'box-shadow:0 0 0 3px #3CD6C6' : ''}"><img src="${io.url[i]}" alt="" class="w-full h-full object-cover" style="${on ? '' : 'opacity:.5'}">${on ? '<span class="absolute top-0.5 right-0.5 w-5 h-5 rounded-full flex items-center justify-center text-[11px]" style="background:#3CD6C6;color:#0A2430"><i class="fa-solid fa-check" aria-hidden="true"></i></span>' : ''}</button>`; }).join('')}</div>`;
        box.querySelector('[data-riga]').scrollLeft = pos; if (fu) box.querySelector(`[data-v="${fu}"]`)?.focus({ preventScroll: true });
    }
    // Sopra la Mappa: storia ferma o animata (il video si crea sul telefono)
    async function pulsanteAnima() {
        const io = sc, b = io && io.el.querySelector('#sc-modo'); if (!b) return;
        if (io.puo == null) io.puo = await Storie.puoVideo(); if (sc !== io) return;
        b.style.display = io.puo && io.vista === 'mappa' && io.tipi.includes('mappa') ? 'flex' : 'none';
        b.querySelectorAll('button').forEach(x => { const on = (x.dataset.sc === 'anima') === !!io.anima; x.setAttribute('aria-pressed', on); x.style.background = on ? '#3CD6C6' : 'transparent'; x.style.color = on ? '#0A2430' : '#fff'; });
    }
    const scriviBtn = (io, t) => { io.el.querySelector('[data-sc="condividi"] span').textContent = t; };
    async function anima() {
        const io = sc, mio = ++io.giro, via = () => sc !== io || mio !== io.giro, v = scheda('mappa').querySelector('canvas'), c = v.getContext('2d'); let an = null;
        io.file = null; io.anima = true; pulsanteAnima(); scriviBtn(io, T('st_video').replace('{n}', 0));
        try {
            an = await Storie.animata(io.s, io.d, 2 / 3); if (via()) return;
            const b = await Storie.video(an, (q, tela) => { if (via()) return; scriviBtn(io, T('st_video').replace('{n}', Math.round(q * 100))); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(tela, 0, 0, v.width, v.height); }, via); if (!b || via()) return;
            io.file = new File([b], 'storia-nauticovi.mp4', { type: 'video/mp4' }); scriviBtn(io, T('st_condividi_v'));
            const fermo = matchMedia('(prefers-reduced-motion: reduce)').matches, t0 = performance.now(); // il video pronto si rivede a ciclo
            if (!fermo) await new Promise(ok => { let u = 0; const g = t => { if (via()) return ok(); if (t - u > 30) { u = t; an.disegna(c, ((t - t0) / 1000) % (an.durata + .6)); } requestAnimationFrame(g); }; requestAnimationFrame(g); });
        } catch (e) { console.warn('[diario] video', e); if (!via()) { io.puo = false; avviso(T('st_video_no')); ridisegna(); } }
        finally { if (an && an.libera) an.libera(); }
    }
    const inTela = (t, v) => { const c = v.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.imageSmoothingQuality = 'high'; c.drawImage(t, 0, 0, v.width, v.height); };
    // Prima la storia al centro, a piena grandezza: il file e' gia' pronto quando si tocca Condividi (iPhone lo pretende). Poi le vicine, piu' piccole.
    async function ridisegna(nuovi) {
        const io = sc, mio = ++io.giro, via = () => sc !== io || mio !== io.giro; io.file = null; if (io.anima) { io.anima = false; }
        if (nuovi) { io.versione++; io.copie = {}; }
        try {
            if (nuovi || io.letta !== io.versione) { const v = io.versione, d = await datiStoria(); if (sc !== io) return; io.d = d; io.letta = v; io.tipi = Storie.tipi(d); componi(); statoFoto(); if (via()) return; }
            statoControlli(); pulsanteAnima();
            // Copie piccole gia' pronte in ogni colore: al tocco cambiano tutte e quattro insieme, anche quelle ai lati
            const chi = (t, pal, fr) => [t, pal, fr].join(), tela = t => scheda(t).querySelector('canvas'), copia = async (t, pal, fr) => { const c = chi(t, pal, fr); if (!io.copie[c]) { const v = io.versione, o = await Storie.disegna({ tipo: t, pal, frase: fr }, io.d, .35); if (sc === io && v === io.versione) io.copie[c] = o; } return io.copie[c]; };
            const { pal, frase } = io.s; for (const t of io.tipi) { const o = io.copie[chi(t, pal, frase)]; if (o) inTela(o, tela(t)); }
            if (io.tipi.includes(io.vista)) {
                const o = await Storie.disegna(Object.assign({}, io.s, { tipo: io.vista }), io.d, 1); if (via()) return; inTela(o, tela(io.vista));
                const b = await new Promise(ok => o.toBlob(ok, 'image/jpeg', .92)); o.width = o.height = 0; if (via()) return;
                if (b) io.file = new File([b], 'storia-nauticovi.jpg', { type: 'image/jpeg' });
            }
            const pausa = () => new Promise(r => setTimeout(r, 30));
            for (const t of io.tipi) if (t !== io.vista && !io.copie[chi(t, pal, frase)]) { await pausa(); if (via()) return; const o = await copia(t, pal, frase); if (via() || !o) return; inTela(o, tela(t)); }
            // poi, a riposo, gli altri colori e l'altra frase (non con il risparmio dati)
            if (navigator.connection && navigator.connection.saveData) return;
            const altre = ['nv', 'f', 'm', 'n'].map(p => [p, frase]).concat([[pal, (frase + 1) % Storie.frasi(lingua()).length]]);
            for (const [p, f] of altre) for (const t of io.tipi) if (!io.copie[chi(t, p, f)]) { await pausa(); if (via()) return; await copia(t, p, f); if (via()) return; }
        } catch (e) { console.warn('[diario] storia', e); if (!via()) { if (!io.d || !window.Storie) throw e; avviso(T('foto_err_st')); } }
    }
    // Da "proposte da noi" a "scelte dal cliente": si parte da quelle gia' in vista
    async function fissaFoto() { const f = await listaFoto(); if (!rec.fotoScelte) { const su = (await fotoStoria()).map(x => x.id); for (const x of f) if (!!x.storia !== su.includes(x.id)) { x.storia = su.includes(x.id); await aggiornaFoto(x); } rec.fotoScelte = true; salva(true); } return f; }
    async function scegliFoto(id) {
        const f = await fissaFoto(), o = f.find(x => x.id === id); if (!o) return; const su = f.filter(x => x.storia).sort((a, b) => a.t - b.t);
        if (!o.storia && su.length >= 4) { su[0].storia = false; await aggiornaFoto(su[0]); avviso(T('foto_tolta')); }
        o.storia = !o.storia; await aggiornaFoto(o); if (sc) ridisegna(true);
    }
    // Foto appena aggiunte: dalla schermata della storia entrano sempre (al posto delle prime, se sono piu' di 4), altrimenti solo se c'e' posto
    async function nuoveInStoria(n, sempre) {
        const f = (await listaFoto()).sort((a, b) => a.id - b.id), nuove = f.slice(-n), vecchie = f.slice(0, -n); if (!rec.fotoScelte) { if (f.length <= 4) return; const p = vecchie.sort((a, b) => a.t - b.t), su = p.length <= 4 ? p : [0, 1, 2, 3].map(i => p[Math.round(i * (p.length - 1) / 3)]); for (const x of p) if (!!x.storia !== su.includes(x)) { x.storia = su.includes(x); await aggiornaFoto(x); } rec.fotoScelte = true; salva(true); }
        const dentro = vecchie.filter(x => x.storia).sort((a, b) => a.t - b.t), entra = nuove.slice(0, sempre ? 4 : Math.max(0, 4 - dentro.length));
        for (const x of dentro.slice(0, Math.max(0, dentro.length + entra.length - 4))) { x.storia = false; await aggiornaFoto(x); } for (const x of entra) { x.storia = true; await aggiornaFoto(x); }
    }
    function salvaFile(f) { const u = URL.createObjectURL(f), a = document.createElement('a'); a.href = u; a.download = f.name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 10000); avviso(T('scaricata')); }
    function cambiaTappe() { const io = sc; chiediDove(() => { if (sc !== io) return; const dia = document.getElementById('diario'); if (dia) dia.inert = true; io.el.inert = false; ridisegna(true); }); io.el.inert = true; }
    function tocco(e) {
        const b = e.target.closest('[data-sc]'); if (!b || !sc) return; const k = b.dataset.sc, v = b.dataset.v;
        if (k === 'chiudi') chiudi(); else if (k === 'vista-giro') mostraGiro();
        else if (!sc.d) avviso(T('preparo'));
        else if (k === 'dove') cambiaTappe();
        else if (k === 'tipo') { if (v !== sc.vista) vaiA(v); else if (!sc.tipi.includes(v)) cambiaTappe(); }
        else if (k === 'pal') { sc.s.pal = v; ricorda(); ridisegna(); }
        else if (k === 'frase') { sc.s.frase = (sc.s.frase + 1) % Storie.frasi(lingua()).length; ricorda(); ridisegna(); }
        else if (k === 'foto') scegliFoto(+v); else if (k === 'galleria') chiediFoto(false);
        else if (k === 'anima') { if (!sc.anima) anima(); } else if (k === 'ferma') { if (sc.anima) ridisegna(); }
        else if (k === 'condividi' && !sc.tipi.includes(sc.vista)) cambiaTappe();
        else if (!sc.file) avviso(T('preparo'));
        else if (k === 'salva') salvaFile(sc.file);
        else if (navigator.canShare && navigator.canShare({ files: [sc.file] })) {
            try { navigator.clipboard.writeText(HANDLE).then(() => avviso(T('st_tag')), () => {}); } catch (er) {} // la menzione cliccabile non si puo' inserire da qui: il tag si incolla
            navigator.share({ files: [sc.file] }).catch(() => {});
        } else salvaFile(sc.file);
    }

    // ---- Storia semplice 1080x1920 (creata sul telefono): riserva se storie.js o le sue immagini non si caricano
    const caricaImg = (src, cross) => new Promise(ok => { const i = new Image(); if (cross) i.crossOrigin = 'anonymous'; const t = setTimeout(() => ok(null), 5000); i.onload = () => { clearTimeout(t); ok(i); }; i.onerror = () => { clearTimeout(t); ok(null); }; i.src = src; });
    function tondo(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
    function copri(ctx, img, x, y, w, h, fy) { const s = Math.max(w / img.width, h / img.height), sw = w / s, sh = h / s; ctx.drawImage(img, (img.width - sw) / 2, (img.height - sh) * (fy == null ? .5 : fy), sw, sh, x, y, w, h); }
    // Storia 1080x1920, testi lontani dai bordi coperti da Instagram (in alto ~220 px, in basso ~300 px).
    //  - sfondo scelto da Nauticovi: la foto (dal CMS) della meta dove il cliente si è fermato di più,
    //    con sopra la rotta della giornata; se manca, la carta con il reticolo nautico;
    //  - le foto del cliente (fino a 4) sono polaroid inclinate con lo scotch: anche una foto venuta male sta bene.
    async function disegnaStoria(conFotoPosti) {
        const W = 1080, H = 1920, c = document.createElement('canvas'); c.width = W; c.height = H;
        const ctx = c.getContext('2d'), F = '"Big Shoulders Display", "Figtree", sans-serif', FB = 'Figtree, system-ui, sans-serif';
        try { await Promise.all([document.fonts.load('900 150px "Big Shoulders Display"'), document.fonts.load('700 40px Figtree'), document.fonts.load('800 40px Figtree')]); } catch (e) {}
        const ABISSO = '#0A2430', ONDA = '#3CD6C6', SCHIUMA = '#B4F0EA', CARTA = '#0F3442';
        ctx.fillStyle = ABISSO; ctx.fillRect(0, 0, W, H);
        const foto = await fotoStoria(), imgs = [];
        for (const o of foto) { const u = URL.createObjectURL(o.blob), im = await caricaImg(u); URL.revokeObjectURL(u); if (im) imgs.push({ im, o }); }
        const x = numeri(), posti = postiInOrdine(), B = banchina(), logo = await caricaImg('logo.png');
        let data = ''; try { data = dataLungaStato(datiNoleggio.date, lingua()) || ''; } catch (e) {}
        const corto = q => titoloPosto({ titolo: q.titolo, traduzioni: q.tr }).replace(/\s*\(.*\)\s*/, '').replace(/\s*&.*$/, '');
        const adatta = (testo, max, fs, peso, font) => { do { ctx.font = peso + ' ' + fs + 'px ' + font; } while (fs-- > 20 && ctx.measureText(testo).width > max); return fs + 1; };
        const titolo = T('storia_titolo').toUpperCase().split('\n');
        const ruota = (cx, cy, gradi, f) => { ctx.save(); ctx.translate(cx, cy); ctx.rotate(gradi * Math.PI / 180); f(); ctx.restore(); };

        // ---- La rotta: proiezione nel riquadro, linea morbida con alone, partenza, posti con etichetta
        function proiezione(bx, by, bw, bh, pad) {
            const p = rec.punti, pts = p.map(q => [q[0], q[1]]).concat(posti.map(q => [q.lat, q.lng])).concat([[B.lat, B.lng]]);
            const k = Math.cos(B.lat * Math.PI / 180);
            let a = Infinity, b = -Infinity, cc = Infinity, d = -Infinity;
            pts.forEach(([la, ln]) => { a = Math.min(a, la); b = Math.max(b, la); cc = Math.min(cc, ln * k); d = Math.max(d, ln * k); });
            const s = Math.min((bw - 2 * pad) / Math.max(d - cc, 1e-5), (bh - 2 * pad) / Math.max(b - a, 1e-5));
            const ox = bx + (bw - (d - cc) * s) / 2, oy = by + (bh - (b - a) * s) / 2;
            const P = (la, ln) => [ox + (ln * k - cc) * s, oy + (b - la) * s];
            P.lim = { a, b, cc: cc / k, d: d / k };
            return P;
        }
        function linea(P, spessore, suFoto) {
            // punti a distanza minima di qualche pixel, poi curva morbida passando per i punti medi
            const q = []; rec.punti.forEach(r => { const pt = P(r[0], r[1]), u = q[q.length - 1]; if (!u || Math.hypot(pt[0] - u[0], pt[1] - u[1]) > spessore * 1.2) q.push(pt); });
            if (q.length < 2) return;
            const traccia = () => { ctx.beginPath(); ctx.moveTo(q[0][0], q[0][1]); for (let i = 1; i < q.length - 1; i++) ctx.quadraticCurveTo(q[i][0], q[i][1], (q[i][0] + q[i + 1][0]) / 2, (q[i][1] + q[i + 1][1]) / 2); ctx.lineTo(q[q.length - 1][0], q[q.length - 1][1]); };
            ctx.lineCap = 'round'; ctx.lineJoin = 'round';
            if (suFoto) { traccia(); ctx.strokeStyle = 'rgba(10,36,48,.55)'; ctx.lineWidth = spessore * 2.2; ctx.stroke(); }
            ctx.save(); ctx.shadowColor = ONDA; ctx.shadowBlur = spessore * 2.2; traccia(); ctx.strokeStyle = 'rgba(60,214,198,.55)'; ctx.lineWidth = spessore * 1.6; ctx.stroke(); ctx.restore();
            const g = ctx.createLinearGradient(q[0][0], q[0][1], q[q.length - 1][0], q[q.length - 1][1]); g.addColorStop(0, '#FFFFFF'); g.addColorStop(.25, SCHIUMA); g.addColorStop(1, ONDA);
            traccia(); ctx.strokeStyle = g; ctx.lineWidth = spessore; ctx.stroke();
            // freccette che dicono il verso del giro
            let fatto = 0; const passo = 260;
            for (let i = 1; i < q.length; i++) {
                const dx = q[i][0] - q[i - 1][0], dy = q[i][1] - q[i - 1][1], L = Math.hypot(dx, dy); fatto += L;
                if (fatto > passo && i < q.length - 2) { fatto = 0; ruota(q[i][0], q[i][1], Math.atan2(dy, dx) * 180 / Math.PI, () => { ctx.beginPath(); ctx.moveTo(-spessore * .9, -spessore * .9); ctx.lineTo(spessore * .5, 0); ctx.lineTo(-spessore * .9, spessore * .9); ctx.strokeStyle = ABISSO; ctx.lineWidth = spessore * .42; ctx.stroke(); }); }
            }
        }
        const occupati = [];
        function pillola(testo, X, Y, fs, chiara, sopraY) {
            ctx.font = '800 ' + fs + 'px ' + FB; const w = ctx.measureText(testo).width + fs * 1.1, h = fs * 1.75;
            // etichette che non si coprono: sotto il punto, altrimenti sopra, altrimenti a destra o a sinistra
            const prove = [[X - w / 2, Y], [X - w / 2, (sopraY != null ? sopraY : Y) - h - 2 * (Y - (sopraY != null ? sopraY : Y)) - h], [X + 20, Y - h], [X - w - 20, Y - h]];
            let x0, y0;
            for (const [px, py] of prove) { const cx = Math.max(24, Math.min(W - 24 - w, px)); if (!occupati.some(r => cx < r[0] + r[2] + 8 && cx + w + 8 > r[0] && py < r[1] + r[3] + 6 && py + h + 6 > r[1])) { x0 = cx; y0 = py; break; } }
            if (x0 == null) { x0 = Math.max(24, Math.min(W - 24 - w, X - w / 2)); y0 = Y; }
            occupati.push([x0, y0, w, h]); Y = y0;
            ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.35)'; ctx.shadowBlur = 12; ctx.fillStyle = chiara ? '#FFFFFF' : ABISSO; tondo(ctx, x0, Y, w, h, h / 2); ctx.fill(); ctx.restore();
            ctx.fillStyle = chiara ? ABISSO : '#FFFFFF'; ctx.textBaseline = 'middle'; ctx.fillText(testo, x0 + fs * .55, Y + h / 2 + 1); ctx.textBaseline = 'alphabetic';
        }
        async function segni(P, r, conFoto) {
            const [bX, bY] = P(B.lat, B.lng);
            ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.arc(bX, bY, r * .55, 0, 7); ctx.fill(); ctx.strokeStyle = ABISSO; ctx.lineWidth = r * .22; ctx.stroke();
            for (const q of posti.slice(0, 5)) {
                const [X, Y] = P(q.lat, q.lng), im = conFoto && conFotoPosti && q.img ? await caricaImg(q.img, true) : null;
                if (im) { ctx.save(); ctx.beginPath(); ctx.arc(X, Y, r, 0, 7); ctx.clip(); copri(ctx, im, X - r, Y - r, 2 * r, 2 * r); ctx.restore(); ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = r * .12; ctx.beginPath(); ctx.arc(X, Y, r, 0, 7); ctx.stroke(); }
                else { ctx.fillStyle = ONDA; ctx.beginPath(); ctx.arc(X, Y, r * .45, 0, 7); ctx.fill(); ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = r * .16; ctx.stroke(); }
                pillola(corto(q), X, Y + (im ? r + 10 : r * .6), 30, true, Y);
            }
        }
        function testata() {
            if (logo) { ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.4)'; ctx.shadowBlur = 18; ctx.drawImage(logo, 64, 96, 128, 128); ctx.restore(); }
            ctx.font = '800 38px ' + FB; const tw = ctx.measureText(HANDLE).width;
            ruota(W - 64 - (tw + 56) / 2, 160, 3, () => { ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.35)'; ctx.shadowBlur = 14; ctx.fillStyle = ONDA; tondo(ctx, -(tw + 56) / 2, -36, tw + 56, 72, 36); ctx.fill(); ctx.restore(); ctx.fillStyle = ABISSO; ctx.textBaseline = 'middle'; ctx.fillText(HANDLE, -tw / 2, 1); ctx.textBaseline = 'alphabetic'; });
        }
        function adesivi(y) { // numeri in adesivi trasparenti
            const voci = [[num(x.miglia, 1), T('miglia')], [x.sec ? durata(x.sec) : '–', T('in_mare')], [String(x.posti), T('posti')]];
            let px = 72;
            voci.forEach(([v, l]) => {
                ctx.font = '900 76px ' + F; const wv = ctx.measureText(v).width; ctx.font = '700 30px ' + FB; const w = Math.max(wv, ctx.measureText(l).width) + 56;
                ctx.fillStyle = 'rgba(255,255,255,.14)'; tondo(ctx, px, y, w, 150, 34); ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 3; ctx.stroke();
                ctx.fillStyle = '#FFFFFF'; ctx.font = '900 76px ' + F; ctx.fillText(v, px + 28, y + 82); ctx.fillStyle = SCHIUMA; ctx.font = '700 30px ' + FB; ctx.fillText(l, px + 28, y + 124);
                px += w + 20;
            });
        }
        function titoloA(y, max, fs0) {
            ctx.fillStyle = '#FFFFFF'; const fs = Math.min(...titolo.map(t => adatta(t, max, fs0, '900', F)));
            ctx.font = '900 ' + fs + 'px ' + F; titolo.forEach((t, i) => ctx.fillText(t, 72, y + fs * .93 * (i + 1))); return y + fs * .93 * titolo.length;
        }
        function didascalia(o) {
            const vicino = posti.find(q => o.t >= q.t0 - 300 && o.t <= q.ult + 300);
            return (vicino ? corto(vicino) + ', ' : '') + (o.senzaOra ? '' : oraDa(o.t));
        }

        // Sfondo: foto della meta con la sosta più lunga (scelta e curata da Nauticovi nel CMS)
        let sfondo = null;
        if (conFotoPosti) for (const q of posti.filter(q => q.img).sort((a, b) => b.sec - a.sec)) { sfondo = await caricaImg(q.img, true); if (sfondo) break; }
        // Nessuna sosta registrata (es. prova da terra): la meta del CMS più vicina alle foto, altrimenti alla banchina
        if (!sfondo && conFotoPosti) {
            try {
                const g = foto.filter(o => o.lat != null && o.lng != null), rif = g.length ? { lat: g.reduce((s, o) => s + o.lat, 0) / g.length, lng: g.reduce((s, o) => s + o.lng, 0) / g.length } : B;
                const mete = (poiList || []).map(o => ({ o, c: coordsPosto(o) })).filter(m => m.o.immagine_url && m.c).sort((a, b) => metri(a.c.lat, a.c.lng, rif.lat, rif.lng) - metri(b.c.lat, b.c.lng, rif.lat, rif.lng));
                for (const m of mete.slice(0, 3)) { sfondo = await caricaImg(m.o.immagine_url, true); if (sfondo) break; }
            } catch (e) {}
        }
        const polaroid = imgs.slice(0, 4), n = polaroid.length;
        if (sfondo) {
            copri(ctx, sfondo, 0, 0, W, H, .45);
            let g = ctx.createLinearGradient(0, 0, 0, 420); g.addColorStop(0, 'rgba(10,36,48,.65)'); g.addColorStop(1, 'rgba(10,36,48,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, 420);
            g = ctx.createLinearGradient(0, 1000, 0, 1560); g.addColorStop(0, 'rgba(10,36,48,0)'); g.addColorStop(1, 'rgba(10,36,48,.94)'); ctx.fillStyle = g; ctx.fillRect(0, 1000, W, 560); ctx.fillStyle = 'rgba(10,36,48,.94)'; ctx.fillRect(0, 1560, W, H - 1560);
            const rY = 290, rH = n ? (n === 4 ? 540 : 590) : 820;
            const P = proiezione(90, rY, W - 180, rH, 70);
            linea(P, 13, true); await segni(P, 26, false);
        } else {
            // carta nautica con il reticolo
            ctx.fillStyle = SCHIUMA; ctx.font = '700 38px ' + FB; ctx.fillText(data, 72, 330);
            const yT = titoloA(330, W - 144, n ? 120 : 160);
            const by = yT + 40, bh = (n ? (n === 4 ? 860 : 900) : 1440) - by;
            ctx.save(); tondo(ctx, 72, by, W - 144, bh, 40); ctx.fillStyle = CARTA; ctx.fill(); ctx.clip();
            const P = proiezione(72, by, W - 144, bh, n ? 70 : 110);
            ctx.strokeStyle = 'rgba(180,240,234,.10)'; ctx.lineWidth = 2; const passo = 1 / 60, L = P.lim;
            for (let la = Math.floor((L.a - .05) / passo) * passo; la < L.b + .05; la += passo) { const [, Y] = P(la, L.cc); ctx.beginPath(); ctx.moveTo(72, Y); ctx.lineTo(W - 72, Y); ctx.stroke(); }
            for (let ln = Math.floor((L.cc - .05) / passo) * passo; ln < L.d + .05; ln += passo) { const [X] = P(L.a, ln); ctx.beginPath(); ctx.moveTo(X, by); ctx.lineTo(X, by + bh); ctx.stroke(); }
            linea(P, n ? 12 : 16, false); await segni(P, n ? 26 : 58, !n);
            ctx.restore();
        }
        // Polaroid inclinate con lo scotch
        const POS = { 1: [[760, 1160, 5]], 2: [[290, 1185, -6], [785, 1150, 5]], 3: [[250, 1185, -6], [830, 1150, 5], [540, 1215, -2]], 4: [[265, 1020, -6], [790, 1000, 5], [330, 1225, 4], [770, 1235, -4]] };
        const LATO = { 1: 360, 2: 300, 3: 250, 4: 230 };
        polaroid.forEach((f, i) => {
            const [cx, cy, gr] = POS[n][i], lato = LATO[n];
            ruota(cx, cy, gr, () => {
                const w = lato + 36, h = lato + 100;
                ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = 34; ctx.shadowOffsetY = 14; ctx.fillStyle = '#FFFFFF'; ctx.fillRect(-w / 2, -h / 2, w, h); ctx.restore();
                copri(ctx, f.im, -w / 2 + 18, -h / 2 + 18, lato, lato, .4);
                ctx.fillStyle = ABISSO; ctx.font = '900 ' + Math.round(lato / 8.5) + 'px ' + F; let t = didascalia(f.o).toUpperCase(); while (ctx.measureText(t).width > lato && t.length > 4) t = t.slice(0, -2).trim() + '…';
                ctx.fillText(t, -w / 2 + 18, h / 2 - 32);
                ctx.fillStyle = 'rgba(60,214,198,.78)'; ctx.fillRect(-lato * .22, -h / 2 - 22, lato * .44, 44);
            });
        });
        // Titolo e numeri in basso
        const senzaGiro = !(x.miglia >= 0.1) && !x.posti && !x.sec; // nessun tratto in mare (es. prova da terra): niente numeri a zero
        if (sfondo) {
            const yTit = n ? 1460 : 1300;
            ctx.fillStyle = SCHIUMA; ctx.font = '700 36px ' + FB; ctx.fillText(data, 72, yTit);
            const yE = titoloA(yTit, W - 144, n ? 100 : 130);
            if (senzaGiro) {} else if (!n) adesivi(yE + 40); else { ctx.fillStyle = SCHIUMA; ctx.font = '700 34px ' + FB; ctx.fillText([num(x.miglia, 1) + ' ' + T('miglia'), (x.sec ? durata(x.sec) : '–') + ' ' + T('in_mare'), x.posti + ' ' + T('posti')].join(', '), 72, yE + 56); }
        } else if (senzaGiro) {} else if (!n) adesivi(1480);
        else { ctx.fillStyle = SCHIUMA; ctx.font = '700 34px ' + FB; ctx.fillText([num(x.miglia, 1) + ' ' + T('miglia'), (x.sec ? durata(x.sec) : '–') + ' ' + T('in_mare'), x.posti + ' ' + T('posti')].join(', '), 72, 1520); }
        testata();
        return new Promise((ok, ko) => { try { c.toBlob(bl => bl ? ok(bl) : ko(new Error('blob')), 'image/jpeg', 0.9); } catch (e) { ko(e); } });
    }
    async function storia(btn) {
        const testo = btn.innerHTML; btn.disabled = true; btn.textContent = T('preparo');
        try {
            let blob = ultimaStoria; if (!blob) { try { blob = await disegnaStoria(true); } catch (e) { blob = await disegnaStoria(false); } } // foto dei posti non disponibili: senza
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
        const b = document.getElementById('btn-diario-txt'); if (b) b.textContent = T('apri'); aggiornaPulsante();
        const s = document.getElementById('hud-scatta-txt'); if (s) s.textContent = T('scatta'); document.getElementById('hud-scatta')?.setAttribute('aria-label', T('scatta_a'));
        if (document.getElementById('diario')) apri(sc ? true : 'giro');
    }
    // Schermata "Noleggio terminato" (dopo le 22:00 o nei giorni seguenti)
    function pulsanteTerminato(box) {
        carica(); if (!box) return;
        // la pagina del diario ha tutto quello che serve, anche se il portale non e' mai stato aperto
        const id = (qs.get('id') || '').trim(); if (!id) return;
        box.innerHTML = `<a href="diario.html?id=${encodeURIComponent(id)}" class="w-full min-h-[52px] rounded-xl font-black text-[17px] flex items-center justify-center gap-2" style="background:#3CD6C6;color:#0A2430"><i class="fa-solid fa-book-open" aria-hidden="true"></i> ${esc(T('apri'))}</a>`;
    }

    pulisciVecchi();
    window.Diario = { punto, meta, apri, giornataFinita, chiudi, scatta, lingua: lingua_, aggiornaPulsante, pulsanteTerminato };
    window.addEventListener('load', () => { if (!document.getElementById('diario')) lingua_(); aggiornaPulsante(); }); // a diario gia' aperto non si ridisegna: chiuderebbe "Dove sei stato?"
})();
