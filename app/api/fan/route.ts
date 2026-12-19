import { bad, ok, readJson, wrap } from "@/lib/api";
import { getStore } from "@/lib/store";
import { EMIRATES, type Emirate } from "@/lib/types";
import { CURRENT_ROUND, listCafes, newPassCode, normaliseCode, publicCafe, type FanPass, type Redemption } from "@/lib/fanpass";

export const dynamic = "force-dynamic";

// GET /api/fan              -> partner cafes and their offers
// GET /api/fan?code=D7-XXXX -> one pass, the offers, and where it has been used
export const GET = wrap(async (req) => {
  const store = getStore();
  const raw = new URL(req.url).searchParams.get("code");
  if (!raw) return ok({ cafes: (await listCafes(store)).map(publicCafe) });
  const [cafeRows, pass, redemptions] = await Promise.all([
    listCafes(store),
    store.get<FanPass>("fanpass", normaliseCode(raw)),
    store.list<Redemption>("redemption"),
  ]);
  if (!pass) return bad("Fan pass not found", 404);
  const used = redemptions.filter((r) => r.passCode === pass.id && (r.round ?? "round-1") === CURRENT_ROUND).map((r) => r.cafeId);
  return ok({ pass, cafes: cafeRows.map(publicCafe), usedAt: used });
});

// POST /api/fan {emirate, fanName?} -> a new pass
export const POST = wrap(async (req) => {
  const b = await readJson<{ emirate: string; fanName?: string }>(req);
  if (!b || !EMIRATES.includes(b.emirate as Emirate)) return bad("Choose an emirate team");
  const fanName = String(b.fanName ?? "").trim().replace(/\s+/g, " ").slice(0, 20);
  const store = getStore();
  let id = newPassCode();
  while (await store.get("fanpass", id)) id = newPassCode();
  const pass: FanPass = { id, emirate: b.emirate as Emirate, fanName, createdAt: new Date().toISOString() };
  await store.put("fanpass", pass);
  return ok({ pass, cafes: (await listCafes(store)).map(publicCafe) }, 201);
});
