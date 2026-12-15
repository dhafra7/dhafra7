import type { Metadata } from "next";
import StatusCheck from "./StatusCheck";

export const metadata: Metadata = { title: "Check your application" };

export default function StatusPage() {
  return <StatusCheck />;
}
