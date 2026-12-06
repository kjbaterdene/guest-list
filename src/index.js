// Guest List — Cloudflare Worker
// Serves the app from ./public and keeps your lists in a Cloudflare D1 database,
// behind a single password (the APP_PASSWORD secret).
//
// Data lives in two small tables:
//   state   — one row with everything (people, invites, templates, settings) as JSON
//   backups — one copy per day, kept for 30 days
// Data from the older Workers KV storage (binding GUESTLIST) is copied in automatically
// the first time the database is empty.

const MAX_BYTES = 1_900_000; // a D1 row can hold up to 2 MB

async function passwordOk(req, env) {
  const expected = env.APP_PASSWORD;
  if (!expected) return false;
  const got = (req.headers.get("authorization") || "").replace(/^Bearer /, "");
  const enc = new TextEncoder();
  const a = enc.encode(got);
  const b = enc.encode(expected);
  if (a.byteLength !== b.byteLength) return false;
  return crypto.subtle.timingSafeEqual(a, b);
}

const json = (body, status = 200) =>
  new Response(body, {
    status,
    headers: { "content-type": "application/json", "cache-control": "no-store" },
  });

let ready = false;
async function setup(db) {
  if (ready) return;
  await db.batch([
    db.prepare("CREATE TABLE IF NOT EXISTS state (id INTEGER PRIMARY KEY CHECK (id = 1), json TEXT NOT NULL, updated_at INTEGER NOT NULL)"),
    db.prepare("CREATE TABLE IF NOT EXISTS backups (day TEXT PRIMARY KEY, json TEXT NOT NULL)"),
  ]);
  ready = true;
}

async function readState(env) {
  const row = await env.DB.prepare("SELECT json FROM state WHERE id = 1").first();
  if (row) return row.json;
  // First run on D1: bring over the data saved in Workers KV, if there is any.
  const old = env.GUESTLIST ? await env.GUESTLIST.get("state") : null;
  if (old) {
    await env.DB.prepare("INSERT OR IGNORE INTO state (id, json, updated_at) VALUES (1, ?, ?)").bind(old, Date.now()).run();
    return old;
  }
  return null;
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url);

    if (url.pathname === "/api/state") {
      if (!(await passwordOk(req, env))) return json('{"error":"unauthorized"}', 401);
      await setup(env.DB);

      if (req.method === "GET") {
        return json((await readState(env)) || "{}");
      }

      if (req.method === "PUT") {
        const text = await req.text();
        if (text.length > MAX_BYTES) return json('{"error":"too large"}', 413);
        let data;
        try {
          data = JSON.parse(text);
        } catch {
          return json('{"error":"bad json"}', 400);
        }
        if (!data || !Array.isArray(data.people) || !Array.isArray(data.events)) {
          return json('{"error":"bad shape"}', 400);
        }
        if ((await readState(env)) === text) return new Response(null, { status: 204 });

        const today = new Date().toISOString().slice(0, 10);
        const [, backup] = await env.DB.batch([
          env.DB.prepare(
            "INSERT INTO state (id, json, updated_at) VALUES (1, ?1, ?2) ON CONFLICT(id) DO UPDATE SET json = ?1, updated_at = ?2"
          ).bind(text, Date.now()),
          // One backup per day (the first save of the day).
          env.DB.prepare("INSERT OR IGNORE INTO backups (day, json) VALUES (?, ?)").bind(today, text),
        ]);
        if (backup.meta.changes) {
          // A new day started: drop backups older than 30 days.
          const cutoff = new Date(Date.now() - 30 * 864e5).toISOString().slice(0, 10);
          await env.DB.prepare("DELETE FROM backups WHERE day < ?").bind(cutoff).run();
        }
        return new Response(null, { status: 204 });
      }

      return json('{"error":"method not allowed"}', 405);
    }

    return env.ASSETS.fetch(req);
  },
};
