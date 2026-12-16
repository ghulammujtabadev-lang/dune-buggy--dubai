"use client";
import { useEffect, useRef, useState } from "react";
import { FORM_PACKAGE_OPTIONS, TIME_SLOTS, packageById } from "@/lib/site";
import { pushDL, readAttribution } from "@/lib/tracking";
import Icon from "@/components/Icon";
import { asset, IS_PREVIEW } from "@/lib/asset";

// UAE first, then the US/UK/European markets, then everyone else. The default is guessed per visitor (guessCC).
const COUNTRY_CODES = [
  ["+971", "🇦🇪 +971"], ["+44", "🇬🇧 +44"], ["+1", "🇺🇸 +1"], ["+49", "🇩🇪 +49"], ["+33", "🇫🇷 +33"],
  ["+39", "🇮🇹 +39"], ["+34", "🇪🇸 +34"], ["+31", "🇳🇱 +31"], ["+32", "🇧🇪 +32"], ["+41", "🇨🇭 +41"],
  ["+43", "🇦🇹 +43"], ["+353", "🇮🇪 +353"], ["+351", "🇵🇹 +351"], ["+46", "🇸🇪 +46"], ["+47", "🇳🇴 +47"],
  ["+45", "🇩🇰 +45"], ["+358", "🇫🇮 +358"], ["+48", "🇵🇱 +48"], ["+420", "🇨🇿 +420"], ["+61", "🇦🇺 +61"],
  ["+64", "🇳🇿 +64"], ["+7", "🇷🇺 +7"], ["+966", "🇸🇦 +966"], ["+974", "🇶🇦 +974"], ["+965", "🇰🇼 +965"],
  ["+968", "🇴🇲 +968"], ["+973", "🇧🇭 +973"], ["+20", "🇪🇬 +20"], ["+90", "🇹🇷 +90"], ["+91", "🇮🇳 +91"],
  ["+92", "🇵🇰 +92"], ["+880", "🇧🇩 +880"], ["+94", "🇱🇰 +94"], ["+63", "🇵🇭 +63"], ["+86", "🇨🇳 +86"],
  ["+234", "🇳🇬 +234"],
];

// Region (ISO country) -> dialling code, for the codes listed above.
const REGION_CC: Record<string, string> = {
  AE: "+971", GB: "+44", US: "+1", CA: "+1", DE: "+49", FR: "+33", IT: "+39", ES: "+34", NL: "+31", BE: "+32",
  CH: "+41", AT: "+43", IE: "+353", PT: "+351", SE: "+46", NO: "+47", DK: "+45", FI: "+358", PL: "+48", CZ: "+420",
  AU: "+61", NZ: "+64", RU: "+7", SA: "+966", QA: "+974", KW: "+965", OM: "+968", BH: "+973", EG: "+20", TR: "+90",
  IN: "+91", PK: "+92", BD: "+880", LK: "+94", PH: "+63", CN: "+86", NG: "+234",
};
// Time zone -> dialling code (visitors planning from home).
const TZ_CC: [RegExp, string][] = [
  [/^Europe\/(London|Guernsey|Jersey|Isle_of_Man)$/, "+44"], [/^Europe\/Dublin$/, "+353"], [/^Europe\/Berlin$/, "+49"],
  [/^Europe\/Paris$/, "+33"], [/^Europe\/Rome$/, "+39"], [/^(Europe\/Madrid|Atlantic\/Canary)$/, "+34"],
  [/^Europe\/Amsterdam$/, "+31"], [/^Europe\/Brussels$/, "+32"], [/^Europe\/Zurich$/, "+41"], [/^Europe\/Vienna$/, "+43"],
  [/^(Europe\/Lisbon|Atlantic\/(Madeira|Azores))$/, "+351"], [/^Europe\/Stockholm$/, "+46"], [/^Europe\/Oslo$/, "+47"],
  [/^Europe\/Copenhagen$/, "+45"], [/^Europe\/Helsinki$/, "+358"], [/^Europe\/Warsaw$/, "+48"], [/^Europe\/Prague$/, "+420"],
  [/^Europe\/Moscow$/, "+7"], [/^America\/(?!Mexico|Sao|Argentina|Bogota|Lima|Santiago|Caracas)/, "+1"],
  [/^Australia\//, "+61"], [/^Pacific\/Auckland$/, "+64"], [/^Asia\/(Kolkata|Calcutta)$/, "+91"], [/^Asia\/Karachi$/, "+92"],
  [/^Asia\/Riyadh$/, "+966"], [/^Asia\/Qatar$/, "+974"], [/^Asia\/Kuwait$/, "+965"], [/^Asia\/Muscat$/, "+968"],
  [/^Asia\/Bahrain$/, "+973"], [/^Asia\/Dhaka$/, "+880"], [/^Asia\/Colombo$/, "+94"], [/^Asia\/Manila$/, "+63"],
  [/^Asia\/Shanghai$/, "+86"], [/^Africa\/Cairo$/, "+20"], [/^(Europe|Asia)\/Istanbul$/, "+90"], [/^Africa\/Lagos$/, "+234"],
];
// Language regions too generic to trust on their own (many UAE phones are set to en-US).
const WEAK_REGIONS = new Set(["US", "AE"]);

/** Best guess of the visitor's own dialling code. Tourists already in Dubai have a Dubai time zone,
 *  so for them the browser language region (e.g. en-GB, de-DE) decides. */
function guessCC(): string {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
    const regions = (navigator.languages || [navigator.language]).map((l) => (l.split("-")[1] || "").toUpperCase()).filter(Boolean);
    if (tz === "Asia/Dubai") {
      const strong = regions.find((r) => REGION_CC[r] && !WEAK_REGIONS.has(r));
      return strong ? REGION_CC[strong] : "+971";
    }
    const byTz = TZ_CC.find(([re]) => re.test(tz));
    if (byTz) return byTz[1];
    const byLang = regions.find((r) => REGION_CC[r]);
    if (byLang) return REGION_CC[byLang];
  } catch {}
  return "+971";
}

