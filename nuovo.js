// Sito pubblico, proposta "La costa". Barche, posti e domande arrivano dal CMS (cms_contenuti); carta e rotta da storie.js.
(function () {
    'use strict';
    const URL_DB = 'https://cbvpixcfhmedbapnvfmw.supabase.co', CHIAVE = 'sb_publishable_V0B06YxZ1oW6tqg_6yx5og_OgbhxlUo', TEL = '393484364498', EURO_L = 2.5;
    const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)];
    const esc = v => String(v == null ? '' : v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const wa = t => 'https://wa.me/' + TEL + '?text=' + encodeURIComponent(t), euro = n => Math.round(n).toLocaleString('it-IT') + ' €';
    const FERMO = matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Cosa distingue ogni barca (indicazioni del gestore, 26/12/2026). L'ordine e' quello del consiglio.
    const CARATTERE = [
        { k: /canaia/i, frase: 'Il nostro miglior gommone. Se non sai quale scegliere, parti da questa.', breve: 'Il miglior gommone', maratea: true },
        { k: /coverline/i, frase: 'Il nostro miglior scafo, e quello che porta più persone.', breve: 'Il miglior scafo', maratea: true },
        { k: /lancia/i, frase: 'La più spaziosa e la più economica. Va più piano: ideale se vuoi goderti il mare senza fretta.', breve: 'La più spaziosa, più lenta', lenta: true },
        { k: /bosun/i, frase: 'Un gommone con cui puoi fare tutti i giri.', breve: 'Gommone per tutti i giri' },
        { k: /fiart|brezza/i, frase: 'Uno scafo con cui puoi fare tutti i giri, fino a quattro persone.', breve: 'Scafo per tutti i giri' }
    ];
    const GIORNATE = [
        { id: 'isola', nome: 'L’isola', durata: 'mezza', litri: [4, 7], quanto: 'Mezza giornata', riga: 'Due grotte e il bagno. La prima è a cinque minuti.', posti: ['leone', 'azzurra'] },
        { id: 'arco', nome: 'Isola e Arco Magno', durata: 'mezza', litri: [10, 15], quanto: 'Mezza giornata', riga: 'Le grotte, poi l’arco di roccia di San Nicola Arcella.', posti: ['leone', 'azzurra', 'arco'] },
        { id: 'tutto', nome: 'Fino a Maratea', durata: 'intera', litri: [22, 30], quanto: 'Giornata intera', riga: 'Arco Magno, grotte e l’acqua trasparente di Castrocucco.', posti: ['arco', 'leone', 'azzurra', 'maratea'] }
    ];
    const POSTI = {
        leone: { k: /leone/i, nome: 'Grotta del Leone', cosa: 'Ancori a 200 metri ed entri a nuoto', lat: 39.8724, lng: 15.7799 },
        azzurra: { k: /azzurra/i, nome: 'Grotta Azzurra', cosa: 'Il sole accende il fondo di blu cobalto', lat: 39.8716, lng: 15.7712 },
        arco: { k: /magno/i, nome: 'Arco Magno', cosa: 'Una spiaggetta dietro un arco di roccia', lat: 39.8552, lng: 15.791 },
        maratea: { k: /castrocucco/i, nome: 'Secca di Castrocucco', cosa: 'Maschera e boccaglio, acqua trasparente', lat: 39.9381, lng: 15.7385 }
    };
    const BANCHINA = { lat: 39.8691, lng: 15.7887 };

    async function cms(categorie) {
        const r = await fetch(`${URL_DB}/rest/v1/cms_contenuti?select=*&categoria=in.(${categorie})`, { headers: { apikey: CHIAVE } });
        if (!r.ok) throw new Error('cms ' + r.status); return r.json();
    }
    const persone = b => +((/(\d+)\s*person/i.exec(b.sottotitolo || '') || [])[1] || 5);
    const nome = b => (b.titolo || '').replace(/\s*\d+\s*CV\s*$/i, '').replace(/\s+18'$/, '').toLowerCase().replace(/(^|\s)\S/g, c => c.toUpperCase());
    const cavalli = b => (/(\d+)\s*CV/i.exec(b.titolo || '') || [])[1];
    const metri = b => (/(\d,\d+)\s*m\b/.exec(b.descrizione || '') || [])[1];
    const TIPO = { gommone: 'Gommone', scafo: 'Scafo rigido', lancia: 'Lancia' };
    const prezzo = (b, alta, durata) => +b[`prezzo_${alta ? 'alta' : 'bassa'}_${durata}`] || null;
    function ordina(righe) {
        return righe.filter(b => b.categoria === 'flotta' && !b.ritirata).map(b => { const i = CARATTERE.findIndex(c => c.k.test(b.titolo)); return Object.assign({}, b, { c: CARATTERE[i] || { frase: b.descrizione || '', breve: TIPO[b.tipo_barca] || '' }, o: i < 0 ? 99 : i }); }).sort((a, b) => a.o - b.o);
    }
    const ancora = b => nome(b).toLowerCase().replace(/[^a-z0-9]+/g, '-');

    // ================= CARTA: la rotta si disegna e la barca la percorre
    const rotte = {};
    async function rotta(chiavi) {
        const k = chiavi.join(); if (rotte[k]) return rotte[k];
        const luoghi = chiavi.map((p, i) => ({ id: p, lat: POSTI[p].lat, lng: POSTI[p].lng, t: i + 1 })), c = window.Storie && Storie.carta(BANCHINA, luoghi); if (!c) return null;
        const r = await Storie.rottaStimata(BANCHINA, luoghi).catch(() => null);
        return rotte[k] = { sc: c.sc, punto: c.punto, tappe: chiavi.map(p => c.punto(POSTI[p].lat, POSTI[p].lng)), molo: c.punto(BANCHINA.lat, BANCHINA.lng), via: r ? r.punti.map(x => c.punto(x[0], x[1])) : null };
    }
    const curva = p => { let d = `M${p[0].map(n => n.toFixed(1))}`; for (let i = 1; i < p.length - 1; i++) d += `Q${p[i].map(n => n.toFixed(1))} ${((p[i][0] + p[i + 1][0]) / 2).toFixed(1)} ${((p[i][1] + p[i + 1][1]) / 2).toFixed(1)}`; return d + `L${p[p.length - 1].map(n => n.toFixed(1))}`; };
    // box: elemento; opz.nomi: scrive i posti; opz.fermo: rotta gia' disegnata, la barca si muove con vai(i)
    async function carta(box, chiavi, opz) {
        opz = opz || {}; const giro = box._giro = (box._giro || 0) + 1, r = await rotta(chiavi); if (!r || giro !== box._giro) return null;
        const w = box.clientWidth || 390, h = box.clientHeight || 360, tutti = r.tappe.concat([r.molo]), ys = tutti.map(p => p[1]);
        let vw = 1080, vh = vw * h / w; if (vh > 1920) { vh = 1920; vw = vh * w / h; }
        const y0 = Math.max(0, Math.min(1920 - vh, (Math.min(...ys) + Math.max(...ys)) / 2 - vh / 2 - (opz.nomi ? 24 : 0))), x0 = 1080 - vw > 0 ? Math.min(1080 - vw, Math.max(0, (Math.min(...tutti.map(p => p[0])) + Math.max(...tutti.map(p => p[0]))) / 2 - vw / 2)) : 0;
        const scala = Math.min(1.25, Math.max(.72, vw / w / 2.1));
        box.innerHTML = `<svg viewBox="${x0.toFixed(0)} ${y0.toFixed(0)} ${vw.toFixed(0)} ${vh.toFixed(0)}" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><image href="storie/${r.sc}-m.webp" width="1080" height="1920"/><path class="scia"/><path class="via"/>
            <g class="molo" transform="translate(${r.molo}) scale(${scala})"><circle r="24"/></g>${r.tappe.map((p, i) => `<g class="tappa" transform="translate(${p}) scale(${scala})"><circle r="35"/><text dy="14">${i + 1}</text>${opz.nomi ? `<text class="nome" style="text-anchor:${opz.nomi[i][2]}" x="${opz.nomi[i][0]}" dy="${opz.nomi[i][1]}">${esc(POSTI[chiavi[i]].nome)}</text>` : ''}</g>`).join('')}
            <g class="barca"><g transform="scale(${(scala * 1.15).toFixed(2)})"><path d="M46 0C22-24-30-20-34-18V18C-30 20 22 24 46 0Z" fill="#fff" stroke="#062A4F" stroke-width="6"/><path d="M8-9H-18V9H8Z" fill="#D0341A"/></g></g></svg>`;
        const via = $('.via', box), scia = $('.scia', box), barca = $('.barca', box); if (!r.via) { barca.remove(); return null; }
        const d = curva(r.via); via.setAttribute('d', d); scia.setAttribute('d', d); const L = via.getTotalLength();
        const metti = l => { const a = via.getPointAtLength(Math.max(0, l - 3)), b = via.getPointAtLength(Math.min(L, l + 3)), p = via.getPointAtLength(l); barca.setAttribute('transform', `translate(${p.x} ${p.y}) rotate(${Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI})`); };
        // distanza lungo la rotta di ogni tappa: il punto della linea piu' vicino, in ordine
        const quote = [0]; let da = 0; r.tappe.forEach(t => { let m = 1e9, q = da; for (let l = da; l <= L; l += 6) { const p = via.getPointAtLength(l), e = Math.hypot(p.x - t[0], p.y - t[1]); if (e < m - .5) { m = e; q = l; } } quote.push(q); da = q; });
        let ora = 0, volo = 0;
        const taglia = l => { via.style.strokeDasharray = scia.style.strokeDasharray = `${l} ${L}`; };
        const muovi = (a, ms, scopri) => { cancelAnimationFrame(volo); const da_ = ora, t0 = performance.now(); if (FERMO || !ms) { ora = a; metti(a); taglia(scopri ? Math.max(a, 1) : L); return; } const passo = t => { if (giro !== box._giro) return; const u = Math.min(1, (t - t0) / ms), e = u < .5 ? 2 * u * u : 1 - Math.pow(2 - 2 * u, 2) / 2; ora = da_ + (a - da_) * e; metti(ora); if (scopri) taglia(ora); if (u < 1) volo = requestAnimationFrame(passo); }; volo = requestAnimationFrame(passo); };
        if (opz.fermo) { taglia(1); metti(0); return { vai: i => muovi(quote[i], 1300, true) }; }
        if (FERMO) { taglia(L); metti(quote[1] || 0); } else { taglia(1); metti(0); muovi(L * .999, 5200, true); }
        return { vai: i => muovi(quote[i], 1300, true) };
    }
    function quandoSiVede(el, fn) { if (!('IntersectionObserver' in window)) return fn(); const o = new IntersectionObserver(v => { if (v[0].isIntersecting) { o.disconnect(); fn(); } }, { rootMargin: '120px' }); o.observe(el); }

    // ================= CONTROLLI comuni: periodo, durata, persone (restano tra una pagina e l'altra)
    const S = Object.assign({ n: 2, alta: [6, 7].includes(new Date().getMonth()), durata: 'mezza', giornata: 'arco', barca: null }, (() => { try { return JSON.parse(sessionStorage.getItem('nauticovi_scelta')) || {}; } catch (e) { return {}; } })());
    const ricorda = () => { try { sessionStorage.setItem('nauticovi_scelta', JSON.stringify(S)); } catch (e) {} };
    const leva = (nome_, voci, val) => `<div class="leva" role="group" aria-label="${nome_}">${voci.map(([v, t]) => `<button type="button" data-leva="${v}" aria-pressed="${v === val}">${t}</button>`).join('')}</div>`;
    const contatore = max => `<div class="contatore" role="group" aria-label="Quante persone siete"><button type="button" data-n="-1" aria-label="Una persona in meno" aria-disabled="${S.n <= 1}">−</button><output aria-live="polite">${S.n} ${S.n === 1 ? 'persona' : 'persone'}</output><button type="button" data-n="1" aria-label="Una persona in più" aria-disabled="${S.n >= max}">+</button></div>`;
    function tocca(e, max) {
        const l = e.target.closest('[data-leva]'), n = e.target.closest('[data-n]'); if (!l && !n) return false;
        if (l) { const v = l.dataset.leva; if (v === 'alta' || v === 'bassa') S.alta = v === 'alta'; else S.durata = v; } else S.n = Math.max(1, Math.min(max, S.n + +n.dataset.n));
        ricorda(); return true;
    }
    const PERIODO = [['bassa', 'Giugno o settembre'], ['alta', 'Luglio o agosto']], periodo = () => S.alta ? 'luglio/agosto' : 'giugno/settembre';
    function ridisegna(box, html) { // ridisegna senza perdere il fuoco della tastiera
        const a = document.activeElement, q = a && box.contains(a) ? ['leva', 'n', 'barca', 'giornata'].filter(k => a.dataset[k] != null).map(k => `[data-${k}="${CSS.escape(a.dataset[k])}"]`)[0] : null; box.innerHTML = html; if (q) $(q, box)?.focus({ preventScroll: true });
    }

    // ================= HOME
    async function home() {
        carta($('#carta-apertura'), ['leone', 'azzurra', 'arco'], { nomi: [[-30, -52, 'start'], [50, 78, 'start'], [36, -56, 'end']] });
        const righe = await cms('flotta,destinazioni,index_faq').catch(() => null), box = $('#giornata');
        if (!righe) { box.innerHTML = `<p class="attacco">Non riesco a caricare barche e prezzi. Riprova tra poco o scrivici.</p><a class="boa" style="margin-top:1rem" href="${wa('Ciao! Vorrei informazioni per un noleggio.')}">Scrivici su WhatsApp</a>`; return; }
        const barche = ordina(righe), max = Math.max(...barche.map(persone)), minimo = Math.min(...barche.map(b => prezzo(b, false, 'mezza')).filter(Boolean));
        $('#da').textContent = euro(minimo);
        $('#giornate').innerHTML = GIORNATE.map(g => `<button type="button" class="giornata" data-giornata="${g.id}" aria-pressed="${g.id === S.giornata}"><b class="insegna">${g.nome}</b><span>${g.quanto}</span><small>${g.riga}</small></button>`).join('');
        let mostrata = null;
        const disegna = () => {
            const g = GIORNATE.find(x => x.id === S.giornata) || GIORNATE[1], adatte = barche.filter(b => persone(b) >= S.n && prezzo(b, S.alta, g.durata)).sort((a, b) => g.id === 'tutto' ? !!a.c.lenta - !!b.c.lenta : 0); // a Maratea la lancia arriva, ma e' lenta: in fondo
            $$('#giornate .giornata').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.giornata === g.id)));
            const b = adatte.find(x => x.id === S.barca) || adatte[0], p = b && prezzo(b, S.alta, g.durata), a = g.litri.map(l => l * EURO_L);
            ridisegna(box, `<ol class="tappe">${g.posti.map((k, i) => `<li><i aria-hidden="true">${i + 1}</i><div>${POSTI[k].nome}<span>${POSTI[k].cosa}</span></div></li>`).join('')}</ol>
                <div class="regola"><fieldset><legend>Quando vieni?</legend>${leva('Periodo', PERIODO, S.alta ? 'alta' : 'bassa')}</fieldset><fieldset><legend>Quanti siete? Contate anche i bambini</legend>${contatore(max)}</fieldset></div>
                <p style="font-weight:700">${g.id === 'tutto' && adatte.filter(x => x.c.maratea).length > 1 ? 'Per Maratea ti consigliamo le prime due' : 'Barche adatte, dalla più consigliata'}</p>
                <div class="barche-scelta">${adatte.map(x => `<button type="button" data-barca="${x.id}" aria-pressed="${x === b}"><img src="${esc(x.immagine_url)}" alt="" loading="lazy"><span><b>${esc(nome(x))}</b><span>${esc(x.c.breve)}, fino a ${persone(x)}</span></span><strong>${euro(prezzo(x, S.alta, g.durata))}</strong></button>`).join('')}</div>
                ${b ? `<div class="conto su-fondo" aria-live="polite"><p>${esc(nome(b))}, ${g.quanto.toLowerCase()}, carburante stimato</p><p class="insegna">${euro(p + a[0])}–${euro(p + a[1])}</p><p>${S.n > 1 ? `Sono circa ${euro((p + a[1]) / S.n)} a testa in ${S.n}.` : 'Più siete, meno spendete a testa.'}</p>
                <a class="boa" target="_blank" rel="noopener" href="${wa(`Ciao! Vorrei questa giornata: ${g.nome} (${g.quanto.toLowerCase()}).\nBarca: ${nome(b)}\nPersone: ${S.n}\nPeriodo: ${periodo()}\nData: `)}">Chiedi questa giornata</a>
                <small>Noleggio ${euro(p)} più ${g.litri[0]}–${g.litri[1]} litri a circa 2,50 €. Il carburante si paga al rientro, in base a quello che consumi.</small></div>` : ''}`);
            if (mostrata !== g.id) { mostrata = g.id; const c = $('#carta-giornata'); c.setAttribute('aria-label', `Carta della costa con la rotta: ${g.posti.map(k => POSTI[k].nome).join(', ')}, ritorno in banchina`); quandoSiVede(c, () => carta(c, g.posti)); }
        };
        $('#che-giornata').addEventListener('click', e => { const g = e.target.closest('[data-giornata]'), b = e.target.closest('[data-barca]'); if (g) S.giornata = g.dataset.giornata; else if (b) S.barca = b.dataset.barca; else if (!tocca(e, max)) return; ricorda(); disegna(); });
        disegna();
        $('#scafi').innerHTML = barche.map(b => `<li><a href="nuovo-flotta.html#${ancora(b)}"><b class="insegna">${esc(nome(b))}</b><strong>da ${euro(prezzo(b, false, 'mezza'))}</strong><span>${esc(b.c.breve)}, fino a ${persone(b)} persone</span></a></li>`).join('');
        const foto = k => (righe.find(r => r.categoria === 'destinazioni' && POSTI[k].k.test(r.titolo)) || {}).immagine_url; $$('[data-foto]').forEach(i => { const f = foto(i.dataset.foto); if (f) i.src = f; });
        const f = righe.filter(r => r.categoria === 'index_faq').sort((a, b) => a.created_at < b.created_at ? -1 : 1); if (f.length) $('#domande').innerHTML = f.map(x => `<details><summary>${esc(x.titolo)}</summary><p>${esc(x.descrizione)}</p></details>`).join('');
    }

    // ================= FLOTTA
    async function flotta() {
        const box = $('#barche'), righe = await cms('flotta').catch(() => null);
        if (!righe) { box.innerHTML = '<div class="fascia"><p class="attacco">Non riesco a caricare le barche. Riprova tra poco o scrivici su WhatsApp.</p></div>'; return; }
        const barche = ordina(righe), max = Math.max(...barche.map(persone)), filtro = $('#filtro');
        box.innerHTML = barche.map(b => { const f = [b.immagine_url, b.foto_2, b.foto_3].filter(Boolean); return `<article class="scheda" id="${ancora(b)}" data-id="${b.id}"><div class="foto"><div ${f.length > 1 ? 'tabindex="0" role="group" aria-label="Foto di ' + esc(nome(b)) + ', scorri per vederle"' : ''}>${f.map((u, i) => `<img src="${esc(u)}" alt="${esc(nome(b))}, foto ${i + 1}" ${b === barche[0] && !i ? 'fetchpriority="high"' : 'loading="lazy"'}>`).join('')}</div>${f.length > 1 ? `<small>${f.length} foto, scorri</small>` : ''}</div>
            <div class="dati"><h2>${esc(nome(b))}</h2><p class="no">Porta al massimo ${persone(b)} persone.</p><p class="perche">${esc(b.c.frase)}</p>
            <dl><div><dt>Persone</dt><dd>fino a ${persone(b)}</dd></div>${metri(b) ? `<div><dt>Lunghezza</dt><dd>${metri(b)} m</dd></div>` : `<div><dt>Tipo</dt><dd>${TIPO[b.tipo_barca] || ''}</dd></div>`}<div><dt>Maratea</dt><dd>${b.c.maratea ? 'consigliata' : b.c.lenta ? 'sì, ma va piano' : 'si può fare'}</dd></div></dl>
            <p class="costo"><b class="insegna"></b><span></span></p><a class="boa" target="_blank" rel="noopener"></a></div></article>`; }).join('');
        $('#confronto').innerHTML = barche.map(b => `<tr><th scope="row">${esc(nome(b))}</th><td>${TIPO[b.tipo_barca] || ''}</td><td>${persone(b)}</td><td>${metri(b) ? metri(b) + ' m' : '–'}</td><td>${cavalli(b) || '–'} CV</td><td>${b.c.maratea ? 'Sì, consigliata' : b.c.lenta ? 'Sì, ma va piano' : 'Sì'}</td></tr>`).join('');
        const disegna = () => {
            ridisegna(filtro, contatore(max) + leva('Periodo', [['bassa', 'Giu, set'], ['alta', 'Lug, ago']], S.alta ? 'alta' : 'bassa') + leva('Durata', [['mezza', 'Mezza'], ['intera', 'Intera']], S.durata));
            barche.forEach(b => { const e = $(`[data-id="${b.id}"]`), p = prezzo(b, S.alta, S.durata), d = S.durata === 'mezza' ? 'mezza giornata' : 'giornata intera'; e.classList.toggle('piccola', persone(b) < S.n);
                $('.costo b', e).textContent = p ? euro(p) : 'Chiedi'; $('.costo span', e).textContent = `${d}, ${periodo().replace('/', ' o ')}`; const a = $('.boa', e); a.innerHTML = `Chiedi questa barca<span class="nascosto">: ${esc(nome(b))}</span>`; a.href = wa(`Ciao! Vorrei noleggiare ${nome(b)} (${d}).\nPersone: ${S.n}\nPeriodo: ${periodo()}\nData: `); });
        };
        filtro.addEventListener('click', e => { if (tocca(e, max)) disegna(); }); disegna();
        if (location.hash) $(location.hash)?.scrollIntoView();
    }

    // ================= POSTI
    async function posti() {
        const box = $('.viaggio .carta'), vicino = $('#strato-vicino'), lontano = $('#strato-lontano'), soste = $$('.sosta');
        cms('destinazioni').then(r => $$('[data-foto]').forEach(i => { const x = r.find(y => POSTI[i.dataset.foto].k.test(y.titolo)); if (x && x.immagine_url) i.src = x.immagine_url; })).catch(() => {});
        const A = await carta(vicino, ['leone', 'azzurra', 'arco'], { fermo: true, nomi: [[-30, -52, 'start'], [50, 78, 'start'], [36, -56, 'end']] }), B = await carta(lontano, ['maratea'], { fermo: true, nomi: [[50, 14, 'start']] }); let viva = null;
        const attiva = s => { if (viva === s) return; viva = s; const m = s.dataset.sosta === 'maratea'; vicino.classList.toggle('vivo', !m); lontano.classList.toggle('vivo', m); (m ? B : A)?.vai(m ? 1 : +s.dataset.i); };
        const guarda = () => { const y = innerWidth >= 900 ? innerHeight * .55 : innerHeight * .72; attiva(soste.filter(s => s.getBoundingClientRect().top < y).pop() || soste[0]); };
        addEventListener('scroll', guarda, { passive: true }); guarda();
    }
    document.addEventListener('click', e => { const a = e.target.closest('[data-giro]'); if (a) { S.giornata = a.dataset.giro; ricorda(); } }); // dal posto al costo di quel giro
    const quale = document.body.dataset.pagina; ({ home, flotta, posti })[quale]?.();
    $$('[data-wa]').forEach(a => { a.href = wa(a.dataset.wa); a.target = '_blank'; a.rel = 'noopener'; });
})();
