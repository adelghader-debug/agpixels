/**
 * AGPixels Worker
 * - Handles POST /api/contact: receives the contact form, sends two emails via Resend
 * - Handles /api/review/*: answers on a numbered client preview (see review.js)
 * - All other paths: serves the static site from the assets binding
 */

import { handleReview } from "./review.js";
export { ReviewBoard } from "./review.js";

const FROM_EMAIL = "AGPixels <noreply@agpixels.ca>";          // verified Resend sender — full SPF/DKIM/DMARC on agpixels.ca
const TO_EMAIL   = "adel.ghader@gmail.com";                    // submission notifications go here
const REPLY_TO   = "info@agpixels.ca";                        // confirmation email's reply-to
const SITE_URL   = "https://agpixels.ca";

// Anti-spam: origin gate. Direct-API spam bots usually omit / spoof Origin.
const ALLOWED_ORIGINS = new Set([
  "https://agpixels.ca",
  "https://www.agpixels.ca",
]);
const ALLOWED_REFERER_PREFIXES = [
  "https://agpixels.ca/",
  "https://www.agpixels.ca/",
];
const FORM_MIN_AGE_MS = 3 * 1000;          // submit any faster → bot
const FORM_MAX_AGE_MS = 60 * 60 * 1000;     // page rendered > 1h ago → stale/bot

// Meta Pixel + Conversions API (retargeting audience for Meta ads). The pixel id
// is public; the access token is the META_CAPI_TOKEN secret (`wrangler secret put`),
// never committed. Server events are skipped while either is missing.
// Keep the id in sync with public/script.js.
const META_PIXEL_ID = "1099484986224377";
const META_API      = "https://graph.facebook.com/v26.0";
const META_BOT_UA   = /bot|crawl|spider|slurp|preview|facebookexternalhit|whatsapp|telegram|curl|python-requests|headless|lighthouse/;

// Security headers applied to every response leaving the Worker.
// HSTS preload requires the redirect + max-age >= 31536000 + includeSubDomains.
const SECURITY_HEADERS = {
  "Strict-Transport-Security": "max-age=63072000; includeSubDomains; preload",
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "SAMEORIGIN",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=(), interest-cohort=()",
};

