// Shared data types for The Seven championship engine and crew academy.
// Everything is stored as small JSON records (see lib/store.ts).

export type Emirate =
  | "Abu Dhabi"
  | "Dubai"
  | "Sharjah"
  | "Ajman"
  | "Umm Al Quwain"
  | "Ras Al Khaimah"
  | "Fujairah";

export const EMIRATES: Emirate[] = [
  "Abu Dhabi",
  "Dubai",
  "Sharjah",
  "Ajman",
  "Umm Al Quwain",
  "Ras Al Khaimah",
  "Fujairah",
];

export const EMIRATE_ARABIC: Record<Emirate, string> = {
  "Abu Dhabi": "أبوظبي",
  Dubai: "دبي",
  Sharjah: "الشارقة",
  Ajman: "عجمان",
  "Umm Al Quwain": "أم القيوين",
  "Ras Al Khaimah": "رأس الخيمة",
  Fujairah: "الفجيرة",
};

export interface Team {
  id: string;
  emirate: Emirate;
  name: string;
  captainName: string;
  captainContact: string;
  members: string[];
  placeholder: boolean; // true until a real captain claims the emirate
  registeredAt: string;
}

export interface Round {
  id: string;
  number: number;
  name: string;
  festival: string;
  venue: string;
  town: string;
  lat: number;
  lng: number;
  startsOn: string; // ISO date
  endsOn: string;
  isSimulation: boolean;
  simulationNote: string;
}

export type ScoringMode = "time" | "points" | "rank";

export interface Challenge {
  id: string;
  roundId: string;
  order: number;
  title: string;
  type: "Physical" | "Heritage skill" | "Local knowledge or food";
  description: string;
  judgeRole: string;
  scoringMode: ScoringMode;
  unit: string; // e.g. "seconds", "points out of 100", "place"
  status: "scheduled" | "live" | "final";
}

export interface Judge {
  id: string;
  name: string;
  role: string;
  pin: string;
  challengeIds: string[];
}

export interface ChallengeResult {
  id: string; // challengeId
  challengeId: string;
  entries: ResultEntry[];
  enteredBy: string; // judge name
  enteredAt: string;
}

export interface ResultEntry {
  teamId: string;
  raw: number; // seconds, points, or place depending on scoringMode
  rank: number;
  points: number;
}

export interface Standing {
  teamId: string;
  emirate: Emirate;
  teamName: string;
  points: number;
  firsts: number;
  seconds: number;
  perChallenge: Record<string, number>; // challengeId -> points
  position: number;
}

export type CrewRole =
  | "Usher"
  | "Marshal assistant"
  | "Camera assistant"
  | "Social presenter"
  | "Souq staff";

export const CREW_ROLES: CrewRole[] = [
  "Usher",
  "Marshal assistant",
  "Camera assistant",
  "Social presenter",
  "Souq staff",
];

export const AL_DHAFRA_TOWNS = [
  "Madinat Zayed",
  "Liwa (Mezaira'a)",
  "Ghayathi",
  "Al Mirfa",
  "Al Ruwais",
  "Sila",
  "Dalma Island",
  "Other",
];

export interface CrewApplicant {
  id: string; // short code like CREW-4F7K
  name: string;
  age: number;
  town: string;
  contact: string;
  rolesWanted: CrewRole[];
  languages: string;
  status: "applied" | "certified" | "rostered" | "checked-in";
  quizScore: number | null;
  certificateCode: string | null;
  appliedAt: string;
}

export interface Shift {
  id: string;
  roundId: string;
  role: CrewRole;
  title: string;
  startsAt: string; // ISO datetime
  endsAt: string;
  location: string;
  capacity: number;
  hourlyRateAed: number;
  checkinCode: string; // shown by the shift lead on the day
}

export interface RosterEntry {
  id: string; // `${shiftId}:${applicantId}`
  shiftId: string;
  applicantId: string;
  bookedAt: string;
  checkedInAt: string | null;
}

export interface Feedback {
  id: string;
  testerRole: string;
  script: "A" | "B" | "other";
  completed: "yes" | "partly" | "no";
  minutes: number | null;
  confusing: string;
  wouldUse: string;
  missing: string;
  quote: string;
  submittedAt: string;
}
