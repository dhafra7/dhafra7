import type { Metadata } from "next";
import { headers } from "next/headers";
import JoinForm, { type Lang } from "./JoinForm";

export const metadata: Metadata = {
  title: "Join your emirate's team",
  description: "Apply to represent your emirate in Dhafra7, a championship staged inside Al Dhafra's festivals.",
};

export default async function JoinPage({ searchParams }: { searchParams: Promise<{ lang?: string | string[] }> }) {
  const { lang } = await searchParams;
  // Same rule as the form applies in the browser: ?lang= wins, otherwise Arabic for a browser set to Arabic.
  let initialLang: Lang = "en";
  if (lang === "ar") initialLang = "ar";
  else if (lang !== "en") {
    const accept = (await headers()).get("accept-language") ?? "";
    if (accept.trim().toLowerCase().startsWith("ar")) initialLang = "ar";
  }
  return <JoinForm initialLang={initialLang} />;
}