function withSecurityHeaders(response) {
  const headers = new Headers(response.headers);
  for (const [k, v] of Object.entries(SECURITY_HEADERS)) {
    if (!headers.has(k)) headers.set(k, v);
  }
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

// Private client documents behind HTTP Basic Auth, one credential per area.
// Each secret holds "username:password" and is set with `wrangler secret put`,
// never committed. Fails closed: a missing secret makes the area unreachable,
// not public. run_worker_first guarantees assets can't be fetched around this.
const PRIVATE_AREAS = [
  { prefix: "/private/klinika", secret: "KLINIKA_BRIEF_AUTH", realm: "Klinika Recovery Brief" },
];
const PRIVATE_HEADERS = {
  "Cache-Control": "private, no-store",
  "X-Robots-Tag": "noindex, nofollow, noarchive",
};

async function hasValidBasicAuth(request, expected) {
  if (!expected) return false;
  const [scheme, encoded] = (request.headers.get("Authorization") || "").split(" ");
  if (!scheme || scheme.toLowerCase() !== "basic" || !encoded) return false;
  let supplied;
  try { supplied = atob(encoded); } catch (e) { return false; }
  // Hash both sides so timingSafeEqual always compares equal-length buffers.
  const enc = new TextEncoder();
  const [a, b] = await Promise.all([
    crypto.subtle.digest("SHA-256", enc.encode(supplied)),
    crypto.subtle.digest("SHA-256", enc.encode(expected)),
  ]);
  return crypto.subtle.timingSafeEqual(a, b);
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);

    // Force HTTPS. Cloudflare usually terminates TLS so request.url is already
    // https, but the URL header reflects the original client scheme via
    // CF-Visitor / forwarded headers. Honour an explicit http:// in the URL.
    if (url.protocol === "http:") {
      url.protocol = "https:";
      return Response.redirect(url.toString(), 301);
    }

    // Canonicalize www -> apex. Both hostnames currently resolve to this Worker,
    // which was serving identical 200s on each and splitting ranking signal.
    if (url.hostname === "www.agpixels.ca") {
      url.hostname = "agpixels.ca";
      return Response.redirect(url.toString(), 301);
    }

    // Private areas: authenticate before anything else can serve the path.
    const privateArea = PRIVATE_AREAS.find(
      (a) => url.pathname === a.prefix || url.pathname.startsWith(a.prefix + "/")
    );
    if (privateArea) {
      if (!(await hasValidBasicAuth(request, env[privateArea.secret]))) {
        return withSecurityHeaders(new Response("Authentication required.", {
          status: 401,
          headers: {
            "WWW-Authenticate": `Basic realm="${privateArea.realm}", charset="UTF-8"`,
            "Content-Type": "text/plain; charset=utf-8",
            ...PRIVATE_HEADERS,
          },
        }));
      }
      const asset = await env.ASSETS.fetch(request);
      const h = new Headers(asset.headers);
      for (const [k, v] of Object.entries(PRIVATE_HEADERS)) h.set(k, v);
      return withSecurityHeaders(new Response(asset.body, {
        status: asset.status,
        statusText: asset.statusText,
        headers: h,
      }));
    }

    // /contact is not a real page (the contact form lives at the homepage
    // #contact anchor). Redirect any typed URL / stale listing link there
    // instead of serving a 404.
    if (url.pathname === "/contact" || url.pathname === "/contact/") {
      return Response.redirect("https://agpixels.ca/#contact", 301);
    }

    // Preview-stats poll endpoint for the lead engine (token-gated, read-only)
    if (url.pathname === "/api/preview-stats" && request.method === "GET") {
      if (url.searchParams.get("token") !== env.PREVIEW_STATS_TOKEN) {
        return withSecurityHeaders(json({ error: "unauthorized" }, 401));
      }
      const out = {};
      let cursor = undefined;
      do {
        const page = await env.PREVIEW_STATS.list({ cursor });
        for (const key of page.keys) {
          const v = await env.PREVIEW_STATS.get(key.name);
          if (v) { try { out[key.name] = JSON.parse(v); } catch (e) { /* skip */ } }
        }
        cursor = page.list_complete ? undefined : page.cursor;
      } while (cursor);
      return withSecurityHeaders(json(out));
    }

    // Count mockup preview visits per slug (fire-and-forget; never blocks the page).
    // ?me=1 sets a self-exclusion cookie (owner's own visits are never counted).
    // ?e=1 marks the click as coming from an outreach email (counted separately
    // as proof the recipient, not the owner, viewed the page).
    let setSelfCookie = false;
    const previewMatch = url.pathname.match(/^\/preview\/([a-z0-9-]+)\/?$/);
    if (previewMatch && request.method === "GET") {
      const cookies = request.headers.get("Cookie") || "";
      const isSelf = cookies.includes("agp_self=1");
      if (url.searchParams.get("me") === "1") setSelfCookie = true;
      const ua = (request.headers.get("User-Agent") || "").toLowerCase();
      const isBot = /bot|crawl|spider|slurp|preview|facebookexternalhit|whatsapp|telegram|curl|python-requests/.test(ua);
      if (!isBot && !isSelf && !setSelfCookie) {
        const slug = previewMatch[1];
        const fromEmail = url.searchParams.get("e") === "1";
        ctx.waitUntil((async () => {
          try {
            const cur = JSON.parse((await env.PREVIEW_STATS.get(slug)) || '{"count":0}');
            cur.count = (cur.count || 0) + 1;
            cur.last = new Date().toISOString();
            if (!cur.first) cur.first = cur.last;
            if (fromEmail) {
              cur.ecount = (cur.ecount || 0) + 1;
              cur.elast = cur.last;
            }
            await env.PREVIEW_STATS.put(slug, JSON.stringify(cur));
          } catch (e) { /* stats must never break the page */ }
        })());
      }
    }

    // Approve / comment answers on a client preview.
    if (url.pathname.startsWith("/api/review/")) {
      return withSecurityHeaders(await handleReview(request, env, url));
    }

    // Page views from script.js, forwarded to the Meta Conversions API.
    if (url.pathname === "/api/meta" && request.method === "POST") {
      return withSecurityHeaders(await handleMetaBeacon(request, env, ctx));
    }

    if (url.pathname === "/api/contact" && request.method === "POST") {
      return withSecurityHeaders(await handleContact(request, env, ctx));
    }

    if (url.pathname === "/api/contact") {
      return withSecurityHeaders(json({ success: false, message: "Method not allowed" }, 405));
    }

    // Fall through to static assets
    const assetResponse = await env.ASSETS.fetch(request);
    let resp = withSecurityHeaders(assetResponse);
    if (setSelfCookie) {
      const h = new Headers(resp.headers);
      h.append("Set-Cookie", "agp_self=1; Max-Age=31536000; Path=/; Secure; SameSite=Lax");
      resp = new Response(resp.body, { status: resp.status, statusText: resp.statusText, headers: h });
    }
    return resp;
  },
};

