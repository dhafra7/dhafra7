"use client";
import { useEffect } from "react";

export default function Reveal() {
  useEffect(() => {
    const main = document.querySelector("main.home");
    if (!main) return;
    main.classList.add("reveal-on");
    const items = [...main.querySelectorAll("[data-reveal]")];
    const seen = new WeakSet<Element>();
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting || seen.has(entry.target)) continue;
        seen.add(entry.target);
        entry.target.classList.add("is-in");
        observer.unobserve(entry.target);
      }
    }, { rootMargin: "0px 0px -10% 0px" });
    for (const item of items) observer.observe(item);
    return () => {
      observer.disconnect();
      main.classList.remove("reveal-on");
    };
  }, []);
  return null;
}
