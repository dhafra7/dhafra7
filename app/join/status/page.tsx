import type { Metadata } from "next";
import StatusCheck from "./StatusCheck";
import { getT } from "@/lib/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getT())("Check your application") };
}

export default async function StatusPage({ searchParams }: { searchParams: Promise<{ id?: string | string[] }> }) {
  const { id } = await searchParams;
  return <StatusCheck initialId={typeof id === "string" ? id : ""} />;
}
