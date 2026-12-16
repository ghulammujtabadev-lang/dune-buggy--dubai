import type { Metadata } from "next";
import ThankYou from "@/components/ThankYou";

export const metadata: Metadata = {
  title: "Request received | Best Dunes Buggy Dubai",
  robots: { index: false, follow: false },
};

export default function Page() {
  return <ThankYou />;
}
