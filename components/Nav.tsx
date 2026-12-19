"use client";

import Link from "next/link";
import { usePathname, useSelectedLayoutSegment } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import Arrow from "./Arrow";

const primary = [
  ["/season", "Season"],
  ["/table", "Leaderboard"],
  ["/crew", "Youth crew"],
  ["/visit", "Visit"],
  ["/about", "About"],
  ["/judges", "For judges"],
];

const extra = [
  ["/fan", "Fan pass"],
  ["/experience", "3-minute demo"],
  ["/register", "Team selection"],
  ["/join/status", "Check application"],
  ["/cafe", "Partner cafes"],
  ["/judge", "Judge screen"],
  ["/organiser", "Organiser"],
  ["/feedback", "Tester feedback"],
  ["/contact", "Contact"],
];

export default function SiteHeader({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  // On Vercel the homepage can be regenerated with the pathname "/index", so go by the route segment.
  const home = useSelectedLayoutSegment() === null;
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    if (!home) return;
    function update() {
      const y = window.scrollY;
      if (y >= 24) setScrolled(true);
      else if (y <= 8) setScrolled(false);
    }
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, [home]);

  return (
    <header className="site-header" data-home={home ? (scrolled ? "scrolled" : "top") : undefined}>
      <div className="wrap mast">
        {children}
        <Nav path={path} />
      </div>
    </header>
  );
}

function Nav({ path }: { path: string }) {
  const menu = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    const drawer = menu.current!;
    function dismiss(event: Event) {
      if (!drawer.contains(event.target as Node)) drawer.open = false;
    }
    function escape(event: KeyboardEvent) {
      if (event.key === "Escape" && drawer.open) {
        drawer.open = false;
        drawer.querySelector("summary")?.focus();
      }
    }
    document.addEventListener("click", dismiss);
    document.addEventListener("focusin", dismiss);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("click", dismiss);
      document.removeEventListener("focusin", dismiss);
      document.removeEventListener("keydown", escape);
    };
  }, []);

  function navLink([href, title]: string[]) {
    const current = path === href ? "page" : path.startsWith(href + "/") ? "location" : undefined;
    return <Link key={href} href={href} aria-current={current}>{title}</Link>;
  }

  return (
    <>
      <nav className="desktop-nav" aria-label="Main">{primary.map(navLink)}</nav>
      {path === "/join" ? (
        <Link href="/join/status" className="btn">Check status <Arrow /></Link>
      ) : (
        <Link href="/join" className="btn" aria-label="Apply to compete">
          <span>Apply<span className="apply-suffix"> to compete</span></span> <Arrow />
        </Link>
      )}
      <details className="phone-menu" ref={menu}>
        <summary aria-label="Menu">
          <svg width="25" height="25" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <path className="menu-open" d="M2 5h20M2 12h20M2 19h20" />
            <path className="menu-close" d="M4 4l16 16M20 4 4 20" />
          </svg>
        </summary>
        <nav aria-label="Main" onClick={() => { menu.current!.open = false; }}>
          {primary.map(navLink)}
          {extra.map(navLink)}
        </nav>
      </details>
    </>
  );
}
