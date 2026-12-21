// Cloudflare Pages Function: POST /api/lead
// Best Dunes Buggy Dubai. Validates the form, creates/updates the contact in GoHighLevel and
// attaches a note with the full request. An opportunity is created only when GHL_PIPELINE_ID
// and GHL_STAGE_ID are set (wrangler.toml).
//
// NO AUTOMATIONS: this shares a GHL location with Maverick Safari, whose workflows run on the
// "new-enquiry" tag and other safari tags. This function only ever adds "bdb-*" tags, so none of those
// workflows fire for buggy leads. Don't add safari tags here.

interface Env {
  GHL_API_TOKEN: string;
  GHL_LOCATION_ID: string;
  GHL_PIPELINE_ID?: string;
  GHL_STAGE_ID?: string;
  ALLOWED_ORIGINS?: string;
}

type Ctx = { request: Request; env: Env };

const GHL = "https://services.leadconnectorhq.com";

// GHL custom field IDs (location cp6Z02inGKSRvMMNdWrO)
const FIELD = {
  google_click_id: "48NcdVVq9tDF4SH7Jyd3",
  gbraid: "fB7J2KU8bTf6h0KsL0gC",
  wbraid: "wie0vSl9htJEXVeSQlqF",
  fbclid: "SJK7un1fgz8P1WZEolwc",
  utm_source: "xuowWmc4PSUbOsbPps1Z",
  utm_medium: "ijqbh41CfMj1gk12bZze",
  utm_campaign: "Rn2aLhjppXEsxBsJjfTe",
  utm_term: "7INt1p3j8byE0wYWgORx",
  utm_content: "Pxfq9xKCKUPyxyfIiYVa",
  landing_page: "rIB76R9VB1MVTc8Hpv8T",
  lead_id: "Jzzes91wf3KaiDO6yC0q",
  tour_type: "NqczG9ZgrGxrnQlBcutT",
  pickup_location: "wrHi4VoN3YJMqsrfYBTr",
  tour_date: "ziXDPHEnby9WKWo6exPK",
  pickup_time: "Zpr43vSTfjzz0xukIEuW",
  your_website: "mTtcvhj3VdCXB6JRNO13",
} as const;

// Keep in sync with lib/site.ts (prices are per vehicle)
const PACKAGES: Record<string, { name: string; price: number }> = {
  "canam-x3-2": { name: "Can-Am Maverick X3 Turbo (2 seats)", price: 1300 },
  "canam-x3-4": { name: "Can-Am Maverick X3 Turbo (4 seats)", price: 1800 },
  "polaris-4": { name: "Polaris RZR (4 seats)", price: 1000 },
  "polaris-2": { name: "Polaris RZR (2 seats)", price: 800 },
  "polaris-rs1": { name: "Polaris RZR RS1 (1 seat)", price: 600 },
  "quad-570": { name: "Quad bike 570cc", price: 350 },
  "ktm-1h": { name: "KTM 450cc dirt bike (1 hour)", price: 700 },
  "ktm-day": { name: "KTM 450cc dirt bike (full day)", price: 1800 },
  "help-me-choose": { name: "Help me choose", price: 0 },
};
const TIME_SLOTS = ["Morning", "Afternoon", "Sunset", "Flexible"];
const SITE_DOMAIN = "bestdunesbuggydubai.com";

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } });

const str = (v: unknown, max = 200) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const int = (v: unknown, min: number, max: number) => {
  const n = Math.floor(Number(v));
  return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : min;
};

async function ghl(env: Env, path: string, body: unknown, method = "POST") {
  const res = await fetch(`${GHL}${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${env.GHL_API_TOKEN}`,
      Version: "2021-07-28",
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify(body),
  });
  const data = (await res.json().catch(() => ({}))) as Record<string, any>;
  return { ok: res.ok, status: res.status, data };
}

