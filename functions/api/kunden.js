// NARCO ENTERTAINMENT – gemeinsame Kundenliste (Cloudflare Pages Function + KV)
// Benötigt eine KV-Bindung mit dem Variablennamen KUNDEN.

const KEY = 'kunden';
const MAX = 1000;

const json = (data, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' },
  });

const txt = (v, n = 200) => String(v == null ? '' : v).slice(0, n);
const num = (v, d, max = 100) => {
  const n = Number(v);
  return v === '' || v == null || isNaN(n) ? d : Math.min(max, Math.max(0, n));
};

async function lesen(env) {
  try {
    const d = await env.KUNDEN.get(KEY, 'json');
    return Array.isArray(d) ? d : [];
  } catch (e) {
    return [];
  }
}

function sauber(d) {
  const sp = {};
  if (d.sp && typeof d.sp === 'object') {
    Object.keys(d.sp).slice(0, 50).forEach((k) => {
      const v = Number(d.sp[k]);
      if (v > 0 && v < 1e12) sp[txt(k, 80)] = v;
    });
  }
  return {
    id: txt(d.id, 40),
    name: txt(d.name, 80).trim(),
    kontakt: txt(d.kontakt, 80),
    telefon: txt(d.telefon, 40),
    rabatt: num(d.rabatt, 0),
    planung: num(d.planung, 10),
    anzahlung: num(d.anzahlung, 50),
    sp,
    notiz: txt(d.notiz, 300),
    geaendert: new Date().toISOString(),
  };
}

export async function onRequestGet({ env }) {
  if (!env.KUNDEN) return json({ fehler: 'KV-Bindung KUNDEN fehlt' }, 500);
  return json(await lesen(env));
}

export async function onRequestPost({ request, env }) {
  if (!env.KUNDEN) return json({ fehler: 'KV-Bindung KUNDEN fehlt' }, 500);
  let d;
  try {
    const body = await request.text();
    if (body.length > 20000) return json({ fehler: 'zu groß' }, 413);
    d = JSON.parse(body);
  } catch (e) {
    return json({ fehler: 'ungültig' }, 400);
  }
  let liste = await lesen(env);
  const id = txt(d.id, 40);
  if (d.action === 'delete') {
    liste = liste.filter((k) => k.id !== id);
  } else if (d.action === 'save') {
    const k = sauber(d);
    if (!k.id || !k.name) return json({ fehler: 'Name fehlt' }, 400);
    const i = liste.findIndex((x) => x.id === k.id);
    if (i >= 0) liste[i] = k;
    else {
      if (liste.length >= MAX) return json({ fehler: 'Liste voll' }, 400);
      liste.push(k);
    }
  } else {
    return json({ fehler: 'unbekannte Aktion' }, 400);
  }
  await env.KUNDEN.put(KEY, JSON.stringify(liste));
  return json(liste);
}
