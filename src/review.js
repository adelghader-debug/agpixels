/**
 * Answers on a numbered preview: approve / not approved / comment per screen.
 *   GET  /api/review/<board>   every answer
 *   POST /api/review/<board>   { items: [{ id, v?, c? }] }   v: 1 approved, -1 not approved, 0 no answer · c: comment
 * Only for people with the link: the key travels in the X-Review-Key header. This repo is
 * public, so only the SHA-256 of the key is here (the key is long and random).
 * Each board is one Durable Object with its own small database. Nothing is ever thrown
 * away: `now` holds the latest answer per screen, `log` every earlier one.
 */
import { DurableObject } from "cloudflare:workers";

const BOARDS = {
  "ms-busy-fit": "391abe996e6732fa72303910aebf1e26e702de2e50042d7c5e10711e87ea9578",
  "ms-busy-fit-check": "391abe996e6732fa72303910aebf1e26e702de2e50042d7c5e10711e87ea9578",   // for testing the page without touching the real answers
};
const ID = /^(next|coach|site):[A-Za-z0-9_-]{1,80}$/;
const MAX_BODY = 200000, MAX_ITEMS = 300, MAX_COMMENT = 5000, MAX_SCREENS = 5000;
const SAME_EDIT_MS = 2 * 60 * 1000;   // typing on within two minutes stays one line in the log

const reply = (body, status = 200) => new Response(JSON.stringify(body), {
  status,
  headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "private, no-store", "X-Robots-Tag": "noindex, nofollow" },
});

async function keyOk(given, hash) {
  const enc = new TextEncoder();
  const sum = await crypto.subtle.digest("SHA-256", enc.encode(given || ""));
  const hex = [...new Uint8Array(sum)].map((b) => b.toString(16).padStart(2, "0")).join("");
  return crypto.subtle.timingSafeEqual(enc.encode(hex), enc.encode(hash));
}

export async function handleReview(request, env, url) {
  const board = url.pathname.slice("/api/review/".length);
  if (!Object.hasOwn(BOARDS, board)) return reply({ error: "not found" }, 404);
  if (!(await keyOk(request.headers.get("X-Review-Key"), BOARDS[board]))) return reply({ error: "unauthorized" }, 401);
  const stub = env.REVIEW_BOARD.get(env.REVIEW_BOARD.idFromName(board));

  if (request.method === "GET") return reply(await stub.all());
  if (request.method !== "POST") return reply({ error: "method not allowed" }, 405);

  const text = await request.text();
  if (text.length > MAX_BODY) return reply({ error: "too large" }, 413);
  let items;
  try { items = JSON.parse(text).items; } catch (e) { return reply({ error: "invalid" }, 400); }
  if (!Array.isArray(items) || !items.length || items.length > MAX_ITEMS) return reply({ error: "invalid" }, 400);
  const clean = [];
  for (const x of items) {
    if (!x || typeof x.id !== "string" || !ID.test(x.id)) return reply({ error: "invalid" }, 400);
    const one = { id: x.id };
    if (x.v !== undefined) { if (![1, 0, -1].includes(x.v)) return reply({ error: "invalid" }, 400); one.v = x.v; }
    if (x.c !== undefined) { if (typeof x.c !== "string" || x.c.length > MAX_COMMENT) return reply({ error: "invalid" }, 400); one.c = x.c; }
    if (one.v === undefined && one.c === undefined) return reply({ error: "invalid" }, 400);
    clean.push(one);
  }
  const done = await stub.save(clean);
  return done ? reply(done) : reply({ error: "full" }, 507);
}

export class ReviewBoard extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.sql = ctx.storage.sql;
    this.sql.exec("CREATE TABLE IF NOT EXISTS now (id TEXT PRIMARY KEY, v INTEGER NOT NULL, c TEXT NOT NULL, t INTEGER NOT NULL)");
    this.sql.exec("CREATE TABLE IF NOT EXISTS log (n INTEGER PRIMARY KEY AUTOINCREMENT, id TEXT NOT NULL, v INTEGER NOT NULL, c TEXT NOT NULL, t INTEGER NOT NULL)");
    this.sql.exec("CREATE INDEX IF NOT EXISTS log_id ON log (id, n)");
  }

  all() {
    const items = {};
    for (const r of this.sql.exec("SELECT id, v, c, t FROM now")) items[r.id] = { v: r.v, c: r.c, t: r.t };
    return { items };
  }

  save(list) {
    const t = Date.now(), items = {};
    return this.ctx.storage.transactionSync(() => {
      for (const x of list) {
        const was = this.sql.exec("SELECT v, c, t FROM now WHERE id = ?", x.id).toArray()[0];
        if (!was && this.sql.exec("SELECT count(*) AS n FROM now").one().n >= MAX_SCREENS) return null;
        const v = x.v ?? was?.v ?? 0, c = x.c ?? was?.c ?? "";
        if (was && was.v === v && was.c === c) { items[x.id] = was; continue; }
        this.sql.exec("INSERT INTO now (id, v, c, t) VALUES (?, ?, ?, ?) ON CONFLICT (id) DO UPDATE SET v = excluded.v, c = excluded.c, t = excluded.t", x.id, v, c, t);
        const last = this.sql.exec("SELECT n, v, c, t FROM log WHERE id = ? ORDER BY n DESC LIMIT 1", x.id).toArray()[0];
        // Typing on counts as one edit; any other change is a new line, so no text is ever lost.
        if (last && last.v === v && t - last.t < SAME_EDIT_MS && c.startsWith(last.c)) this.sql.exec("UPDATE log SET c = ?, t = ? WHERE n = ?", c, t, last.n);
        else this.sql.exec("INSERT INTO log (id, v, c, t) VALUES (?, ?, ?, ?)", x.id, v, c, t);
        items[x.id] = { v, c, t };
      }
      return { items };
    });
  }
}
