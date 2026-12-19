import type { Metadata } from "next";
import { getT } from "@/lib/i18n/server";
import FanPassMaker from "./FanPassMaker";
import "./fan.css";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return {
    title: t("Free fan pass"),
    description: t("Pick your emirate team. Get a free pass. Use it at partner cafes in Al Dhafra."),
  };
}

export default function FanPage() {
  return (
    <main className="fan-page">
      <FanPassMaker />
    </main>
  );
}
