import type { Metadata } from "next";
import QRCode from "qrcode";
import { getStore } from "@/lib/store";
import { CAFE_LOGOS, type FanPass, type Redemption } from "@/lib/fanpass";
import type { Application, CrewApplicant } from "@/lib/types";
import "@/components/miniboard.css";
import "@/components/partners.css";
import { getT } from "@/lib/i18n/server";
import JudgesContent, { type LiveCount } from "./JudgesContent";
import "./judges.css";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getT())("For the judges") };
}
export const dynamic = "force-dynamic";

// The judge link and its artwork are the same for every request.
const judgeQR = QRCode.toString("https://dhafra7.com/judge", {
  type: "svg", margin: 0, color: { dark: "#2a0f06", light: "#ffffff" },
});

async function counts(): Promise<LiveCount[] | null> {
  try {
    const s = getStore();
    const [passes, visits, apps, crew, preds] = await Promise.all([
      s.list<FanPass>("fanpass"),
      s.list<Redemption>("redemption"),
      s.list<Application>("application"),
      s.list<CrewApplicant>("applicant"),
      s.list<unknown>("prediction"),
    ]);
    const real = visits.filter((v) => !v.test).length;
    return [
      { n: apps.length, label: "team applications" },
      { n: crew.length, label: "youth crew sign-ups" },
      { n: passes.length, label: "fan passes made" },
      { n: preds.length, label: "fan predictions" },
      { n: real, label: "real cafe visits" },
      { n: visits.length - real, label: "test cafe visits" },
    ];
  } catch {
    return null;
  }
}

export default async function JudgesPage() {
  const [qr, live] = await Promise.all([judgeQR, counts()]);
  return <JudgesContent qr={qr} live={live} cafeLogos={CAFE_LOGOS} />;
}