const PHONE_PLACEHOLDER: Record<string, string> = { "+971": "50 123 4567", "+44": "7400 123456", "+1": "201 555 0123", "+49": "151 23456789", "+33": "6 12 34 56 78" };

type ReplyVia = "whatsapp" | "email" | "call";
const REPLY_OPTIONS: { v: ReplyVia; l: string }[] = [
  { v: "whatsapp", l: "WhatsApp" }, { v: "email", l: "Email" }, { v: "call", l: "Call / SMS" },
];
const SUBMIT_LABEL: Record<ReplyVia, string> = { whatsapp: "Get my price on WhatsApp", email: "Get my price by email", call: "Get my price" };

const iso = (d: Date) => new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
const addDays = (n: number) => { const d = new Date(); d.setDate(d.getDate() + n); return iso(d); };
const dayLabel = (n: number) => { const d = new Date(); d.setDate(d.getDate() + n); return d.toLocaleDateString("en-GB", { weekday: "short", day: "numeric" }); };

function Stepper({ label, value, set, min, max, hint }: { label: string; value: number; set: (n: number) => void; min: number; max: number; hint?: string }) {
  return (
    <div className="stepper">
      <span className="stepper-l">{label}{hint && <small>{hint}</small>}</span>
      <div className="stepper-c">
        <button type="button" aria-label={`Fewer ${label}`} onClick={() => set(Math.max(min, value - 1))} disabled={value <= min}><Icon name="minus" size={16} /></button>
        <output aria-live="polite">{value}</output>
        <button type="button" aria-label={`More ${label}`} onClick={() => set(Math.min(max, value + 1))} disabled={value >= max}><Icon name="plus" size={16} /></button>
      </div>
    </div>
  );
}

