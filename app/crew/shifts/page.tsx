import { shiftList } from "@/lib/api";
import Shifts from "./Shifts";

export const dynamic = "force-dynamic";

// The shift list comes with the page. Bookings and the member's own shifts load in the browser.
export default async function ShiftsPage() {
  const initial = await shiftList().catch(() => null);
  return <Shifts initial={initial} />;
}
