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

// Luminous accent of each team colour, for dark broadcast screens and score bars.
export const TEAM_GLOW: Record<Emirate, string> = {
  "Abu Dhabi": "#ff5c4d",
  Dubai: "#4d94ff",
  Sharjah: "#a478ff",
  Ajman: "#34d399",
  "Umm Al Quwain": "#f472b6",
  "Ras Al Khaimah": "#f5b82e",
  Fujairah: "#2dd4df",
};

// The animal each team mascot shows.
export const TEAM_MASCOT_LABEL: Record<Emirate, string> = {
  "Abu Dhabi": "Gazelle",
  Dubai: "Falcon",
  Sharjah: "Arabian Leopard",
  Ajman: "Arabian Horse",
  "Umm Al Quwain": "Socotra Cormorant",
  "Ras Al Khaimah": "Mountain Goat",
  Fujairah: "Reef Shark",
};
