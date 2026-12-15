"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

const TABS = [
  ["/crew", "Apply"],
  ["/crew/learn", "Course"],
  ["/crew/shifts", "Shifts"],
  ["/crew/me", "My crew page"],
];

export default function CrewTabs() {
  const path = usePathname();
  return (
    <nav className="crew-tabs" aria-label="Youth crew">
      <div className="wrap">
        <span className="label">Youth crew</span>
        <div className="crew-tab-list">
          {TABS.map(([href, title]) => (
            <Link key={href} href={href} aria-current={path === href ? "page" : undefined}>{title}</Link>
          ))}
        </div>
      </div>
    </nav>
  );
}
