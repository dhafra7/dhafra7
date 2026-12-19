import type { Challenge } from "@/lib/types";

// One wording for a challenge's status everywhere on the site.
export const STATUS_LABEL: Record<Challenge["status"], string> = {
  scheduled: "Scheduled",
  live: "Being scored",
  final: "Final",
};
