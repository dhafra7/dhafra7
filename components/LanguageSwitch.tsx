"use client";
import { usePathname, useRouter } from "next/navigation";
import { LANG_COOKIE, type Lang } from "@/lib/i18n";
import { useLang } from "./LangProvider";

/** Saves the language, puts it in the address so the page can be shared in it, and re-renders the page. */
export function useSwitchLang() {
  const router = useRouter();
  const path = usePathname();
  return (lang: Lang) => {
    document.cookie = `${LANG_COOKIE}=${lang}; path=/; max-age=31536000; samesite=lax`;
    const q = new URLSearchParams(location.search);
    if (lang === "ar") q.set("lang", "ar");
    else q.delete("lang");
    const search = q.toString();
    router.replace(`${path}${search ? `?${search}` : ""}${location.hash}`, { scroll: false });
    router.refresh();
  };
}

// English / العربية, in the header and on the bilingual application pages.
export default function LanguageSwitch({ className = "" }: { className?: string }) {
  const lang = useLang();
  const switchTo = useSwitchLang();
  const other: Lang = lang === "en" ? "ar" : "en";
  return (
    <button type="button" className={`lang-switch ${className}`} onClick={() => switchTo(other)}>
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
        <circle cx="12" cy="12" r="9.5" />
        <path d="M2.5 12h19M12 2.5c2.6 2.7 3.9 5.9 3.9 9.5s-1.3 6.8-3.9 9.5c-2.6-2.7-3.9-5.9-3.9-9.5s1.3-6.8 3.9-9.5z" />
      </svg>
      <span lang={other}>
        <span className="lang-long">{other === "ar" ? "العربية" : "English"}</span>
        <span className="lang-short">{other === "ar" ? "عربي" : "EN"}</span>
      </span>
    </button>
  );
}
