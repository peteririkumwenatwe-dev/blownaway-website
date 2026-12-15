// Shared helpers for the website's database (Cloudflare D1, bound as "DB").
export const SCHEMA = `CREATE TABLE IF NOT EXISTS entries (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  type TEXT NOT NULL,
  name TEXT, phone TEXT, area TEXT, building TEXT, service TEXT, day TEXT,
  message TEXT, lang TEXT, page TEXT,
  status TEXT NOT NULL DEFAULT 'new',
  note TEXT
)`;

export async function ready(env) {
  if (!env.DB) return false;
  await env.DB.prepare(SCHEMA).run();
  return true;
}

export const json = (data, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { 'content-type': 'application/json', 'cache-control': 'no-store' },
  });
