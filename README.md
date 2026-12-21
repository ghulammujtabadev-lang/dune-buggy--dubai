# Best Dunes Buggy Dubai — booking landing page

Landing page for Google Ads at **https://book.bestdunesbuggydubai.com**: dune buggy, quad bike and KTM dirt bike rides.
A two-step form sends each request to GoHighLevel, and a WhatsApp button and thank-you page work the same way as on Maverick Safari.

- **Stack:** Next.js static export on Cloudflare Pages, plus one Pages Function (`functions/api/lead.ts`) for the form.
- **Content and prices:** `lib/site.ts`. Keep the `PACKAGES` prices in `functions/api/lead.ts` in sync.
- **WhatsApp / calls:** +971 50 942 7201 (`SITE.whatsapp`, `SITE.phone`).

## What happens when someone sends the form

1. A new contact is created in the GHL location shared with Maverick Safari (`cp6Z02inGKSRvMMNdWrO`).
   - If the phone or email already belongs to a contact (often a safari guest), that contact's fields are **not changed**:
     the safari conversion upload uses its Google click ID, and the safari workflows use its tour fields.
     The buggy request goes only into the tags, the note and the buggy deal.
   - Source: "Buggy Landing Page" or "Google Ads - Buggy Landing Page".
   - It carries the Google click ID, UTMs and landing page (custom fields and GHL attribution).
   - Ride → `tour_type`, date → `tour_date`, time of day → `pickup_time`, pickup → `pickup_location`, and `your_website` = bestdunesbuggydubai.com.
2. Tags: `bdb-lead`, `bdb-pkg-<ride>`, `bdb-reply-<whatsapp|email|call>`, plus `bdb-google-ads`, `bdb-hotel-pickup` and `bdb-market-intl` when they apply.
   - **No automations.** The Maverick workflows run on `new-enquiry` and other safari tags, and this page never adds them.
   - In GHL, filter Contacts by the tag `bdb-lead` to see every buggy lead.
3. A note with the full request (ride, date, time of day, vehicles, riders, pickup, reply method, estimate).
4. An opportunity in the **"Buggy & Quad Leads"** pipeline, stage "New Lead", valued at the estimate (set in `wrangler.toml`).
   - Stages: New Lead → Quoted on WhatsApp → Booking Confirmed → Ride Completed. Use GHL's Won/Lost status for the outcome.
   - If the contact already has an open buggy opportunity, it is updated instead of duplicated.
5. The visitor lands on `/thank-you`, which:
   - shows a summary of the request;
   - offers a WhatsApp button with the request prefilled;
   - sends the Google Ads conversion, "Buggy LP – Lead Form" (`SITE.adsLeadLabel`), once per lead, valued at the estimate.

## Settings

| Where | What |
|---|---|
| Cloudflare Pages → Settings → Variables and Secrets | `GHL_API_TOKEN` (Secret): the GHL private integration token for this form. Scopes: View/Edit Contacts and View/Edit Opportunities. |
| `wrangler.toml` | `GHL_LOCATION_ID`, `GHL_PIPELINE_ID` / `GHL_STAGE_ID` (empty both to skip opportunities), `ALLOWED_ORIGINS`. |
| `lib/site.ts` → `adsLeadLabel` | `5nImCJjggM4dEPSyuvcC`: Google Ads conversion action "Buggy LP – Lead Form" (account AW-787388788). Empty = no conversion is sent. |
| `lib/site.ts` → `adsClickLabel` | Optional secondary conversion for WhatsApp / call clicks. |
| `lib/site.ts` → `googleRating` | Your real Google score and review count. Leave `null` until you have the exact numbers. |
| `lib/site.ts` → `gtmId` | Optional GTM container. Empty = only the Google Ads tag loads. Don't reuse the Maverick container. |

## Ad URLs

- `/?pkg=<id>` matches the headline to the ad and preselects the ride.
  - Ride ids: `canam-x3-2`, `canam-x3-4`, `polaris-4`, `polaris-2`, `polaris-rs1`, `quad-570`, `ktm-1h`, `ktm-day`.
- `/?m=intl` tags the lead `bdb-market-intl` (for campaigns aimed at overseas visitors).
  - US$ prices are always shown under the AED prices.
- `?consent=show` previews the EEA/UK cookie banner. Consent Mode v2 defaults to denied in the EEA, UK and Switzerland.

## Deploy (Cloudflare Pages)

1. Create a Pages project from this repo.
   - Framework preset: Next.js (Static HTML Export).
   - Build command: `npm run build`. Output directory: `out`.
2. Add the `GHL_API_TOKEN` secret (Production and Preview).
3. Custom domain: `book.bestdunesbuggydubai.com`. In DNS, add a CNAME `book` → `dune-buggy--dubai.pages.dev`.

## Develop

```bash
npm ci
npm run dev
```

```bash
npm run typecheck && npm run build
```
