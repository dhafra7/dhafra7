// Shared data types for Dhafra7 championship engine and crew academy.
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
  placeholder: boolean; // true until the organiser announces the emirate's selected squad
  registeredAt: string;
  squad?: string[]; // application ids of the selected people, captain first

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
  type: "Physical" | "Heritage skill" | "Cooking";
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

/** Crew under 18 book only shifts that end by this time, UAE time. */
export const MINOR_LATEST_END = "20:00";
export const endsAfterMinorLimit = (shift: { endsAt: string }) =>
  new Date(shift.endsAt).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", hourCycle: "h23", timeZone: "Asia/Dubai" }) > MINOR_LATEST_END;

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

export const CREW_OCCUPATIONS = ["School student", "University student", "Working", "Looking for work", "Other"];
export const CREW_EXPERIENCE = ["Volunteered at an event", "Hospitality or retail job", "Filming or social media", "Sports or first aid training", "None yet", "Other"];
// Languages most spoken in the UAE, plus sign language, for the youth crew form.
export const CREW_LANGUAGES = ["Arabic", "English", "Urdu", "Hindi", "Malayalam", "Tamil", "Bengali", "Tagalog", "Persian", "Pashto", "French", "Russian", "Chinese", "Emirati Sign Language", "Other"];

export const CREW_DAYS = ["Thursday evening", "Friday", "Saturday", "Sunday"];

export interface CrewApplicant {
  id: string; // short code like CREW-4F7K
  name: string;
  age: number;
  town: string;
  contact: string;
  rolesWanted: CrewRole[];
  languages: string;
  status: "applied" | "certified" | "rostered" | "checked-in";
  quizScore: number | null; // core lessons passed, out of 4 (kept for the organiser view)
  certificateCode: string | null;
  lessons?: Record<string, { score: number; total: number; passed: boolean; at: string }>;
  occupation?: string;
  experience?: string[];
  days?: string[];
  why?: string;
  guardianName?: string;
  guardianContact?: string;
  from?: string; // the ?from= of the link they came by, or ""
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
  script: "A" | "B" | "C" | "D" | "E" | "other"; // A applicant, B judge, C youth crew, D fan, E fan pass, cafe and judging (before 15 Dec 14:00, B meant youth crew)
  scriptOther?: string; // what they tried, when script is "other"
  completed: "yes" | "partly" | "no";
  minutes: number | null;
  confusing: string;
  wouldUse: string;
  missing: string;
  quote: string;
  quoteOk?: boolean; // permission to quote the sentence above
  ease?: number | null; // 1 to 5
  excitement?: number | null; // 1 to 5
  wouldTravel?: "yes" | "maybe" | "no" | "";
  dhafraLink?: "live" | "family" | "neither" | "";
  submittedAt: string;
}

export const JOIN_CHALLENGES = [
  { id: "dune-relay", en: "The Well Run: pull water from a well and carry it up the dune", ar: "تحدي البئر: سحب الماء وحمله إلى أعلى الكثيب" },
  { id: "stars", en: "Raise the Arish: build a palm-frond house", ar: "بناء العريش من سعف النخيل" },
  { id: "food", en: "Local food contest", ar: "مسابقة الطبخ الشعبي" },
  { id: "camel", en: "Camel presentation", ar: "عرض الإبل" },
  { id: "falconry", en: "Falconry", ar: "الصقارة" },
  { id: "rowing", en: "Traditional boat rowing", ar: "التجديف بالقوارب التراثية" },
  { id: "dates", en: "Date harvest and grading", ar: "حصاد التمور وفرزها" },
  { id: "beach-games", en: "Emirati beach games", ar: "ألعاب شاطئية إماراتية" },
] as const;

export type JoinChallenge = (typeof JOIN_CHALLENGES)[number]["id"];

/** One person applying to be on their emirate's team. One record per phone or email. */
export interface Application {
  id: string; // JOIN-XXXX
  emirate: Emirate;
  name: string;
  whatsapp: string; // "+" and digits, or ""
  email: string; // lower case, or ""
  adult: boolean;
  challenge: JoinChallenge | "";
  from: string; // the ?from= of the link they came by, or ""
  // Selection details (optional for older records and survey sign-ups)
  age?: number | null;
  town?: string; // where they live
  strengths?: Strength[];
  fitness?: Fitness | "";
  availability?: Availability | "";
  about?: string; // why they should be picked, up to 400 characters
  // Selection process, set by the organiser
  status?: SelectionStatus;
  captain?: boolean;
  gender?: Gender;
  strengthOther?: string;
  docs?: { id: string; name: string; type: string; size: number }[]; // supporting documents, stored as "join-doc" records
  docLink?: string; // optional link to documents or a profile
  appliedAt: string;
  updatedAt: string;
}

export type Gender = "male" | "female";
export const GENDERS: { id: Gender; en: string; ar: string }[] = [
  { id: "male", en: "Male", ar: "ذكر" },
  { id: "female", en: "Female", ar: "أنثى" },
];

// Contact form messages, read by the organiser.
export const CONTACT_TOPICS = ["Competing for my emirate", "Youth crew", "Judging", "Selling at the souq", "Partnering or sponsoring", "Press and media", "Other"];
export interface ContactMessage { id: string; name: string; contact: string; topic: string; message: string; sentAt: string }

export interface JoinDoc { id: string; applicationId: string; name: string; type: string; size: number; data: string /* base64 */; uploadedAt: string }
export const DOC_TYPES = ["application/pdf", "image/jpeg", "image/png"];
export const DOC_MAX_BYTES = 1_000_000;
export const DOC_MAX_FILES = 2;

export type SelectionStatus = "applied" | "shortlisted" | "selected" | "reserve" | "not-selected";
export const SELECTION_STATUSES: SelectionStatus[] = ["applied", "shortlisted", "selected", "reserve", "not-selected"];

export const STRENGTHS = [
  { id: "endurance", en: "Fitness and endurance", ar: "اللياقة والتحمل" },
  { id: "desert", en: "Desert and building skills", ar: "مهارات الصحراء والبناء" },
  { id: "heritage", en: "Heritage skills (falconry, camels, sea)", ar: "مهارات تراثية (الصقور، الإبل، البحر)" },
  { id: "cooking", en: "Cooking Emirati food", ar: "الطبخ الإماراتي" },
  { id: "teamwork", en: "Leading or organising a team", ar: "قيادة الفريق أو تنظيمه" },
  { id: "other", en: "Other", ar: "أخرى" },
] as const;
export type Strength = (typeof STRENGTHS)[number]["id"];

export const FITNESS = [
  { id: "regular", en: "I train most weeks", ar: "أتمرّن معظم الأسابيع" },
  { id: "sometimes", en: "I am active sometimes", ar: "أمارس النشاط أحياناً" },
  { id: "rarely", en: "I rarely exercise", ar: "نادراً ما أتمرّن" },
] as const;
export type Fitness = (typeof FITNESS)[number]["id"];

export const AVAILABILITY = [
  { id: "all", en: "I can attend every round", ar: "أستطيع حضور كل الجولات" },
  { id: "most", en: "Most rounds", ar: "معظم الجولات" },
  { id: "unsure", en: "Not sure yet", ar: "لست متأكداً بعد" },
] as const;
export type Availability = (typeof AVAILABILITY)[number]["id"];

/** Squad size: a captain plus up to four members, and at least three people in all. */
export const SQUAD_MIN = 3;
export const SQUAD_MAX = 5;
