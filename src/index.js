// Guest List — Cloudflare Worker
// Serves the app from ./public and keeps your lists in Workers KV,
// behind a single password (the APP_PASSWORD secret).

const MAX_BYTES = 5 * 1024 * 1024; // KV values can be up to 25 MiB; 5 MiB is plenty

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

export default {
  async fetch(req, env) {
    const url = new URL(req.url);

    if (url.pathname === "/api/state") {
      if (!(await passwordOk(req, env))) return json('{"error":"unauthorized"}', 401);

      if (req.method === "GET") {
        return json((await env.GUESTLIST.get("state")) || "{}");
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
        await env.GUESTLIST.put("state", text);
        await env.GUESTLIST.put("backup:" + new Date().toISOString().slice(0, 10), text, {
          expirationTtl: 60 * 60 * 24 * 30, // keep one daily backup for 30 days
        });
        return new Response(null, { status: 204 });
      }

      return json('{"error":"method not allowed"}', 405);
    }

    return env.ASSETS.fetch(req);
  },
};
