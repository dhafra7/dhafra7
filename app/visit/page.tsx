import type { Metadata } from "next";
import { getT } from "@/lib/i18n/server";
import VisitContent from "./VisitContent";
import "./visit.css";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getT())("Plan your visit") };
}

export default function VisitPage() {
  return <VisitContent />;
}
