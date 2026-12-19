// Fan pass: a free pass a visitor makes for the emirate team they support.
// Partner cafes give their own small offer to pass holders and record each use.
// Redemptions are the measure of visitor spend at local businesses.
// The fan pass never touches team scores: it lives in its own record kinds.

import { randomInt } from "crypto";
import type { Emirate } from "./types";
import { latinDigits } from "./text";
import { getStore, type Store } from "./store";

export interface Cafe {
  id: string;
  name: string;
  town: string;
  offer: string;
  pin: string; // staff PIN used on /cafe; never sent to the public
  placeholder: boolean; // true until the cafe has approved its listing in writing
}

export interface FanPass {
  id: string; // the pass code, e.g. D7-K4P9QX
  emirate: Emirate;
  fanName: string; // optional first name, used for the offer (e.g. name on the coffee foam)
  createdAt: string;
}

export type FirstTime = "yes" | "no" | "unknown";

export interface Redemption {
  id: string; // `${cafeId}:${passCode}:${round}` (older Round 1 records: `${cafeId}:${passCode}`), so a pass can be used once per cafe in each round
  passCode: string;
  round?: string; // the round the visit belongs to; older records are Round 1
  visitNumber?: number; // this pass's visit count across all partner cafes and rounds, this one included
  cafeId: string;
  cafeName: string;
  emirate: Emirate;
  valueAed: number | null; // bill total if the cafe chose to give it
  firstTime: FirstTime;
  test: boolean; // a demo or rehearsal, not a real sale
  redeemedAt: string;
}

// The partner cafes. Each stays a placeholder until it approves its listing in writing.
export function seedCafes(): Cafe[] {
  return [
    { id: "cafe1", name: "911 Cafe", town: "Town to be confirmed", offer: "Offer to be confirmed by the cafe.", pin: process.env.CAFE_PIN_1 || "4401", placeholder: true },
    { id: "cafe2", name: "Trove Sweets", town: "Town to be confirmed", offer: "Offer to be confirmed by the cafe.", pin: process.env.CAFE_PIN_2 || "4402", placeholder: true },
    { id: "cafe3", name: "Maison Aliza", town: "Town to be confirmed", offer: "Offer to be confirmed by the cafe.", pin: process.env.CAFE_PIN_3 || "4403", placeholder: true },
  ];
}

/** The round fan pass visits count towards now. A pass can be used once per cafe in each round, so a fan who comes back next round can use it again. */
export const CURRENT_ROUND = process.env.FAN_PASS_ROUND || "round-1";

/** Rounds a visit can belong to. Test PINs may pick one, so judges can try a returning fan. */
export const ROUNDS: { id: string; label: string }[] = [
  { id: "round-1", label: "Round 1, Liwa" },
  { id: "round-2", label: "Round 2, Al Mugheirah" },
  { id: "round-3", label: "Round 3, Liwa" },
  { id: "round-4", label: "Round 4, Madinat Zayed" },
  { id: "round-5", label: "Round 5, Dalma" },
  { id: "round-6", label: "Round 6, Sila" },
  { id: "final", label: "Final, Madinat Zayed" },
];

/** The cafe PINs printed on the public site for judges and testers. A visit recorded with one of them is always a test. */
export const PUBLIC_DEMO_PINS = new Set(["4401", "4402", "4403", "4404", "4405"]);

/** The id of one cafe visit. Round 1 keeps the older id, so earlier records still block a second use. */
export function redemptionId(cafeId: string, passCode: string, round: string = CURRENT_ROUND): string {
  return round === "round-1" ? `${cafeId}:${passCode}` : `${cafeId}:${passCode}:${round}`;
}

/** The two old Dalma test listings. They stay in the database but are no longer shown or usable. */
const RETIRED = new Set(["cafe4", "cafe5"]);

/** Logos of the partner cafes, taken from their own social media profiles. */
export const CAFE_LOGOS: Record<string, string> = {
  cafe1: "/partners/911-cafe.webp",
  cafe2: "/partners/trove-sweets.webp",
  cafe3: "/partners/maison-aliza.webp",
};

/** Cafes, adding any partner cafe the database does not have yet. Edited cafes are never overwritten. */
export async function listCafes(store: Store = getStore()): Promise<Cafe[]> {
  let cafes = (await store.list<Cafe>("cafe")).filter((c) => !RETIRED.has(c.id));
  const missing = seedCafes().filter((s) => !cafes.some((c) => c.id === s.id));
  if (missing.length) {
    for (const c of missing) await store.put("cafe", c);
    cafes = (await store.list<Cafe>("cafe")).filter((c) => !RETIRED.has(c.id));
  }
  return cafes.sort((a, b) => a.id.localeCompare(b.id, undefined, { numeric: true }));
}

/** What fans see: never the staff PIN. */
export const publicCafe = ({ id, name, town, offer, placeholder }: Cafe) => ({ id, name, town, offer, placeholder, logo: CAFE_LOGOS[id] ?? null });

const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // no 0/O or 1/I mix-ups when read aloud
export function newPassCode(): string {
  let s = "";
  for (let i = 0; i < 6; i++) s += ALPHABET[randomInt(ALPHABET.length)];
  return `D7-${s}`;
}

/** Accepts "d7 k4p9qx", "K4P9QX" or a full pass link, and returns "D7-K4P9QX". */
export function normaliseCode(input: string): string {
  let s = String(input ?? "").trim();
  const m = s.match(/[?&]code=([^&#]+)/);
  if (m) {
    try { s = decodeURIComponent(m[1]); } catch { s = m[1]; }
  }
  s = latinDigits(s).toUpperCase().replace(/[^A-Z0-9]/g, "");
  if (s.startsWith("D7")) s = s.slice(2);
  return `D7-${s}`;
}
