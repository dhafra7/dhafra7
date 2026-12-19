"use client";
import { useEffect } from "react";

// Scroll reveal for the home page. Everything is visible without JavaScript and with reduced motion.
// Only blocks below the fold at load are hidden, and each one fades in once as it scrolls into view.
export default function Reveal() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const items = [...document.querySelectorAll<HTMLElement>("main.home [data-reveal]")].filter(
      (el) => el.getBoundingClientRect().top > window.innerHeight,
    );
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.setAttribute("data-reveal", "in");
        observer.unobserve(entry.target);
      }
    }, { rootMargin: "0px 0px -8% 0px" });
    for (const el of items) {
      el.setAttribute("data-reveal", "wait");
      observer.observe(el);
    }
    return () => {
      observer.disconnect();
      for (const el of items) el.setAttribute("data-reveal", "");
    };
  }, []);
  return null;
}