export default function LeadForm({ id = "lead-form", title = "Check availability & price" }: { id?: string; title?: string }) {
  const [step, setStep] = useState<1 | 2>(1);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [pkgId, setPkgId] = useState("");
  const [date, setDate] = useState("");
  const [vehicles, setVehicles] = useState(1);
  const [riders, setRiders] = useState(2);
  const [slot, setSlot] = useState<string>("Flexible");
  const [pickupWanted, setPickupWanted] = useState(false);
  const [cc, setCc] = useState("+971");
  const [reply, setReply] = useState<ReplyVia>("whatsapp");
  const startedAt = useRef<number>(0);
  const dateRef = useRef<HTMLInputElement>(null);
  const pkgRef = useRef<HTMLSelectElement>(null);

  // Dates are computed in the browser (the HTML is pre-built, so build-time dates would be stale).
  const [quick, setQuick] = useState([{ l: "Today", v: "" }, { l: "Tomorrow", v: "" }, { l: "+2 days", v: "" }]);
  const [minDate, setMinDate] = useState("");
  useEffect(() => {
    setQuick([{ l: "Today", v: addDays(0) }, { l: "Tomorrow", v: addDays(1) }, { l: dayLabel(2), v: addDays(2) }]);
    setMinDate(addDays(0));
    setCc(guessCC());
  }, []);
  const pkg = packageById(pkgId);
  const estimate = pkg ? pkg.price * vehicles : 0;
  // Riders can't be fewer than vehicles (each vehicle needs a driver).
  const setVehiclesSafe = (n: number) => { setVehicles(n); if (riders < n) setRiders(n); };
  const setRidersSafe = (n: number) => { setRiders(Math.max(n, vehicles)); };

  const markStart = () => {
    if (!startedAt.current) { startedAt.current = Date.now(); pushDL({ event: "form_start", form_id: id }); }
  };

  const next = () => {
    if (!pkgRef.current!.reportValidity()) return;
    if (!date) { setError("Please choose your date."); dateRef.current?.focus(); return; }
    setError("");
    setStep(2);
    pushDL({ event: "form_step", form_id: id, step: 2, package: pkgId });
  };

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (step === 1) return next();
    const f = e.currentTarget;
    if (!f.reportValidity()) return;
    const fd = new FormData(f);
    const local = String(fd.get("phone_local") || "").replace(/[^\d]/g, "").replace(/^0+/, "");
    const phone = `${fd.get("cc")}${local}`;
    if (local.length < 6 || local.length > 13) { setError(`Please enter a valid ${reply === "whatsapp" ? "WhatsApp" : "phone"} number.`); return; }
    const leadId = crypto.randomUUID();
    const payload = {
      lead_id: leadId,
      name: String(fd.get("name") || "").trim(),
      phone,
      email: String(fd.get("email") || "").trim(),
      package: pkgId, date, vehicles, riders, time_slot: slot,
      transport: pickupWanted ? "pickup" : "base",
      pickup: pickupWanted ? String(fd.get("pickup") || "").trim() : "",
      reply_via: reply,
      company: String(fd.get("company") || ""), // honeypot
      elapsed_ms: startedAt.current ? Date.now() - startedAt.current : 0,
      attribution: readAttribution(),
      page: location.href,
    };
    setBusy(true); setError("");
    try {
      let data: { ok?: boolean; error?: string; value?: number } = { ok: true, value: estimate };
      if (!IS_PREVIEW) {
        const res = await fetch(asset("/api/lead"), { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
        data = (await res.json().catch(() => ({}))) as typeof data;
        if (!res.ok || !data.ok) throw new Error(data.error || "Something went wrong");
      }
      sessionStorage.setItem("bdb_lead", JSON.stringify({ lead_id: leadId, name: payload.name, phone, email: payload.email, package: pkgId, date, vehicles, riders, time_slot: slot, transport: payload.transport, pickup: payload.pickup, reply_via: reply, value: data.value || estimate }));
      location.href = asset("/thank-you");
    } catch (err) {
      setBusy(false);
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again or message us on WhatsApp.");
    }
  }

  return (
    <form id={id} className="lead-form" onSubmit={onSubmit} onFocus={markStart} onClick={markStart}>
      <div className="form-head">
        <div>
          <p className="form-title">{title}</p>
          <p className="form-sub">Takes 30 seconds · No payment now</p>
        </div>
        <span className="form-step">Step {step}/2</span>
      </div>
      <div className="bar"><span style={{ width: step === 1 ? "50%" : "100%" }} /></div>

      <fieldset hidden={step !== 1}>
        <label className="fl">
          <span>Choose your ride</span>
          <select ref={pkgRef} name="package" required value={pkgId} onChange={(e) => setPkgId(e.target.value)}>
            <option value="" disabled>Select a ride</option>
            {FORM_PACKAGE_OPTIONS.map((o) => <option key={o.id} value={o.id}>{o.label}</option>)}
          </select>
        </label>

        <div className="fl">
          <span>When?</span>
          <div className="chips">
            {quick.map((q) => (
              <button key={q.l} type="button" className={`chip ${q.v && date === q.v ? "on" : ""}`} onClick={() => { if (q.v) { setDate(q.v); setError(""); } }}>{q.l}</button>
            ))}
            <input ref={dateRef} type="date" name="date" aria-label="Pick a date" className={`chip-date ${date && !quick.some((q) => q.v === date) ? "on" : ""}`}
              min={minDate || undefined} value={date} onChange={(e) => { setDate(e.target.value); setError(""); }} />
          </div>
        </div>

        <div className="fl">
          <span>Time of day</span>
          <div className="chips" role="radiogroup" aria-label="Time of day">
            {TIME_SLOTS.map((t) => (
              <button key={t} type="button" role="radio" aria-checked={slot === t} className={`chip ${slot === t ? "on" : ""}`} onClick={() => setSlot(t)}>{t}</button>
            ))}
          </div>
        </div>

        <div className="steppers">
          <Stepper label="Vehicles" value={vehicles} set={setVehiclesSafe} min={1} max={10} />
          <Stepper label="Riders" hint="incl. passengers" value={riders} set={setRidersSafe} min={1} max={40} />
        </div>

        <div className={`estimate ${pkg ? "show" : ""}`} aria-live="polite">
          {pkg ? (
            <>
              <span>Estimated total</span>
              <strong>AED {estimate.toLocaleString("en")}</strong>
              <small>{vehicles} vehicle{vehicles > 1 ? "s" : ""} × AED {pkg.price.toLocaleString("en")} · price per vehicle, confirmed on WhatsApp</small>
            </>
          ) : pkgId === "help-me-choose" ? (
            <span>We&apos;ll suggest the best ride for your group</span>
          ) : (
            <span>Select a ride to see your estimated price</span>
          )}
        </div>

        <button type="button" className="btn btn-primary btn-lg btn-block" onClick={next}>
          Check availability <Icon name="arrow" />
        </button>
      </fieldset>

      <fieldset hidden={step !== 2}>
        <p className="almost">Almost done! Where should we send your price?</p>
        <div className="fl">
          <span>Reply to me by</span>
          <div className="reply" role="radiogroup" aria-label="Reply to me by">
            {REPLY_OPTIONS.map((o) => (
              <button key={o.v} type="button" role="radio" aria-checked={reply === o.v} className={`chip ${reply === o.v ? "on" : ""}`} onClick={() => { setReply(o.v); setError(""); }}>{o.l}</button>
            ))}
          </div>
        </div>
        <label className="fl">
          <span>Full name</span>
          <input name="name" autoComplete="name" required={step === 2} maxLength={80} placeholder="e.g. Sarah Ahmed" />
        </label>
        <label className="fl">
          <span>{reply === "whatsapp" ? "WhatsApp number" : "Phone number"}</span>
          <div className="phone">
            <select name="cc" value={cc} onChange={(e) => setCc(e.target.value)} aria-label="Country code">
              {COUNTRY_CODES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
            </select>
            <input name="phone_local" type="tel" autoComplete="tel-national" inputMode="tel" required={step === 2} placeholder={PHONE_PLACEHOLDER[cc] || "Phone number"} />
          </div>
        </label>
        <div className="fl">
          <span>Getting to our base (Al Badayer)</span>
          <div className="reply" role="radiogroup" aria-label="Getting to our base">
            <button type="button" role="radio" aria-checked={!pickupWanted} className={`chip ${!pickupWanted ? "on" : ""}`} onClick={() => setPickupWanted(false)}>I&apos;ll drive there</button>
            <button type="button" role="radio" aria-checked={pickupWanted} className={`chip ${pickupWanted ? "on" : ""}`} onClick={() => setPickupWanted(true)}>Hotel pickup</button>
          </div>
        </div>
        {pickupWanted && (
          <label className="fl">
            <span>Hotel or pickup area <em>(pickup is quoted with your price)</em></span>
            <input name="pickup" maxLength={120} placeholder="e.g. JBR, Downtown, Business Bay" />
          </label>
        )}
        <label className="fl">
          <span>Email {reply !== "email" && <em>(optional)</em>}</span>
          <input name="email" type="email" autoComplete="email" maxLength={120} required={step === 2 && reply === "email"} placeholder="you@email.com" />
        </label>
        <input name="company" tabIndex={-1} autoComplete="off" className="hp" aria-hidden="true" />
        <button type="submit" className="btn btn-primary btn-lg btn-block" disabled={busy}>
          {busy ? "Sending…" : <>{SUBMIT_LABEL[reply]} <Icon name="arrow" /></>}
        </button>
        <button type="button" className="link-back" onClick={() => setStep(1)}>← Change ride or date</button>
      </fieldset>

      {error && <p className="form-error" role="alert">{error}</p>}

      <ul className="form-trust">
        <li><Icon name="lock" size={14} /> No payment now</li>
        <li><Icon name="clock" size={14} /> Reply in minutes</li>
        <li><Icon name="shield" size={14} /> No spam, ever</li>
      </ul>
    </form>
  );
}
