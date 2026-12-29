// Pagina Destinazioni: si scorre in giù, una zona dopo l'altra (Isola di Dino, Arco Magno, Maratea); i posti di ogni zona si sfogliano di lato, con tutte le loro foto.
// Le rotte non stanno accanto ai posti: c'è una sola carta, quella del navigatore (carta-navigatore.js), con tutti i posti da toccare. La frase "Sono tutti sul navigatore" vale se ogni posto qui sotto ha una riga con le coordinate in CMS › destinazioni. In fondo "Tutti e tre in un giorno", con l'unico prezzo (giornata intera, barca più economica) e l'unico "Scegli la barca".
// Gestionale: CMS › Destinazioni › "Scheda destinazione". Se il titolo è quello di un posto qui sotto, foto e testo prendono il suo posto; se è nuovo, si aggiunge.
// Il Comune decide la zona: Praia = Isola di Dino, Maratea = Maratea, tutti gli altri = Arco Magno. Senza foto un posto sta nell'elenco "Da vedere anche", con una riga che dice perché.
// "Isola di Dino" e "Costa di Maratea" sono zone, non posti: le loro foto (le prime sono la miniatura in apertura) stanno grandi in testa alla zona. Per la zona Arco Magno il titolo è "Zona Arco Magno". Più di 3 foto: una seconda scheda con lo stesso titolo.
(function () {
    'use strict';
    const URL_DB = 'https://cbvpixcfhmedbapnvfmw.supabase.co/rest/v1/cms_contenuti', CHIAVE = 'sb_publishable_V0B06YxZ1oW6tqg_6yx5og_OgbhxlUo';
    const F = 'https://cbvpixcfhmedbapnvfmw.supabase.co/storage/v1/object/public/cms-media/';
    const T = {
        it: { anche: 'Da vedere anche', cosa: 'Cosa vedere', foto: 'Posti: {p}', fotoZona: 'Foto: {p}', zone: 'Dove si va', costo: 'Giornata intera da {e}, più carburante', minuti: '{m} min in barca', via: 'A {m} minuti dalla banchina.' },
        en: { anche: 'Also worth seeing', cosa: 'What to see', foto: 'Places: {p}', fotoZona: 'Photos: {p}', zone: 'Where to go', costo: 'Full day from {e}, plus fuel', minuti: '{m} min by boat', via: '{m} minutes from the dock.' },
        es: { anche: 'También para ver', cosa: 'Qué ver', foto: 'Lugares: {p}', fotoZona: 'Fotos: {p}', zone: 'Adónde ir', costo: 'Día completo desde {e}, más combustible', minuti: '{m} min en barco', via: 'A {m} minutos del muelle.' }
    };
    // k: come si riconosce nel gestionale. min e rotta solo dove sono certi
    const ZONE = [
        { id: 'dino', min: 5, k: /^isola di dino/i, foto: [F + 'uploads/1796846840524_nvv0e.jpg'], nome: ['Isola di Dino', 'Dino Island', 'Isla de Dino'], it: ['Di fronte a Praia', 'Dalla spiaggia la guardi. In barca le giri intorno ed entri nelle grotte a nuoto.'], en: ['Right in front of Praia', 'From the beach you look at it. By boat you go around it and swim into its caves.'], es: ['Enfrente de Praia', 'Desde la playa la miras. En barco la rodeas y entras a nado en sus cuevas.'], posti: [
            { k: /azzurra/i, carta: 'azzurra', mare: { it: 'Dentro, il mare è blu cobalto', en: 'Inside, the sea is cobalt blue', es: 'Dentro, el mar es azul cobalto' }, rotta: 1, foto: [F + 'migrazione/4fc83b6a-251f-41c8-9bcf-ed7852cf930d_immagine_url.webp'], it: ['Grotta Azzurra', 'La più famosa dell’isola, per i riflessi cobalto del mare.'], en: ['Blue Grotto', 'The most famous cave on the island, for the cobalt reflections of the sea.'], es: ['Gruta Azul', 'La más famosa de la isla, por los reflejos cobalto del mar.'] },
            { k: /leone/i, carta: 'leone', mare: { it: 'Cerca il leone nella roccia', en: 'Spot the lion in the rock', es: 'Busca el león en la roca' }, min: 1, rotta: 1, foto: [F + 'uploads/1796846759887_yv3cl.jpg'], it: ['Grotta del Leone', 'Prende il nome dalla roccia a forma di leone sdraiato.'], en: ['Lion’s Cave', 'Named after the rock shaped like a lying lion.'], es: ['Gruta del León', 'Debe su nombre a la roca con forma de león tumbado.'] },
            { k: /cascat/i, carta: 'cascate', mare: { it: 'Dentro senti l’acqua che scorre', en: 'Inside you hear running water', es: 'Dentro se oye correr el agua' }, it: ['Grotta delle Cascate', 'Prende il nome dal suono dell’acqua che si sente all’interno.'], en: ['Waterfall Cave', 'Named after the sound of water you hear inside.'], es: ['Gruta de las Cascadas', 'Debe su nombre al sonido del agua que se oye dentro.'] },
            { k: /sardin/i, carta: 'sardine', mare: { it: 'Sull’altro versante dell’isola', en: 'On the other side of the island', es: 'Al otro lado de la isla' }, it: ['Baia delle Sardine', 'Una baia sull’altro versante dell’isola, quello che dalla spiaggia non si vede.'], en: ['Sardine Bay', 'A bay on the other side of the island, the one you cannot see from the beach.'], es: ['Bahía de las Sardinas', 'Una bahía al otro lado de la isla, el que no se ve desde la playa.'] }] },
        { id: 'arcomagno', min: 12, k: /^(costa|zona) (di |dell['’])?arco magno/i, nome: ['Arco Magno', 'Arco Magno', 'Arco Magno'], it: ['Verso sud, fino a Scalea', 'Due archi di roccia scavati dal mare, uno accanto all’altro. Dalla barca li vedi interi.'], en: ['Heading south, to Scalea', 'Two rock arches carved by the sea, side by side. From the boat you see all of both.'], es: ['Hacia el sur, hasta Scalea', 'Dos arcos de roca excavados por el mar, uno junto al otro. Desde el barco los ves enteros.'], posti: [
            { k: /arco magno/i, carta: 'arco', mare: { it: 'Dalla barca lo vedi intero', en: 'From the boat you see all of it', es: 'Desde el barco lo ves entero' }, min: 1, rotta: 1, foto: [F + 'migrazione/bf93f552-7880-4757-b961-53df232562c1_immagine_url.jpg'], it: ['Arco Magno', 'Un arco di roccia scavato dal mare. Dalla barca lo vedi intero, con il cielo dentro.'], en: ['Arco Magno', 'A rock arch carved by the sea. From the boat you see all of it, with the sky inside.'], es: ['Arco Magno', 'Un arco de roca excavado por el mar. Desde el barco lo ves entero, con el cielo dentro.'] },
            { k: /enea/i, carta: 'enea', mare: { it: 'Attaccato all’Arco Magno', en: 'Right next to Arco Magno', es: 'Pegado al Arco Magno' }, it: ['Arco di Enea', 'Un altro arco di roccia, attaccato all’Arco Magno.'], en: ['Aeneas’ Arch', 'Another rock arch, right next to Arco Magno.'], es: ['Arco de Eneas', 'Otro arco de roca, pegado al Arco Magno.'] },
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
    // Miniatura leggera fatta da Vercel (come in catalogo.html)
    const mini = u => /^https:\/\/cbvpixcfhmedbapnvfmw\.supabase\.co\//.test(u) ? '/_vercel/image?w=256&q=75&url=' + encodeURIComponent(u) : u;
    const haFoto = p => !!(p.foto && p.foto.length);
    const nomeZona = z => z.nome[['it', 'en', 'es'].indexOf(L())];
    const fotoZona = z => (z.foto || (z.posti.find(p => p.foto && p.foto.length) || { foto: [''] }).foto)[0];
    const principali = z => z.posti.filter(p => haFoto(p) || !p.altro).sort((a, b) => haFoto(b) - haFoto(a));
    const ORDINE = ['leone', 'azzurra', 'cascate', 'sardine', 'arco', 'enea', 'castrocucco', 'janni', 'vranne'], posto = p => (ORDINE.indexOf(p.carta) + 99) % 99; // come si incontrano partendo dalla banchina; i nuovi in fondo
    const APERTURA = '1796846849119_kwifa.jpg'; // la foto della testata (destinazioni.html): non si ripete nella sua zona
    // Le foto vecchie (cartella migrazione/) sono piccole: a tutto schermo sgranano, quindi la zona resta più bassa finché non se ne carica una nuova
    const piccola = u => /\/migrazione\//.test(u);
    // Una riga per posto: il testo del gestionale se c'è, altrimenti la frase corta
    const riga = p => !p.scritto && p.mare ? p.mare[L()] : testo(p, 1);
    // Foto della zona: quelle caricate per lei (anche con più schede dallo stesso titolo), o quelle del posto con lo stesso nome (Arco Magno), o la prima di un suo posto
    const omonimo = z => z.posti.find(p => p.it[0] === z.nome[0]), fotiZona = z => { const f = z.foto && z.foto.length ? (z.foto.length > 1 ? z.foto.filter(u => !u.endsWith(APERTURA)) : z.foto) : omonimo(z) && haFoto(omonimo(z)) ? omonimo(z).foto : [fotoZona(z)].filter(Boolean); return f; };
    // I posti: una scheda ciascuno, se hanno una foto che non è già quella della zona
    const conFoto = z => principali(z).filter(p => p !== omonimo(z) && haFoto(p) && p.foto.some(f => !fotiZona(z).includes(f))).sort((a, b) => posto(a) - posto(b));
    const una = (u, nome, k) => `<img src="${esc(u)}" alt="${esc(nome)}${k ? ', ' + (k + 1) : ''}" loading="lazy">`;
    const quadro = (foto, nome) => { const f = foto.slice(0, 3); return `<div class="quadro f${f.length}">${f.map((u, k) => una(u, nome, k)).join('')}</div>`; };
    function disegna() {
        const nav = $('striscia-zone'); nav.setAttribute('aria-label', tt('zone'));
        nav.innerHTML = ZONE.map(z => `<a href="#${z.id}"><img src="${esc(mini(fotoZona(z)))}" alt=""><b>${esc(nomeZona(z))}</b>${esc(tt('minuti', { m: z.min }))}</a>`).join('');
        $('zone').innerHTML = ZONE.map(z => {
            const nome = nomeZona(z), foto = fotiZona(z), posti = conFoto(z), senza = principali(z).filter(p => p !== omonimo(z) && !posti.some(x => x.it === p.it)), piu = posti.length > 1, gruppo = k => ` tabindex="0" role="group" aria-label="${esc(tt(k, { p: nome }))}"`;
            return `<section class="zona" id="${z.id}" aria-labelledby="t-${z.id}"><div class="cop${foto.length > 1 ? ' piu' : ''}${piccola(foto[0]) ? ' bassa' : ''}"><div class="rullo"${foto.length > 1 ? gruppo('fotoZona') : ''}>${foto.map((u, k) => una(u, nome, k)).join('')}</div><h2 id="t-${z.id}" class="stretto">${esc(nome)}</h2>${foto.length > 1 ? `<div class="punti" aria-hidden="true">${foto.map((u, k) => `<i${k ? '' : ' class="qui"'}></i>`).join('')}</div>` : ''}</div>
                <div class="stretto"><p class="perche"><b>${esc(tt('via', { m: z.min }))}</b> ${esc(testo(z, 1))}</p></div>
                ${posti.length ? `<div class="fila${posti.length > 3 ? ' tante' : ''}"${piu ? gruppo('foto') : ''}>${posti.map(p => `<article class="posto"><div class="foto nome">${quadro(p.foto, testo(p, 0))}<h3>${esc(testo(p, 0))}</h3></div><p>${esc(riga(p))}</p></article>`).join('')}</div>` : ''}
                ${senza.length ? `<div class="stretto anche"><h3>${esc(tt(posti.length || omonimo(z) ? 'anche' : 'cosa'))}</h3><ul>${senza.map(p => `<li><b>${esc(testo(p, 0))}</b>${esc(riga(p))}</li>`).join('')}</ul></div>` : ''}</section>`;
        }).join('');
        // Sulla carta del navigatore: nome, minuti dove sono certi, e perché andarci
        window.CartaNavigatore?.($('carta-nav'), ZONE.flatMap(z => z.posti.filter(p => p.carta).map(p => ({ id: p.carta, nome: testo(p, 0).replace(/ \(.*\)$/, ''), frase: (p.min ? tt('minuti', { m: z.min }) + '. ' : '') + p.mare[L()] + '.' }))));
        $('tappe').innerHTML = ZONE.map(z => `<li><img src="${esc(mini(fotoZona(z)))}" alt="" loading="lazy">${esc(nomeZona(z))}</li>`).join('');
        const p = flotta.map(b => Giri.prezzo(b, Giri.alta, Giri.GIRI.completo.durata)).filter(Boolean), e = Math.min(...p); $('costo').hidden = !p.length; if (p.length) $('costo').textContent = tt('costo', { e: L() === 'en' ? '€' + e : e + '\u00a0€' });
    }
    // I trattini seguono la foto in vista (lo scroll non risale: si ascolta in cattura)
    document.addEventListener('scroll', e => { const r = e.target; if (!r.classList || !r.classList.contains('rullo')) return; const k = Math.round(r.scrollLeft / r.clientWidth); r.parentNode.querySelectorAll('.punti i').forEach((x, j) => x.classList.toggle('qui', j === k)); }, { capture: true, passive: true });

    // Dal gestionale: "destinazioni" (portale) dà solo una foto a chi non l'ha; "guida_destinazione" comanda su foto e testo
    function unisci(righe) {
        const foto = r => [r.immagine_url, r.foto_2, r.foto_3].filter(u => /^https:/.test(u || '') && !/images\.unsplash\.com/.test(u)), tutti = ZONE.flatMap(z => z.posti), viste = new Set();
        righe.filter(r => r.categoria === 'destinazioni').forEach(r => { const p = tutti.find(x => x.k && x.k.test(r.titolo || '')), f = foto(r); if (p && f.length && !(p.foto && p.foto.length > 1)) p.foto = f; });
        righe.filter(r => r.categoria === 'guida_destinazione').forEach(r => {
            const titolo = solo(r.titolo), comune = titolo + ' ' + (r.sottotitolo || ''), f = foto(r); if (!titolo) return;
            const zona = ZONE.find(z => z.k && z.k.test(titolo)); if (zona) { if (f.length) zona.foto = (viste.has(zona) ? zona.foto : []).concat(f); viste.add(zona); return; }
            let p = tutti.find(x => x.k && x.k.test(titolo));
            if (!p) { p = { altro: 1 }; (/maratea/i.test(comune) ? ZONE[2] : /praia|dino/i.test(comune) ? ZONE[0] : ZONE[1]).posti.push(p); tutti.push(p); }
            if (f.length) p.foto = f;
            if (/arco magno/i.test(titolo)) return; // il testo del gestionale cita la Grotta della Pecora, che qui ha la sua voce
            const tr = r.traduzioni || {}, d = solo(r.descrizione), v = l => [solo(tr[l] && tr[l].titolo) || (p[l] || [])[0] || titolo, solo(tr[l] && tr[l].descrizione) || (p[l] || [])[1] || d];
            p.en = v('en'); p.es = v('es'); p.it = [titolo, d || (p.it || [])[1] || '']; p.scritto = !!d;
        });
    }
    async function carica() {
        try {
            const r = await fetch(URL_DB + '?select=*&categoria=in.(guida_destinazione,destinazioni,flotta)&order=ordine.asc,created_at.asc', { headers: { apikey: CHIAVE } }); if (!r.ok) return;
            const righe = await r.json(); flotta = righe.filter(x => x.categoria === 'flotta' && !x.ritirata); unisci(righe); disegna(); mira();
        } catch (e) { /* senza rete restano i posti scritti qui */ }
    }
    // Arrivando da un indirizzo come #maratea si va alla zona, a meno che il visitatore abbia già cominciato a scorrere
    const mira = () => { if (!mosso && location.hash.length > 1) $(location.hash.slice(1))?.scrollIntoView({ behavior: 'instant' }); };
    let mosso = false; for (const ev of ['touchmove', 'wheel', 'keydown']) addEventListener(ev, () => mosso = true, { once: true, passive: true });
    disegna(); mira(); document.fonts?.ready.then(mira); document.addEventListener('lingua', disegna); carica();
})();
