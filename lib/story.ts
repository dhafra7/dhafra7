import { REPO_URL } from "./links";

// Sample results for the replay, one number per team in EMIRATES order. Not real results.
export const REPLAY: { challengeId: string; raw: number[] }[] = [
  { challengeId: "c1", raw: [512, 478, 495, 540, 463, 529, 501] },
  { challengeId: "c2", raw: [1310, 1495, 1402, 1288, 1620, 1351, 1540] },
  { challengeId: "c3", raw: [24, 21, 27, 19, 22, 26, 23] },
];

export const PROOF = [
  {
    n: "8",
    label: "outside testers",
    text: "All eight finished, mostly on their phones. Ease was 4 or 5 of 5 in every run but one, and six said they would travel to Al Dhafra for it. Our summary, not their words.",
    link: "Tester findings",
    href: `${REPO_URL}/blob/main/docs/TESTER_FEEDBACK.md`,
  },
  {
    n: "3",
    label: "cafes said yes",
    text: "Each agreed in writing to take part. Their fan pass offers are still to be agreed.",
    link: "Cafe confirmations",
    href: `${REPO_URL}/tree/main/evidence/partnerships/redacted-cafe-confirmations`,
  },
  {
    n: "All",
    label: "automated checks pass",
    text: "They cover scoring, ties, wrong input, PINs, the fan pass and each role's main flow.",
    link: "Test results",
    href: `${REPO_URL}/blob/main/evidence/testing/test-results/scoring-tests.md`,
  },
];

export const EVIDENCE_URL = `${REPO_URL}/tree/main/evidence`;
