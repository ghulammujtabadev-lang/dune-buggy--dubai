"use client";
import { useEffect, useState } from "react";
import { CONSENT_KEY, CONSENT_REGIONS, consentState, type ConsentChoice } from "@/lib/consent";
import { pushDL } from "@/lib/tracking";
import { asset, IS_PREVIEW } from "@/lib/asset";
import { SITE } from "@/lib/site";

/**
 * Cookie consent for EEA/UK/CH visitors (Google Consent Mode v2, "advanced" mode).
 * The <head> script defaults these regions to "denied" and re-applies a saved choice on every page,
 * so the thank-you conversion is sent with full consent when the visitor accepted.
 * Visitors elsewhere never see the banner (their consent defaults to "granted").
 * Add ?consent=show to any URL to preview the banner.
 */
export default function ConsentBanner() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const force = new URLSearchParams(location.search).get("consent") === "show";
    if (force) { setShow(true); return; }
    if (IS_PREVIEW) return;
    try { if (localStorage.getItem(CONSENT_KEY)) return; } catch { return; }

    let done = false;
    const decide = (inRegion: boolean) => { if (!done) { done = true; if (inRegion) setShow(true); } };
    // Fallback if the geo lookup is slow or fails: European time zone.
    const tzEurope = () => /^(Europe|Atlantic\/(Reykjavik|Canary|Madeira|Azores))\//.test(Intl.DateTimeFormat().resolvedOptions().timeZone || "");
    const timer = setTimeout(() => decide(tzEurope()), 2000);
    fetch(asset("/api/geo"), { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((d: { country?: string }) => decide(d.country ? CONSENT_REGIONS.includes(d.country) : tzEurope()))
      .catch(() => decide(tzEurope()))
      .finally(() => clearTimeout(timer));
    return () => clearTimeout(timer);
  }, []);

  const choose = (c: ConsentChoice) => {
    try { localStorage.setItem(CONSENT_KEY, c); } catch {}
    window.gtag?.("consent", "update", consentState(c));
    pushDL({ event: "consent_update", consent: c });
    setShow(false);
  };

  if (!show) return null;
  return (
    <div className="consent" role="dialog" aria-live="polite" aria-label="Cookie consent">
      <p>
        We use cookies to measure our ads and improve this page. Your booking request works either way.{" "}
        <a href={`${SITE.mainSite}/privacy-policy/`} target="_blank" rel="noopener">Privacy policy</a>
      </p>
      <div className="consent-btns">
        <button type="button" className="btn btn-ghost btn-sm" onClick={() => choose("denied")}>Reject</button>
        <button type="button" className="btn btn-primary btn-sm" onClick={() => choose("granted")}>Accept</button>
      </div>
    </div>
  );
}
