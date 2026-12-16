// Consent Mode v2 helpers shared by the <head> script (app/layout.tsx) and the cookie banner.

/** Countries where Google requires consent (EEA + UK + Switzerland). Ads/analytics storage defaults to "denied" here. */
export const CONSENT_REGIONS = [
  "AT", "BE", "BG", "HR", "CY", "CZ", "DK", "EE", "FI", "FR", "DE", "GR", "HU", "IE", "IT", "LV", "LT", "LU", "MT", "NL",
  "PL", "PT", "RO", "SK", "SI", "ES", "SE", "IS", "LI", "NO", "GB", "CH",
];

/** localStorage key holding the visitor's choice: "granted" | "denied". */
export const CONSENT_KEY = "bdb_consent";

export type ConsentChoice = "granted" | "denied";

export const consentState = (c: ConsentChoice) => ({
  ad_storage: c,
  ad_user_data: c,
  ad_personalization: c,
  analytics_storage: c,
});
