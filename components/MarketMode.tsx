"use client";
import { useEffect } from "react";
import { isIntl } from "@/lib/market";
import { pushDL } from "@/lib/tracking";

/** Switches the page into international mode (CSS class on <html>) when the visit came in on ?m=intl. */
export default function MarketMode() {
  useEffect(() => {
    if (!isIntl()) return;
    document.documentElement.classList.add("m-intl");
    pushDL({ event: "landing_market", market: "intl" });
  }, []);
  return null;
}
