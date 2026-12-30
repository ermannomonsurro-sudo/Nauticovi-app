// Contatti condivisi delle pagine pubbliche (index, catalogo, destinazioni):
// - messaggi WhatsApp precompilati nella lingua scelta (link con data-wa="generico" | "barca:NOME" | "sup" | "posto:NOME")
// - banchina letta dal CMS (categoria "base": titolo e coordinate) con link "Apri in Maps"
// - orari delle uscite (gli stessi dell'admin: 9–13, 14–18, 9–18)
// Ogni pagina chiama Contatti.aggiorna() quando cambia lingua.
(function () {
    const TEL = '393484364498';
    const SB_URL = 'https://cbvpixcfhmedbapnvfmw.supabase.co';
    const SB_KEY = 'sb_publishable_V0B06YxZ1oW6tqg_6yx5og_OgbhxlUo';
    const T = {
        it: {
            wa_generico: 'Ciao! Vorrei informazioni per un noleggio.\nData: \nPersone: \nMattina, pomeriggio o giornata intera: ',
            wa_barca: 'Ciao! Vorrei informazioni per il noleggio della barca {b}.\nData: \nPersone: \nMattina, pomeriggio o giornata intera: ',
            wa_sup: 'Ciao! Vorrei informazioni sul noleggio del SUP.\nData: \nPer quante ore: ',
            wa_posto: 'Ciao! Vorrei fare il giro: {p}.\nData: \nPersone: ',
            banchina: 'Banchina Nauticovi, Praia a Mare',
            maps: 'Apri in Maps',
            orari: 'Mattina 9–13 · Pomeriggio 14–18 · Giornata intera 9–18', anticipo: 'Arriva almeno 15 minuti prima.',
            privacy: 'Privacy e cookie',
            chiama: 'Chiama 348 436 4498', spiaggia: 'sulla spiaggia', parcheggio: 'Parcheggio di fronte al lido Paradise Beach', arrivo: 'Come arrivare'
        },
        en: {
            wa_generico: 'Hi! I would like information about a rental.\nDate: \nPeople: \nMorning, afternoon or full day: ',
            wa_barca: 'Hi! I would like information about renting the boat {b}.\nDate: \nPeople: \nMorning, afternoon or full day: ',
            wa_sup: 'Hi! I would like information about renting a SUP.\nDate: \nHow many hours: ',
            wa_posto: 'Hi! I would like to do this trip: {p}.\nDate: \nPeople: ',
            banchina: 'Nauticovi dock, Praia a Mare',
            maps: 'Open in Maps',
            orari: 'Morning 9am–1pm · Afternoon 2pm–6pm · Full day 9am–6pm', anticipo: 'Please arrive at least 15 minutes early.',
            privacy: 'Privacy and cookies',
            chiama: 'Call +39 348 436 4498', spiaggia: 'on the beach', parcheggio: 'Car park opposite the Paradise Beach club', arrivo: 'How to get here'
        },
        es: {
            wa_generico: '¡Hola! Quisiera información sobre un alquiler.\nFecha: \nPersonas: \nMañana, tarde o día completo: ',
            wa_barca: '¡Hola! Quisiera información sobre el alquiler del barco {b}.\nFecha: \nPersonas: \nMañana, tarde o día completo: ',
            wa_sup: '¡Hola! Quisiera información sobre el alquiler de SUP.\nFecha: \nCuántas horas: ',
            wa_posto: '¡Hola! Quisiera hacer esta excursión: {p}.\nFecha: \nPersonas: ',
            banchina: 'Muelle Nauticovi, Praia a Mare',
            maps: 'Abrir en Maps',
            orari: 'Mañana 9–13 · Tarde 14–18 · Día completo 9–18', anticipo: 'Llega al menos 15 minutos antes.',
            privacy: 'Privacidad y cookies',
            chiama: 'Llama al +39 348 436 4498', spiaggia: 'en la playa', parcheggio: 'Aparcamiento frente al balneario Paradise Beach', arrivo: 'Cómo llegar'
        }
    };
    const lingua = () => { try { return localStorage.getItem('nauticovi_lang') || 'it'; } catch (e) { return 'it'; } };
    const t = k => (T[lingua()] || T.it)[k] || T.it[k];
    const esc = v => String(v == null ? '' : v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

    function linkWA(tipo, valore) {
        const m = tipo === 'barca' ? t('wa_barca').replace('{b}', valore)
            : tipo === 'sup' ? t('wa_sup')
            : tipo === 'posto' ? t('wa_posto').replace('{p}', valore)
            : t('wa_generico');
        return `https://wa.me/${TEL}?text=${encodeURIComponent(m)}`;
    }
    function aggiornaWA(root) {
        (root || document).querySelectorAll('a[data-wa]').forEach(a => {
            const [tipo, ...resto] = a.getAttribute('data-wa').split(':');
            a.href = linkWA(tipo, resto.join(':'));
        });
    }

    // Banchina: coordinate dal CMS (si aggiornano da sole quando il gestore le cambia); valori di riserva se il CMS non risponde
    let banchina = { lat: 39.8691, lon: 15.7887, nome: null, tr: {} };
    function disegnaBanchina() {
        const nome = (banchina.tr[lingua()] && banchina.tr[lingua()].titolo) || banchina.nome || t('banchina');
        const maps = `https://www.google.com/maps/search/?api=1&query=${banchina.lat},${banchina.lon}`;
        document.querySelectorAll('[data-blocco-banchina]').forEach(el => {
            el.innerHTML = `<ul class="blocco-banchina space-y-2 text-[16px] leading-snug">
                <li class="flex gap-2.5 items-start"><i class="fa-solid fa-location-dot mt-1 w-4 text-center" aria-hidden="true"></i><span><b>${esc(nome)}</b>, ${esc(t('spiaggia'))} · <a href="${maps}" target="_blank" rel="noopener" class="underline underline-offset-4 font-bold inline-flex items-center min-h-[44px]">${esc(t('maps'))}</a></span></li>${/dove-siamo/.test(location.pathname) ? '' : `
                <li class="flex gap-2.5 items-start"><i class="fa-solid fa-square-parking mt-1 w-4 text-center" aria-hidden="true"></i><span>${esc(t('parcheggio'))} · <a href="dove-siamo.html" class="underline underline-offset-4 font-bold inline-flex items-center min-h-[44px]">${esc(t('arrivo'))}</a></span></li>`}
                <li class="flex gap-2.5 items-start"><i class="fa-regular fa-clock mt-1 w-4 text-center" aria-hidden="true"></i><span>${esc(t('orari'))}${/dove-siamo/.test(location.pathname) ? '' : '. ' + esc(t('anticipo'))}</span></li>
            </ul>`;
        });
        document.querySelectorAll('a[data-maps]').forEach(el => { el.href = maps; });
        document.querySelectorAll('[data-orari-uscite]').forEach(el => { el.textContent = t('orari'); });
        document.querySelectorAll('[data-chiama]').forEach(el => { el.textContent = t('chiama'); });
        document.querySelectorAll('[data-link-privacy]').forEach(el => { el.textContent = t('privacy'); });
    }
    async function caricaBanchina() {
        try {
            const r = await fetch(`${SB_URL}/rest/v1/cms_contenuti?select=titolo,latitudine,longitudine,traduzioni&categoria=in.(base,banchina)&order=created_at.asc&limit=1`, { headers: { apikey: SB_KEY } });
            const d = await r.json();
            if (Array.isArray(d) && d[0] && d[0].latitudine != null && d[0].longitudine != null) {
                banchina = { lat: Number(d[0].latitudine), lon: Number(d[0].longitudine), nome: d[0].titolo, tr: d[0].traduzioni || {} };
            }
        } catch (e) { /* restano le coordinate di riserva */ }
        disegnaBanchina();
    }

    window.Contatti = {
        t, linkWA, aggiornaWA,
        aggiorna() { aggiornaWA(); disegnaBanchina(); }
    };
    const avvia = () => { aggiornaWA(); disegnaBanchina(); caricaBanchina(); };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', avvia); else avvia();
})();