export async function onRequestPost({ request, env }: Ctx): Promise<Response> {
  // Same-site check (blocks other websites posting into your CRM)
  const origin = request.headers.get("Origin") || "";
  const allowed = (env.ALLOWED_ORIGINS || "").split(",").map((s) => s.trim()).filter(Boolean);
  const host = new URL(request.url).origin;
  const isPreview = /^https:\/\/[a-z0-9-]+\.dune-buggy--dubai\.pages\.dev$/.test(origin);
  if (origin && origin !== host && !allowed.includes(origin) && !isPreview) {
    return json({ ok: false, error: "Forbidden" }, 403);
  }
  if (!env.GHL_API_TOKEN) return json({ ok: false, error: "Server not configured" }, 500);

  let b: Record<string, any>;
  try { b = await request.json(); } catch { return json({ ok: false, error: "Invalid request" }, 400); }

  // Bot traps: honeypot filled, or submitted impossibly fast -> pretend success, store nothing
  if (str(b.company) || (Number(b.elapsed_ms) > 0 && Number(b.elapsed_ms) < 2500)) {
    return json({ ok: true, value: 0 });
  }

  const name = str(b.name, 80);
  const phone = str(b.phone, 20).replace(/[^\d+]/g, "");
  const email = str(b.email, 120).toLowerCase();
  const pkgId = str(b.package, 40);
  const date = str(b.date, 10);
  const vehicles = int(b.vehicles, 1, 10);
  const riders = Math.max(vehicles, int(b.riders, 1, 40));
  const slot = TIME_SLOTS.includes(str(b.time_slot, 20)) ? str(b.time_slot, 20) : "Flexible";
  const wantsPickup = str(b.transport, 10) === "pickup";
  const pickup = wantsPickup ? str(b.pickup, 120) : "";
  const replyVia = ["whatsapp", "email", "call"].includes(str(b.reply_via, 10)) ? str(b.reply_via, 10) : "whatsapp";
  const leadId = str(b.lead_id, 64) || crypto.randomUUID();
  const a = (b.attribution && typeof b.attribution === "object" ? b.attribution : {}) as Record<string, unknown>;

  if (name.length < 2) return json({ ok: false, error: "Please enter your name." }, 400);
  if (!/^\+\d{8,15}$/.test(phone)) return json({ ok: false, error: "Please enter a valid phone number." }, 400);
  if (replyVia === "email" && !email) return json({ ok: false, error: "Please enter your email so we can reply there." }, 400);
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return json({ ok: false, error: "Please check your email address." }, 400);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return json({ ok: false, error: "Please choose a date." }, 400);
  const pkg = PACKAGES[pkgId];
  if (!pkg) return json({ ok: false, error: "Please choose your ride." }, 400);

  const value = pkg.price * vehicles;
  const [firstName, ...rest] = name.split(/\s+/);
  const gclid = str(a.gclid, 300);
  // Buggy-only tags ("bdb-" = Best Dunes Buggy). Filter contacts in GHL by "bdb-lead".
  const tags = ["bdb-lead", `bdb-pkg-${pkgId}`, `bdb-reply-${replyVia}`];
  if (gclid || a.gbraid || a.wbraid) tags.push("bdb-google-ads");
  if (a.fbclid) tags.push("bdb-meta-ads");
  if (wantsPickup) tags.push("bdb-hotel-pickup");
  if (/[?&]m=intl(&|$)/.test(str(a.landing_page, 500) || str(b.page, 500))) tags.push("bdb-market-intl");

  const cf: { id: string; field_value: string | number }[] = [];
  const add = (id: string, v: string | number) => { if (v !== "" && v !== undefined && v !== null) cf.push({ id, field_value: v }); };
  add(FIELD.google_click_id, gclid);
  add(FIELD.gbraid, str(a.gbraid, 300));
  add(FIELD.wbraid, str(a.wbraid, 300));
  add(FIELD.fbclid, str(a.fbclid, 300));
  add(FIELD.utm_source, str(a.utm_source));
  add(FIELD.utm_medium, str(a.utm_medium));
  add(FIELD.utm_campaign, str(a.utm_campaign));
  add(FIELD.utm_term, str(a.utm_term));
  add(FIELD.utm_content, str(a.utm_content));
  add(FIELD.landing_page, str(a.landing_page, 500) || str(b.page, 500));
  add(FIELD.lead_id, leadId);
  add(FIELD.tour_type, pkg.name);
  add(FIELD.pickup_location, wantsPickup ? pickup || "Hotel pickup (area not given)" : "Drives to base (Al Badayer)");
  add(FIELD.tour_date, date);
  add(FIELD.pickup_time, slot);
  add(FIELD.your_website, SITE_DOMAIN);

  // 1) Contact. New contacts are CREATED with GHL's native attributionSource (gclid/gbraid/wbraid,
  //    UTMs), which is what GHL's "Add to Google Ads" workflow action and attribution reports read.
  //    The upsert endpoint ignores attributionSource, so it is only used for existing contacts.
  const gbraid = str(a.gbraid, 300), wbraid = str(a.wbraid, 300), fbclid = str(a.fbclid, 300);
  const landing = str(a.landing_page, 500) || str(b.page, 500);
  const contactBody = {
    locationId: env.GHL_LOCATION_ID,
    firstName,
    lastName: rest.join(" ") || undefined,
    name,
    phone,
    email: email || undefined,
    source: gclid ? "Google Ads - Buggy Landing Page" : "Buggy Landing Page",
    customFields: cf,
  };
  const attributionSource = Object.fromEntries(Object.entries({
    gclid, gbraid, wbraid, fbclid,
    url: landing,
    referrer: str(a.referrer, 300),
    utmSource: str(a.utm_source), utmMedium: str(a.utm_medium), utmCampaign: str(a.utm_campaign),
    utmTerm: str(a.utm_term), utmContent: str(a.utm_content),
    medium: str(a.utm_medium) || (gclid || gbraid || wbraid ? "cpc" : ""),
    campaign: str(a.utm_campaign),
    sessionSource: gclid || gbraid || wbraid ? "Paid Search" : fbclid ? "Paid Social" : str(a.utm_source) ? "Other Campaigns" : "Direct traffic",
  }).filter(([, v]) => v));

  const c = await ghl(env, "/contacts/", { ...contactBody, attributionSource });
  let contactId: string | undefined = c.data?.contact?.id;
  let existing = false;
  if (!contactId && c.data?.meta?.contactId) {
    // Already exists (matched on phone/email), usually a Maverick Safari contact in this shared location.
    // Leave its fields untouched: the safari side relies on them (the Google click ID feeds the safari
    // offline-conversion upload; tour type/date/pickup feed the safari workflows). The buggy request is
    // recorded only as bdb-* tags, the note and the buggy opportunity below.
    contactId = c.data.meta.contactId;
    existing = true;
  }
  if (!contactId) {
    console.error("GHL contact failed", c.status, JSON.stringify(c.data).slice(0, 500));
    return json({ ok: false, error: "We couldn't send your request. Please try again or message us on WhatsApp." }, 502);
  }

  // 2) Opportunity (only when a buggy pipeline is configured; non-fatal)
  let oppOk = false;
  if (env.GHL_PIPELINE_ID && env.GHL_STAGE_ID) {
    const oppName = `${name} – ${pkg.name} – ${date}`;
    let o = await ghl(env, "/opportunities/", {
      locationId: env.GHL_LOCATION_ID,
      pipelineId: env.GHL_PIPELINE_ID,
      pipelineStageId: env.GHL_STAGE_ID,
      contactId,
      name: oppName,
      status: "open",
      monetaryValue: value,
      source: gclid ? "Google Ads - Buggy" : "Buggy Landing Page",
    });
    // Duplicate opportunities are blocked: refresh the existing one if it is still open.
    const existingId: string | undefined = o.data?.meta?.existingId;
    if (!o.ok && o.data?.code === "OPPORTUNITY_NO_DUPLICATE" && existingId) {
      const ex = await fetch(`${GHL}/opportunities/${existingId}`, {
        headers: { Authorization: `Bearer ${env.GHL_API_TOKEN}`, Version: "2021-07-28", Accept: "application/json" },
      }).then((r) => r.json() as Promise<Record<string, any>>).catch(() => ({} as Record<string, any>));
      if (ex?.opportunity?.status === "open" && ex.opportunity.pipelineId === env.GHL_PIPELINE_ID) {
        o = await ghl(env, `/opportunities/${existingId}`, { name: oppName, monetaryValue: value, status: "open" }, "PUT");
      }
    }
    oppOk = o.ok;
    if (!o.ok) console.error("GHL opportunity failed", o.status, JSON.stringify(o.data).slice(0, 500));
  }

  // Tags are ADDED (never sent in the upsert, which would replace existing tags).
  const t = await ghl(env, `/contacts/${contactId}/tags`, { tags });
  if (!t.ok) console.error("GHL tag failed", t.status, JSON.stringify(t.data).slice(0, 300));

  // 3) Note with the full request, for the team
  const note = [
    `New buggy / quad request from ${SITE_DOMAIN} (lead ${leadId})${existing ? " – existing contact, fields not changed" : ""}`,
    ...(existing ? [`Name given: ${name} · Phone: ${phone}${email ? ` · Email: ${email}` : ""}`] : []),
    `Ride: ${pkg.name}${pkg.price ? ` (AED ${pkg.price} per vehicle)` : ""}`,
    `Date: ${date} · ${slot}`,
    `Vehicles: ${vehicles} · Riders: ${riders}`,
    `Transport: ${wantsPickup ? `Hotel pickup: ${pickup || "area not given"}` : "Drives to base (Al Badayer)"}`,
    `Reply by: ${replyVia === "whatsapp" ? "WhatsApp" : replyVia === "email" ? `Email (${email})` : "Call / SMS"}`,
    `Estimated value: AED ${value}`,
    `Source: ${str(a.utm_source) || "-"} / ${str(a.utm_medium) || "-"} / ${str(a.utm_campaign) || "-"}`,
    `Google click ID: ${gclid || "-"}`,
  ].join("\n");
  const n = await ghl(env, `/contacts/${contactId}/notes`, { body: note });
  if (!n.ok) console.error("GHL note failed", n.status, JSON.stringify(n.data).slice(0, 300));

  return json({ ok: true, value, opportunity: oppOk });
}

export async function onRequest(): Promise<Response> {
  return json({ ok: false, error: "Method not allowed" }, 405);
}
