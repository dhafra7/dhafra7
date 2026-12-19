// The language setting alone, without the dictionaries, so middleware stays small.
export type Lang = "en" | "ar";
export const LANG_COOKIE = "lang";
export const LANG_HEADER = "x-dhafra7-lang";
export const isLang = (v: unknown): v is Lang => v === "en" || v === "ar";
export const dirOf = (lang: Lang) => (lang === "ar" ? "rtl" : "ltr");
