import type { Metadata } from "next";
import Experience from "./Experience";
import "./experience.css";

export const metadata: Metadata = {
  title: "Experience the Championship",
  description: "Back an emirate, predict the winners, and watch two simulated episodes live, from Liwa to Dalma.",
};

export default function ExperiencePage() {
  return (
    <main className="experience-page">
      <Experience />
    </main>
  );
}
