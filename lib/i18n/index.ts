// Translation for the whole site. English is the source text: each component keeps its English
// string and looks it up, and the Arabic dictionary maps that exact English string to Arabic.
// A missing entry falls back to the English, so a new or changed string never breaks a page.
import { AR, AR_PATTERNS } from "./ar";
import { arCount } from "./ar/units";
import { formatRaw } from "../scoring";
import { EMIRATE_ARABIC, type Emirate, type ScoringMode } from "../types";

import type { Lang } from "./lang";
export * from "./lang";
export { few } from "./ar/units";

export type Vars = Record<string, string | number>;
export interface T {
  (text: string, vars?: Vars): string;
  lang: Lang;
  /** For text that may be typed by people (a cafe offer, a team name): translated if known, kept as is otherwise. */
  soft: (text: string, vars?: Vars) => string;
  /** For a word with two meanings: looks up "context|text" first, e.g. t.ctx("round", "Final"). */
  ctx: (context: string, text: string, vars?: Vars) => string;
}

// A placeholder is {name}, or {name:unit} in an Arabic value, where the number and its noun agree ("3 نقاط", "15 نقطة").
const fill = (s: string, vars?: Vars) =>
  vars ? s.replace(/\{(\w+)(?::(\w+))?\}/g, (m, k: string, unit: string | undefined) => {
    if (!(k in vars)) return m;
    return unit ? arCount(vars[k], unit) : String(vars[k]);
  }) : s;

const missing = new Set<string>();
function arabic(text: string, warn: boolean): string {
  const hit = AR[text];
  if (hit !== undefined) return hit;
  for (const [re, to] of AR_PATTERNS) {
    const m = text.match(re);
    if (m) return to(m, (s) => arabic(s, false));
  }
  if (warn && process.env.NODE_ENV !== "production" && text.trim() && !missing.has(text)) {
    missing.add(text);
    console.warn(`[i18n] no Arabic for: ${JSON.stringify(text)}`);
  }
  return text;
}

export function translate(lang: Lang, text: string, vars?: Vars, warn = true): string {
  return fill(lang === "ar" ? arabic(text, warn) : text, vars);
}

export function makeT(lang: Lang): T {
  const t = ((text: string, vars?: Vars) => translate(lang, text, vars)) as T;
  t.lang = lang;
  t.soft = (text, vars) => translate(lang, text, vars, false);
  t.ctx = (context, text, vars) => (lang === "ar" && AR[`${context}|${text}`] !== undefined ? fill(AR[`${context}|${text}`], vars) : t(text, vars));
  return t;
}

/** The emirate's name in the page language. */
export const emirateName = (e: Emirate | string, lang: Lang) => (lang === "ar" ? EMIRATE_ARABIC[e as Emirate] ?? e : e);

/** A team's display name. Seeded names ("Team Dubai") are translated, with the replay's "(simulated)" and "(your team)" marks; announced names are kept as typed. */
export function teamName(name: string, lang: Lang) {
  const m = name.match(/^Team (.+?)(?: \((simulated|your team)\))?$/);
  if (lang !== "ar" || !m || !(m[1] in EMIRATE_ARABIC)) return name;
  const mark = m[2] === "simulated" ? " (محاكاة)" : m[2] === "your team" ? " (فريقك)" : "";
  return `فريق ${EMIRATE_ARABIC[m[1] as Emirate]}${mark}`;
}

const AR_ORDINALS = ["الأول", "الثاني", "الثالث", "الرابع", "الخامس", "السادس", "السابع"];
/** 1st, 2nd, 3rd... in English; الأول، الثاني... in Arabic. */
export function ordinal(n: number, lang: Lang) {
  if (lang === "ar") return AR_ORDINALS[n - 1] ?? String(n);
  return `${n}${["st", "nd", "rd"][((n + 90) % 100 - 10) % 10 - 1] ?? "th"}`;
}

/** Locale for dates and times. Arabic keeps Latin digits and the 24-hour clock, as the English pages do. */
export const locale = (lang: Lang) => (lang === "ar" ? "ar-AE-u-nu-latn-hc-h23" : "en-GB");

/** A judge's raw result for display: 2:34.0 or 12.3s, 27 pts, 3rd. */
export function formatResult(mode: ScoringMode, raw: number, lang: Lang) {
  if (lang !== "ar") return formatRaw(mode, raw);
  if (mode === "time") return raw >= 60 ? formatRaw(mode, raw) : `${raw.toFixed(1)} ث`;
  if (mode === "points") return arCount(raw, "point");
  return ordinal(raw, lang);
}

/** "Dubai and Sharjah" / "دبي والشارقة". */
export const joinAnd = (names: string[], lang: Lang) => names.join(lang === "ar" ? " و" : " and ");
