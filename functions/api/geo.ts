// Cloudflare Pages Function: GET /api/geo -> { country: "GB" }
// Lets the static page decide whether to show the cookie banner (EEA/UK/CH visitors only).
// Uses Cloudflare's own IP geolocation; nothing is stored.

type Ctx = { request: Request & { cf?: { country?: string } } };

export async function onRequestGet({ request }: Ctx): Promise<Response> {
  const country = (request.cf?.country || request.headers.get("CF-IPCountry") || "").toUpperCase();
  return new Response(JSON.stringify({ country }), {
    headers: { "Content-Type": "application/json", "Cache-Control": "private, no-store" },
  });
}
