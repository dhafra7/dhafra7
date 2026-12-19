"use client";

import Link from "next/link";
import { usePathname, useSelectedLayoutSegment } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import Arrow from "./Arrow";
import { useT } from "./LangProvider";
import LanguageSwitch from "./LanguageSwitch";

const REDUCE = "(prefers-reduced-motion: reduce)";
const MENU_CLOSE_MS = 210;

const primary = [
  ["/season", "Season"],
  ["/table", "Leaderboard"],
  ["/crew", "Youth crew"],
  ["/visit", "Visit"],
  ["/about", "About"],
  ["/judges", "Try the demo"],
];

const groups: [string, string[][]][] = [
  ["Championship", [
    ["/season", "Season"],
    ["/table", "Leaderboard"],
    ["/visit", "Visit"],
    ["/about", "About"],
    ["/fan", "Fan pass"],
    ["/experience", "3-minute demo"],
  ]],
  ["Take part", [
    ["/crew", "Youth crew"],
    ["/register", "Team selection"],
    ["/join/status", "Check application"],
  ]],
  ["Round tools", [
    ["/judges", "Try the demo"],
    ["/judge", "Judge screen"],
    ["/cafe", "Partner cafes"],
    ["/organiser", "Organiser"],
    ["/feedback", "Tester feedback"],
  ]],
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
  const [menuOpen, setMenuOpen] = useState(false);
  const [menuPrefetch, setMenuPrefetch] = useState(false);
  const [prefetchJudges, setPrefetchJudges] = useState(false);
  const [enhanced, setEnhanced] = useState(false);
  const openRef = useRef(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const rafRef = useRef<number | null>(null);
  const t = useT();

  const clearPending = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  const closeMenu = useCallback(
    (immediate = false) => {
      const drawer = menu.current;
      if (!drawer || (!openRef.current && !drawer.open)) return;
      clearPending();
      openRef.current = false;
      setMenuOpen(false);
      if (immediate || window.matchMedia(REDUCE).matches) {
        drawer.open = false;
      } else {
        timerRef.current = setTimeout(() => {
          if (!openRef.current && menu.current) menu.current.open = false;
        }, MENU_CLOSE_MS);
      }
    },
    [clearPending],
  );

  const openMenu = useCallback(() => {
    const drawer = menu.current;
    if (!drawer) return;
    clearPending();
    setMenuPrefetch(true);
    drawer.open = true;
    openRef.current = true;
    if (window.matchMedia(REDUCE).matches) {
      setMenuOpen(true);
    } else {
      rafRef.current = requestAnimationFrame(() => {
        rafRef.current = requestAnimationFrame(() => setMenuOpen(true));
      });
    }
  }, [clearPending]);

  useEffect(() => {
    setEnhanced(true);
    const drawer = menu.current!;
    function dismiss(event: Event) {
      if (!drawer.contains(event.target as Node) && (openRef.current || drawer.open)) {
        closeMenu();
      }
    }
    function escape(event: KeyboardEvent) {
      if (event.key === "Escape" && (openRef.current || drawer.open)) {
        closeMenu();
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
      clearPending();
    };
  }, [closeMenu, clearPending]);

  function onSummaryClick(e: React.MouseEvent<HTMLElement>) {
    e.preventDefault();
    if (openRef.current) closeMenu();
    else openMenu();
  }

  function navLink([href, title]: string[], fullPrefetch: boolean) {
    const current = path === href ? "page" : path.startsWith(href + "/") ? "location" : undefined;
    const isJudges = href === "/judges";
    const prefetch = isJudges ? (prefetchJudges ? true : false) : href !== "/table" && fullPrefetch;
    return (
      <Link
        key={href}
        href={href}
        prefetch={prefetch}
        aria-current={current}
        onMouseEnter={isJudges ? () => setPrefetchJudges(true) : undefined}
        onFocus={isJudges ? () => setPrefetchJudges(true) : undefined}
        onTouchStart={isJudges ? () => setPrefetchJudges(true) : undefined}
      >
        {t(title)}
      </Link>
    );
  }

  return (
    <>
      <nav className="desktop-nav" aria-label={t("Main")}>{primary.map((item) => navLink(item, true))}</nav>
      <LanguageSwitch className="mast-lang" />
      {path === "/join" ? (
        <Link href="/join/status" prefetch={true} className="btn">{t("Check status")} <Arrow /></Link>
      ) : (
        <Link href="/join" prefetch={true} className="btn" aria-label={t("Apply to compete")}>
          {t.lang === "ar"
            ? <span>قدّم<span className="apply-suffix"> للمنافسة</span></span>
            : <span>Apply<span className="apply-suffix"> to compete</span></span>} <Arrow />
        </Link>
      )}
      <details
        className="phone-menu"
        ref={menu}
        data-enhanced={enhanced ? "true" : undefined}
        data-open={menuOpen ? "true" : undefined}
      >
        <summary aria-label={t("Menu")} onClick={onSummaryClick}>
          <span className="menu-bars" aria-hidden="true">
            <span />
            <span />
            <span />
          </span>
        </summary>
        <nav
          aria-label={t("Main")}
          onClick={(e) => {
            if ((e.target as HTMLElement).closest("a, button")) closeMenu(true);
          }}
        >
          {groups.map(([title, links], i) => (
            <div key={title} className="menu-group" role="group" aria-labelledby={`menu-group-${i}`}>
              <p className="label" id={`menu-group-${i}`}>{t(title)}</p>
              {links.map((item) => navLink(item, menuPrefetch && primary.some(([href]) => href === item[0])))}
            </div>
          ))}
          {navLink(["/contact", "Contact"], false)}
          <LanguageSwitch />
        </nav>
      </details>
    </>
  );
}
