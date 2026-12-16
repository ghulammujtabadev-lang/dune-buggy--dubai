import type { Metadata, Viewport } from "next";
import Tracking from "@/components/Tracking";
import ConsentBanner from "@/components/ConsentBanner";
import MarketMode from "@/components/MarketMode";
import { CONSENT_KEY, CONSENT_REGIONS } from "@/lib/consent";
import { SITE } from "@/lib/site";
import { asset, IS_PREVIEW } from "@/lib/asset";
import "@fontsource-variable/plus-jakarta-sans";
import "./globals.css";

export const metadata: Metadata = {
  title: "Dune Buggy & Quad Bike Dubai | Best Dunes Buggy Dubai",
  description: "Dune buggy, quad bike and KTM dirt bike rides on the Dubai red dunes: Can-Am X3 Turbo, Polaris RZR, 570cc quads. Guide, safety gear & fuel included. Fast WhatsApp confirmation.",
  // Ad landing page: keep it out of organic search so it doesn't compete with the main site.
  robots: { index: false, follow: true },
  icons: { icon: asset("/favicon.webp") },
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#0b1530" };

// EEA/UK/CH visitors default to denied (Consent Mode v2); everyone else granted.
// A choice saved by the cookie banner (components/ConsentBanner.tsx) is re-applied on every page load,
// before the Google tag and the thank-you conversion run. GTM loads only if SITE.gtmId is set.
const gtmSnippet = SITE.gtmId
  ? `(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${SITE.gtmId}');`
  : "";
const consentAndGtm = `
window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}
gtag('consent','default',{ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',analytics_storage:'denied',region:${JSON.stringify(CONSENT_REGIONS)},wait_for_update:500});
gtag('consent','default',{ad_storage:'granted',ad_user_data:'granted',ad_personalization:'granted',analytics_storage:'granted'});
try{var c=localStorage.getItem('${CONSENT_KEY}');if(c==='granted'||c==='denied'){gtag('consent','update',{ad_storage:c,ad_user_data:c,ad_personalization:c,analytics_storage:c});}}catch(e){}
gtag('js',new Date());gtag('config','${SITE.adsId}',{allow_enhanced_conversions:true});
${gtmSnippet}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        {/* Preview builds (GitHub Pages) load no tracking, so test submissions never reach Google Ads/GA4 */}
        {!IS_PREVIEW && <script dangerouslySetInnerHTML={{ __html: consentAndGtm }} />}
        {!IS_PREVIEW && <script async src={`https://www.googletagmanager.com/gtag/js?id=${SITE.adsId}`} />}
      </head>
      <body>
        {!IS_PREVIEW && SITE.gtmId && (
        <noscript>
          <iframe src={`https://www.googletagmanager.com/ns.html?id=${SITE.gtmId}`} height="0" width="0" style={{ display: "none", visibility: "hidden" }} />
        </noscript>
        )}
        <Tracking />
        <MarketMode />
        {children}
        <ConsentBanner />
      </body>
    </html>
  );
}
