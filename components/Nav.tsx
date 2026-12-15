"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/register", label: "Selection" },
  { href: "/table", label: "Standings" },
  { href: "/crew", label: "Youth crew" },
  { href: "/feedback", label: "Tester feedback" },
];

export default function Nav() {
  const path = usePathname() ?? "/";
  const on = (href: string) => path === href || path.startsWith(href + "/");
  return (
    <nav className="nav" aria-label="Main">
      {LINKS.map((l) => (
        <Link key={l.href} href={l.href} className={on(l.href) ? "active" : undefined}>{l.label}</Link>
      ))}
      <Link href="/join" className="cta">Apply to compete</Link>
    </nav>
  );
}
