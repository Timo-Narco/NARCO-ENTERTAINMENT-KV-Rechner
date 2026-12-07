// NARCO ENTERTAINMENT – Cloudflare Worker: liefert die Seite aus, speichert Kunden und Angebote in KV.
import * as kunden from './functions/api/kunden.js';
import * as angebote from './functions/api/angebote.js';

const ROUTEN = { '/api/kunden': kunden, '/api/angebote': angebote };

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const r = ROUTEN[url.pathname];
    if (r) {
      if (request.method === 'GET') return r.onRequestGet({ request, env });
      if (request.method === 'POST') return r.onRequestPost({ request, env });
      return new Response('Method not allowed', { status: 405 });
    }
    return env.ASSETS.fetch(request);
  },
};
