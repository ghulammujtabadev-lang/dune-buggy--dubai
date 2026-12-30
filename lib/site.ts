import { asset } from "@/lib/asset";

// Central content + settings for the landing page. Edit prices/copy here
// (and keep functions/api/lead.ts PACKAGES in sync).

export const SITE = {
  brand: "Best Dunes Buggy Dubai",
  domain: "bestdunesbuggydubai.com",
  mainSite: "https://bestdunesbuggydubai.com",
  whatsapp: "971525081450", // digits only, used for wa.me links
  whatsappDisplay: "+971 52 508 1450",
  phone: "971525081450", // digits only, used for tel: links (calls)
  // Optional Google Tag Manager container. Leave empty: the page then loads only the Google Ads tag (gtag.js).
  // Do NOT reuse the Maverick Safari container here.
  gtmId: process.env.NEXT_PUBLIC_GTM_ID || "",
  currency: "AED",
  // Google Ads (same account as Maverick Safari). adsLeadLabel = conversion action "Buggy LP – Lead Form",
  // fired once per lead on the thank-you page with the price estimate as value (empty = no conversion is sent).
  adsId: "AW-787388788",
  adsLeadLabel: "5nImCJjggM4dEPSyuvcC",
  // Optional secondary conversion "Buggy LP – WhatsApp / Call Click". Paste its label to switch it on.
  adsClickLabel: "",
  // Your real Google rating, shown in the hero and reviews section when filled in, e.g.
  // { score: 4.9, count: 161, url: "https://g.page/r/..." }. Leave null to show "Loved by riders on Google".
  // Never enter numbers that aren't on your Google Business Profile (Google Ads misrepresentation policy).
  googleRating: null as null | { score: number; count: number; url?: string },
};

export type Pkg = {
  id: string;
  name: string;
  short: string; // name used in the form and messages
  price: number;
  unit: "vehicle";
  time: string;
  seats: number;
  tag?: string;
  blurb: string;
  img: string;
  includes: string[];
};

const BASE_INCLUDES = ["Guide & safety briefing", "Helmet & safety gear", "Fuel included"];
const seatsLine = (n: number) => (n === 1 ? "1 seat: just you" : n === 2 ? "2 seats: driver + passenger" : `${n} seats: share with your group`);
const pkg = (p: Omit<Pkg, "unit" | "includes"> & { includes?: string[] }): Pkg => ({
  ...p,
  unit: "vehicle",
  includes: p.includes || [...BASE_INCLUDES, seatsLine(p.seats)],
});

export const PACKAGES: Pkg[] = [
  pkg({
    id: "ktm-1h",
    img: asset("/img/ktm-1h.webp"),
    name: "KTM 450cc Dirt Bike",
    short: "KTM 450cc dirt bike (1 hour)",
    price: 700,
    time: "1 hour · 1 rider",
    seats: 1,
    tag: "Dirt bike riders",
    blurb: "A KTM 450 enduro bike on soft desert sand: one hour of pure riding.",
    includes: [...BASE_INCLUDES, "1 rider per bike"],
  }),
  pkg({
    id: "ktm-day",
    img: asset("/img/ktm-day.webp"),
    name: "KTM 450cc Full-Day Rental",
    short: "KTM 450cc dirt bike (full day)",
    price: 1800,
    time: "Full day · 1 rider",
    seats: 1,
    blurb: "The KTM 450 for a whole day in the desert, at your own pace.",
    includes: [...BASE_INCLUDES, "1 rider per bike"],
  }),
  pkg({
    id: "quad-570",
    img: asset("/img/quad-570.webp"),
    name: "Quad Bike 570cc",
    short: "Quad bike 570cc",
    price: 350,
    time: "1 hour · 1 rider",
    seats: 1,
    tag: "Lowest price",
    blurb: "The classic Dubai desert ride: a 570cc quad bike on the open dunes.",
    includes: [...BASE_INCLUDES, "1 rider per quad"],
  }),
  pkg({
    id: "polaris-rs1",
    img: asset("/img/polaris-rs1.webp"),
    name: "Polaris RZR RS1 Single Seater",
    short: "Polaris RZR RS1 (1 seat)",
    price: 600,
    time: "45 min · 1 seat",
    seats: 1,
    tag: "Solo drivers",
    blurb: "A single-seat buggy for solo drivers who want the wheel to themselves.",
  }),
  pkg({
    id: "polaris-2",
    img: asset("/img/polaris-2.webp"),
    name: "Polaris RZR 2-Seater",
    short: "Polaris RZR (2 seats)",
    price: 800,
    time: "45 min · 2 seats",
    seats: 2,
    tag: "Couples",
    blurb: "Drive the red dunes side by side: a dune buggy for two.",
  }),
  pkg({
    id: "polaris-4",
    img: asset("/img/polaris-4.webp"),
    name: "Polaris RZR 4-Seater",
    short: "Polaris RZR (4 seats)",
    price: 1000,
    time: "45 min · 4 seats",
    seats: 4,
    tag: "Families & friends",
    blurb: "A four-seat dune buggy for families and friends who want to share the ride.",
  }),
  pkg({
    id: "canam-x3-2",
    img: asset("/img/canam-x3-2.webp"),
    name: "Can-Am Maverick X3 Turbo",
    short: "Can-Am X3 Turbo (2 seats)",
    price: 1300,
    time: "45 min · 2 seats",
    seats: 2,
    tag: "Most powerful",
    blurb: "Turbocharged and built for the big dunes: the top dune buggy in our fleet.",
  }),
  pkg({
    id: "canam-x3-4",
    img: asset("/img/canam-x3-4.webp"),
    name: "Can-Am Maverick X3 Turbo 4-Seater",
    short: "Can-Am X3 Turbo (4 seats)",
    price: 1800,
    time: "45 min · 4 seats",
    seats: 4,
    tag: "Groups of 4",
    blurb: "The same turbo power with room for four, so the whole group rides together.",
  }),
];

