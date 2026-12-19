"use client";
import { useLang } from "@/components/LangProvider";
import { EMIRATE_ARABIC, type Emirate } from "@/lib/types";

// Two icon sets on a 48 x 48 grid in currentColor.
// Landmarks show the emirate as a place: line drawings with a 2.5 stroke on a ground line at y 42.
// Mascots show the emirate as a team: solid animal silhouettes.

const LANDMARKS: Record<Emirate, string[]> = {
  // Sheikh Zayed Grand Mosque
  "Abu Dhabi": [
    "M4 42h40",
    "M4 42V17h4v25M40 42V17h4v25",
    "M4 17l2-4 2 4M40 17l2-4 2 4",
    "M14 42V30h20v12",
    "M15 30a9 9 0 0 1 18 0",
    "M24 21v-4",
    "M8 34a3 3 0 0 1 6 0M34 34a3 3 0 0 1 6 0",
    "M21 42v-5a3 3 0 0 1 6 0v5",
  ],
  // Burj Khalifa
  Dubai: [
    "M4 42h40",
    "M19 42V31h2v-9h1.5V10L24 3l1.5 7v7H27v9h2v16",
    "M9 42V32h6v10",
    "M33 42V28l6-3v17",
  ],
  // Open book, for Sharjah as World Book Capital
  Sharjah: [
    "M24 13c-5-3-12-4-19-2v28c7-2 14-1 19 2 5-3 12-4 19-2V11c-7-2-14-1-19 2z",
    "M24 13v28",
    "M10 19c3-1 6-1 9 .5M10 25c3-1 6-1 9 .5M10 31c3-1 6-1 9 .5",
    "M29 19.5c3-1.5 6-1.5 9-.5M29 25.5c3-1.5 6-1.5 9-.5M29 31.5c3-1.5 6-1.5 9-.5",
  ],
  // Ajman Fort
  Ajman: [
    "M4 42h40",
    "M8 42V16h4v3h4v-3h4v26",
    "M18 16V6l7 3-7 3",
    "M20 27h4v3h4v-3h4",
    "M32 42V22h4v3h4v-3h4v20",
    "M23 42v-6a3 3 0 0 1 6 0v6",
    "M14 25v4M38 30v4",
  ],
  // Dhow under a lateen sail
  "Umm Al Quwain": [
    "M5 29h34l5-4-6 13H11z",
    "M13 5c8 4 17 11 23 19H13z",
    "M20 29v-5",
    "M4 42q2.5-2 5 0t5 0 5 0 5 0 5 0 5 0 5 0 5 0",
  ],
  // Jebel Jais peaks
  "Ras Al Khaimah": [
    "M4 42h40",
    "M4 42l11-20 6 9 9-19 14 30",
    "M24.8 23l2.7 3.5 2.5-2.5 2.5 2.5 2.6-3.5",
    "M21 31l6 11",
  ],
  // Sunrise over the Gulf of Oman
  Fujairah: [
    "M4 32h40",
    "M14 32a10 10 0 0 1 20 0",
    "M24 17v-5M13.4 21.4l-3-3M34.6 21.4l3-3M9 28H5M39 28h4",
    "M8 37q4-2.5 8 0t8 0 8 0 8 0",
    "M14 42q2.5-2 5 0t5 0 5 0 5 0",
  ],
};

