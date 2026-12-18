import type { Metadata } from "next";
import CafeDesk from "./CafeDesk";
import "./cafe.css";

export const metadata: Metadata = { title: "Partner cafe", description: "Check a Dhafra7 fan pass and record its use." };

export default function CafePage() {
  return (
    <main className="cafe-page">
      <CafeDesk />
    </main>
  );
}
