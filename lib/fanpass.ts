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
  id: string; // `${cafeId}:${passCode}`, so a pass can be used once per cafe
  passCode: string;
  cafeId: string;
  cafeName: string;
  emirate: Emirate;
  valueAed: number | null; // bill total if the cafe chose to give it
  firstTime: FirstTime;
  test: boolean; // a demo or rehearsal, not a real sale
  redeemedAt: string;
}

// Placeholder cafes until the team sends the real, approved listings.
export function seedCafes(): Cafe[] {
  return [
    { id: "cafe1", name: "911 Cafe", town: "Town to be confirmed", offer: "Offer to be confirmed by the cafe.", pin: process.env.CAFE_PIN_1 || "4401", placeholder: true },
    { id: "cafe2", name: "Trove Sweets", town: "Town to be confirmed", offer: "Offer to be confirmed by the cafe.", pin: process.env.CAFE_PIN_2 || "4402", placeholder: true },
    { id: "cafe3", name: "Maison Aliza", town: "Town to be confirmed", offer: "Offer to be confirmed by the cafe.", pin: process.env.CAFE_PIN_3 || "4403", placeholder: true },
    { id: "cafe4", name: "Dalma partner 1 (placeholder)", town: "Dalma Island", offer: "Free karak with any breakfast.", pin: process.env.CAFE_PIN_4 || "4404", placeholder: true },
    { id: "cafe5", name: "Dalma partner 2 (placeholder)", town: "Dalma Island", offer: "Fan price on a fresh fish lunch.", pin: process.env.CAFE_PIN_5 || "4405", placeholder: true },
  ];
}

/** Cafes, adding any placeholder cafe the database does not have yet. Edited cafes are never overwritten. */
export async function listCafes(store: Store = getStore()): Promise<Cafe[]> {
  let cafes = await store.list<Cafe>("cafe");
  const missing = seedCafes().filter((s) => !cafes.some((c) => c.id === s.id));
  if (missing.length) {
    for (const c of missing) await store.put("cafe", c);
    cafes = await store.list<Cafe>("cafe");
  }
  return cafes.sort((a, b) => a.id.localeCompare(b.id, undefined, { numeric: true }));
}

/** What fans see. Seeded test listings say "(test example)" rather than the internal word "placeholder". */
export const publicCafe = ({ id, name, town, offer, placeholder }: Cafe) => ({
  id,
  name: name.replace(/\s*\(placeholder\)\s*$/i, " (test example)"),
  town,
  offer,
  placeholder,
});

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
