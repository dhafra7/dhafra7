import type { Metadata } from "next";
import StatusCheck from "./StatusCheck";

export const metadata: Metadata = { title: "Check your application" };

export default async function StatusPage({ searchParams }: { searchParams: Promise<{ id?: string | string[]; lang?: string | string[] }> }) {
  const { id, lang } = await searchParams;
  const initialLang = lang === "ar" ? "ar" : "en";
  const initialId = typeof id === "string" ? id : "";
  return <StatusCheck initialLang={initialLang} initialId={initialId} />;
}
