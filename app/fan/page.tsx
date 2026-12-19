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

export default async function FanPage() {
  const t = await getT();
  return (
    <main className="fan-page">
      <header className="page-header">
        <p className="eyebrow">{t("Free fan pass")}</p>
        <h1>{t("Back your emirate")}</h1>
        <p className="lead">
          {t("Pick a team. Get a free pass. Show it at a partner cafe in Al Dhafra.")}
        </p>
      </header>
      <FanPassMaker />
    </main>
  );
}
