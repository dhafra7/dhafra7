import type { Metadata } from "next";
import { publicState } from "@/lib/api";
import { getT } from "@/lib/i18n/server";
import "./programme.css";
import "./season.css";
import SeasonContent from "./SeasonContent";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getT())("Season calendar") };
}

export const revalidate = 10;

export default async function SeasonPage() {
  const { round, challenges } = await publicState();
  return <SeasonContent round={round} challenges={challenges} />;
}
