// "International" mode for overseas travellers (?m=intl in the ad's final URL).
// Shows approximate US$ prices and tags the lead "bdb-market-intl" in GHL.
// Applied client-side (the page is a static export): <MarketMode/> adds the "m-intl" class to <html>.

export const INTL_PARAM = "m";
export const INTL_VALUE = "intl";
const KEY = "bdb_market";

/** AED is pegged to the US dollar at 3.6725. */
export const AED_PER_USD = 3.6725;
export const usd = (aed: number) => Math.round(aed / AED_PER_USD);

/** True when this visit came in on ?m=intl (remembered for the rest of the browser session). */
export function isIntl(): boolean {
  if (typeof window === "undefined") return false;
  try {
    if (new URLSearchParams(location.search).get(INTL_PARAM) === INTL_VALUE) {
      sessionStorage.setItem(KEY, INTL_VALUE);
      return true;
    }
    return sessionStorage.getItem(KEY) === INTL_VALUE;
  } catch {
    return false;
  }
}
