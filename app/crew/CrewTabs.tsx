"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useT } from "@/components/LangProvider";

const TABS = [
  ["/crew", "Apply"],
  ["/crew/learn", "Course"],
  ["/crew/shifts", "Shifts"],
  ["/crew/me", "My crew page"],
];

export default function CrewTabs() {
  const path = usePathname();
  const t = useT();
  return (
    <nav className="crew-tabs" aria-label={t("Youth crew")}>
      <div className="wrap">
        <span className="label">{t("Youth crew")}</span>
        <div className="crew-tab-list">
          {TABS.map(([href, title]) => (
            <Link key={href} href={href} prefetch={true} aria-current={path === href ? "page" : undefined}>{t.ctx("tab", title)}</Link>
          ))}
        </div>
      </div>
    </nav>
  );
}
