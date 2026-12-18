import type { Metadata } from "next";
import FanPassMaker from "./FanPassMaker";
import "./fan.css";

export const metadata: Metadata = {
  title: "Free fan pass",
  description: "Pick your emirate team. Get a free pass. Use it at partner cafes in Al Dhafra.",
};

export default function FanPage() {
  return (
    <main className="fan-page">
      <header className="page-header">
        <p className="eyebrow">Free fan pass</p>
        <h1>Back your emirate</h1>
        <p className="lead">
          Pick a team. Get a free pass. Show it at a partner cafe in Al Dhafra.
        </p>
      </header>
      <FanPassMaker />
    </main>
  );
}
