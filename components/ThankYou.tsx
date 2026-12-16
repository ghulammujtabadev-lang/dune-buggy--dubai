"use client";
import { useEffect, useState } from "react";
import { SITE, packageById } from "@/lib/site";
import { pushDL, waLink } from "@/lib/tracking";
import { asset, IS_PREVIEW } from "@/lib/asset";

type Lead = { lead_id: string; name: string; phone: string; email?: string; package: string; date: string; vehicles: number; riders: number; time_slot?: string; transport?: "base" | "pickup"; pickup?: string; reply_via?: "whatsapp" | "email" | "call"; value?: number };

export default function ThankYou() {
  const [lead, setLead] = useState<Lead | null>(null);

  useEffect(() => {
    let l: Lead | null = null;
    try { l = JSON.parse(sessionStorage.getItem("bdb_lead") || "null"); } catch {}
    setLead(l);
    if (!l || IS_PREVIEW) return;
    // Fire the conversion once per lead (refreshes won't double count).
    const firedKey = `bdb_fired_${l.lead_id}`;
    if (sessionStorage.getItem(firedKey)) return;
    sessionStorage.setItem(firedKey, "1");
    // Google Ads conversion (direct gtag, deduped by transaction_id) + enhanced conversions
    if (!window.gtag) {
      window.dataLayer = window.dataLayer || [];
      // gtag must push the real `arguments` object, not an array
      window.gtag = function () { window.dataLayer.push(arguments as unknown as Record<string, unknown>); };
    }
    const gtag = window.gtag;
    // Only sent once the "Buggy LP – Lead Form" conversion label is filled in (lib/site.ts).
    if (SITE.adsLeadLabel) {
      gtag("set", "user_data", { email: l.email || undefined, phone_number: l.phone });
      gtag("event", "conversion", {
        send_to: `${SITE.adsId}/${SITE.adsLeadLabel}`,
        value: l.value || 350,
        currency: SITE.currency,
        transaction_id: l.lead_id,
      });
    }
    pushDL({
      event: "generate_lead",
      lead_id: l.lead_id,          // use as Google Ads "Transaction ID" (dedupe)
      value: l.value || 0,
      currency: SITE.currency,
      tour: l.package,
      user_data: {                 // Enhanced Conversions for Leads (GTM hashes it)
        email: l.email || undefined,
        phone_number: l.phone,
      },
    });
  }, []);

  const pkg = lead ? packageById(lead.package) : undefined;
  const first = lead?.name?.split(" ")[0] || "";
  const vr = lead ? `${lead.vehicles} vehicle${lead.vehicles > 1 ? "s" : ""}, ${lead.riders} rider${lead.riders > 1 ? "s" : ""}` : "";
  const msg = lead
    ? `Hi ${SITE.brand}! I just sent a booking request.\nName: ${lead.name}\nRide: ${pkg?.short || "Help me choose"}\nDate: ${lead.date}${lead.time_slot ? ` (${lead.time_slot})` : ""}\n${vr[0].toUpperCase()}${vr.slice(1)}${lead.transport === "pickup" ? `\nHotel pickup: ${lead.pickup || "yes"}` : ""}`
    : `Hi ${SITE.brand}! I'd like to book a dune buggy or quad bike ride.`;

  return (
    <main className="ty" style={{ backgroundImage: `linear-gradient(180deg, rgba(15,13,11,.55), rgba(15,13,11,.85)), url(${asset("/img/hero-1600.webp")})` }}>
      <div className="ty-card">
        <img src={asset("/img/logo-360.webp")} alt={SITE.brand} width={210} height={70} className="ty-logo" />
        <div className="ty-check" aria-hidden="true">✓</div>
        <h1>{first ? `Thanks ${first}, we've got your request!` : "Thanks, we've got your request!"}</h1>
        <p className="lead-p">Our team is checking availability now and will send your <strong>price and time slot {lead?.reply_via === "email" ? "by email" : lead?.reply_via === "call" ? "by phone or SMS" : "on WhatsApp"}</strong> shortly.</p>
        {lead && (
          <ul className="ty-summary">
            <li><span>Ride</span><strong>{pkg?.short || "Help me choose"}</strong></li>
            <li><span>Date</span><strong>{lead.date}{lead.time_slot ? ` · ${lead.time_slot}` : ""}</strong></li>
            <li><span>Group</span><strong>{vr}</strong></li>
            <li><span>Getting there</span><strong>{lead.transport === "pickup" ? `Hotel pickup${lead.pickup ? `: ${lead.pickup}` : ""}` : "Drive to our base"}</strong></li>
          </ul>
        )}
        <p className="ty-fast">Want it even faster? Say hi on WhatsApp now:</p>
        <a className="btn btn-wa btn-block" data-loc="thank_you" href={waLink(msg, SITE.whatsapp)} target="_blank" rel="noopener">
          Chat on WhatsApp
        </a>
        <a className="ty-back" href={SITE.mainSite}>Back to {SITE.domain}</a>
      </div>
    </main>
  );
}
