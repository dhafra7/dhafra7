import type { Metadata } from "next";
import { getT } from "@/lib/i18n/server";
import Experience from "./Experience";
import "./experience.css";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return {
    title: t("Experience the Championship"),
    description: t("Back an emirate, predict the winners, and watch two simulated rounds live, from Liwa to Dalma."),
  };
}

export default function ExperiencePage() {
  return (
    <main className="experience-page">
      <Experience />
    </main>
  );
}
