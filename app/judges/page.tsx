import type { Metadata } from "next";
import QRCode from "qrcode";
import { CAFE_LOGOS } from "@/lib/fanpass";
import "@/components/miniboard.css";
import "@/components/partners.css";
import { getT } from "@/lib/i18n/server";
import JudgesContent from "./JudgesContent";
import "./judges.css";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getT())("For the judges") };
}
export const dynamic = "force-dynamic";

// The judge link and its artwork are the same for every request.
const judgeQR = QRCode.toString("https://dhafra7.com/judge", {
  type: "svg", margin: 0, color: { dark: "#2a0f06", light: "#ffffff" },
});

export default async function JudgesPage() {
  return <JudgesContent qr={await judgeQR} cafeLogos={CAFE_LOGOS} />;
}
