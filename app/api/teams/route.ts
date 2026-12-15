import { bad, wrap } from "@/lib/api";

export const dynamic = "force-dynamic";

// Teams are no longer claimed directly. People apply one by one at /join, and the
// organiser selects each emirate's squad (see the "announce-squad" action in /api/organiser).
export const POST = wrap(async () =>
  bad("Teams are chosen through selection. Apply as an individual at /join.", 410),
);
