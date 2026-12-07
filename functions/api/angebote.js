// NARCO ENTERTAINMENT – Angebotsarchiv mit fortlaufender Nummer (Cloudflare KV, Bindung KUNDEN)
// Schlüssel: "angebote-index" (Übersicht), "angebot:<Nr>" (vollständiges Angebot), "zaehler:<JJJJMMTT>" (Tageszähler)

const INDEX = 'angebote-index';
const MAX = 5000;
const STATUS = ['offen', 'angenommen', 'abgelehnt'];

const json = (data, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' },
  });
const txt = (v, n = 120) => String(v == null ? '' : v).slice(0, n);

async function index(env) {
  try {
    const d = await env.KUNDEN.get(INDEX, 'json');
    return Array.isArray(d) ? d : [];
  } catch (e) {
    return [];
  }
}

// Tagesdatum in deutscher Zeit (Europe/Berlin)
function heute() {
  const p = new Intl.DateTimeFormat('de-DE', { timeZone: 'Europe/Berlin', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(new Date());
  const g = (t) => p.find((x) => x.type === t).value;
  return g('year') + g('month') + g('day');
}

async function neueNummer(env, kuerzel) {
  const tag = heute();
  const key = 'zaehler:' + tag;
  const n = (parseInt(await env.KUNDEN.get(key), 10) || 0) + 1;
  await env.KUNDEN.put(key, String(n), { expirationTtl: 60 * 60 * 24 * 3 });
  const k = txt(kuerzel, 3).replace(/[^A-Za-z0-9ÄÖÜäöü]/g, '').toUpperCase() || 'XXX';
  return `KV-${tag}-${String(n).padStart(2, '0')}-${k}`;
}

export async function onRequestGet({ request, env }) {
  if (!env.KUNDEN) return json({ fehler: 'KV-Bindung fehlt' }, 500);
  const nr = new URL(request.url).searchParams.get('nr');
  if (nr) {
    const a = await env.KUNDEN.get('angebot:' + txt(nr, 60), 'json');
    return a ? json(a) : json({ fehler: 'nicht gefunden' }, 404);
  }
  return json(await index(env));
}

export async function onRequestPost({ request, env }) {
  if (!env.KUNDEN) return json({ fehler: 'KV-Bindung fehlt' }, 500);
  let d;
  try {
    const body = await request.text();
    if (body.length > 200000) return json({ fehler: 'zu groß' }, 413);
    d = JSON.parse(body);
  } catch (e) {
    return json({ fehler: 'ungültig' }, 400);
  }
  let liste = await index(env);

  if (d.action === 'delete') {
    const nr = txt(d.nr, 60);
    await env.KUNDEN.delete('angebot:' + nr);
    liste = liste.filter((x) => x.nr !== nr);
    await env.KUNDEN.put(INDEX, JSON.stringify(liste));
    return json({ ok: true, liste });
  }

  if (d.action === 'status') {
    const nr = txt(d.nr, 60);
    const status = STATUS.includes(d.status) ? d.status : 'offen';
    const e = liste.find((x) => x.nr === nr);
    if (!e) return json({ fehler: 'nicht gefunden' }, 404);
    e.status = status;
    const voll = await env.KUNDEN.get('angebot:' + nr, 'json');
    if (voll) await env.KUNDEN.put('angebot:' + nr, JSON.stringify({ ...voll, status }));
    await env.KUNDEN.put(INDEX, JSON.stringify(liste));
    return json({ ok: true, liste });
  }

  if (d.action === 'save') {
    const s = d.state && typeof d.state === 'object' ? d.state : null;
    if (!s) return json({ fehler: 'Angebot fehlt' }, 400);
    let nr = txt(d.nr, 60);
    const vorhanden = nr && liste.some((x) => x.nr === nr);
    if (!vorhanden) {
      if (liste.length >= MAX) return json({ fehler: 'Archiv voll' }, 400);
      nr = await neueNummer(env, d.kuerzel);
    }
    const jetzt = new Date().toISOString();
    const alt = liste.find((x) => x.nr === nr);
    const info = {
      nr,
      kunde: txt(d.kunde),
      mitarbeiter: txt(d.mitarbeiter),
      anlass: txt(d.anlass),
      eventdatum: txt(d.eventdatum, 20),
      summe: Number(d.summe) || 0,
      pn: Math.max(0, Math.min(999, Number(d.pn) || 0)),
      status: alt && alt.status ? alt.status : 'offen',
      res: Array.isArray(d.res)
        ? d.res.slice(0, 50).filter((x) => x && typeof x === 'object' && x.n).map((x) => ({ n: txt(x.n, 80), von: Number(x.von) || 0, bis: Number(x.bis) || 0 }))
        : [],
      erstellt: alt ? alt.erstellt : jetzt,
      geaendert: jetzt,
    };
    await env.KUNDEN.put('angebot:' + nr, JSON.stringify({ ...info, state: s }));
    liste = liste.filter((x) => x.nr !== nr);
    liste.unshift(info);
    await env.KUNDEN.put(INDEX, JSON.stringify(liste));
    return json({ ok: true, nr, liste });
  }
  return json({ fehler: 'unbekannte Aktion' }, 400);
}
