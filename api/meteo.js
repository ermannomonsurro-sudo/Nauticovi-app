// /api/meteo — vento e aria da MET Norway (licenza CC BY 4.0, uso commerciale ammesso), onde e temperatura del mare da Open-Meteo.
// La risposta resta 20 minuti nella cache di Vercel: una sola richiesta alle fonti per tutti i telefoni, niente limiti giornalieri superati.
// Un valore che non arriva è null: chi legge non deve mai inventarlo.
const LAT = 39.8981, LON = 15.7772;

async function leggi(url, headers) {
  const stop = new AbortController(), t = setTimeout(() => stop.abort(), 6000);
  try { const r = await fetch(url, { headers, signal: stop.signal }); return r.ok ? await r.json() : null; } catch (e) { return null; } finally { clearTimeout(t); }
}
const num = v => (v == null || isNaN(v) ? null : Number(v));

export default async function handler(req, res) {
  const [met, mare] = await Promise.all([
    leggi(`https://api.met.no/weatherapi/locationforecast/2.0/compact?lat=${LAT}&lon=${LON}`, { 'User-Agent': 'Nauticovi/1.0 https://nauticoviapp.vercel.app' }),
    leggi(`https://marine-api.open-meteo.com/v1/marine?latitude=${LAT}&longitude=${LON}&current=wave_height,sea_surface_temperature`)
  ]);
  // l'ora della previsione più vicina ad adesso
  const serie = (met && met.properties && met.properties.timeseries) || [];
  const ora = serie.reduce((a, b) => (!a || Math.abs(new Date(b.time) - Date.now()) < Math.abs(new Date(a.time) - Date.now()) ? b : a), null);
  const d = ora && Math.abs(new Date(ora.time) - Date.now()) < 7200000 ? ora.data.instant.details : {};
  const m = (mare && mare.current) || {};
  const ms = num(d.wind_speed), dati = { vento: ms == null ? null : Math.round(ms * 1.94384 * 10) / 10, aria: num(d.air_temperature), onde: num(m.wave_height), acqua: num(m.sea_surface_temperature) };
  const completo = Object.values(dati).every(v => v != null);
  res.setHeader('Cache-Control', completo ? 'public, s-maxage=1200, stale-while-revalidate=600' : 'public, s-maxage=60');
  return res.status(200).json(dati);
}
