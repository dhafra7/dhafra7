import { bad, ok, readJson, wrap } from "@/lib/api";
import { getStore } from "@/lib/store";
import { digitsText, text } from "@/lib/text";
import { listCafes, normaliseCode, publicCafe, type FanPass, type FirstTime, type Redemption } from "@/lib/fanpass";

export const dynamic = "force-dynamic";

const FIRST_TIME: FirstTime[] = ["yes", "no", "unknown"];

// Partner cafe screen. POST {pin, action, ...}
//   action "login"  -> the cafe, its offer and its recent redemptions
//   action "check"  {code} -> is the pass real, and was it already used here
//   action "redeem" {code, valueAed?, firstTime, test} -> records one use
export const POST = wrap(async (req) => {
  const b = await readJson<{ pin: string; action: string; code?: string; valueAed?: number | string | null; firstTime?: string; test?: boolean }>(req);
  if (!b) return bad("Invalid JSON");
  const store = getStore();
  const cafe = (await listCafes(store)).find((c) => c.pin === digitsText(b.pin, 20));
  if (!cafe) return bad("Cafe PIN not recognised", 401);

  const mine = async () =>
    (await store.list<Redemption>("redemption"))
      .filter((r) => r.cafeId === cafe.id)
      .sort((a, z) => z.redeemedAt.localeCompare(a.redeemedAt));

  if (b.action === "login") return ok({ cafe: publicCafe(cafe), redemptions: (await mine()).slice(0, 20) });

  if (b.action !== "check" && b.action !== "redeem") return bad("Unknown action");
  const code = normaliseCode(text(b.code, 300));
  const pass = await store.get<FanPass>("fanpass", code);
  if (!pass) return bad("This code is not a Dhafra7 fan pass", 404);
  const existing = await store.get<Redemption>("redemption", `${cafe.id}:${pass.id}`);

  if (b.action === "check") return ok({ pass, usedHere: existing });

  if (existing) return bad("This pass was already used at this cafe", 409);
  if (!FIRST_TIME.includes(b.firstTime as FirstTime)) return bad("Say if this is the customer's first visit");
  let valueAed: number | null = null;
  const bill = digitsText(b.valueAed, 20);
  if (bill !== "") {
    valueAed = Number(bill);
    if (!Number.isFinite(valueAed) || valueAed < 0 || valueAed > 5000) return bad("Bill total must be 0 to 5000 AED");
    valueAed = Math.round(valueAed * 100) / 100;
  }
  const redemption: Redemption = {
    id: `${cafe.id}:${pass.id}`,
    passCode: pass.id,
    cafeId: cafe.id,
    cafeName: cafe.name,
    emirate: pass.emirate,
    valueAed,
    firstTime: b.firstTime as FirstTime,
    test: b.test !== false, // a redemption counts as real only when the cafe says so
    redeemedAt: new Date().toISOString(),
  };
  await store.put("redemption", redemption);
  return ok({ redemption, redemptions: (await mine()).slice(0, 20) }, 201);
});
