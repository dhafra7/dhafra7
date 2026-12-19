import { publicState } from "@/lib/api";
import Leaderboard from "./Leaderboard";

export const dynamic = "force-dynamic";

// The first standings come with the page, so the board is there on first paint. The browser then keeps it live.
export default async function TablePage() {
  const initial = await publicState().catch(() => null);
  return <Leaderboard initial={initial} />;
}