async function handleContact(request, env, ctx) {
  // --- Anti-spam gate 1: Origin / Referer must be agpixels.ca.
  // Bot doing curl/Python POST against /api/contact will fail this.
  const origin  = request.headers.get("Origin")  || "";
  const referer = request.headers.get("Referer") || "";
  const originOk  = ALLOWED_ORIGINS.has(origin);
  const refererOk = ALLOWED_REFERER_PREFIXES.some((p) => referer.startsWith(p));
  if (!originOk && !refererOk) {
    console.warn("Rejected /api/contact: bad origin/referer", { origin, referer });
    return json({ success: true, message: "OK" });   // silent 200 so bot doesn't iterate
  }

  // Parse body — accept JSON or form-encoded
  let data;
  try {
    const contentType = request.headers.get("content-type") || "";
    if (contentType.includes("application/json")) {
      data = await request.json();
    } else {
      const form = await request.formData();
      data = Object.fromEntries(form.entries());
    }
  } catch (err) {
    return json({ success: false, message: "Invalid request body" }, 400);
  }

  // Gates 2-4 no longer discard anything. They used to answer with a fake
  // success, so the visitor saw "Thanks" while the message was thrown away,
  // and real people were caught too (a tab left open for over an hour, a
  // password manager filling a hidden field). Now a flagged submission still
  // reaches Adel, marked "[Possible spam]" with the reason, but gets no
  // confirmation email and no Meta Lead event. The visitor sees the same
  // response either way, so bots learn nothing.
  const spamReasons = [];

  // --- Anti-spam gate 2: checkbox honeypot (legacy; kept for defense in depth)
  if (data.botcheck) {
    console.warn("Flagged /api/contact: checkbox honeypot filled");
    spamReasons.push("The hidden anti-spam checkbox was ticked.");
  }

  // --- Anti-spam gate 3: text-named honeypot.
  // Bots autofill URL-shaped field names. A real user never sees these,
  // although some password managers and autofill tools do fill them.
  if ((data.website || "").toString().trim() || (data.url || "").toString().trim()) {
    console.warn("Flagged /api/contact: text honeypot filled", { website: data.website, url: data.url });
    spamReasons.push(`A hidden field was filled in (${String(data.website || data.url).trim().slice(0, 100)}).`);
  }

  // --- Anti-spam gate 4: form_loaded_at, the page render timestamp set by JS.
  // Missing / non-numeric / submitted in < 3s / older than 1h.
  const loaded = Number(data.form_loaded_at);
  const elapsed = Date.now() - loaded;
  if (!Number.isFinite(loaded) || loaded <= 0) {
    console.warn("Flagged /api/contact: missing form_loaded_at", { loaded });
    spamReasons.push("The page's script did not run, so the form has no load time.");
  } else if (elapsed < FORM_MIN_AGE_MS) {
    console.warn("Flagged /api/contact: form sent too fast", { loaded, elapsed });
    const secs = Math.max(0, Math.round(elapsed / 1000));
    spamReasons.push(`The form was sent ${secs} second${secs === 1 ? "" : "s"} after the page loaded.`);
  } else if (elapsed > FORM_MAX_AGE_MS) {
    console.warn("Flagged /api/contact: stale form_loaded_at", { loaded, elapsed });
    spamReasons.push(`The form was sent ${formatDuration(elapsed)} after the page loaded (the page may simply have been left open).`);
  }
  const flagged = spamReasons.length > 0;

  // Validate required fields
  const name    = (data.name    || "").trim();
  const email   = (data.email   || "").trim();
  const phone   = (data.phone   || "").trim();
  let   message = (data.message || "").trim();
  const projectType = (data.project_type || "Not specified").trim();
  const source  = (data.source  || "contact").trim();
  const attribution = (data.attribution || "").toString().trim().slice(0, 400);
  // Province or state, asked by the dog trainers "check my spot" form.
  const region = (data.region || "").toString().trim().slice(0, 100);

  if (!name || !email) {
    return json({ success: false, message: "Name and email are required" }, 400);
  }
  if (name.length    > 200)    return json({ success: false, message: "Name too long"    }, 400);
  if (email.length   > 200)    return json({ success: false, message: "Email too long"   }, 400);
  if (phone.length   > 50)     return json({ success: false, message: "Phone too long"   }, 400);
  if (message.length > 5000)   return json({ success: false, message: "Message too long" }, 400);

  if (!message && region) message = `Checking if the dog trainer spot is open. Trains in: ${region}.`;

  // Mini-form (hero-mini) submits without a message field. Build a short
  // synthetic one so the notification email reads cleanly and Adel knows
  // which entry-point the lead came from.
  if (!message) {
    const bits = [];
    bits.push(`Quick quote request via ${source === "hero-mini" ? "hero mini-form" : source}.`);
    if (phone) bits.push(`Phone: ${phone}.`);
    bits.push(`Project type: ${projectType}.`);
    bits.push("No additional details provided. Reply directly to follow up.");
    message = bits.join(" ");
  }

  // Basic email shape check
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return json({ success: false, message: "Invalid email address" }, 400);
  }

  if (!env.RESEND_API_KEY) {
    console.error("RESEND_API_KEY is not set");
    return json({ success: false, message: "Email service not configured" }, 500);
  }

  // Send both emails in parallel. A flagged submission only notifies Adel:
  // no confirmation goes to an address a bot may have made up.
  const [notifyRes, confirmRes] = await Promise.allSettled([
    sendEmail(env.RESEND_API_KEY, {
      from: FROM_EMAIL,
      to: TO_EMAIL,
      reply_to: email,
      subject: `${flagged ? "[Possible spam] " : ""}New project inquiry — ${name}${source === "hero-mini" ? " (hero mini-form)" : ""}`,
      html: notificationEmail({ name, email, phone, projectType, message, source, attribution, spamReasons }),
    }),
    flagged ? Promise.resolve(null) : sendEmail(env.RESEND_API_KEY, {
      from: FROM_EMAIL,
      to: email,
      reply_to: REPLY_TO,
      subject: "Thanks for reaching out to AGPixels",
      html: confirmationEmail({ name, projectType, message }),
    }),
  ]);

  // The notification to AGPixels is the critical one — if it fails, the lead is lost.
  // The confirmation to the submitter is nice-to-have.
  if (notifyRes.status === "rejected" || (notifyRes.value && !notifyRes.value.ok)) {
    console.error("Notification email failed:", notifyRes);
    return json({ success: false, message: "Could not send your message. Please email info@agpixels.ca directly." }, 502);
  }

  if (confirmRes.status === "rejected" || (confirmRes.value && !confirmRes.value.ok)) {
    // Log but still return success — AGPixels got the lead
    console.warn("Confirmation email failed:", confirmRes);
  }

  // Meta Lead, only for real leads (past every spam gate, notification sent).
  // Contact details are hashed in metaUserData before they leave the Worker.
  const metaEventId = String(data.meta_event_id || "");
  const leadPage = referer.startsWith(SITE_URL + "/") ? referer : SITE_URL + "/";
  if (!flagged && /^[\w.-]{8,64}$/.test(metaEventId) && !leadPage.startsWith(SITE_URL + "/preview/") && metaAllowed(request, env)) {
    ctx.waitUntil((async () => sendMetaEvent(env, {
      event_name: "Lead",
      event_time: Math.floor(Date.now() / 1000),
      event_id: metaEventId,
      event_source_url: leadPage.slice(0, 1000),
      action_source: "website",
      user_data: await metaUserData(request, { email, phone, name }),
      custom_data: { content_name: source.slice(0, 60) },
    }, data.meta_test))());
  }

  return json({ success: true, message: "Message sent" });
}

