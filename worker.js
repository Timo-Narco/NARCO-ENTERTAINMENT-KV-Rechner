// NARCO ENTERTAINMENT – Cloudflare Worker: liefert die Seite aus und speichert die Kundenliste in KV.
import * as kunden from './functions/api/kunden.js';

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (url.pathname === '/api/kunden') {
      if (request.method === 'GET') return kunden.onRequestGet({ request, env });
      if (request.method === 'POST') return kunden.onRequestPost({ request, env });
      return new Response('Method not allowed', { status: 405 });
    }
    return env.ASSETS.fetch(request);
  },
};
