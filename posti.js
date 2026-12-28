// Pagina Destinazioni: posti per direzione, scheda del posto, dati dal gestionale.
// Gestionale: CMS › Destinazioni › "Scheda destinazione". Se il titolo è quello di un posto qui sotto, foto e testo prendono il suo posto;
// se è nuovo, si aggiunge. Il Comune decide la zona: Praia = Isola di Dino, Maratea = Maratea, tutti gli altri = Arco Magno. Con almeno una foto diventa un riquadro, senza resta nell'elenco.
// "Isola di Dino" e "Costa di Maratea" sono zone, non posti: le loro foto fanno da miniatura della zona.
(function () {
    'use strict';
    const URL_DB = 'https://cbvpixcfhmedbapnvfmw.supabase.co/rest/v1/cms_contenuti', CHIAVE = 'sb_publishable_V0B06YxZ1oW6tqg_6yx5og_OgbhxlUo';
    const F = 'https://cbvpixcfhmedbapnvfmw.supabase.co/storage/v1/object/public/cms-media/';
    const T = {
        it: { dati: '{m} minuti dalla banchina', mezza: 'Mezza giornata', intera: 'Giornata intera', prezzo: '{d} da {e}, più carburante', wa: 'Chiedi su WhatsApp', barche: 'Barche e prezzi', dopo: 'Prossimo posto', nota: 'Rotta indicativa dalla banchina. Il giro lo decidi tu: puoi passarci anche da un altro posto.', carta: 'Carta della costa con la rotta dalla banchina', chiudi: 'Chiudi', scegli: 'Scegli la barca', altri: 'Altri posti in zona', vedi: 'Cosa vedere', mostra: 'Mappa e posti da vedere', banchina: 'Banchina', zone: 'Dove si va', minuti: '{m} min in barca', prec: 'Foto precedente', succ: 'Foto successiva', di: '{i} di {n}', msg: 'Ciao! Vorrei andare a: {p}.\nData: \nPersone: \nMattina, pomeriggio o giornata intera: ' },
        en: { dati: '{m} minutes from the dock', mezza: 'Half day', intera: 'Full day', prezzo: '{d} from {e}, plus fuel', wa: 'Ask on WhatsApp', barche: 'Boats and prices', dopo: 'Next place', nota: 'Approximate route from the dock. You decide the tour: you can also get here from another place.', carta: 'Chart of the coast with the route from the dock', chiudi: 'Close', scegli: 'Choose your boat', altri: 'Other places nearby', vedi: 'What to see', mostra: 'Map and places to see', banchina: 'Dock', zone: 'Where to go', minuti: '{m} min by boat', prec: 'Previous photo', succ: 'Next photo', di: '{i} of {n}', msg: 'Hi! I would like to go to: {p}.\nDate: \nPeople: \nMorning, afternoon or full day: ' },
        es: { dati: '{m} minutos desde el muelle', mezza: 'Medio día', intera: 'Día completo', prezzo: '{d} desde {e}, más combustible', wa: 'Pregunta por WhatsApp', barche: 'Barcos y precios', dopo: 'Próximo lugar', nota: 'Ruta orientativa desde el muelle. El recorrido lo decides tú: también puedes llegar desde otro lugar.', carta: 'Mapa de la costa con la ruta desde el muelle', chiudi: 'Cerrar', scegli: 'Elige tu barco', altri: 'Otros lugares en la zona', vedi: 'Qué ver', mostra: 'Mapa y lugares para ver', banchina: 'Muelle', zone: 'Adónde ir', minuti: '{m} min en barco', prec: 'Foto anterior', succ: 'Foto siguiente', di: '{i} de {n}', msg: '¡Hola! Quisiera ir a: {p}.\nFecha: \nPersonas: \nMañana, tarde o día completo: ' }
    };
    // k: come si riconosce nel gestionale. min e rotta solo dove sono certi
    const ZONE = [
        { id: 'dino', min: 5, k: /^isola di dino/i, foto: [F + 'uploads/1796846840524_nvv0e.jpg'], nome: ['Isola di Dino', 'Dino Island', 'Isla de Dino'], it: ['Di fronte a Praia', 'Giri intorno all’isola, fai il bagno ed entri nelle grotte a nuoto.'], en: ['Right in front of Praia', 'Go around the island, take a dip and swim into the caves.'], es: ['Enfrente de Praia', 'Rodeas la isla, te bañas y entras a nado en las cuevas.'], posti: [
            { k: /azzurra/i, carta: 'azzurra', mare: { it: 'Dentro, il mare è blu cobalto', en: 'Inside, the sea is cobalt blue', es: 'Dentro, el mar es azul cobalto' }, rotta: 1, foto: [F + 'migrazione/4fc83b6a-251f-41c8-9bcf-ed7852cf930d_immagine_url.webp'], it: ['Grotta Azzurra', 'La più famosa dell’isola, per i riflessi cobalto del mare.'], en: ['Blue Grotto', 'The most famous cave on the island, for the cobalt reflections of the sea.'], es: ['Gruta Azul', 'La más famosa de la isla, por los reflejos cobalto del mar.'] },
            { k: /leone/i, carta: 'leone', mare: { it: 'Cerca il leone nella roccia', en: 'Spot the lion in the rock', es: 'Busca el león en la roca' }, min: 1, rotta: 1, foto: [F + 'uploads/1796846759887_yv3cl.jpg'], it: ['Grotta del Leone', 'Prende il nome dalla roccia a forma di leone sdraiato.'], en: ['Lion’s Cave', 'Named after the rock shaped like a lying lion.'], es: ['Gruta del León', 'Debe su nombre a la roca con forma de león tumbado.'] },
            { k: /cascat/i, carta: 'cascate', mare: { it: 'Dentro senti l’acqua che scorre', en: 'Inside you hear running water', es: 'Dentro se oye correr el agua' }, it: ['Grotta delle Cascate', 'Prende il nome dal suono dell’acqua che si sente all’interno.'], en: ['Waterfall Cave', 'Named after the sound of water you hear inside.'], es: ['Gruta de las Cascadas', 'Debe su nombre al sonido del agua que se oye dentro.'] },
            { k: /sardin/i, carta: 'sardine', mare: { it: 'Sull’altro versante dell’isola', en: 'On the other side of the island', es: 'Al otro lado de la isla' }, it: ['Baia delle Sardine', 'Una baia sull’altro versante dell’isola, quello che dalla spiaggia non si vede.'], en: ['Sardine Bay', 'A bay on the other side of the island, the one you cannot see from the beach.'], es: ['Bahía de las Sardinas', 'Una bahía al otro lado de la isla, el que no se ve desde la playa.'] }] },
        { id: 'arcomagno', min: 12, nome: ['Arco Magno', 'Arco Magno', 'Arco Magno'], it: ['Verso sud, fino a Scalea', 'Costeggi verso sud, vedi i due archi dal mare e ti fermi per un bagno.'], en: ['Heading south, to Scalea', 'Follow the coast south, see both arches from the sea and stop for a swim.'], es: ['Hacia el sur, hasta Scalea', 'Bordeas la costa hacia el sur, ves los dos arcos desde el mar y paras para un baño.'], posti: [
            { k: /arco magno/i, carta: 'arco', mare: { it: 'Dalla barca lo vedi intero', en: 'From the boat you see all of it', es: 'Desde el barco lo ves entero' }, min: 1, rotta: 1, foto: [F + 'migrazione/bf93f552-7880-4757-b961-53df232562c1_immagine_url.jpg'], it: ['Arco Magno', 'Un arco di roccia scavato dal mare. Dalla barca lo vedi intero, con il cielo dentro.'], en: ['Arco Magno', 'A rock arch carved by the sea. From the boat you see all of it, with the sky inside.'], es: ['Arco Magno', 'Un arco de roca excavado por el mar. Desde el barco lo ves entero, con el cielo dentro.'] },
            { k: /enea/i, carta: 'arco', mare: { it: 'Attaccato all’Arco Magno', en: 'Right next to Arco Magno', es: 'Pegado al Arco Magno' }, it: ['Arco di Enea', 'Un altro arco di roccia, attaccato all’Arco Magno.'], en: ['Aeneas’ Arch', 'Another rock arch, right next to Arco Magno.'], es: ['Arco de Eneas', 'Otro arco de roca, pegado al Arco Magno.'] },
            { k: /crawford/i, altro: 1, it: ['Torre Crawford', 'La torre di guardia di San Nicola Arcella, legata allo scrittore Francis Marion Crawford.'], en: ['Crawford Tower', 'The watchtower of San Nicola Arcella, linked to the writer Francis Marion Crawford.'], es: ['Torre Crawford', 'La torre de vigilancia de San Nicola Arcella, ligada al escritor Francis Marion Crawford.'] },
            { k: /pecora/i, altro: 1, it: ['Grotta della Pecora', 'All’ingresso una roccia sembra la testa di una pecora.'], en: ['Grotta della Pecora (Sheep’s Cave)', 'A rock at the entrance looks like a sheep’s head.'], es: ['Grotta della Pecora (Cueva de la Oveja)', 'En la entrada, una roca parece la cabeza de una oveja.'] }] },
        { id: 'maratea', min: 30, k: /^costa di maratea/i, nome: ['Maratea', 'Maratea', 'Maratea'], it: ['Verso nord', 'Navighi verso nord, metti la maschera e pranzi a bordo, una baia dopo l’altra.'], en: ['Heading north', 'Sail north, put on your mask and have lunch on board, one bay after another.'], es: ['Hacia el norte', 'Navegas hacia el norte, te pones las gafas y comes a bordo, una bahía tras otra.'], posti: [
            { k: /castrocucco/i, carta: 'castrocucco', mare: { it: 'Acqua limpida: porta la maschera', en: 'Clear water: bring a mask', es: 'Agua transparente: lleva gafas' }, min: 1, rotta: 1, foto: [F + 'migrazione/38f14fdf-441f-4fff-8d9e-a1ce965675a3_immagine_url.jpg'], it: ['Secca di Castrocucco', 'La prima insenatura della costa di Maratea. Acqua limpida e ricca di vita: porta maschera e boccaglio.'], en: ['Castrocucco Shoal', 'The first cove of the Maratea coast. Clear water full of life: bring a mask and snorkel.'], es: ['Bajo de Castrocucco', 'La primera ensenada de la costa de Maratea. Agua transparente y llena de vida: lleva gafas y tubo.'] },
            { k: /janni/i, carta: 'janni', mare: { it: 'Un’isoletta davanti alla costa', en: 'A small island off the coast', es: 'Una islita frente a la costa' }, it: ['Isolotto di Santo Janni', 'Prende il nome da una cappella dedicata a San Giovanni.'], en: ['Santo Janni islet', 'Named after a chapel dedicated to Saint John.'], es: ['Islote de Santo Janni', 'Debe su nombre a una capilla dedicada a San Juan.'] },
            { k: /vranne/i, carta: 'vranne', mare: { it: 'Ci arrivi solo dal mare', en: 'You only get here by sea', es: 'Solo llegas por mar' }, it: ['Spiaggia d’i Vranne', 'Ci si arriva solo dal mare.'], en: ['Vranne beach', 'You can only reach it by sea.'], es: ['Playa d’i Vranne', 'Solo se llega por mar.'] },
            { k: /spiaggia nera|jannita/i, altro: 1, it: ['Spiaggia Nera', 'Sabbia scura tra gli scogli, a Cala Jannita. Accanto c’è la Grotta della Sciabella.'], en: ['Black Beach', 'Dark sand among the rocks, at Cala Jannita. The Sciabella cave is next to it.'], es: ['Playa Negra', 'Arena oscura entre las rocas, en Cala Jannita. Al lado está la cueva de la Sciabella.'] },
            { k: /illicini/i, altro: 1, it: ['Illicini', 'Una spiaggia di sabbia e ciottoli chiusa nel verde.'], en: ['Illicini', 'A beach of sand and pebbles surrounded by greenery.'], es: ['Illicini', 'Una playa de arena y guijarros rodeada de verde.'] },
            { k: /^porto/i, altro: 1, it: ['Porto di Maratea', 'Il punto più a nord dove arriviamo.'], en: ['Port of Maratea', 'The northernmost point we reach.'], es: ['Puerto de Maratea', 'El punto más al norte al que llegamos.'] }] }
    ];
    const $ = i => document.getElementById(i), L = () => T[document.documentElement.lang] ? document.documentElement.lang : 'it', tt = (k, v) => { let s = T[L()][k]; for (const x in v || {}) s = s.replace('{' + x + '}', v[x]); return s; };
    const esc = v => String(v == null ? '' : v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const solo = h => new DOMParser().parseFromString(String(h || ''), 'text/html').body.textContent.trim(); // i testi del gestionale possono avere grassetti
    const testo = (p, i) => (p[L()] || p.it)[i] || p.it[i];
    let flotta = [];
    // Un prezzo solo: la barca più economica nella stagione in corso, senza carburante
    const prezzo = g => { const d = Giri.GIRI[g].durata, p = flotta.map(b => Giri.prezzo(b, Giri.alta, d)).filter(Boolean); if (!p.length) return ''; const e = Math.min(...p); return tt('prezzo', { d: tt(d), e: L() === 'en' ? '€' + e : e + '\u00a0€' }); };
    const costo = z => { const p = prezzo(z.id); return p ? `<p class="dati">${esc(p)}</p>` : ''; };
    const dati = z => { const p = prezzo(z.id); return esc(tt('dati', { m: z.min })) + (p ? `<span>${esc(p)}</span>` : ''); };

    const haFoto = p => !!(p.foto && p.foto.length);
    const nomeZona = z => z.nome[['it', 'en', 'es'].indexOf(L())];
    const fotoZona = z => (z.foto || (z.posti.find(p => p.foto && p.foto.length) || { foto: [''] }).foto)[0];
    const principali = z => z.posti.filter(p => haFoto(p) || !p.altro).sort((a, b) => haFoto(b) - haFoto(a));
    // Nel riquadro la prima foto diversa da quella grande della zona: la stessa foto due volte di fila non si mette
    const fotoRiquadro = (z, p) => (p.foto || []).find(f => f !== fotoZona(z));
    const striscia = zone => zone.map(z => `<a href="#${z.id}"><img src="${esc(fotoZona(z))}" alt=""><b>${esc(nomeZona(z))}</b><span>${esc(tt('minuti', { m: z.min }))}</span></a>`).join('');

    // Sulla foto della zona passano, in dissolvenza, le foto dei suoi posti con il nome. Un giro solo, quando la scheda è in vista, poi torna la foto della zona
    const scatti = z => principali(z).map(p => ({ f: fotoRiquadro(z, p), nome: testo(p, 0) })).filter(x => x.f);
    let guarda = null, giri = [];
    function sfila() {
        if (guarda) guarda.disconnect(); giri.forEach(clearTimeout); giri = [];
        if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        guarda = new IntersectionObserver(v => v.forEach(x => { if (x.isIntersecting) { guarda.unobserve(x.target); gira(x.target, scatti(ZONE[x.target.dataset.zona])); } }), { threshold: .6 });
        document.querySelectorAll('.apri-zona').forEach(b => { if (scatti(ZONE[b.dataset.zona]).length) guarda.observe(b); });
    }
    function gira(b, lista) {
        const c = b.querySelector('.copertina'), nome = c.querySelector('.scatto'), base = c.querySelector('img'); let prima = null;
        const passo = i => {
            if (!b.isConnected) return;
            const via = () => { if (prima) { const v = prima; v.classList.remove('su'); setTimeout(() => v.remove(), 900); } };
            if (i === lista.length) { via(); nome.classList.remove('su'); return; }
            const im = new Image(); im.alt = ''; im.className = 'passa'; im.src = lista[i].f;
            im.decode().then(() => { if (!b.isConnected) return; (prima || base).after(im); im.offsetWidth; im.classList.add('su'); const v = prima; if (v) setTimeout(() => v.remove(), 900); prima = im; nome.textContent = lista[i].nome; nome.classList.add('su'); giri.push(setTimeout(() => passo(i + 1), 2800)); }).catch(() => passo(i + 1));
        };
        giri.push(setTimeout(() => passo(0), 1600));
    }

    function disegna() {
        const cima = $('striscia-zone'); cima.innerHTML = striscia(ZONE); cima.setAttribute('aria-label', tt('zone'));
        $('zone').innerHTML = ZONE.map((z, i) => {
            // Nella pagina una scheda per zona, tutte uguali; carta e posti si aprono al tocco (apriZona)
            return `<section class="zona" id="${z.id}"><button type="button" class="apri-zona" aria-haspopup="dialog" data-zona="${i}"><span class="copertina"><img src="${esc(fotoZona(z))}" alt="" ${i ? 'loading="lazy"' : ''}><em class="scatto" aria-hidden="true"></em><span><small>${esc(testo(z, 0))}</small><b role="heading" aria-level="2">${esc(nomeZona(z))}</b><small>${esc(tt('dati', { m: z.min }))}</small></span></span>
                <span class="frase">${esc(testo(z, 1))}</span>${prezzo(z.id) ? `<span class="costo">${esc(prezzo(z.id))}</span>` : ''}<span class="mostra"><i class="fa-solid fa-map-location-dot" aria-hidden="true"></i> ${esc(tt('mostra'))}<i class="fa-solid fa-chevron-right" aria-hidden="true"></i></span></button></section>`;
        }).join('');
        sfila();
        const c = prezzo('completo'); $('tutti-costo').hidden = !c; $('tutti-costo').textContent = c;
        $('tappe').innerHTML = ZONE.map(z => `<li><img src="${esc(fotoZona(z))}" alt="" loading="lazy">${esc(nomeZona(z))}</li>`).join('');
    }

    const mostra = () => { const s = $('scheda'); if (!s.open) s.showModal(); s.scrollTop = 0; }, titoloVivo = () => { const h = $('s-nome'); h.tabIndex = -1; h.focus({ preventScroll: true }); };
    const chiudi = () => `<button type="button" class="tondo chiudi-s" aria-label="${esc(tt('chiudi'))}"><i class="fa-solid fa-xmark" aria-hidden="true"></i></button>`;
    // La zona: carta con i posti numerati e gli stessi posti da scorrere di lato
    function apriZona(z) {
        const i = ZONE.indexOf(z), vedi = principali(z), senza = z.posti.filter(p => !vedi.includes(p));
        $('scheda').innerHTML = `${chiudi()}<div class="s-testo nuda"><div><p class="verso">${esc(testo(z, 0))}</p><h2 id="s-nome">${esc(nomeZona(z))}</h2></div><p class="dati">${dati(z)}</p><div class="mappa-zona"></div>
                <ul class="posti">${vedi.map((p, j) => { const f = fotoRiquadro(z, p); return `<li><button type="button" class="posto${f ? '' : ' senza'}" data-z="${i}" data-p="${z.posti.indexOf(p)}">${f ? `<img src="${esc(f)}" alt="">` : ''}${p.carta ? `<i class="numero" aria-hidden="true">${j + 1}</i>` : ''}<span>${esc(testo(p, 0))}${p.mare ? `<small>${esc(p.mare[L()])}</small>` : ''}</span></button></li>`; }).join('')}</ul>
                <a class="tasto" href="catalogo.html?giro=${z.id}">${esc(tt('scegli'))} <i class="fa-solid fa-arrow-right" aria-hidden="true"></i></a>
                ${senza.length ? `<details class="altri-posti"><summary><span><b>${esc(tt('altri'))}</b>${esc(senza.map(p => testo(p, 0).replace(/\s*\(.*\)/, '')).join(', '))}</span><i class="fa-solid fa-chevron-down" aria-hidden="true"></i></summary><ul class="altri">${senza.map(p => `<li><b>${esc(testo(p, 0))}</b>${esc(testo(p, 1))}</li>`).join('')}</ul></details>` : ''}</div>`;
        mostra();
        // Sulla carta i posti di cui si conosce il punto, con lo stesso numero del riquadro
        Giri.cartaZona($('scheda').querySelector('.mappa-zona'), vedi.map((p, j) => ({ p, n: j + 1 })).filter(x => x.p.carta).map(({ p, n }) => ({ lat: Giri.POSTI[p.carta].lat, lng: Giri.POSTI[p.carta].lng, n, nome: esc(testo(p, 0)), dati: `data-z="${i}" data-p="${z.posti.indexOf(p)}"` })), esc(tt('banchina')));
    }

    function apri(z, p) {
        const s = $('scheda'), nome = testo(p, 0), foto = p.foto || [], n = foto.length;
        const giro = ZONE.flatMap(q => principali(q).map(x => ({ z: q, p: x }))), dopo = giro[(giro.findIndex(x => x.p === p) + 1) % giro.length];
        s.innerHTML = `${chiudi()}
            ${n ? `<div class="s-foto"><div class="s-nastro">${foto.map((f, i) => `<img src="${esc(f)}" alt="${esc(nome)}${n > 1 ? ', ' + esc(tt('di', { i: i + 1, n })) : ''}">`).join('')}</div>${n > 1 ? `<div class="s-giro"><output aria-live="polite">${esc(tt('di', { i: 1, n }))}</output><button type="button" class="tondo" data-vai="-1" aria-label="${esc(tt('prec'))}"><i class="fa-solid fa-chevron-left" aria-hidden="true"></i></button><button type="button" class="tondo" data-vai="1" aria-label="${esc(tt('succ'))}"><i class="fa-solid fa-chevron-right" aria-hidden="true"></i></button></div>` : ''}</div>` : ''}
            <div class="s-testo${n ? '' : ' nuda'}"><button type="button" class="s-zona" data-zona="${ZONE.indexOf(z)}"><i class="fa-solid fa-chevron-left" aria-hidden="true"></i> ${esc(nomeZona(z))}</button><h2 id="s-nome">${esc(nome)}</h2><p>${esc(testo(p, 1))}</p>${p.min ? `<p class="dati">${dati(z)}</p>` : ''}
                <a class="tasto" href="catalogo.html?giro=${z.id}">${esc(tt('scegli'))} <i class="fa-solid fa-arrow-right" aria-hidden="true"></i></a>
                ${p.carta ? `<figure class="s-carta"><div class="carta" role="img" aria-label="${esc(tt('carta'))}"></div><figcaption>${esc(tt('nota'))}</figcaption></figure>` : ''}
                <a class="tasto linea" href="https://wa.me/393484364498?text=${encodeURIComponent(tt('msg', { p: nome }))}" target="_blank" rel="noopener"><i class="fa-brands fa-whatsapp" aria-hidden="true"></i> ${esc(tt('wa'))}</a>
                <button type="button" class="s-dopo"><img src="${esc(haFoto(dopo.p) ? dopo.p.foto[0] : fotoZona(dopo.z))}" alt=""><span>${esc(tt('dopo'))}<b>${esc(testo(dopo.p, 0))}</b></span><i class="fa-solid fa-chevron-right" aria-hidden="true"></i></button></div>`;
        const nastro = s.querySelector('.s-nastro'), pos = () => Math.round(nastro.scrollLeft / nastro.clientWidth);
        if (n > 1) nastro.addEventListener('scroll', () => { const t = tt('di', { i: pos() + 1, n }), o = s.querySelector('output'); if (o.textContent !== t) o.textContent = t; }, { passive: true });
        s.querySelectorAll('[data-vai]').forEach(b => b.addEventListener('click', () => nastro.scrollTo({ left: ((pos() + +b.dataset.vai + n) % n) * nastro.clientWidth, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })));
        s.querySelector('.s-dopo').addEventListener('click', () => { apri(dopo.z, dopo.p); titoloVivo(); });
        mostra();
        if (p.carta) Giri.carta(s.querySelector('.carta'), z.id, p.carta);
    }
    document.addEventListener('click', e => {
        if (e.target === $('scheda') || e.target.closest('.chiudi-s')) return $('scheda').close();
        const v = e.target.closest('.striscia-zone a'), z = v ? ZONE.find(x => '#' + x.id === v.getAttribute('href')) : e.target.closest('[data-zona]') && ZONE[e.target.closest('[data-zona]').dataset.zona], b = e.target.closest('[data-p]'), dentro = $('scheda').open;
        if (z) { e.preventDefault(); apriZona(z); } else if (b) apri(ZONE[b.dataset.z], ZONE[b.dataset.z].posti[b.dataset.p]); else return;
        if (dentro) titoloVivo();
    });

    // Dal gestionale: "destinazioni" (portale) dà solo una foto a chi non l'ha; "guida_destinazione" comanda su foto e testo
    function unisci(righe) {
        const foto = r => [r.immagine_url, r.foto_2, r.foto_3].filter(u => /^https:/.test(u || '') && !/images\.unsplash\.com/.test(u)), tutti = ZONE.flatMap(z => z.posti);
        righe.filter(r => r.categoria === 'destinazioni').forEach(r => { const p = tutti.find(x => x.k && x.k.test(r.titolo || '')), f = foto(r); if (p && f.length && !(p.foto && p.foto.length > 1)) p.foto = f; });
        righe.filter(r => r.categoria === 'guida_destinazione').forEach(r => {
            const titolo = solo(r.titolo), comune = titolo + ' ' + (r.sottotitolo || ''), f = foto(r); if (!titolo) return;
            const zona = ZONE.find(z => z.k && z.k.test(titolo)); if (zona) { if (f.length) zona.foto = f; return; }
            let p = tutti.find(x => x.k && x.k.test(titolo));
            if (!p) { p = { altro: 1 }; (/maratea/i.test(comune) ? ZONE[2] : /praia|dino/i.test(comune) ? ZONE[0] : ZONE[1]).posti.push(p); tutti.push(p); }
            if (f.length) p.foto = f;
            if (/arco magno/i.test(titolo)) return; // il testo del gestionale cita la Grotta della Pecora, che qui ha la sua voce
            const tr = r.traduzioni || {}, d = solo(r.descrizione), v = l => [solo(tr[l] && tr[l].titolo) || (p[l] || [])[0] || titolo, solo(tr[l] && tr[l].descrizione) || (p[l] || [])[1] || d];
            p.en = v('en'); p.es = v('es'); p.it = [titolo, d || (p.it || [])[1] || ''];
        });
    }
    async function carica() {
        try {
            const r = await fetch(URL_DB + '?select=*&categoria=in.(guida_destinazione,destinazioni,flotta)&order=ordine.asc,created_at.asc', { headers: { apikey: CHIAVE } }); if (!r.ok) return;
            const righe = await r.json(); flotta = righe.filter(x => x.categoria === 'flotta' && !x.ritirata); unisci(righe); disegna(); mira();
        } catch (e) { /* senza rete restano i posti scritti qui */ }
    }
    const mira = () => { if (!mosso && location.hash.length > 1) $(location.hash.slice(1))?.scrollIntoView({ behavior: 'instant' }); };
    let mosso = false; for (const ev of ['touchmove', 'wheel', 'keydown']) addEventListener(ev, () => mosso = true, { once: true, passive: true });
    // Chi arriva dalla home su una zona la trova già aperta, appena ci sono foto e prezzi
    const zonaScelta = ZONE.find(z => '#' + z.id === location.hash);
    disegna(); mira(); document.addEventListener('lingua', disegna); carica().then(() => { if (zonaScelta && !mosso && !$('scheda').open) apriZona(zonaScelta); });
})();