// ---- Meta Conversions API -------------------------------------------------

// Browser beacon from script.js: forward the page view under the browser's event id.
async function handleMetaBeacon(request, env, ctx) {
  const done = new Response(null, { status: 204, headers: { "Cache-Control": "no-store" } });
  if (!metaAllowed(request, env)) return done;
  let body;
  try { body = await request.json(); } catch (e) { return done; }
  const eventId = String(body.event_id || "");
  const pageUrl = String(body.url || "");
  if (body.event_name !== "PageView" || !/^[\w.-]{8,64}$/.test(eventId)) return done;
  if (!pageUrl.startsWith(SITE_URL + "/") || pageUrl.startsWith(SITE_URL + "/preview/")) return done;
  ctx.waitUntil((async () => sendMetaEvent(env, {
    event_name: "PageView",
    event_time: Math.floor(Date.now() / 1000),
    event_id: eventId,
    event_source_url: pageUrl.slice(0, 1000),
    action_source: "website",
    user_data: await metaUserData(request),
  }, body.test))());
  return done;
}

// Same-site requests from real browsers only, never once the visitor sends Global
// Privacy Control, and nothing at all until the pixel id and token are configured.
function metaAllowed(request, env) {
  if (!META_PIXEL_ID || !env.META_CAPI_TOKEN) return false;
  if (request.headers.get("Sec-GPC") === "1") return false;
  const origin  = request.headers.get("Origin")  || "";
  const referer = request.headers.get("Referer") || "";
  if (!ALLOWED_ORIGINS.has(origin) && !ALLOWED_REFERER_PREFIXES.some((p) => referer.startsWith(p))) return false;
  return !META_BOT_UA.test((request.headers.get("User-Agent") || "").toLowerCase());
}

