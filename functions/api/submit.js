// POST /api/submit — saves a booking, question or newsletter signup from the website forms.
import { ready, json } from '../../lib/db.js';

const TYPES = ['booking', 'question', 'newsletter', 'check'];
const FIELDS = ['name', 'phone', 'area', 'building', 'service', 'day', 'message', 'lang', 'page'];
const clip = (v, n) => (typeof v === 'string' ? v.trim().slice(0, n) : '');

export async function onRequestPost({ request, env }) {
  let d;
  try {
    const text = await request.text();
    if (text.length > 5000) return json({ ok: false }, 413);
    d = JSON.parse(text);
  } catch {
    return json({ ok: false }, 400);
  }
  if (!TYPES.includes(d.type)) return json({ ok: false }, 400);
  const v = {};
  for (const f of FIELDS) v[f] = clip(d[f], f === 'message' ? 2000 : 200);
  if (!v.name && !v.phone && !v.message) return json({ ok: false }, 400);
  if (!(await ready(env))) return json({ ok: false, error: 'database not connected' }, 503);
  await env.DB.prepare(
    'INSERT INTO entries (type,name,phone,area,building,service,day,message,lang,page) VALUES (?,?,?,?,?,?,?,?,?,?)'
  ).bind(d.type, ...FIELDS.map((f) => v[f])).run();
  return json({ ok: true });
}