export const FORM_PACKAGE_OPTIONS = [
  ...PACKAGES.map((p) => ({ id: p.id, label: `${p.short} · AED ${p.price.toLocaleString("en")}` })),
  { id: "help-me-choose", label: "Not sure — help me choose" },
];

export function packageById(id: string) {
  return PACKAGES.find((p) => p.id === id);
}

export const TIME_SLOTS = ["Morning", "Afternoon", "Sunset", "Flexible"] as const;

// Real Google reviews (as shown on bestdunesbuggydubai.com). Only add genuine reviews.
export const REVIEWS: { name: string; text: string; translation?: string }[] = [
  { name: "Jamie D.", text: "If your a dirt bike rider this is not to be missed." },
  { name: "David R.", text: "A fantastic 2 hour tour…" },
  { name: "Oleksandr K.", text: "Staff was friendly, definitely highly recommended…" },
];

export const WHY = [
  { title: "Priced per vehicle, not per person", text: "Share a 2- or 4-seat buggy and split the price. What you see in your quote is what you pay." },
  { title: "Real performance machines", text: "Can-Am Maverick X3 Turbo, Polaris RZR, 570cc quads and KTM 450 dirt bikes." },
  { title: "Guide, safety gear & fuel included", text: "Every ride starts with a safety briefing, and a guide rides with you on the dunes." },
  { title: "Fast answers on WhatsApp", text: "Send your date and ride. A real person confirms your price and time slot." },
];

export const FAQ = [
  { q: "Is the price per person or per vehicle?", a: "Per vehicle. A 2-seat buggy fits a driver and a passenger, and a 4-seater fits four, so groups can share one vehicle and split the price." },
  { q: "What's included?", a: "A guide, a safety briefing, a helmet and safety gear, and fuel." },
  { q: "Where do we ride? Do you offer hotel pickup?", a: "Our base is in Al Badayer, on the Dubai–Hatta Road. You can drive there yourself, or ask for hotel pickup when you book and we'll quote it with your price." },
  { q: "Do I need driving experience?", a: "No experience is needed for the buggies and quads: you get a safety briefing first and a guide rides with you. For the KTM dirt bikes, tell us about your riding experience when you book." },
  { q: "How long are the rides? Can I ride for longer?", a: "Buggy rides are 45 minutes, and quad bike and KTM rides are 1 hour. Longer rides are available on request, and the KTM 450 is also available for a full day. Tell us what you'd like in the form or on WhatsApp." },
  { q: "How fast will I get my price and time slot?", a: "Usually within minutes during working hours. Our team confirms your ride, total price and time on WhatsApp." },
  { q: "What should I wear?", a: "Comfortable clothes, closed shoes and sunglasses. A scarf or buff helps with the sand. From November to March, bring a light jacket for sunset rides." },
];