// IP, browser and Meta cookies go as they are (Meta needs them unhashed); contact
// details and country are normalised and SHA-256 hashed, as Meta requires.
async function metaUserData(request, contact) {
  const cookies = request.headers.get("Cookie") || "";
  const cookie = (n) => (cookies.match(new RegExp("(?:^|; )" + n + "=([^;]*)")) || [])[1];
  const user = {
    client_ip_address: request.headers.get("CF-Connecting-IP") || undefined,
    client_user_agent: request.headers.get("User-Agent") || undefined,
    fbp: cookie("_fbp"),
    fbc: cookie("_fbc"),
  };
  const country = request.cf && request.cf.country;
  if (country) user.country = [await sha256(country.toLowerCase())];
  if (contact) {
    user.em = [await sha256(contact.email.trim().toLowerCase())];
    const digits = (contact.phone || "").replace(/\D/g, "");
    if (digits.length >= 10) user.ph = [await sha256(digits.length === 10 ? "1" + digits : digits)];
    const names = contact.name.toLowerCase().split(/\s+/).map((n) => n.replace(/[^\p{L}\p{N}]/gu, "")).filter(Boolean);
    if (names.length) user.fn = [await sha256(names[0])];
    if (names.length > 1) user.ln = [await sha256(names[names.length - 1])];
  }
  return Object.fromEntries(Object.entries(user).filter(([, v]) => v));
}

