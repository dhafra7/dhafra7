import type { Emirate } from "./types";

// Three-letter team codes used on standings and the broadcast overlay.
export const EMIRATE_CODE: Record<Emirate, string> = {
  "Abu Dhabi": "AUH",
  Dubai: "DXB",
  Sharjah: "SHJ",
  Ajman: "AJM",
  "Umm Al Quwain": "UAQ",
  "Ras Al Khaimah": "RAK",
  Fujairah: "FUJ",
};

// Each team's colour, used on the leaderboard podium and rows.
export const TEAM_COLOR: Record<Emirate, string> = {
  "Abu Dhabi": "#a3261a",
  Dubai: "#1b4f9c",
  Sharjah: "#5b3a99",
  Ajman: "#1d6b4f",
  "Umm Al Quwain": "#9e1f63",
  "Ras Al Khaimah": "#8a6100",
  Fujairah: "#0e7c86",
};