// "Which ride is right for me?" — each card preselects a package in the form.
export const CHOOSER = [
  { who: "Couples", pick: "polaris-2", why: "Side by side in a 2-seat Polaris RZR." },
  { who: "Families & groups of 4", pick: "polaris-4", why: "One 4-seat buggy, one price for the whole group." },
  { who: "Adrenaline lovers", pick: "canam-x3-2", why: "The turbo Can-Am X3, our most powerful buggy." },
  { who: "Solo drivers", pick: "polaris-rs1", why: "The single-seat RZR RS1, all to yourself." },
  { who: "Best price", pick: "quad-570", why: "A 570cc quad bike from AED 350." },
  { who: "Dirt bike riders", pick: "ktm-1h", why: "KTM 450 enduro bikes, by the hour or the day." },
];

export const JOURNEY = [
  { t: "Meet us at our Al Badayer base", d: "Drive in on the Dubai–Hatta Road, or ask for hotel pickup when you book.", img: asset("/img/buggies.webp") },
  { t: "Safety briefing & gear", d: "Your guide explains the controls and fits your helmet and safety gear.", img: asset("/img/guests-wide.webp") },
  { t: "Ride the red dunes with your guide", d: "Follow your guide across the open dunes at your own level.", img: asset("/img/quad-action.webp") },
  { t: "Photo stops on the high dunes", d: "Stop for photos and views across the desert before heading back.", img: asset("/img/dirtbikes.webp") },
];

export const MOSAIC: { img: string; alt: string }[] = [
  { img: "strip-canam-x3-2", alt: "Can-Am Maverick X3 Turbo on the dunes" },
  { img: "strip-polaris-4", alt: "Polaris RZR 4-seater dune buggy" },
  { img: "strip-quad-570", alt: "Quad bike in the desert" },
  { img: "strip-ktm-1h", alt: "KTM 450 dirt bike in the desert" },
];

export const GUEST_PHOTOS: { img: string; alt: string }[] = [
  { img: "strip-buggies", alt: "Three dune buggies lined up in the desert" },
  { img: "strip-canam-x3-2", alt: "Can-Am Maverick X3 Turbo on the dunes" },
  { img: "strip-dirtbikes", alt: "Dirt bikes ready to ride in the desert" },
  { img: "strip-polaris-rs1", alt: "Polaris RZR RS1 single-seat buggy" },
  { img: "guests", alt: "Guests on a dune buggy in the desert" },
  { img: "strip-quad-570", alt: "Quad bike in the desert" },
  { img: "strip-polaris-4", alt: "Polaris RZR 4-seater dune buggy" },
  { img: "strip-ktm-1h", alt: "KTM 450 dirt bike in the desert" },
  { img: "strip-canam-x3-4", alt: "Can-Am Maverick X3 Turbo 4-seater" },
];

// Ad-group message match: /?pkg=<id> swaps the headline and preselects the package.
export const HEADLINES: Record<string, { pre: string; hl: string; post?: string }> = {
  default: { pre: "Best Dune Buggy & Quad Bike Dubai: ride the ", hl: "red dunes" },
  "canam-x3-2": { pre: "Can-Am Maverick X3 Turbo Dubai: ", hl: "full turbo power" },
  "canam-x3-4": { pre: "Can-Am X3 Turbo 4-Seater Dubai: ", hl: "bring the group" },
  "polaris-4": { pre: "Polaris RZR 4-Seater Dubai: ", hl: "one buggy, four friends" },
  "polaris-2": { pre: "Dune Buggy for Two in Dubai: ", hl: "Polaris RZR" },
  "polaris-rs1": { pre: "Single-Seat Dune Buggy Dubai: ", hl: "Polaris RZR RS1" },
  "quad-570": { pre: "Quad Bike Dubai from ", hl: "AED 350" },
  "ktm-1h": { pre: "Dirt Bike Rental Dubai: ", hl: "KTM 450" },
  "ktm-day": { pre: "KTM 450 Full-Day Rental: ", hl: "ride all day" },
};
