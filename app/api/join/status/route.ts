import { bad, ok, wrap } from "@/lib/api";
import { getStore } from "@/lib/store";
import { latinDigits } from "@/lib/text";
import type { Application, Team } from "@/lib/types";

export const dynamic = "force-dynamic";

const digits = (s: string) => s.replace(/\D/g, "");

// An applicant checks their own selection status with their reference and the phone or email they applied with.
export const GET = wrap(async (req) => {
  const q = new URL(req.url).searchParams;
  const id = latinDigits(String(q.get("id") ?? "").trim().toUpperCase());
  const contact = latinDigits(String(q.get("contact") ?? "").trim().toLowerCase());
  if (!id || !contact) return bad("Give your reference and the phone or email you applied with");
  const store = getStore();
  const a = await store.get<Application>("application", id);
  const d = digits(contact);
  const matches = a && ((a.email && a.email === contact) || (a.whatsapp && d.length >= 7 && digits(a.whatsapp).endsWith(d.replace(/^0+/, ""))));
  if (!a || !matches) return bad("No application matches that reference and contact", 404);
  const team = (await store.list<Team>("team")).find((t) => t.emirate === a.emirate);
  return ok({
    id: a.id,
    emirate: a.emirate,
    status: a.status ?? "applied",
    captain: !!a.captain,
    squadAnnounced: !!team && !team.placeholder,
    teamName: team && !team.placeholder ? team.name : null,
  });
});
