import type { Metadata } from "next";
import { getT } from "@/lib/i18n/server";
import AboutContent from "./AboutContent";
import "./about.css";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getT())("About and FAQ") };
}

export default function AboutPage() {
  return <AboutContent />;
}
