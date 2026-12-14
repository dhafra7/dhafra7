import { ok, publicState, wrap } from "@/lib/api";

export const dynamic = "force-dynamic";

export const GET = wrap(async () => ok(await publicState()));
