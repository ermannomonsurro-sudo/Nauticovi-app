// Pagina Destinazioni: tre zone uguali. I posti cambiano foto e testo sul posto, senza aprire altro; "Mappa" apre l'unico pannello, la carta della zona.
// Gestionale: CMS › Destinazioni › "Scheda destinazione". Se il titolo è quello di un posto qui sotto, foto e testo prendono il suo posto;
// se è nuovo, si aggiunge. Il Comune decide la zona: Praia = Isola di Dino, Maratea = Maratea, tutti gli altri = Arco Magno. Con almeno una foto diventa un riquadro, senza resta nell'elenco.
// "Isola di Dino" e "Costa di Maratea" sono zone, non posti: le loro foto fanno da miniatura della zona.
(function () {
    'use strict';
    const URL_DB = 'https://cbvpixcfhmedbapnvfmw.supabase.co/rest/v1/cms_contenuti', CHIAVE = 'sb_publishable_V0B06YxZ1oW6tqg_6yx5og_OgbhxlUo';
    const F = 'https://cbvpixcfhmedbapnvfmw.supabase.co/storage/v1/object/public/cms-media/';
    const T = {
        it: { dati: '{m} minuti dalla banchina', mezza: 'Mezza giornata', intera: 'Giornata intera', prezzo: '{d} da {e}, più carburante', chiudi: 'Chiudi', scegli: 'Scegli la barca', altri: 'Altri posti in zona', corto: '{m} min', vedi: 'Cosa vedere', mappa: 'Mappa', foto: 'Foto: {p}', da: 'da {e}', tocca: 'Tocca un posto per vedere la rotta.', banchina: 'Banchina', zone: 'La rotta: vai a una zona' },
        en: { dati: '{m} minutes from the dock', mezza: 'Half day', intera: 'Full day', prezzo: '{d} from {e}, plus fuel', chiudi: 'Close', scegli: 'Choose your boat', altri: 'Other places nearby', corto: '{m} min', vedi: 'What to see', mappa: 'Map', foto: 'Photos: {p}', da: 'from {e}', tocca: 'Tap a place to see the route.', banchina: 'Dock', zone: 'The route: jump to an area' },
        es: { dati: '{m} minutos desde el muelle', mezza: 'Medio día', intera: 'Día completo', prezzo: '{d} desde {e}, más combustible', chiudi: 'Cerrar', scegli: 'Elige tu barco', altri: 'Otros lugares en la zona', corto: '{m} min', vedi: 'Qué ver', mappa: 'Mapa', foto: 'Fotos: {p}', da: 'desde {e}', tocca: 'Toca un lugar para ver la ruta.', banchina: 'Muelle', zone: 'La ruta: ve a una zona' }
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
        { id: 'maratea', min: 30, k: /^costa di maratea/i, nome: ['Maratea', 'Maratea', 'Maratea'], it: ['Verso nord', 'Una baia dopo l’altra, verso nord. Maschera, acqua limpida e pranzo a bordo.'], en: ['Heading north', 'One bay after another, heading north. Mask on, clear water and lunch on board.'], es: ['Hacia el norte', 'Una bahía tras otra, hacia el norte. Gafas, agua transparente y comida a bordo.'], posti: [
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
    const prezzo = g => { const e = cifra(g); return e && tt('prezzo', { d: tt(Giri.GIRI[g].durata), e }); };

    const haFoto = p => !!(p.foto && p.foto.length);
    const nomeZona = z => z.nome[['it', 'en', 'es'].indexOf(L())];
    const fotoZona = z => (z.foto || (z.posti.find(p => p.foto && p.foto.length) || { foto: [''] }).foto)[0];
    const principali = z => z.posti.filter(p => haFoto(p) || !p.altro).sort((a, b) => haFoto(b) - haFoto(a));
    // Nel riquadro la prima foto diversa da quella grande della zona: la stessa foto due volte di fila non si mette
    const fotoRiquadro = (z, p) => (p.foto || []).find(f => f !== fotoZona(z));

    // Le foto di una zona: la grande, poi una per posto. scelta = posto acceso (-1: si parla della zona)
    const rullo = z => [{ f: fotoZona(z), p: -1 }].concat(principali(z).map((p, j) => ({ f: fotoRiquadro(z, p), p: j })).filter(x => x.f));
    const fermo = matchMedia('(prefers-reduced-motion: reduce)'), DOVE = [.3, .64, 1]; // DOVE: posto delle tre zone sulla barra
    const BARCA = '<svg viewBox="-42 -26 94 52" aria-hidden="true"><path d="M46 0Q22-22-30-19Q-36 0-30 19Q22 22 46 0Z"/></svg>';

    function disegna() {
        $('rotta').setAttribute('aria-label', tt('zone'));
        $('rotta').innerHTML = `<div class="linea-mare" aria-hidden="true"><i class="fa-solid fa-anchor"></i><b></b>${BARCA}</div>${ZONE.map((z, i) => `<a href="#${z.id}" style="--dove:${DOVE[i]}">${esc(nomeZona(z))}<small>${esc(tt('corto', { m: z.min }))}</small></a>`).join('')}`;
        $('zone').innerHTML = ZONE.map((z, i) => { const foto = rullo(z); return `<section class="zona" id="${z.id}" aria-labelledby="t-${z.id}">
                <div class="quadro"><div class="rullo"${foto.length > 1 ? ' tabindex="0"' : ''} role="group" aria-label="${esc(tt('foto', { p: nomeZona(z) }))}">${foto.map((x, j) => `<img src="${esc(x.f)}" alt="${esc(x.p < 0 ? nomeZona(z) : testo(principali(z)[x.p], 0))}" ${i || j ? 'loading="lazy"' : ''}>`).join('')}</div>
                    <div class="titolo-zona"><h2 id="t-${z.id}">${esc(nomeZona(z))}</h2></div>${foto.length > 1 ? `<span class="punti" aria-hidden="true">${foto.map((x, j) => `<i${j ? '' : ' class="qui"'}></i>`).join('')}</span>` : ''}</div>
                <p class="racconto" aria-live="polite">${esc(testo(z, 1))}</p>
                <ul class="soste" aria-label="${esc(tt('vedi'))}">${principali(z).map((p, j) => `<li><button type="button" aria-pressed="false" data-sosta="${j}">${esc(testo(p, 0))}</button></li>`).join('')}</ul>
                <p class="costo">${esc(tt('dati', { m: z.min }))}${prezzo(z.id) ? `<span>${esc(prezzo(z.id))}</span>` : ''}</p>
                <div class="tasti"><a class="tasto" href="catalogo.html?giro=${z.id}">${esc(tt('scegli'))}<span class="solo-voce">: ${esc(nomeZona(z))}</span></a><button type="button" class="tasto linea" aria-haspopup="dialog" data-zona="${i}"><i class="fa-solid fa-map-location-dot" aria-hidden="true"></i> ${esc(tt('mappa'))}<span class="solo-voce">: ${esc(nomeZona(z))}</span></button></div></section>`; }).join('');
        [['c-mezza', 'arcomagno'], ['c-intera', 'completo']].forEach(([id, g]) => { const e = cifra(g); $(id).textContent = e && tt('da', { e }); });
        document.querySelectorAll('.zona').forEach((x, i) => prepara(x, ZONE[i])); naviga();
    }
    // La barchetta sulla barra segue la pagina: ferma all'ancora in cima, alla fine della linea a Maratea
    function naviga() {
        const sez = [...document.querySelectorAll('.zona')], barra = $('rotta'); if (!sez.length) return;
        const cime = [0, ...sez.map(x => x.getBoundingClientRect().top + scrollY)], posti = [0, ...DOVE], y = scrollY; let i = 0; while (i < cime.length - 1 && y >= cime[i + 1]) i++;
        const p = i === cime.length - 1 ? 1 : posti[i] + (posti[i + 1] - posti[i]) * (y - cime[i]) / Math.max(1, cime[i + 1] - cime[i]); barra.style.setProperty('--qui', Math.max(0, p).toFixed(4));
        const ora = cime.filter((c, k) => k && y >= c - innerHeight * .45).length; barra.querySelectorAll('a').forEach((a, k) => { if (k === ora - 1) a.setAttribute('aria-current', 'location'); else a.removeAttribute('aria-current'); });
        barra.classList.toggle('via', sez[sez.length - 1].getBoundingClientRect().bottom < innerHeight * .75);
    }
    let atteso = 0; const poi = () => { if (!atteso) atteso = requestAnimationFrame(() => { atteso = 0; naviga(); }); };
    addEventListener('scroll', poi, { passive: true }); addEventListener('resize', poi);

    // Un tocco su un nome, o una foto fatta scorrere: cambiano insieme foto, nome acceso e testo
    function prepara(sez, z) {
        const r = sez.querySelector('.rullo'), nomi = [...sez.querySelectorAll('.soste button')], lista = sez.querySelector('.soste'), punti = [...sez.querySelectorAll('.punti i')], foto = rullo(z); let scelta = -1, qui = 0, daTocco = 0;
        const accendi = n => { scelta = n; nomi.forEach((b, j) => b.setAttribute('aria-pressed', String(j === n))); sez.querySelector('.racconto').textContent = testo(n < 0 ? z : principali(z)[n], 1); const b = nomi[n]; lista.scrollTo({ left: b ? b.offsetLeft - 20 : 0, behavior: fermo.matches ? 'auto' : 'smooth' }); };
        nomi.forEach((b, j) => b.addEventListener('click', () => { const n = scelta === j ? -1 : j, k = Math.max(0, foto.findIndex(x => x.p === n)); accendi(n); if (k !== qui) { daTocco = Date.now(); r.scrollTo({ left: k * r.clientWidth, behavior: fermo.matches ? 'auto' : 'smooth' }); } }));
        r.addEventListener('scroll', () => { const k = Math.round(r.scrollLeft / (r.clientWidth || 1)); if (k === qui) return; qui = k; punti.forEach((x, j) => x.classList.toggle('qui', j === k)); if (Date.now() - daTocco > 900 && foto[k]) accendi(foto[k].p); }, { passive: true });
    }

    // L'unico pannello: la carta della zona. Toccando un numero o un nome si disegna la rotta
    function apriMappa(z) {
        const s = $('scheda'), vedi = principali(z).map((p, j) => ({ p, n: j + 1 })).filter(x => x.p.carta), altri = z.posti.filter(p => !principali(z).includes(p));
        s.innerHTML = `<button type="button" class="tondo chiudi-s" aria-label="${esc(tt('chiudi'))}"><i class="fa-solid fa-xmark" aria-hidden="true"></i></button><div class="s-testo"><h2 id="s-nome">${esc(nomeZona(z))}</h2><p>${esc(tt('tocca'))}</p><div class="mappa-zona carta"></div>
            <ul class="elenco">${vedi.map(({ p, n }) => `<li><button type="button" aria-pressed="false" data-meta="${n}"><i aria-hidden="true">${n}</i>${esc(testo(p, 0))}</button></li>`).join('')}</ul>${altri.length ? `<p class="altri"><b>${esc(tt('altri'))}:</b> ${esc(altri.map(p => testo(p, 0).replace(/\s*\(.*\)/, '')).join(', '))}.</p>` : ''}
            <a class="tasto" href="catalogo.html?giro=${z.id}">${esc(tt('scegli'))}</a></div>`;
        s.showModal(); s.scrollTop = 0;
        const box = s.querySelector('.mappa-zona'), luogo = p => Giri.POSTI[p.carta];
        Giri.cartaZona(box, vedi.map(({ p, n }) => ({ lat: luogo(p).lat, lng: luogo(p).lng, n, nome: esc(testo(p, 0)), dati: `aria-pressed="false" data-meta="${n}"` })), esc(tt('banchina')));
        s.querySelectorAll('[data-meta]').forEach(b => b.addEventListener('click', () => { s.querySelectorAll('[data-meta]').forEach(x => x.setAttribute('aria-pressed', String(x.dataset.meta === b.dataset.meta))); Giri.versoPosto(box, luogo(vedi.find(x => String(x.n) === b.dataset.meta).p)); }));
    }
    document.addEventListener('click', e => {
        if (e.target === $('scheda') || e.target.closest('.chiudi-s')) return $('scheda').close();
        const m = e.target.closest('[data-zona]'); if (m) apriMappa(ZONE[m.dataset.zona]);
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
    disegna(); mira(); document.addEventListener('lingua', disegna); carica();
})();
