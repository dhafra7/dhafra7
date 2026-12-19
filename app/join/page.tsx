import type { Metadata } from "next";
import JoinForm from "./JoinForm";
import { getT } from "@/lib/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return {
    title: t("Join your emirate's team"),
    description: t("Apply to represent your emirate in Dhafra7, a championship staged inside Al Dhafra's festivals."),
  };
}

export default function JoinPage() {
  return <JoinForm />;
}