async function sendMetaEvent(env, event, testCode) {
  const body = { data: [event], access_token: env.META_CAPI_TOKEN };
  if (/^TEST\w{1,20}$/.test(testCode || "")) body.test_event_code = testCode;
  try {
    const res = await fetch(`${META_API}/${META_PIXEL_ID}/events`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    if (!res.ok) console.warn("Meta CAPI rejected", event.event_name, res.status, (await res.text()).slice(0, 300));
  } catch (e) {
    console.warn("Meta CAPI failed", event.event_name, String(e));   // tracking must never break the site
  }
}

async function sha256(text) {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

async function sendEmail(apiKey, payload) {
  return fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });
}

function json(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "Content-Type": "application/json",
      "Cache-Control": "no-store",
    },
  });
}

// ---- Email templates -----------------------------------------------------

function escapeHtml(s) {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

// "2 hours 5 minutes", "45 minutes", "3 days": for the stale-form spam reason.
function formatDuration(ms) {
  const minutes = Math.round(ms / 60000);
  if (minutes < 60) return `${minutes} minute${minutes === 1 ? "" : "s"}`;
  const hours = Math.floor(minutes / 60);
  if (hours >= 48) {
    const days = Math.round(hours / 24);
    return `${days} days`;
  }
  const rest = minutes % 60;
  return `${hours} hour${hours === 1 ? "" : "s"}${rest ? ` ${rest} minute${rest === 1 ? "" : "s"}` : ""}`;
}

function notificationEmail({ name, email, phone, projectType, message, source, attribution, spamReasons = [] }) {
  const safeName    = escapeHtml(name);
  const safeEmail   = escapeHtml(email);
  const safePhone   = escapeHtml(phone || "");
  const safeType    = escapeHtml(projectType);
  const safeMessage = escapeHtml(message).replace(/\n/g, "<br>");
  const safeSource  = escapeHtml(source || "contact");
  // Every form on the site stamps its own `source`. Report the real one so we
  // know which page produces leads, instead of collapsing them all into one label.
  const SOURCE_LABELS = {
    "contact":               "Homepage contact form",
    "hero-mini":             "Homepage hero mini-form (quick quote)",
    "hero-mini-ottawa":      "Ottawa page hero mini-form (quick quote)",
    "web-design-ottawa":     "Ottawa landing page contact form",
    "web-design-canada":     "Canada landing page contact form",
    "google-ads-management": "Google Ads management page form",
    "dog-trainers-mini":     "Dog trainers page quick quote",
    "dog-trainers":          "Dog trainers page contact form",
    "dog-trainers-spot":     "Dog trainers page, spot check (Google Ads results video)",
  };
  const sourceLabel = SOURCE_LABELS[safeSource] || `Contact form (${safeSource})`;
  const safeAttribution = escapeHtml(attribution || "");
  const spamBanner = spamReasons.length ? `
  <div style="margin:0 0 20px;padding:14px 16px;background:#FFF7E6;border:1px solid #F2C46D;border-radius:8px;font-size:14px;line-height:1.5;color:#5C4200;">
    <strong>Possible spam.</strong> The spam filter flagged this message, so the sender did not get the usual confirmation email. It may still be a real enquiry:
    <ul style="margin:8px 0 0;padding-left:18px;">${spamReasons.map((r) => `<li>${escapeHtml(r)}</li>`).join("")}</ul>
  </div>` : "";

  return `<!DOCTYPE html><html><body style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#0F0E1A;background:#fafafc;margin:0;padding:24px;">
<div style="max-width:560px;margin:0 auto;background:#fff;border:1px solid #e6e5ee;border-radius:12px;padding:28px;">${spamBanner}
  <h2 style="margin:0 0 16px;font-size:18px;color:#6B5DF7;">New project inquiry from agpixels.ca</h2>
  <table style="width:100%;border-collapse:collapse;font-size:15px;">
    <tr><td style="padding:6px 0;color:#6B6A78;width:120px;">Name</td><td style="padding:6px 0;"><strong>${safeName}</strong></td></tr>
    <tr><td style="padding:6px 0;color:#6B6A78;">Email</td><td style="padding:6px 0;"><a href="mailto:${safeEmail}" style="color:#6B5DF7;">${safeEmail}</a></td></tr>
    ${safePhone ? `<tr><td style="padding:6px 0;color:#6B6A78;">Phone</td><td style="padding:6px 0;"><a href="tel:${safePhone}" style="color:#6B5DF7;">${safePhone}</a></td></tr>` : ""}
    <tr><td style="padding:6px 0;color:#6B6A78;">Project type</td><td style="padding:6px 0;">${safeType}</td></tr>
    <tr><td style="padding:6px 0;color:#6B6A78;">Source</td><td style="padding:6px 0;">${sourceLabel}</td></tr>
    ${safeAttribution ? `<tr><td style="padding:6px 0;color:#6B6A78;vertical-align:top;">Came from</td><td style="padding:6px 0;font-size:13px;color:#3B3A49;">${safeAttribution}</td></tr>` : ""}
  </table>
  <h3 style="margin:24px 0 8px;font-size:14px;color:#6B6A78;text-transform:uppercase;letter-spacing:0.08em;">Message</h3>
  <div style="font-size:15px;line-height:1.55;white-space:pre-wrap;">${safeMessage}</div>
  <p style="margin-top:24px;font-size:13px;color:#6B6A78;">Reply directly to this email to respond — it'll go to ${safeName}.</p>
</div>
</body></html>`;
}

function confirmationEmail({ name, projectType, message }) {
  const safeName    = escapeHtml(name);
  const safeType    = escapeHtml(projectType);
  const safeMessage = escapeHtml(message).replace(/\n/g, "<br>");

  return `<!DOCTYPE html><html><body style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#0F0E1A;background:#fafafc;margin:0;padding:24px;">
<div style="max-width:560px;margin:0 auto;background:#fff;border:1px solid #e6e5ee;border-radius:12px;padding:28px;">
  <p style="margin:0 0 16px;font-size:16px;">Hi ${safeName},</p>
  <p style="margin:0 0 16px;font-size:15px;line-height:1.55;">Thanks for reaching out to <strong style="color:#6B5DF7;">AGPixels</strong>. Your project inquiry came through and we'll be in touch within one business day.</p>
  <p style="margin:0 0 8px;font-size:14px;color:#6B6A78;text-transform:uppercase;letter-spacing:0.08em;">A quick recap of what you sent</p>
  <table style="width:100%;border-collapse:collapse;font-size:15px;background:#fafafc;border-radius:8px;padding:12px;margin-bottom:16px;">
    <tr><td style="padding:8px 12px;color:#6B6A78;width:120px;">Project type</td><td style="padding:8px 12px;">${safeType}</td></tr>
    <tr><td style="padding:8px 12px;color:#6B6A78;vertical-align:top;">Message</td><td style="padding:8px 12px;line-height:1.55;white-space:pre-wrap;">${safeMessage}</td></tr>
  </table>
  <p style="margin:0 0 16px;font-size:15px;line-height:1.55;">If you'd like to add anything in the meantime, email <a href="mailto:info@agpixels.ca" style="color:#6B5DF7;">info@agpixels.ca</a>.</p>
  <p style="margin:0;font-size:15px;line-height:1.55;">Talk soon,<br>Adel<br><a href="${SITE_URL}" style="color:#6B5DF7;text-decoration:none;">AGPixels</a></p>
</div>
</body></html>`;
}
