// Dati e scheda delle due prove di Destinazioni. Testi e foto: quelli già sul sito
(function () {
    const F = 'https://cbvpixcfhmedbapnvfmw.supabase.co/storage/v1/object/public/cms-media/', K = 'sb_publishable_V0B06YxZ1oW6tqg_6yx5og_OgbhxlUo';
    const isola = F + 'uploads/1796846840524_nvv0e.jpg', leone = F + 'uploads/1796846845432_f9pgv.jpg', scogli = F + 'uploads/1796846849119_kwifa.jpg', azzurra = F + 'migrazione/4fc83b6a-251f-41c8-9bcf-ed7852cf930d_immagine_url.webp', arco = F + 'migrazione/bf93f552-7880-4757-b961-53df232562c1_immagine_url.jpg', castro = F + 'migrazione/38f14fdf-441f-4fff-8d9e-a1ce965675a3_immagine_url.jpg';
    const NUOTO = ['fa-person-swimming', 'Ancori fuori dalle grotte, a 200 metri, ed entri a nuoto.'], ARCO = ['fa-ban', 'Si guarda dalla barca, ad almeno 200 metri. Vietato passare sotto l’arco, anche a nuoto.'];
    const ZONE = [
        { giro: 'dino', nome: 'Isola di Dino', dove: 'Di fronte a Praia', min: 5, frase: 'In cinque minuti sei davanti alla prima grotta.', schermo: isola, regola: NUOTO, posti: [
            { n: 'Isola di Dino', foto: [isola, leone, scogli], t: 'Due grotte da vedere: l’Azzurra, con la luce blu cobalto, e quella del Leone.' },
            { n: 'Grotta del Leone', min: 1, regola: NUOTO, foto: [leone], t: 'Prende il nome dalla roccia emersa a forma di leone sdraiato. Il fondo di sabbia è ideale per l’ancora: poi nella grotta si va a nuoto.' },
            { n: 'Grotta Azzurra', regola: NUOTO, foto: [azzurra], t: 'La più famosa dell’isola, per i riflessi cobalto del mare. Ancori fuori e la raggiungi a nuoto.' }] },
        { giro: 'arcomagno', nome: 'Arco Magno', dove: 'Verso sud, fino a Scalea', min: 12, frase: 'Dal mare lo vedi intero, con il cielo dentro.', schermo: 'storie/posto-arco.webp', regola: ARCO, posti: [
            { n: 'Arco Magno', foto: [arco], t: 'Un arco di roccia scavato dal mare, che racchiude una spiaggetta.' },
            { n: 'Arco di Enea', t: 'Un altro arco di roccia, vicino all’Arco Magno.' },
            { n: 'Torre Crawford', t: 'La torre di guardia di San Nicola Arcella, legata allo scrittore Francis Marion Crawford.' },
            { n: 'Grotta della Pecora', t: 'All’ingresso una roccia sembra la testa di una pecora.' }] },
        { giro: 'maratea', nome: 'Costa di Maratea', dove: 'Verso nord, fino al porto', min: 30, frase: 'Una giornata intera tra acqua trasparente e pranzo a bordo.', schermo: castro, regola: ['fa-mask-ventilator', 'Porta maschera e boccaglio.'], posti: [
            { n: 'Secca di Castrocucco', foto: [castro], t: 'La prima insenatura della costa di Maratea. Acqua limpida, ricchissima di vita marina.' },
            { n: 'Santo Janni', t: 'Un isolotto che prende il nome da una cappella dedicata a San Giovanni.' },
            { n: 'Spiaggia Nera', t: 'Sabbia scura tra gli scogli, a Cala Jannita. Accanto c’è la Grotta della Sciabella.' },
            { n: 'Illicini', t: 'Una spiaggia di sabbia e ciottoli chiusa nel verde.' },
            { n: 'Spiaggia d’i Vranne', t: 'Ci si arriva solo dal mare.' },
            { n: 'Porto di Maratea', t: 'Il punto più a nord del giro.' }] }
    ];
    ZONE[2].regola[0] = 'fa-fish';
    const $ = i => document.getElementById(i), reg = r => r ? `<p class="regola"><i class="fa-solid ${r[0]}" aria-hidden="true"></i><span>${r[1]}</span></p>` : '';
    let flotta = []; async function caricaFlotta() { try { const r = await fetch(F.split('/storage')[0] + '/rest/v1/cms_contenuti?select=prezzo_bassa_mezza,prezzo_bassa_intera&categoria=eq.flotta&ritirata=eq.false', { headers: { apikey: K } }); if (r.ok) flotta = await r.json(); } catch (e) {} document.querySelectorAll('[data-dati]').forEach(e => { e.textContent = dati(ZONE[e.dataset.dati]); }); }
    const costo = z => { const g = Giri.GIRI[z.giro], p = flotta.map(b => Number(b['prezzo_bassa_' + g.durata])).filter(Boolean); return p.length ? Math.round(Math.min(...p) + Giri.benzina(z.giro)[0]) : 0; };
    const dati = z => `${z.min} minuti di barca${costo(z) ? `, da circa ${costo(z)} €` : ''}`, NOTA = 'Barca più carburante stimato, a giugno e settembre';
    // Scheda: foto, racconto, regola; mappa e altri posti solo se si toccano
    function apri(z, p, vicini) {
        const wa = 'https://wa.me/393484364498?text=' + encodeURIComponent(`Ciao! Vorrei andare a: ${p.n}.\nData: \nPersone: `);
        $('s-dentro').innerHTML = `<button type="button" class="s-x" aria-label="Chiudi"><i class="fa-solid fa-xmark" aria-hidden="true"></i></button>${p.foto ? `<div class="s-foto"${p.foto.length > 1 ? ' tabindex="0"' : ''}>${p.foto.map(f => `<img src="${f}" alt="${p.n}">`).join('')}</div>` : ''}
            <div class="s-testo"${p.foto ? '' : ' style="padding-top:4.75rem"'}><h2 id="s-nome">${p.n}</h2><p>${p.t}</p>${p === z.posti[0] || p.min ? `<p class="numeri">${dati(z)}<small>${NOTA}</small></p>` : ''}${reg(p.regola || (p === z.posti[0] ? z.regola : null))}
            <a class="tasto" href="${wa}" target="_blank" rel="noopener"><i class="fa-brands fa-whatsapp" aria-hidden="true"></i> Voglio andarci</a>
            ${vicini ? `<details><summary>Altri posti da qui <i class="fa-solid fa-chevron-down" aria-hidden="true"></i></summary><ul class="vicini">${z.posti.slice(1).map(x => `<li><b>${x.n}</b>${x.t}</li>`).join('')}</ul></details>` : ''}
            ${p === z.posti[0] || p.regola || p.min ? '<details id="s-mappa"><summary>Vedi la rotta sulla carta <i class="fa-solid fa-chevron-down" aria-hidden="true"></i></summary><div class="carta" style="aspect-ratio:5/4"></div></details>' : ''}</div>`;
        $('s-mappa')?.addEventListener('toggle', e => { const c = e.target.querySelector('.carta'); if (e.target.open && !c.firstChild) Giri.carta(c, z.giro); });
        $('scheda').showModal(); $('scheda').scrollTop = 0;
    }
    $('scheda').addEventListener('click', e => { if (e.target === $('scheda') || e.target.closest('.s-x')) $('scheda').close(); });
    if ($('scene')) $('scene').innerHTML = ZONE.map((z, i) => `<section class="scena" id="${z.giro}"><img src="${z.schermo}" alt="" ${i ? 'loading="lazy"' : ''}${z.giro === 'arcomagno' ? ' style="height:106%;object-position:26% 50%"' : ''}><div class="stretto"><h2>${z.nome}</h2><p>${z.frase}</p><p class="dati" data-dati="${i}">${dati(z)}</p>${z.giro === 'arcomagno' ? reg(z.regola) : ''}<button type="button" class="tasto" data-z="${i}">Scopri<span class="salta">: ${z.nome}</span></button></div></section>`).join('');
    if ($('zone')) $('zone').innerHTML = ZONE.map((z, i) => `<section class="zona" id="${z.giro}"><div class="stretto"><h2>${z.dove}</h2><p class="dati"><span data-dati="${i}">${dati(z)}</span><small>${NOTA}</small></p><div class="posti">${z.posti.map((p, j) => `<button type="button" class="posto-t${p.foto ? ' f' : ''}${j ? '' : ' grande'}${j && j === z.posti.length - 1 && j % 2 ? ' largo' : ''}"${p.foto ? '' : ` style="background-position:${(j * 37) % 100}% ${30 + (j * 23) % 50}%"`} data-z="${i}" data-p="${j}">${p.foto ? `<img src="${p.foto[0]}" alt="" loading="lazy">` : ''}<span>${p.n}</span></button>`).join('')}</div>${z.giro === 'arcomagno' ? reg(z.regola) : ''}</div></section>`).join('');
    caricaFlotta();
    document.addEventListener('click', e => { const b = e.target.closest('[data-z]'); if (!b) return; const z = ZONE[b.dataset.z]; apri(z, z.posti[b.dataset.p || 0], b.dataset.p == null); });
})();
