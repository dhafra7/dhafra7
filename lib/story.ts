// The homepage story in order: the idea, who gains, the proof and the status.
// Also the sample scores for the homepage replay.
// Figures come from lib/impact.ts and the evidence folder. Checked 19 Dec 2026.

import { LOCAL_PAY, LOCAL_PAY_TOTAL, PILOT_TOTAL_AED } from "./impact";
import { REPO_URL } from "./links";
import type { Partner } from "@/components/PartnerCards";

export const IDEA = [
  { id: "teams", title: "Seven teams", text: "Each emirate sends up to five residents. Anyone 18 or older can apply, and it is free." },
  { id: "challenges", title: "Three challenges a festival", text: "Each challenge comes from the host town's own skills. Local experts set it and judge it." },
  { id: "demo", title: "One table all year", text: "First place earns 7 points and last earns 1. The points carry to the next festival, so fans have a reason to follow their team there." },
];

export const DEMO_STEPS = [
  "A local judge types one result for each team.",
  "The judge presses Publish. The server ranks the teams and awards the points.",
  "The leaderboard and the festival screen update within seconds.",
];

// Sample results for the replay, one number per team in EMIRATES order. Not real results.
export const REPLAY: { challengeId: string; raw: number[] }[] = [
  { challengeId: "c1", raw: [512, 478, 495, 540, 463, 529, 501] },
  { challengeId: "c2", raw: [1310, 1495, 1402, 1288, 1620, 1351, 1540] },
  { challengeId: "c3", raw: [24, 21, 27, 19, 22, 26, 23] },
];

const paid = (who: string) => LOCAL_PAY.filter((l) => l.who === who).reduce((sum, l) => sum + l.aed, 0);

// The part of one pilot round's budget that is paid to people and suppliers in Al Dhafra.
export const LOCAL_SHARE = [
  { who: "Young people", aed: paid("Young people from Al Dhafra"), text: "40 paid shifts at AED 60 an hour, after a short paid course." },
  { who: "Local judges", aed: paid("Local masters who judge"), text: "Three local experts set and judge the challenges in their own craft." },
  { who: "Local suppliers", aed: paid("Local suppliers"), text: "The well and lanes, palm fronds, firepits and market tokens, bought in Al Dhafra." },
];
export const LOCAL_TOTAL = LOCAL_PAY_TOTAL;
export const PILOT_TOTAL = PILOT_TOTAL_AED;
export const REST_OF_BUDGET = "Team travel, prizes, medical cover, insurance and contingency";

export const OTHER_GAINS = [
  { who: "Cafes and shops", text: "Fans of all seven teams arrive with a fan pass. The cafe screen counts each visit." },
  { who: "Host festivals", text: "Visitors who follow a team come on to the next festival." },
];

export const PROOF = [
  {
    n: "2",
    label: "outside testers",
    text: "Each used the live site on their own phone and finished in about 10 minutes. Both rated it 4 of 5 for ease and said they would travel to Al Dhafra for it.",
    link: "Tester findings",
    href: `${REPO_URL}/blob/main/docs/TESTER_FEEDBACK.md`,
  },
  {
    n: "3",
    label: "cafes said yes",
    text: "911 Cafe, Trove Sweets and Maison Aliza agreed in writing to take part. Each fan pass offer is still to be agreed.",
    link: "Cafe confirmations",
    href: `${REPO_URL}/tree/main/evidence/partnerships/redacted-cafe-confirmations`,
  },
  {
    n: "70",
    label: "scoring checks pass",
    text: "They cover scoring, ties and wrong input. A second run tests PINs, the fan pass and each role's main flow.",
    link: "Test results",
    href: `${REPO_URL}/blob/main/evidence/testing/test-results/scoring-tests.md`,
  },
];

// The cafes that agreed in writing to join the fan pass. Their offers are not confirmed yet.
// Each entry can also carry a town, an offer and a logo path once they are known.
export const PARTNERS: Partner[] = [
  { id: "cafe1", name: "911 Cafe" },
  { id: "cafe2", name: "Trove Sweets" },
  { id: "cafe3", name: "Maison Aliza" },
];

export const QUOTE = {
  asked: "Asked whether they would use it",
  text: "Both said yes. The crew tester saw it as a way to gain experience and earn money while helping others.",
  who: "From their feedback forms, in our words",
};

export const STATUS = [
  {
    key: "real",
    title: "Real today",
    items: [
      "All the software on this site.",
      "The festivals, their dates and places.",
      "The train times to Liwa.",
      "Two outside testers, on 15 December.",
      "Three local cafes agreed in writing to take part.",
      "A written tent quote for Liwa: AED 23,100.",
    ],
  },
  {
    key: "simulated",
    title: "Simulated",
    items: [
      "The seven teams and their scores.",
      "The judges, shifts and pay.",
      "The results in the 3-minute demo.",
      "The two Dalma cafe listings and their offers.",
    ],
  },
  {
    key: "not-yet",
    title: "Not yet",
    items: [
      "No festival has agreed to host a round.",
      "No signed contract with a partner yet.",
      "No real round has run.",
    ],
  },
];

export const EVIDENCE_URL = `${REPO_URL}/tree/main/evidence`;
export const BUDGET_URL = `${REPO_URL}/tree/main/evidence/sustainability/pilot-budget`;
