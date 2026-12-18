import type { Metadata } from "next";
import Experience from "./Experience";
import "./experience.css";

export const metadata: Metadata = {
  title: "Experience the Championship",
  description: "Pick an emirate, play at Liwa and Dalma, watch your points carry over, and get a fan pass. A simulated season.",
};

export default function ExperiencePage() {
  return (
    <main className="experience-page">
      <Experience />
    </main>
  );
}
