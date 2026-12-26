// Paesi di residenza per il check-in dei clienti stranieri (checkin.html e admin.html).
// Nel database e su Fatture in Cloud va il codice ISO a 2 lettere; i nomi li traduce il browser.
(function () {
    const PRIMI = 'DE FR GB CH AT ES NL BE PL US'.split(' ');
    const TUTTI = 'AD AE AF AG AI AL AM AO AR AT AU AW AZ BA BB BD BE BF BG BH BI BJ BM BN BO BR BS BT BW BY BZ CA CD CF CG CH CI CL CM CN CO CR CU CV CW CY CZ DE DJ DK DM DO DZ EC EE EG ER ES ET FI FJ FM FO FR GA GB GD GE GH GI GL GM GN GQ GR GT GW GY HK HN HR HT HU ID IE IL IN IQ IR IS JM JO JP KE KG KH KI KM KN KP KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MG MH MK ML MM MN MO MR MS MT MU MV MW MX MY MZ NA NE NG NI NL NO NP NR NZ OM PA PE PG PH PK PL PS PT PW PY QA RO RS RU RW SA SB SC SD SE SG SI SK SL SM SN SO SR SS ST SV SY SZ TD TG TH TJ TL TM TN TO TR TT TV TW TZ UA UG US UY UZ VA VC VE VG VN VU WS XK YE ZA ZM ZW'.split(' ');
    const nomi = {};
    function nome(codice, lingua) {
        const l = lingua || 'it';
        try { return (nomi[l] = nomi[l] || new Intl.DisplayNames([l], { type: 'region' })).of(codice) || codice; } catch (e) { return codice; }
    }
    // Voci del menu: prima i paesi più frequenti, poi tutti in ordine alfabetico
    function opzioni(lingua, scelto, vuoto) {
        const v = c => `<option value="${c}">${nome(c, lingua)}</option>`;
        const resto = TUTTI.filter(c => !PRIMI.includes(c)).sort((a, b) => nome(a, lingua).localeCompare(nome(b, lingua), lingua));
        const html = `<option value="">${vuoto}</option>` + PRIMI.map(v).join('') + '<option disabled>──────────</option>' + resto.map(v).join('');
        return scelto ? html.replace(`value="${scelto}"`, `value="${scelto}" selected`) : html;
    }
    window.Paesi = { nome, opzioni };
})();
