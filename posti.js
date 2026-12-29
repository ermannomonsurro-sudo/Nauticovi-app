// Pagina Destinazioni: si scorre in giù, una zona dopo l'altra (Isola di Dino, Arco Magno, Maratea). Ogni zona ha una sola foto grande: sotto ci sono i suoi posti da toccare, e foto, nome e testo cambiano insieme. "Vedi sulla mappa" porta alla carta col posto già scelto, "Foto" riporta indietro.
// Le rotte non stanno accanto ai posti: c'è una sola carta, quella del navigatore (carta-navigatore.js), con i posti principali da toccare. Vale se quei posti hanno una riga con le coordinate in CMS › destinazioni; gli altri stanno solo nel navigatore. In fondo "Tutti e tre in un giorno", con l'unico prezzo (giornata intera, barca più economica) e l'unico "Scegli la barca".
// Gestionale: CMS › Destinazioni › "Scheda destinazione". Se il titolo è quello di un posto qui sotto, foto e testo prendono il suo posto; se è nuovo, si aggiunge.
// Il Comune decide la zona: Praia = Isola di Dino, Maratea = Maratea, tutti gli altri = Arco Magno. Un posto compare con la sua scheda solo quando ha una foto.
// "Isola di Dino" e "Costa di Maratea" sono zone, non posti: le loro foto (le prime sono la miniatura in apertura) stanno grandi in testa alla zona. Per la zona Arco Magno il titolo è "Zona Arco Magno". Più di 3 foto: una seconda scheda con lo stesso titolo.
(function () {
    'use strict';
    const URL_DB = 'https://cbvpixcfhmedbapnvfmw.supabase.co/rest/v1/cms_contenuti', CHIAVE = 'sb_publishable_V0B06YxZ1oW6tqg_6yx5og_OgbhxlUo';
    const F = 'https://cbvpixcfhmedbapnvfmw.supabase.co/storage/v1/object/public/cms-media/';
    const T = {
        it: { foto: 'Posti: {p}', fotoZona: 'Foto: {p}', zone: 'Dove si va', scorri: 'Scorri', mappa: 'Vedi sulla mappa', prima: 'Foto precedente', dopo: 'Foto successiva', costo: 'Giornata intera da {e}, più carburante', alta: '{e} a luglio e agosto', bassa: '{e} negli altri mesi', minuti: '{m} min in barca', via: 'A {m} minuti dalla banchina.' },
        en: { foto: 'Places: {p}', fotoZona: 'Photos: {p}', zone: 'Where to go', scorri: 'Scroll down', mappa: 'See it on the map', prima: 'Previous photo', dopo: 'Next photo', costo: 'Full day from {e}, plus fuel', alta: '{e} in July and August', bassa: '{e} in other months', minuti: '{m} min by boat', via: '{m} minutes from the dock.' },
        es: { foto: 'Lugares: {p}', fotoZona: 'Fotos: {p}', zone: 'Adónde ir', scorri: 'Desliza', mappa: 'Ver en el mapa', prima: 'Foto anterior', dopo: 'Foto siguiente', costo: 'Día completo desde {e}, más combustible', alta: '{e} en julio y agosto', bassa: '{e} en los demás meses', minuti: '{m} min en barco', via: 'A {m} minutos del muelle.' }
    };
    // k: come si riconosce nel gestionale. min e rotta solo dove sono certi
    const DRONE = 'sito/isola-dino.webp'; // dal video col drone (29/12/2026): prima foto dell'Isola di Dino, seguono quelle del gestionale
    const ZONE = [
        { id: 'dino', min: 5, k: /^isola di dino/i, foto: [DRONE, F + 'uploads/1796846840524_nvv0e.jpg'], nome: ['Isola di Dino', 'Dino Island', 'Isla de Dino'], it: ['Di fronte a Praia', 'Dalla spiaggia la guardi. In barca le giri intorno ed entri nelle grotte a nuoto.'], en: ['Right in front of Praia', 'From the beach you look at it. By boat you go around it and swim into its caves.'], es: ['Enfrente de Praia', 'Desde la playa la miras. En barco la rodeas y entras a nado en sus cuevas.'], posti: [
            { k: /azzurra/i, carta: 'azzurra', mare: { it: 'Dentro, il mare è blu cobalto', en: 'Inside, the sea is cobalt blue', es: 'Dentro, el mar es azul cobalto' }, rotta: 1, foto: [F + 'migrazione/4fc83b6a-251f-41c8-9bcf-ed7852cf930d_immagine_url.webp'], it: ['Grotta Azzurra', 'La più famosa dell’isola, per i riflessi cobalto del mare.'], en: ['Blue Grotto', 'The most famous cave on the island, for the cobalt reflections of the sea.'], es: ['Gruta Azul', 'La más famosa de la isla, por los reflejos cobalto del mar.'] },
            { k: /leone/i, carta: 'leone', mare: { it: 'Cerca il leone nella roccia', en: 'Spot the lion in the rock', es: 'Busca el león en la roca' }, min: 1, rotta: 1, foto: [F + 'uploads/1796846759887_yv3cl.jpg'], it: ['Grotta del Leone', 'Prende il nome dalla roccia a forma di leone sdraiato.'], en: ['Lion’s Cave', 'Named after the rock shaped like a lying lion.'], es: ['Gruta del León', 'Debe su nombre a la roca con forma de león tumbado.'] },
            { k: /cascat/i, carta: 'cascate', mare: { it: 'Dentro senti l’acqua che scorre', en: 'Inside you hear running water', es: 'Dentro se oye correr el agua' }, it: ['Grotta delle Cascate', 'Prende il nome dal suono dell’acqua che si sente all’interno.'], en: ['Waterfall Cave', 'Named after the sound of water you hear inside.'], es: ['Gruta de las Cascadas', 'Debe su nombre al sonido del agua que se oye dentro.'] }] },
        { id: 'arcomagno', min: 12, k: /^(costa|zona) (di |dell['’])?arco magno/i, nome: ['Arco Magno', 'Arco Magno', 'Arco Magno'], it: ['Verso sud, fino a Scalea', 'Un arco di roccia scavato dal mare. Dalla barca lo vedi intero, con il cielo dentro.'], en: ['Heading south, to Scalea', 'A rock arch carved by the sea. From the boat you see all of it, with the sky inside.'], es: ['Hacia el sur, hasta Scalea', 'Un arco de roca excavado por el mar. Desde el barco lo ves entero, con el cielo dentro.'], posti: [
            { k: /arco magno/i, carta: 'arco', mare: { it: 'Dalla barca lo vedi intero', en: 'From the boat you see all of it', es: 'Desde el barco lo ves entero' }, min: 1, rotta: 1, foto: [F + 'migrazione/bf93f552-7880-4757-b961-53df232562c1_immagine_url.jpg'], it: ['Arco Magno', 'Un arco di roccia scavato dal mare. Dalla barca lo vedi intero, con il cielo dentro.'], en: ['Arco Magno', 'A rock arch carved by the sea. From the boat you see all of it, with the sky inside.'], es: ['Arco Magno', 'Un arco de roca excavado por el mar. Desde el barco lo ves entero, con el cielo dentro.'] },
            { k: /crawford/i, altro: 1, it: ['Torre Crawford', 'La torre di guardia di San Nicola Arcella, legata allo scrittore Francis Marion Crawford.'], en: ['Crawford Tower', 'The watchtower of San Nicola Arcella, linked to the writer Francis Marion Crawford.'], es: ['Torre Crawford', 'La torre de vigilancia de San Nicola Arcella, ligada al escritor Francis Marion Crawford.'] },
            { k: /pecora/i, altro: 1, it: ['Grotta della Pecora', 'All’ingresso una roccia sembra la testa di una pecora.'], en: ['Grotta della Pecora (Sheep’s Cave)', 'A rock at the entrance looks like a sheep’s head.'], es: ['Grotta della Pecora (Cueva de la Oveja)', 'En la entrada, una roca parece la cabeza de una oveja.'] }] },
        { id: 'maratea', min: 30, k: /^costa di maratea/i, nome: ['Maratea', 'Maratea', 'Maratea'], it: ['Verso nord', 'Una baia dopo l’altra, con la maschera e il pranzo a bordo.'], en: ['Heading north', 'One bay after another, with your mask and lunch on board.'], es: ['Hacia el norte', 'Una bahía tras otra, con las gafas y la comida a bordo.'], posti: [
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
    const mini = u => u === DRONE ? 'sito/isola-dino-mini.webp' : /^https:\/\/cbvpixcfhmedbapnvfmw\.supabase\.co\//.test(u) ? '/_vercel/image?w=256&q=75&url=' + encodeURIComponent(u) : u;
    const haFoto = p => !!(p.foto && p.foto.length);
    const nomeZona = z => z.nome[['it', 'en', 'es'].indexOf(L())];
    const fotoZona = z => (z.foto || (z.posti.find(p => p.foto && p.foto.length) || { foto: [''] }).foto)[0];
    const principali = z => z.posti.filter(p => haFoto(p) || !p.altro).sort((a, b) => haFoto(b) - haFoto(a));
    const ORDINE = ['leone', 'azzurra', 'cascate', 'arco', 'castrocucco', 'janni', 'vranne'], posto = p => (ORDINE.indexOf(p.carta) + 99) % 99; // come si incontrano partendo dalla banchina; i nuovi in fondo
    const DOPPIA = '1796846845432_f9pgv.jpg'; // nella scheda "Isola di Dino" è lo stesso scatto della Grotta del Leone: si vede solo lì
    const APERTURA = '1796846849119_kwifa.jpg'; // la foto della testata (destinazioni.html): non si ripete nella sua zona
    // Una riga per posto: il testo del gestionale se c'è, altrimenti la frase corta
    const riga = p => !p.scritto && p.mare ? p.mare[L()] : testo(p, 1);
    // Foto della zona: quelle caricate per lei (anche con più schede dallo stesso titolo), o quelle del posto con lo stesso nome (Arco Magno), o la prima di un suo posto
    const omonimo = z => z.posti.find(p => p.it[0] === z.nome[0]), fotiZona = z => { const f = z.foto && z.foto.length ? (z.foto.length > 1 ? z.foto.filter(u => !u.endsWith(APERTURA)) : z.foto) : omonimo(z) && haFoto(omonimo(z)) ? omonimo(z).foto : [fotoZona(z)].filter(Boolean); return f; };
    // I posti: una scheda ciascuno, se hanno una foto che non è già quella della zona
    const conFoto = z => principali(z).filter(p => p !== omonimo(z) && haFoto(p) && p.foto.some(f => !fotiZona(z).includes(f))).sort((a, b) => posto(a) - posto(b));
    const una = (u, nome, k) => `<img src="${esc(u)}" alt="${esc(nome)}${k ? ', ' + (k + 1) : ''}" loading="lazy">`;
    // Sulla carta solo i posti che il navigatore ha davvero (CMS › destinazioni); rotta: 1 = quelli che c'erano già, se manca la rete
    const suCarta = p => !!(p.carta && window.CartaNavigatore?.ha(p.carta) && (p.nav === undefined ? p.rotta : p.nav));
    function disegna() {
        document.querySelector('[data-scorri]').setAttribute('aria-label', tt('scorri'));
        const nav = $('striscia-zone'); nav.setAttribute('aria-label', tt('zone'));
        nav.innerHTML = ZONE.map(z => `<a href="#${z.id}"><img src="${esc(mini(fotoZona(z)))}" alt=""><b>${esc(nomeZona(z))}</b>${esc(tt('minuti', { m: z.min }))}</a>`).join('');
        $('zone').innerHTML = ZONE.map(z => {
            const nome = nomeZona(z), posti = conFoto(z), piu = posti.length > 0;
            // Voci: la zona (la foto grande) e i suoi posti, da toccare. Ritoccando il posto acceso si torna alla zona. Arco Magno non ha posti: solo le sue foto da scorrere
            const voci = [{ nome, foto: fotiZona(z), testo: `<b>${esc(tt('via', { m: z.min }))}</b> ${esc(testo(z, 1))}`, carta: (z.posti.find(suCarta) || {}).carta }].concat(posti.map(p => ({ nome: testo(p, 0), foto: p.foto, testo: esc(riga(p)), carta: suCarta(p) ? p.carta : '' })));
            const scatti = voci.flatMap((v, k) => v.foto.map((u, n) => ({ u, k, n, nome: v.nome }))), tante = scatti.length > 1;
            const tocca = voci.slice(1).map((v, k) => ({ u: v.foto[0], a: scatti.findIndex(s => s.k === k + 1), nome: v.nome }));
            return `<section class="zona" id="${z.id}" aria-labelledby="t-${z.id}"><div class="palco"><div class="cop${tante ? ' piu' : ''}"><div class="rullo"${tante ? ` tabindex="0" role="group" aria-label="${esc(tt('fotoZona', { p: nome }))}"` : ''}>${scatti.map(s => `<div class="scatto" data-k="${s.k}">${una(s.u, s.nome, s.n)}</div>`).join('')}</div>
                <div class="nomi"><h2 id="t-${z.id}">${esc(nome)}</h2>${piu ? `<div class="sotto"><div>${voci.map((v, k) => k ? `<h3 class="cambia" data-k="${k}">${esc(v.nome)}</h3>` : '').join('')}</div></div>` : ''}</div>
                ${tante ? `<div class="punti" aria-hidden="true">${scatti.map((s, n) => `<i${n ? '' : ' class="qui"'}></i>`).join('')}</div><button type="button" class="freccia prima" data-passo="-1" aria-label="${esc(tt('prima'))}" hidden><i class="fa-solid fa-chevron-left" aria-hidden="true"></i></button><button type="button" class="freccia dopo" data-passo="1" aria-label="${esc(tt('dopo'))}"><i class="fa-solid fa-chevron-right" aria-hidden="true"></i></button>` : ''}</div>
                <div class="stretto scelta">${piu ? `<ul class="${tocca.length < 4 ? 'tre' : ''}" style="--n:${Math.min(4, tocca.length)}" aria-label="${esc(tt('foto', { p: nome }))}">${tocca.map(v => `<li><button type="button" data-a="${v.a}" aria-pressed="false"><img src="${esc(mini(v.u))}" alt="" loading="lazy"><span>${esc(v.nome)}</span></button></li>`).join('')}</ul>` : ''}
                <div class="detto" aria-live="polite">${voci.map((v, k) => `<div class="cambia${k ? '' : ' qui'}" data-k="${k}" data-carta="${esc(v.carta || '')}"><p class="perche">${v.testo}</p>${v.carta ? `<button type="button" class="va"><i class="fa-solid fa-location-dot" aria-hidden="true"></i>${esc(tt('mappa'))}</button>` : ''}</div>`).join('')}</div></div></div></section>`;
        }).join('');
        // Sulla carta del navigatore: nome, minuti dove sono certi, e perché andarci
        window.CartaNavigatore?.($('carta-nav'), ZONE.flatMap(z => z.posti.filter(suCarta).map(p => ({ id: p.carta, nome: testo(p, 0).replace(/ \(.*\)$/, ''), foto: haFoto(p), frase: (p.min ? tt('minuti', { m: z.min }) + '. ' : '') + p.mare[L()] + '.' }))));
        misuraTutte();
        $('tappe').innerHTML = ZONE.map(z => `<li><img src="${esc(mini(fotoZona(z)))}" alt="" loading="lazy">${esc(nomeZona(z))}</li>`).join('');
        const minimo = alta => Math.min(...flotta.map(b => Giri.prezzo(b, alta, Giri.GIRI.completo.durata)).filter(Boolean)), eu = v => L() === 'en' ? '€' + v : v + '\u00a0€', e = minimo(Giri.alta), q = minimo(!Giri.alta); $('costo').hidden = !isFinite(e);
        if (isFinite(e)) $('costo').innerHTML = esc(tt('costo', { e: eu(e) })) + (isFinite(q) && q !== e ? `<span>${esc(tt(Giri.alta ? 'bassa' : 'alta', { e: eu(q) }))}</span>` : '');
    }
    // Dai tre riquadri (e dalla freccetta) si scende scorrendo, non con un salto: si vede che la pagina continua. Più è lontana la zona, più dura (al massimo 1,8 s). Un tocco o la rotella lo ferma
    function scendi(el) {
        const da = scrollY, metri = el.getBoundingClientRect().top, durata = Math.min(1800, 800 + Math.abs(metri) * .25), t0 = performance.now(); let via = true;
        const ferma = () => { via = false; ['wheel', 'touchstart', 'keydown'].forEach(x => removeEventListener(x, ferma)); }; ['wheel', 'touchstart', 'keydown'].forEach(x => addEventListener(x, ferma, { passive: true }));
        const passo = ora => { if (!via) return; const t = Math.min(1, Math.max(0, (ora - t0) / durata)), k = t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; scrollTo({ top: da + (t < 1 ? metri * k : el.getBoundingClientRect().top + scrollY - da), behavior: 'instant' }); if (t < 1) requestAnimationFrame(passo); else ferma(); };
        requestAnimationFrame(passo);
    }
    $('testata').addEventListener('click', e => {
        const a = e.target.closest('a[href^="#"]'), el = a && $(a.getAttribute('href').slice(1)); if (!el || e.ctrlKey || e.metaKey || e.shiftKey || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        e.preventDefault(); history.pushState(null, '', a.getAttribute('href')); el.tabIndex = -1; el.style.outline = 'none'; el.focus({ preventScroll: true }); scendi(el);
    });
    const dolce = () => matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth';
    // Al telefono lo spazio sotto la foto segue il testo in vista: se è corto, la zona dopo sale. Sul computer testo e foto sono affiancati e l'altezza resta ferma
    const misura = zona => { const d = zona.querySelector('.detto'), q = d.querySelector('.qui'); d.style.height = innerWidth < 768 && q ? q.offsetHeight + 'px' : ''; }, misuraTutte = () => document.querySelectorAll('.zona').forEach(misura);
    addEventListener('resize', misuraTutte); if (document.fonts && document.fonts.ready) document.fonts.ready.then(misuraTutte);
    // La foto in vista comanda: trattini, nome, testo e posto acceso la seguono
    function segui(zona, n) {
        const s = zona.querySelectorAll('.scatto')[n]; if (!s || zona.dataset.n === String(n)) return; zona.dataset.n = n;
        zona.querySelectorAll('.punti i').forEach((x, j) => x.classList.toggle('qui', j === n)); zona.querySelectorAll('.cambia').forEach(x => x.classList.toggle('qui', x.dataset.k === s.dataset.k));
        zona.classList.toggle('dentro', s.dataset.k !== '0'); misura(zona);
        const b = [...zona.querySelectorAll('[data-a]')], q = b.filter(x => +x.dataset.a <= n).pop(); b.forEach(x => x.setAttribute('aria-pressed', x === q));
        const f = zona.querySelectorAll('.freccia'); if (f[0]) { f[0].hidden = !n; f[1].hidden = n === zona.querySelectorAll('.scatto').length - 1; }
    }
    const inVista = r => Math.round(r.scrollLeft / r.clientWidth), porta = (zona, n, modo) => { const r = zona.querySelector('.rullo'); r.scrollTo({ left: n * r.clientWidth, behavior: modo || dolce() }); };
    document.addEventListener('scroll', e => { const r = e.target; if (r.classList && r.classList.contains('rullo')) segui(r.closest('.zona'), inVista(r)); }, { capture: true, passive: true }); // lo scroll non risale: si ascolta in cattura
    $('zone').addEventListener('click', e => {
        const b = e.target.closest('button'), zona = b && b.closest('.zona'); if (!b) return;
        if (b.dataset.a) porta(zona, b.getAttribute('aria-pressed') === 'true' ? 0 : +b.dataset.a); else if (b.dataset.passo) porta(zona, inVista(zona.querySelector('.rullo')) + +b.dataset.passo);
        else { window.CartaNavigatore?.scegli(zona.querySelector('.detto .qui').dataset.carta); $('carta-nav').scrollIntoView({ behavior: dolce() }); }
    });
    // Dalla carta alle foto dello stesso posto
    document.addEventListener('carta-foto', e => { const t = document.querySelector(`.detto [data-carta="${e.detail}"]:not([data-k="0"])`) || document.querySelector(`.detto [data-carta="${e.detail}"]`); if (!t) return; const zona = t.closest('.zona'), s = [...zona.querySelectorAll('.scatto')].findIndex(x => x.dataset.k === t.dataset.k); porta(zona, s, 'instant'); zona.scrollIntoView({ behavior: dolce() }); });
    // Dal gestionale: "destinazioni" (portale) dà solo una foto a chi non l'ha; "guida_destinazione" comanda su foto e testo
    function unisci(righe) {
        const foto = r => [r.immagine_url, r.foto_2, r.foto_3].filter(u => /^https:/.test(u || '') && !u.endsWith(DOPPIA) && !/images\.unsplash\.com/.test(u)), tutti = ZONE.flatMap(z => z.posti), viste = new Set();
        tutti.forEach(p => { p.nav = false; });
        righe.filter(r => r.categoria === 'destinazioni').forEach(r => { const p = tutti.find(x => x.k && x.k.test(r.titolo || '')), f = foto(r); if (p) p.nav = true; if (p && f.length && !(p.foto && p.foto.length > 1)) p.foto = f; });
        righe.filter(r => r.categoria === 'guida_destinazione').forEach(r => {
            const titolo = solo(r.titolo), comune = titolo + ' ' + (r.sottotitolo || ''), f = foto(r); if (!titolo) return;
            const zona = ZONE.find(z => z.k && z.k.test(titolo)); if (zona) { if (f.length) zona.foto = (viste.has(zona) ? zona.foto : zona.id === 'dino' ? [DRONE] : []).concat(f); viste.add(zona); return; }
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
            const righe = await r.json(); flotta = righe.filter(x => x.categoria === 'flotta' && !x.ritirata); unisci(righe); window.provaFoto?.(ZONE); disegna(); mira();
        } catch (e) { /* senza rete restano i posti scritti qui */ }
    }
    // Arrivando da un indirizzo come #maratea si va alla zona, a meno che il visitatore abbia già cominciato a scorrere
    const mira = () => { if (!mosso && location.hash.length > 1) $(location.hash.slice(1))?.scrollIntoView({ behavior: 'instant' }); };
    let mosso = false; for (const ev of ['touchmove', 'wheel', 'keydown']) addEventListener(ev, () => mosso = true, { once: true, passive: true });
    window.provaFoto?.(ZONE); disegna(); mira(); document.fonts?.ready.then(mira); document.addEventListener('lingua', disegna); carica();
})();
