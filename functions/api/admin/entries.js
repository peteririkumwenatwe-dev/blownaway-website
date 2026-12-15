// /api/admin/entries — private list for the admin page. Needs the ADMIN_PASSWORD secret.
import { ready, json } from '../../../lib/db.js';

async function allowed(request, env) {
  const pass = env.ADMIN_PASSWORD || '';
  const given = (request.headers.get('authorization') || '').replace(/^Bearer\s+/i, '');
  if (pass.length < 8 || !given) return false;
  const enc = new TextEncoder();
  const [a, b] = await Promise.all([pass, given].map((s) => crypto.subtle.digest('SHA-256', enc.encode(s))));
  const x = new Uint8Array(a), y = new Uint8Array(b);
  let diff = 0;
  for (let i = 0; i < x.length; i++) diff |= x[i] ^ y[i];
  return diff === 0;
}

export async function onRequest({ request, env }) {
  if (!env.ADMIN_PASSWORD) return json({ error: 'ADMIN_PASSWORD is not set in Cloudflare yet' }, 503);
  if (!(await allowed(request, env))) {
    await new Promise((r) => setTimeout(r, 800)); // slow down guessing
    return json({ error: 'Wrong password' }, 401);
  }
  if (!(await ready(env))) return json({ error: 'Database (DB) is not connected in Cloudflare yet' }, 503);

  if (request.method === 'GET') {
    const { results } = await env.DB.prepare('SELECT * FROM entries ORDER BY id DESC LIMIT 1000').all();
    return json({ entries: results });
  }
  if (request.method === 'POST') {
    const d = await request.json().catch(() => ({}));
    const id = Number(d.id);
    if (!id) return json({ error: 'missing id' }, 400);
    if (d.delete) {
      await env.DB.prepare('DELETE FROM entries WHERE id = ?').bind(id).run();
    } else {
      const status = ['new', 'called', 'done'].includes(d.status) ? d.status : 'new';
      const note = typeof d.note === 'string' ? d.note.slice(0, 1000) : '';
      await env.DB.prepare('UPDATE entries SET status = ?, note = ? WHERE id = ?').bind(status, note, id).run();
    }
    return json({ ok: true });
  }
  return json({ error: 'method not allowed' }, 405);
}
