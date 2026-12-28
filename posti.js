// Pagina Destinazioni: si sfoglia di lato. Prima l'apertura, poi ogni zona con i suoi posti: una scheda per posto, con tutte le sue foto insieme (fino a tre).
// Le miniature in basso portano subito a una zona (salone.js). Un posto diventa scheda appena ha una foto sua; senza, è nominato in "Cosa vedere" e sulla carta.
// Gestionale: CMS › Destinazioni › "Scheda destinazione". Se il titolo è quello di un posto qui sotto, foto e testo prendono il suo posto;
// se è nuovo, si aggiunge. Il Comune decide la zona: Praia = Isola di Dino, Maratea = Maratea, tutti gli altri = Arco Magno. Con almeno una foto diventa una scheda.
// "Isola di Dino" e "Costa di Maratea" sono zone, non posti: le loro foto fanno da miniatura della zona.
(function () {
    'use strict';
    const URL_DB = 'https://cbvpixcfhmedbapnvfmw.supabase.co/rest/v1/cms_contenuti', CHIAVE = 'sb_publishable_V0B06YxZ1oW6tqg_6yx5og_OgbhxlUo';
    const F = 'https://cbvpixcfhmedbapnvfmw.supabase.co/storage/v1/object/public/cms-media/';
    const T = {
        it: { scegli: 'Scegli la barca', scegliDa: 'Scegli la barca, da {e}', foto: 'Foto: {p}', da: 'da {e}', zone: 'Dove si va', minuti: '{m} min in barca', via: '{m} minuti dalla banchina', titolo: 'La costa si visita dal mare', sotto: 'Grotte, archi di roccia e spiagge.', conta: '{a} di {b}', prima: 'Posto precedente', dopo: 'Posto successivo', vedi: 'Cosa vedere', mappa: 'Vedi la rotta sulla mappa', chiudi: 'Chiudi', rotta: '{p}: la rotta', mezza: 'mezza giornata', intera: 'giornata intera' },
        en: { scegli: 'Choose your boat', scegliDa: 'Choose your boat, from {e}', foto: 'Photos: {p}', da: 'from {e}', zone: 'Where to go', minuti: '{m} min by boat', via: '{m} minutes from the dock', titolo: 'This coast is best seen by boat', sotto: 'Caves, rock arches and beaches.', conta: '{a} of {b}', prima: 'Previous place', dopo: 'Next place', vedi: 'What to see', mappa: 'See the route on the map', chiudi: 'Close', rotta: '{p}: the route', mezza: 'half a day', intera: 'a full day' },
        es: { scegli: 'Elige tu barco', scegliDa: 'Elige tu barco, desde {e}', foto: 'Fotos: {p}', da: 'desde {e}', zone: 'Adónde ir', minuti: '{m} min en barco', via: '{m} minutos desde el muelle', titolo: 'La costa se visita desde el mar', sotto: 'Cuevas, arcos de roca y playas.', conta: '{a} de {b}', prima: 'Lugar anterior', dopo: 'Lugar siguiente', vedi: 'Qué ver', mappa: 'Ver la ruta en el mapa', chiudi: 'Cerrar', rotta: '{p}: la ruta', mezza: 'medio día', intera: 'día completo' }
    };
    // k: come si riconosce nel gestionale. min e rotta solo dove sono certi
    const ZONE = [
        { id: 'dino', min: 5, k: /^isola di dino/i, foto: [F + 'uploads/1796846840524_nvv0e.jpg'], nome: ['Isola di Dino', 'Dino Island', 'Isla de Dino'], it: ['Di fronte a Praia', 'Dalla spiaggia la guardi. In barca le giri intorno ed entri nelle grotte a nuoto.'], en: ['Right in front of Praia', 'From the beach you look at it. By boat you go around it and swim into its caves.'], es: ['Enfrente de Praia', 'Desde la playa la miras. En barco la rodeas y entras a nado en sus cuevas.'], posti: [
            { k: /azzurra/i, carta: 'azzurra', mare: { it: 'Dentro, il mare è blu cobalto', en: 'Inside, the sea is cobalt blue', es: 'Dentro, el mar es azul cobalto' }, rotta: 1, foto: [F + 'migrazione/4fc83b6a-251f-41c8-9bcf-ed7852cf930d_immagine_url.webp'], it: ['Grotta Azzurra', 'La più famosa dell’isola, per i riflessi cobalto del mare.'], en: ['Blue Grotto', 'The most famous cave on the island, for the cobalt reflections of the sea.'], es: ['Gruta Azul', 'La más famosa de la isla, por los reflejos cobalto del mar.'] },
            { k: /leone/i, carta: 'leone', mare: { it: 'Cerca il leone nella roccia', en: 'Spot the lion in the rock', es: 'Busca el león en la roca' }, min: 1, rotta: 1, foto: [F + 'uploads/1796846759887_yv3cl.jpg'], it: ['Grotta del Leone', 'Prende il nome dalla roccia a forma di leone sdraiato.'], en: ['Lion’s Cave', 'Named after the rock shaped like a lying lion.'], es: ['Gruta del León', 'Debe su nombre a la roca con forma de león tumbado.'] },
            { k: /cascat/i, carta: 'cascate', mare: { it: 'Dentro senti l’acqua che scorre', en: 'Inside you hear running water', es: 'Dentro se oye correr el agua' }, it: ['Grotta delle Cascate', 'Prende il nome dal suono dell’acqua che si sente all’interno.'], en: ['Waterfall Cave', 'Named after the sound of water you hear inside.'], es: ['Gruta de las Cascadas', 'Debe su nombre al sonido del agua que se oye dentro.'] },
            { k: /sardin/i, carta: 'sardine', mare: { it: 'Sull’altro versante dell’isola', en: 'On the other side of the island', es: 'Al otro lado de la isla' }, it: ['Baia delle Sardine', 'Una baia sull’altro versante dell’isola, quello che dalla spiaggia non si vede.'], en: ['Sardine Bay', 'A bay on the other side of the island, the one you cannot see from the beach.'], es: ['Bahía de las Sardinas', 'Una bahía al otro lado de la isla, el que no se ve desde la playa.'] }] },
        { id: 'arcomagno', min: 12, nome: ['Arco Magno', 'Arco Magno', 'Arco Magno'], it: ['Verso sud, fino a Scalea', 'Due archi di roccia scavati dal mare, uno accanto all’altro. Dalla barca li vedi interi.'], en: ['Heading south, to Scalea', 'Two rock arches carved by the sea, side by side. From the boat you see all of both.'], es: ['Hacia el sur, hasta Scalea', 'Dos arcos de roca excavados por el mar, uno junto al otro. Desde el barco los ves enteros.'], posti: [
            { k: /arco magno/i, carta: 'arco', mare: { it: 'Dalla barca lo vedi intero', en: 'From the boat you see all of it', es: 'Desde el barco lo ves entero' }, min: 1, rotta: 1, foto: [F + 'migrazione/bf93f552-7880-4757-b961-53df232562c1_immagine_url.jpg'], it: ['Arco Magno', 'Un arco di roccia scavato dal mare. Dalla barca lo vedi intero, con il cielo dentro.'], en: ['Arco Magno', 'A rock arch carved by the sea. From the boat you see all of it, with the sky inside.'], es: ['Arco Magno', 'Un arco de roca excavado por el mar. Desde el barco lo ves entero, con el cielo dentro.'] },
            { k: /enea/i, carta: 'arco', mare: { it: 'Attaccato all’Arco Magno', en: 'Right next to Arco Magno', es: 'Pegado al Arco Magno' }, it: ['Arco di Enea', 'Un altro arco di roccia, attaccato all’Arco Magno.'], en: ['Aeneas’ Arch', 'Another rock arch, right next to Arco Magno.'], es: ['Arco de Eneas', 'Otro arco de roca, pegado al Arco Magno.'] },
            { k: /crawford/i, altro: 1, it: ['Torre Crawford', 'La torre di guardia di San Nicola Arcella, legata allo scrittore Francis Marion Crawford.'], en: ['Crawford Tower', 'The watchtower of San Nicola Arcella, linked to the writer Francis Marion Crawford.'], es: ['Torre Crawford', 'La torre de vigilancia de San Nicola Arcella, ligada al escritor Francis Marion Crawford.'] },
            { k: /pecora/i, altro: 1, it: ['Grotta della Pecora', 'All’ingresso una roccia sembra la testa di una pecora.'], en: ['Grotta della Pecora (Sheep’s Cave)', 'A rock at the entrance looks like a sheep’s head.'], es: ['Grotta della Pecora (Cueva de la Oveja)', 'En la entrada, una roca parece la cabeza de una oveja.'] }] },
        { id: 'maratea', min: 30, k: /^costa di maratea/i, nome: ['Maratea', 'Maratea', 'Maratea'], it: ['Verso nord', 'Una baia dopo l’altra, con la maschera e il pranzo a bordo. Alla Spiaggia d’i Vranne ci arrivi solo dal mare.'], en: ['Heading north', 'One bay after another, with your mask and lunch on board. Vranne beach can only be reached by sea.'], es: ['Hacia el norte', 'Una bahía tras otra, con las gafas y la comida a bordo. A la Playa d’i Vranne solo se llega por mar.'], posti: [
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
    const cifra = g => { const p = flotta.map(b => Giri.prezzo(b, Giri.alta, Giri.GIRI[g].durata)).filter(Boolean); if (!p.length) return ''; const e = Math.min(...p); return L() === 'en' ? '€' + e : e + '\u00a0€'; };

    const haFoto = p => !!(p.foto && p.foto.length);
    const nomeZona = z => z.nome[['it', 'en', 'es'].indexOf(L())];
    const fotoZona = z => (z.foto || (z.posti.find(p => p.foto && p.foto.length) || { foto: [''] }).foto)[0];
    const principali = z => z.posti.filter(p => haFoto(p) || !p.altro).sort((a, b) => haFoto(b) - haFoto(a));
    const sullaCarta = z => principali(z).filter(p => p.carta).sort((a, b) => ORDINE.indexOf(a.carta) - ORDINE.indexOf(b.carta)), ORDINE = ['leone', 'azzurra', 'cascate', 'sardine', 'arco', 'castrocucco', 'janni', 'vranne']; // come si incontrano partendo dalla banchina
    const salone = Salone($('zone'), $('striscia-zone')), bottone = z => { const e = cifra(z.id); return e ? tt('scegliDa', { e }) : tt('scegli'); };
    // Foto di una zona: quelle della zona nel gestionale, o quelle del posto che ha lo stesso nome (Arco Magno), o la prima di un suo posto
    const omonimo = z => z.posti.find(p => p.it[0] === z.nome[0]), fotiZona = z => z.foto && z.foto.length ? z.foto : omonimo(z) && haFoto(omonimo(z)) ? omonimo(z).foto : [fotoZona(z)];
    // PROVA (da togliere prima della pubblicazione): ?prova=foto mostra come sarà con tutte le foto, con riquadri "Foto da aggiungere"
    const PROVA = /[?&]prova=foto/.test(location.search), MANCA = '#manca';
    // Una scheda per ogni posto con foto; non si ripete da sola la foto già vista nella zona
    const schedePosti = z => principali(z).filter(p => p !== omonimo(z) && (PROVA ? p.carta : haFoto(p) && p.foto.some(f => !fotiZona(z).includes(f)))).sort((a, b) => (ORDINE.indexOf(a.carta) + 99) % 99 - (ORDINE.indexOf(b.carta) + 99) % 99).map(p => PROVA ? Object.assign({}, p, { foto: (p.foto || []).concat(MANCA, MANCA, MANCA).slice(0, 3) }) : p);
    const mosaico = (foto, nome) => { const f = foto.slice(0, 3); return `<div class="scafo${f.length > 1 ? ' mosaico f' + f.length : ''}">${f.map((u, k) => u === MANCA ? '<div class="manca">Foto da aggiungere</div>' : `<img src="${esc(u)}" alt="${esc(nome)}${k ? ', ' + (k + 1) : ''}" loading="lazy">`).join('')}</div>`; };
    let primo = true;
    function disegna() {
        const nav = $('striscia-zone'); nav.setAttribute('aria-label', tt('zone')); nav.style.setProperty('--n', ZONE.length);
        nav.innerHTML = ZONE.map(z => `<a href="#${z.id}"><img src="${esc(fotoZona(z))}" alt="">${esc(nomeZona(z))}<span>${esc(tt('minuti', { m: z.min }))}</span></a>`).join('');
        $('zone').innerHTML = `<article class="barca apre" id="costa" data-gruppo="-1"><div class="scafo"><img src="${F}uploads/1796846849119_kwifa.jpg" alt=""></div><div class="stretto titolo"><h1 id="titolo">${esc(tt('titolo'))}</h1><p>${esc(tt('sotto'))}</p></div></article>` + ZONE.map((z, i) => {
            const nome = nomeZona(z), posti = schedePosti(z), n = posti.length;
            return `<article class="barca" id="${z.id}" data-gruppo="${i}" aria-labelledby="t-${z.id}">${mosaico(fotiZona(z), nome)}<div class="stretto dati"><h2 id="t-${z.id}">${esc(nome)}</h2><p class="frase">${esc(tt('via', { m: z.min }))}</p><p class="perche">${esc(testo(z, 1))}</p><p class="vedi"><b>${esc(tt('vedi'))}:</b> ${esc(sullaCarta(z).map(p => testo(p, 0)).join(', '))}</p><button type="button" class="tasto linea" aria-haspopup="dialog" data-zona="${i}">${esc(tt('mappa'))}<span class="solo-voce">: ${esc(nome)}</span></button></div></article>` +
                posti.map((p, k) => `<article class="barca posto" id="${z.id}-${k + 1}" data-gruppo="${i}" aria-labelledby="t-${z.id}-${k}">${mosaico(p.foto, testo(p, 0))}<div class="stretto dati"><p class="zona-di">${esc(nome)}<span>${esc(tt('conta', { a: k + 1, b: n }))}</span></p><h2 id="t-${z.id}-${k}">${esc(testo(p, 0))}</h2><p class="perche">${esc(testo(p, 1))}</p></div></article>`).join('');
        }).join('');
        [['c-mezza', 'arcomagno'], ['c-intera', 'completo']].forEach(([id, g]) => { const e = cifra(g); $(id).textContent = e && tt('da', { e }); });
        salone.pronto(tt('zone'), tt('prima'), tt('dopo'), primo); primo = false; if ($('mappa').open) $('mappa').close();
    }
    function apriMappa(z) {
        const m = $('mappa'), posti = sullaCarta(z);
        m.innerHTML = `<button type="button" class="chiudi" aria-label="${esc(tt('chiudi'))}"><i class="fa-solid fa-xmark" aria-hidden="true"></i></button><div class="carta-giro" aria-hidden="true"></div><div class="legenda"><h2 id="mappa-t">${esc(tt('rotta', { p: nomeZona(z) }))}</h2><ol>${posti.map((p, k) => `<li><b>${k + 1}</b>${esc(testo(p, 0))}</li>`).join('')}</ol><a class="tasto" href="catalogo.html?giro=${z.id}">${esc(bottone(z))}</a></div>`;
        m.showModal(); Giri.cartaGiro(m.querySelector('.carta-giro'), posti.map(p => Giri.POSTI[p.carta]));
    }
    document.addEventListener('click', e => { if (e.target === $('mappa') || e.target.closest('.chiudi')) return $('mappa').close(); const b = e.target.closest('[data-zona]'); if (b) apriMappa(ZONE[b.dataset.zona]); });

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
            const righe = await r.json(); flotta = righe.filter(x => x.categoria === 'flotta' && !x.ritirata); unisci(righe); disegna();
        } catch (e) { /* senza rete restano i posti scritti qui */ }
    }
    disegna(); document.addEventListener('lingua', disegna); carica();
})();
