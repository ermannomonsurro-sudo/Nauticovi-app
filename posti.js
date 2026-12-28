// Pagina Destinazioni: posti per direzione, scheda del posto, dati dal gestionale.
// Gestionale: CMS › Destinazioni › "Scheda destinazione". Se il titolo è quello di un posto qui sotto, foto e testo prendono il suo posto;
// se è nuovo, si aggiunge. Il Comune decide la zona: Praia = Isola di Dino, Maratea = Maratea, tutti gli altri = Arco Magno. Con almeno una foto diventa un riquadro, senza resta nell'elenco.
// "Isola di Dino" e "Costa di Maratea" sono zone, non posti: le loro foto fanno da miniatura della zona.
(function () {
    'use strict';
    const URL_DB = 'https://cbvpixcfhmedbapnvfmw.supabase.co/rest/v1/cms_contenuti', CHIAVE = 'sb_publishable_V0B06YxZ1oW6tqg_6yx5og_OgbhxlUo';
    const F = 'https://cbvpixcfhmedbapnvfmw.supabase.co/storage/v1/object/public/cms-media/';
    const T = {
        it: { dati: '{m} minuti dalla banchina', mezza: 'Mezza giornata', intera: 'Giornata intera', prezzo: '{d} da {e}, più carburante', wa: 'Chiedi su WhatsApp', barche: 'Barche e prezzi', dopo: 'Prossimo posto', nota: 'Rotta indicativa dalla banchina. Il giro lo decidi tu: puoi passarci anche da un altro posto.', carta: 'Carta della costa con la rotta dalla banchina', chiudi: 'Chiudi', scegli: 'Scegli la barca', anche: 'Guarda anche', altri: 'Altri posti in zona', vedi: 'Cosa vedere', zone: 'Dove si va', minuti: '{m} min in barca', prec: 'Foto precedente', succ: 'Foto successiva', di: '{i} di {n}', msg: 'Ciao! Vorrei andare a: {p}.\nData: \nPersone: \nMattina, pomeriggio o giornata intera: ' },
        en: { dati: '{m} minutes from the dock', mezza: 'Half day', intera: 'Full day', prezzo: '{d} from {e}, plus fuel', wa: 'Ask on WhatsApp', barche: 'Boats and prices', dopo: 'Next place', nota: 'Approximate route from the dock. You decide the tour: you can also get here from another place.', carta: 'Chart of the coast with the route from the dock', chiudi: 'Close', scegli: 'Choose your boat', anche: 'See also', altri: 'Other places nearby', vedi: 'What to see', zone: 'Where to go', minuti: '{m} min by boat', prec: 'Previous photo', succ: 'Next photo', di: '{i} of {n}', msg: 'Hi! I would like to go to: {p}.\nDate: \nPeople: \nMorning, afternoon or full day: ' },
        es: { dati: '{m} minutos desde el muelle', mezza: 'Medio día', intera: 'Día completo', prezzo: '{d} desde {e}, más combustible', wa: 'Pregunta por WhatsApp', barche: 'Barcos y precios', dopo: 'Próximo lugar', nota: 'Ruta orientativa desde el muelle. El recorrido lo decides tú: también puedes llegar desde otro lugar.', carta: 'Mapa de la costa con la ruta desde el muelle', chiudi: 'Cerrar', scegli: 'Elige tu barco', anche: 'Mira también', altri: 'Otros lugares en la zona', vedi: 'Qué ver', zone: 'Adónde ir', minuti: '{m} min en barco', prec: 'Foto anterior', succ: 'Foto siguiente', di: '{i} de {n}', msg: '¡Hola! Quisiera ir a: {p}.\nFecha: \nPersonas: \nMañana, tarde o día completo: ' }
    };
    // k: come si riconosce nel gestionale. min e rotta solo dove sono certi
    const ZONE = [
        { id: 'dino', min: 5, k: /^isola di dino/i, foto: [F + 'uploads/1796846840524_nvv0e.jpg'], nome: ['Isola di Dino', 'Dino Island', 'Isla de Dino'], it: ['Di fronte a Praia', 'Dalla spiaggia la guardi. In barca, dopo cinque minuti sei davanti alle sue grotte.'], en: ['Right in front of Praia', 'From the beach you look at it. By boat, in five minutes you are in front of its caves.'], es: ['Enfrente de Praia', 'Desde la playa la miras. En barco, en cinco minutos estás delante de sus cuevas.'], posti: [
            { k: /azzurra/i, carta: 'azzurra', mare: { it: 'Dentro, il mare è blu cobalto', en: 'Inside, the sea is cobalt blue', es: 'Dentro, el mar es azul cobalto' }, rotta: 1, foto: [F + 'migrazione/4fc83b6a-251f-41c8-9bcf-ed7852cf930d_immagine_url.webp'], it: ['Grotta Azzurra', 'La più famosa dell’isola, per i riflessi cobalto del mare.'], en: ['Blue Grotto', 'The most famous cave on the island, for the cobalt reflections of the sea.'], es: ['Gruta Azul', 'La más famosa de la isla, por los reflejos cobalto del mar.'] },
            { k: /leone/i, carta: 'leone', mare: { it: 'Cerca il leone nella roccia', en: 'Spot the lion in the rock', es: 'Busca el león en la roca' }, min: 1, rotta: 1, foto: [F + 'uploads/1796846759887_yv3cl.jpg'], it: ['Grotta del Leone', 'Prende il nome dalla roccia a forma di leone sdraiato.'], en: ['Lion’s Cave', 'Named after the rock shaped like a lying lion.'], es: ['Gruta del León', 'Debe su nombre a la roca con forma de león tumbado.'] },
            { k: /cascat/i, mare: { it: 'Dentro senti l’acqua che scorre', en: 'Inside you hear running water', es: 'Dentro se oye correr el agua' }, it: ['Grotta delle Cascate', 'Prende il nome dal suono dell’acqua che si sente all’interno.'], en: ['Waterfall Cave', 'Named after the sound of water you hear inside.'], es: ['Gruta de las Cascadas', 'Debe su nombre al sonido del agua que se oye dentro.'] },
            { k: /sardin/i, mare: { it: 'Sull’altro versante dell’isola', en: 'On the other side of the island', es: 'Al otro lado de la isla' }, it: ['Baia delle Sardine', 'Una baia sull’altro versante dell’isola, quello che dalla spiaggia non si vede.'], en: ['Sardine Bay', 'A bay on the other side of the island, the one you cannot see from the beach.'], es: ['Bahía de las Sardinas', 'Una bahía al otro lado de la isla, el que no se ve desde la playa.'] }] },
        { id: 'arcomagno', min: 12, nome: ['Arco Magno', 'Arco Magno', 'Arco Magno'], it: ['Verso sud, fino a Scalea', 'Dal mare l’Arco Magno si vede intero, con il cielo dentro. Attaccato c’è l’Arco di Enea.'], en: ['Heading south, to Scalea', 'From the sea you see the whole of Arco Magno, with the sky inside. Right next to it is Aeneas’ Arch.'], es: ['Hacia el sur, hasta Scalea', 'Desde el mar el Arco Magno se ve entero, con el cielo dentro. Pegado a él está el Arco de Eneas.'], posti: [
            { k: /arco magno/i, carta: 'arco', mare: { it: 'Dalla barca lo vedi intero', en: 'From the boat you see all of it', es: 'Desde el barco lo ves entero' }, min: 1, rotta: 1, foto: [F + 'migrazione/bf93f552-7880-4757-b961-53df232562c1_immagine_url.jpg'], it: ['Arco Magno', 'Un arco di roccia scavato dal mare. Dalla barca lo vedi intero, con il cielo dentro.'], en: ['Arco Magno', 'A rock arch carved by the sea. From the boat you see all of it, with the sky inside.'], es: ['Arco Magno', 'Un arco de roca excavado por el mar. Desde el barco lo ves entero, con el cielo dentro.'] },
            { k: /enea/i, carta: 'arco', mare: { it: 'Attaccato all’Arco Magno', en: 'Right next to Arco Magno', es: 'Pegado al Arco Magno' }, it: ['Arco di Enea', 'Un altro arco di roccia, attaccato all’Arco Magno.'], en: ['Aeneas’ Arch', 'Another rock arch, right next to Arco Magno.'], es: ['Arco de Eneas', 'Otro arco de roca, pegado al Arco Magno.'] },
            { k: /crawford/i, altro: 1, it: ['Torre Crawford', 'La torre di guardia di San Nicola Arcella, legata allo scrittore Francis Marion Crawford.'], en: ['Crawford Tower', 'The watchtower of San Nicola Arcella, linked to the writer Francis Marion Crawford.'], es: ['Torre Crawford', 'La torre de vigilancia de San Nicola Arcella, ligada al escritor Francis Marion Crawford.'] },
            { k: /pecora/i, altro: 1, it: ['Grotta della Pecora', 'All’ingresso una roccia sembra la testa di una pecora.'], en: ['Grotta della Pecora (Sheep’s Cave)', 'A rock at the entrance looks like a sheep’s head.'], es: ['Grotta della Pecora (Cueva de la Oveja)', 'En la entrada, una roca parece la cabeza de una oveja.'] }] },
        { id: 'maratea', min: 30, k: /^costa di maratea/i, nome: ['Maratea', 'Maratea', 'Maratea'], it: ['Verso nord, a Maratea', 'Una giornata tutta vostra: bagno nell’acqua trasparente, pranzo a bordo e una costa intera da scoprire.'], en: ['Heading north, to Maratea', 'A day all to yourselves: swimming in clear water, lunch on board and a whole coast to discover.'], es: ['Hacia el norte, a Maratea', 'Un día todo vuestro: baño en agua transparente, comida a bordo y una costa entera por descubrir.'], posti: [
            { k: /castrocucco/i, carta: 'castrocucco', mare: { it: 'Acqua limpida: porta la maschera', en: 'Clear water: bring a mask', es: 'Agua transparente: lleva gafas' }, min: 1, rotta: 1, foto: [F + 'migrazione/38f14fdf-441f-4fff-8d9e-a1ce965675a3_immagine_url.jpg'], it: ['Secca di Castrocucco', 'La prima insenatura della costa di Maratea. Acqua limpida e ricca di vita: porta maschera e boccaglio.'], en: ['Castrocucco Shoal', 'The first cove of the Maratea coast. Clear water full of life: bring a mask and snorkel.'], es: ['Bajo de Castrocucco', 'La primera ensenada de la costa de Maratea. Agua transparente y llena de vida: lleva gafas y tubo.'] },
            { k: /janni/i, mare: { it: 'Un’isoletta davanti alla costa', en: 'A small island off the coast', es: 'Una islita frente a la costa' }, it: ['Isolotto di Santo Janni', 'Prende il nome da una cappella dedicata a San Giovanni.'], en: ['Santo Janni islet', 'Named after a chapel dedicated to Saint John.'], es: ['Islote de Santo Janni', 'Debe su nombre a una capilla dedicada a San Juan.'] },
            { k: /vranne/i, mare: { it: 'Ci arrivi solo dal mare', en: 'You only get here by sea', es: 'Solo llegas por mar' }, it: ['Spiaggia d’i Vranne', 'Ci si arriva solo dal mare.'], en: ['Vranne beach', 'You can only reach it by sea.'], es: ['Playa d’i Vranne', 'Solo se llega por mar.'] },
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
    const dati = z => { const p = prezzo(z.id); return esc(tt('dati', { m: z.min })) + (p ? `<span>${esc(p)}</span>` : ''); };

    // Striscia delle zone: in cima tutte e tre, alla fine di ogni zona le altre due (così chi arriva dalla home su un posto trova anche gli altri)
    const haFoto = p => !!(p.foto && p.foto.length);
    const nomeZona = z => z.nome[['it', 'en', 'es'].indexOf(L())];
    const fotoZona = z => (z.foto || (z.posti.find(p => p.foto && p.foto.length) || { foto: [''] }).foto)[0];
    const principali = z => z.posti.filter(p => haFoto(p) || !p.altro).sort((a, b) => haFoto(b) - haFoto(a));
    const striscia = zone => zone.map(z => `<a href="#${z.id}"><img src="${esc(fotoZona(z))}" alt=""><b>${esc(nomeZona(z))}</b><span>${esc(tt('minuti', { m: z.min }))}</span></a>`).join('');

    function disegna() {
        const cima = $('striscia-zone'); cima.innerHTML = striscia(ZONE); cima.setAttribute('aria-label', tt('zone'));
        $('zone').innerHTML = ZONE.map((z, i) => {
            // Primo riquadro grande se i posti sono dispari o se la foto è una sola; senza foto il riquadro è blu, pronto a riceverla
            const vedi = principali(z), senza = z.posti.filter(p => !vedi.includes(p)), grande = vedi.length % 2 === 1 || vedi.filter(haFoto).length === 1, solo = grande && vedi.length % 2 === 0;
            return `<section class="zona" id="${z.id}" aria-labelledby="t-${z.id}"><div class="stretto"><p class="verso">${esc(testo(z, 0))}</p><h2 id="t-${z.id}">${esc(nomeZona(z))}</h2><p class="frase">${esc(testo(z, 1))}</p><p class="dati">${dati(z)}</p>
                <ul class="posti${grande ? ' grande' : ''}" aria-label="${esc(tt('vedi'))}">${vedi.map((p, j) => `<li${solo && j === vedi.length - 1 ? ' class="largo"' : ''}><h3><button type="button" class="posto${haFoto(p) ? '' : ' senza'}" aria-haspopup="dialog" data-z="${i}" data-p="${z.posti.indexOf(p)}">${haFoto(p) ? `<img src="${esc(p.foto[0])}" alt="" ${i || j ? 'loading="lazy"' : ''}>` : ''}<span>${esc(testo(p, 0))}${p.mare ? `<small>${esc(p.mare[L()])}</small>` : ''}</span></button></h3></li>`).join('')}</ul>
                ${senza.length ? `<details class="altri-posti"><summary><span><b>${esc(tt('altri'))}</b>${esc(senza.map(p => testo(p, 0).replace(/\s*\(.*\)/, '')).join(', '))}</span><i class="fa-solid fa-chevron-down" aria-hidden="true"></i></summary><ul class="altri">${senza.map(p => `<li><b>${esc(testo(p, 0))}</b>${esc(testo(p, 1))}</li>`).join('')}</ul></details>` : ''}
                <a class="tasto scegli" href="catalogo.html?giro=${z.id}">${esc(tt('scegli'))} <i class="fa-solid fa-arrow-right" aria-hidden="true"></i></a>
                <nav class="anche" aria-label="${esc(tt('anche'))}"><p>${esc(tt('anche'))}</p><div class="striscia-zone">${striscia(ZONE.filter(x => x !== z))}</div></nav></div></section>`;
        }).join('');
        const c = prezzo('completo'); $('tutti-costo').hidden = !c; $('tutti-costo').textContent = c;
        $('tappe').innerHTML = ZONE.map(z => `<li><img src="${esc(fotoZona(z))}" alt="" loading="lazy">${esc(nomeZona(z))}</li>`).join('');
    }

    function apri(z, p) {
        const s = $('scheda'), nome = testo(p, 0), foto = p.foto || [], n = foto.length;
        const giro = ZONE.flatMap(q => principali(q).map(x => ({ z: q, p: x }))), dopo = giro[(giro.findIndex(x => x.p === p) + 1) % giro.length];
        s.innerHTML = `<button type="button" class="tondo chiudi-s" aria-label="${esc(tt('chiudi'))}"><i class="fa-solid fa-xmark" aria-hidden="true"></i></button>
            ${n ? `<div class="s-foto"><div class="s-nastro">${foto.map((f, i) => `<img src="${esc(f)}" alt="${esc(nome)}${n > 1 ? ', ' + esc(tt('di', { i: i + 1, n })) : ''}">`).join('')}</div>${n > 1 ? `<div class="s-giro"><output aria-live="polite">${esc(tt('di', { i: 1, n }))}</output><button type="button" class="tondo" data-vai="-1" aria-label="${esc(tt('prec'))}"><i class="fa-solid fa-chevron-left" aria-hidden="true"></i></button><button type="button" class="tondo" data-vai="1" aria-label="${esc(tt('succ'))}"><i class="fa-solid fa-chevron-right" aria-hidden="true"></i></button></div>` : ''}</div>` : ''}
            <div class="s-testo${n ? '' : ' nuda'}"><h2 id="s-nome">${esc(nome)}</h2><p>${esc(testo(p, 1))}</p>${p.min ? `<p class="dati">${dati(z)}</p>` : ''}
                <a class="tasto" href="catalogo.html?giro=${z.id}">${esc(tt('scegli'))} <i class="fa-solid fa-arrow-right" aria-hidden="true"></i></a>
                ${p.carta ? `<figure class="s-carta"><div class="carta" role="img" aria-label="${esc(tt('carta'))}"></div><figcaption>${esc(tt('nota'))}</figcaption></figure>` : ''}
                <a class="tasto linea" href="https://wa.me/393484364498?text=${encodeURIComponent(tt('msg', { p: nome }))}" target="_blank" rel="noopener"><i class="fa-brands fa-whatsapp" aria-hidden="true"></i> ${esc(tt('wa'))}</a>
                <button type="button" class="s-dopo"><img src="${esc(haFoto(dopo.p) ? dopo.p.foto[0] : fotoZona(dopo.z))}" alt=""><span>${esc(tt('dopo'))}<b>${esc(testo(dopo.p, 0))}</b></span><i class="fa-solid fa-chevron-right" aria-hidden="true"></i></button></div>`;
        const nastro = s.querySelector('.s-nastro'), pos = () => Math.round(nastro.scrollLeft / nastro.clientWidth);
        if (n > 1) nastro.addEventListener('scroll', () => { const t = tt('di', { i: pos() + 1, n }), o = s.querySelector('output'); if (o.textContent !== t) o.textContent = t; }, { passive: true });
        s.querySelectorAll('[data-vai]').forEach(b => b.addEventListener('click', () => nastro.scrollTo({ left: ((pos() + +b.dataset.vai + n) % n) * nastro.clientWidth, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })));
        s.querySelector('.s-dopo').addEventListener('click', () => { apri(dopo.z, dopo.p); const h = $('s-nome'); h.tabIndex = -1; h.focus({ preventScroll: true }); });
        if (!s.open) s.showModal(); s.scrollTop = 0;
        if (p.carta) Giri.carta(s.querySelector('.carta'), z.id, p.carta);
    }
    $('scheda').addEventListener('click', e => { if (e.target === $('scheda') || e.target.closest('.chiudi-s')) $('scheda').close(); });
    $('zone').addEventListener('click', e => { const b = e.target.closest('[data-p]'); if (b) apri(ZONE[b.dataset.z], ZONE[b.dataset.z].posti[b.dataset.p]); });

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
    disegna(); mira(); document.addEventListener('lingua', disegna); carica();
})();
