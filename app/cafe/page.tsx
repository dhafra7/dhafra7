import type { Metadata } from "next";
import { getT } from "@/lib/i18n/server";
import CafeDesk from "./CafeDesk";
import "./cafe.css";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Partner cafe"), description: t("Check a Dhafra7 fan pass and record its use.") };
}

export default function CafePage() {
  return (
    <main className="cafe-page">
      <CafeDesk />
    </main>
  );
}
