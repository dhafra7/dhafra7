"use client";
import Link from "next/link";
import { useState } from "react";
import Arrow from "@/components/Arrow";
import { DEMO_STEPS, IDEA } from "@/lib/story";
import JudgeReplay from "./JudgeReplay";

export default function HomeDemo() {
  const [phase, setPhase] = useState(0);
  return (
    <>
      <div className="home-demo-head" data-reveal>
        <p className="eyebrow">03 / {IDEA[2].title}</p>
        <h2 id="demo-title">A judge&apos;s phone changes the big screen</h2>
        <p className="home-chapter-text">{IDEA[2].text}</p>
      </div>
      <div className="home-demo-body">
        <div className="home-demo-side" data-reveal style={{ transitionDelay: "80ms" }}>
          <ol className="home-demo-steps">
            {DEMO_STEPS.map((step, i) => (
              <li key={step} aria-current={phase === i ? "step" : undefined}><span>{i + 1}</span>{step}</li>
            ))}
          </ol>
          <div className="actions">
            <Link className="btn light" href="/judges">Try it yourself <Arrow /></Link>
            <Link className="go" href="/experience">Watch the 3-minute demo <Arrow /></Link>
          </div>
        </div>
        <div className="home-demo-stage" data-reveal style={{ transitionDelay: "80ms" }}>
          <JudgeReplay onPhase={setPhase} />
        </div>
      </div>
    </>
  );
}
