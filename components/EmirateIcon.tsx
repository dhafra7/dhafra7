import type { Emirate } from "@/lib/types";

// One thin-line landmark per emirate, drawn on a 48 x 48 grid in currentColor.
//   Abu Dhabi: Sheikh Zayed Grand Mosque   Dubai: Burj Khalifa skyline
//   Sharjah: open book (World Book Capital) Ajman: Ajman Fort
//   Umm Al Quwain: dhow                    Ras Al Khaimah: Jebel Jais peaks
//   Fujairah: sunrise over the Gulf of Oman
const PATHS: Record<Emirate, string[]> = {
  "Abu Dhabi": [
    "M3 42h42",
    "M15 30a9 9 0 0 1 18 0",
    "M24 21v-4",
    "M13 30h22v12H13z",
    "M7 34a4 4 0 0 1 8 0M33 34a4 4 0 0 1 8 0",
    "M7 34v8M41 34v8",
    "M4 42V17h3v25M41 42V17h3v25",
    "M4 17l1.5-4 1.5 4M41 17l1.5-4 1.5 4",
    "M21 42v-5a3 3 0 0 1 6 0v5",
  ],
  Dubai: [
    "M3 42h42",
    "M20 42V27h2V17h1V9l1-6 1 6v8h1v10h2v15",
    "M8 42V29h7v13",
    "M31 42V25l7-4v21",
    "M40 42v-9h5",
    "M3 42v-7h5",
  ],
  Sharjah: [
    "M24 14c-6-4-13-4-18-2v26c5-2 12-2 18 2 6-4 13-4 18-2V12c-5-2-12-2-18 2z",
    "M24 14v26",
    "M10 19c3-1 7-1 10 1M10 25c3-1 7-1 10 1M10 31c3-1 7-1 10 1",
    "M28 20c3-2 7-2 10-1M28 26c3-2 7-2 10-1M28 32c3-2 7-2 10-1",
  ],
  Ajman: [
    "M3 42h42",
    "M8 42V16h3v3h3v-3h3v3h3v-3h0v26",
    "M20 42V26h3v3h3v-3h3v3h3v-3h2v16",
    "M34 42V21h3v3h3v-3h3v21",
    "M14 16V6l6 2-6 2",
    "M25 42v-6a3 3 0 0 1 6 0v6",
    "M13 24v3M38 28v3",
  ],
  "Umm Al Quwain": [
    "M6 32h36l-5 7H11z",
    "M24 32V7",
    "M25 9l12 21H25z",
    "M23 12L12 30h11",
    "M3 44c2-2 4-2 6 0s4 2 6 0 4-2 6 0 4 2 6 0 4-2 6 0 4 2 6 0 4-2 6 0",
  ],
  "Ras Al Khaimah": [
    "M3 42l12-20 6 9 9-19 15 30z",
    "M26 20l4-8 4 8-2-1-2 2-2-2z",
    "M11 29l4-7 3 5",
    "M21 31l6 11",
  ],
  Fujairah: [
    "M4 30h40",
    "M14 30a10 10 0 0 1 20 0",
    "M24 14v-4M13 19l-3-3M35 19l3-3M8 26H5M40 26h3",
    "M8 36c3-2 6-2 9 0s6 2 9 0 6-2 9 0 4 1 5 1",
    "M12 42c3-2 6-2 9 0s6 2 9 0 6-2 6-1",
  ],
};

export default function EmirateIcon({ emirate, size = 28, className = "em-icon" }: { emirate: Emirate; size?: number; className?: string }) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" role="img" aria-label={`${emirate} symbol`}>
      {PATHS[emirate].map((d, i) => <path key={i} d={d} />)}
    </svg>
  );
}