const MASCOTS: Record<Emirate, { animal: string; d: string }> = {
  "Abu Dhabi": {
    animal: "gazelle",
    d: `
    M16 1 C5 13 14 16 16 22 Q9 17 1 17 Q4 27 13 29
    L19 42 L24 46 L29 42 L35 29 Q44 27 47 17 Q39 17 32 22
    C34 16 43 13 32 1 C35 12 28 12 26 19 H22 C20 12 13 12 16 1 Z
    M14 25 L21 28 L22 36 Z M34 25 L27 28 L26 36 Z M21 39 H27 L24 42 Z`,
  },
  Dubai: {
    animal: "falcon",
    d: `
    M2 21 Q19 -3 38 12 L36 15 Q49 17 44 31
    Q42 25 35 26 L28 32 L34 31 L16 45 L19 35 L3 40
    L15 26 L1 31 L13 19 Z
    M17 12 L29 21 L34 16 Z M24 22 L16 32 L27 26 Z`,
  },
  Sharjah: {
    animal: "Arabian leopard",
    d: `
    M5 17 C-2 5 6 0 15 8 L24 6 L33 8 C42 0 50 5 43 17
    L45 28 L39 26 L42 33 L31 39 L28 44 H20 L17 39 L6 33 L9 26 L3 28 Z
    M8 17 L20 22 L19 26 L13 24 Z M40 17 L28 22 L29 26 L35 24 Z
    M21 11 H27 L24 17 Z M13 12 L18 13 L18 17 Z M35 12 L30 13 L30 17 Z
    M13 34 L19 29 H29 L35 34 L28 33 L24 38 L20 33 Z`,
  },
  Ajman: {
    animal: "Arabian horse",
    d: `
    M2 18 Q8 8 24 9 L22 2 L30 7 L35 2 L35 12
    L39 18 Q38 21 46 30 L43 37 L37 38 L33 33
    Q24 32 22 23 Q20 32 28 36 L16 46 L17 38 L2 41
    L12 29 L2 31 L16 17 Z
    M26 15 L35 16 L33 20 Z`,
  },
  "Umm Al Quwain": {
    animal: "Socotra cormorant",
    d: `
    M1 13 L13 18 L4 3 Q23 9 28 24 L32 14
    Q35 9 40 13 L46 16 Q48 17 46 21 L38 18 L35 30
    Q32 39 21 38 L4 45 L12 35 L1 29 L14 29 L1 22 L15 24 Z
    M34 14 L39 15 L36 17.5 Z`,
  },
  "Ras Al Khaimah": {
    animal: "mountain goat",
    d: `
    M2 31 C-1 6 20 -5 34 12 L37 21 L46 29 L43 35 L36 35
    L32 44 L29 34 L23 29 L25 35 L19 46 L11 39 L18 28 L11 20 L24 22
    C21 10 8 13 2 31 Z
    M26 19 L34 21 L32 25 Z`,
  },
  Fujairah: {
    animal: "reef shark",
    d: `
    M1 32 Q5 24 15 19 L11 5 Q22 8 26 16 Q39 14 47 23
    L32 29 L43 29 Q36 35 25 35 L12 44 L15 34 L1 39 L8 30 Z
    M30 20 L39 22 L35 25 Z M15 31 L20 21 L15 23 Z M21 31 L26 20 L21 22 Z`,
  },
};

const ANIMAL_AR: Record<string, string> = {
  gazelle: "الغزال", falcon: "الصقر", "Arabian leopard": "النمر العربي", "Arabian horse": "الحصان العربي",
  "Socotra cormorant": "غاق سقطرى", "mountain goat": "الوعل الجبلي", "reef shark": "قرش الشعاب",
};

type IconProps = { emirate: Emirate; size?: number; className?: string };

// The emirate as a place, e.g. where an applicant lives.
export function EmirateLandmark({ emirate, size = 28, className = "em-icon" }: IconProps) {
  const ar = useLang() === "ar";
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" role="img" aria-label={ar ? `معلم من ${EMIRATE_ARABIC[emirate]}` : `${emirate} landmark`}>
      {LANDMARKS[emirate].map((d, i) => <path key={i} d={d} />)}
    </svg>
  );
}

// The emirate's team in the championship.
export function TeamMascot({ emirate, size = 28, className = "em-icon" }: IconProps) {
  const ar = useLang() === "ar";
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 48 48" fill="currentColor" role="img" aria-label={ar ? `${ANIMAL_AR[MASCOTS[emirate].animal]}، ${EMIRATE_ARABIC[emirate]}` : `${emirate} ${MASCOTS[emirate].animal}`}>
      <path d={MASCOTS[emirate].d} fillRule="evenodd" />
    </svg>
  );
}
