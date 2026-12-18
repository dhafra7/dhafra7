import type { Metadata } from "next";
import Experience from "./Experience";
import "./experience.css";

export const metadata: Metadata = {
  title: "Experience the Championship",
  description: "Pick an emirate, play The Well Run, watch the leaderboard, and get a cafe offer. A simulated episode.",
};

export default function ExperiencePage() {
  return (
    <main className="experience-page">
      <Experience />
    </main>
  );
}
