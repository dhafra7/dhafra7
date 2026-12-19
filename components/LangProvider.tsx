"use client";
import { usePathname } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { dirOf, isLang, LANG_COOKIE, makeT, type Lang, type T } from "@/lib/i18n";

const T_BY_LANG: Record<Lang, T> = { en: makeT("en"), ar: makeT("ar") };

const PAGE_TITLES: Record<string, string> = {
  "/about": "About and FAQ",
  "/cafe": "Partner cafe",
  "/experience": "Experience the Championship",
  "/fan": "Free fan pass",
  "/join": "Join your emirate's team",
  "/join/status": "Check your application",
  "/judges": "For the judges",
  "/season": "Season calendar",
  "/visit": "Plan your visit",
};

interface LangContextValue {
  lang: Lang;
  setLang: (lang: Lang) => void;
}

const LangContext = createContext<LangContextValue>({ lang: "en", setLang: () => {} });

function applyDomLang(next: Lang) {
  document.cookie = `${LANG_COOKIE}=${next}; path=/; max-age=31536000; samesite=lax`;
  document.documentElement.lang = next;
  document.documentElement.dir = dirOf(next);
}

export default function LangProvider({ lang: initialLang, children }: { lang: Lang; children: React.ReactNode }) {
  const [lang, setLangState] = useState<Lang>(initialLang);
  const pathname = usePathname();
  const prevInitial = useRef(initialLang);

  // Sync if the server renders a different language (e.g. a direct visit with ?lang=).
  useEffect(() => {
    if (prevInitial.current !== initialLang) {
      prevInitial.current = initialLang;
      setLangState(initialLang);
      document.documentElement.lang = initialLang;
      document.documentElement.dir = dirOf(initialLang);
    }
  }, [initialLang]);

  // Keep browser Back/Forward in sync if history lands on a URL with an explicit ?lang= parameter.
  useEffect(() => {
    const onPop = () => {
      const q = new URLSearchParams(location.search).get("lang");
      if (isLang(q)) {
        applyDomLang(q);
        setLangState(q);
      }
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  // Keep the document title aligned with the active language after client-side switches and cached navigations.
  useEffect(() => {
    const t = T_BY_LANG[lang];
    const pageTitle = PAGE_TITLES[pathname];
    document.title = pageTitle ? `${t(pageTitle)} · Dhafra7` : t("Dhafra7: Al Dhafra Championship");
  }, [lang, pathname]);

  const setLang = useCallback((next: Lang) => {
    applyDomLang(next);
    const q = new URLSearchParams(location.search);
    if (next === "ar") q.set("lang", "ar");
    else q.delete("lang");
    const search = q.toString();
    const nextUrl = `${location.pathname}${search ? `?${search}` : ""}${location.hash}`;
    window.history.replaceState(window.history.state, "", nextUrl);
    setLangState(next);
  }, []);

  const value = useMemo(() => ({ lang, setLang }), [lang, setLang]);

  return <LangContext.Provider value={value}>{children}</LangContext.Provider>;
}

export const useLang = () => useContext(LangContext).lang;

export const useSetLang = () => useContext(LangContext).setLang;

export function useT(): T {
  return T_BY_LANG[useLang()];
}
