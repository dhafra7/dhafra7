// Crew academy: a short course of mini lessons, each with its own mini test.
// Four core lessons make every crew member certified. Each role has its own
// lesson, which must be passed before booking a shift in that role.
// Content is plain so a 16-year-old can read each lesson on a phone in two or three minutes.

import type { CrewApplicant, CrewRole } from "./types";

export interface Question { q: string; options: string[]; answer: number }
export interface Lesson {
  id: string;
  title: string;
  minutes: number;
  role?: CrewRole; // set for a role lesson
  cards: { heading: string; body: string }[];
  questions: Question[];
  passMark: number;
}

export const LESSONS: Lesson[] = [
  {
    id: "basics", title: "Round day basics", minutes: 3,
    cards: [
      { heading: "What Dhafra7 is", body: "Seven teams, one per emirate, compete in three challenges over a festival weekend. First place in a challenge earns 7 points, last place earns 1. Points carry across rounds all year on one season leaderboard. You are part of the crew that makes the round run." },
      { heading: "Your shift", body: "Arrive 15 minutes before your shift starts. Find your shift lead at the location on your roster. Your lead shows you a check-in code: enter it on your crew page to start your paid hours. If you cannot come, cancel on your crew page at least 24 hours before." },
    ],
    questions: [
      { q: "How many points does the team that finishes first in a challenge earn?", options: ["1", "3", "7", "21"], answer: 2 },
      { q: "When should you arrive for your shift?", options: ["Exactly on time", "15 minutes before it starts", "When the first visitors arrive", "Any time that day"], answer: 1 },
      { q: "How do your paid hours start?", options: ["Automatically when you arrive", "You enter your shift lead's check-in code on your crew page", "You tell a friend", "At the end of the day"], answer: 1 },
    ],
    passMark: 2,
  },
  {
    id: "visitors", title: "Visitors first", minutes: 2,
    cards: [
      { heading: "First-time visitors", body: "Most visitors are families and many are in Al Dhafra for the first time. Greet in Arabic and English. If you do not know an answer, walk them to someone who does. Never point and leave." },
      { heading: "Where things are", body: "Toilets, water, prayer rooms, first aid and the souq are marked on the ground map you get at check-in. Learn the map in your first ten minutes so you can answer quickly." },
    ],
    questions: [
      { q: "A visitor asks something you do not know. What do you do?", options: ["Guess", "Point in a direction and move on", "Walk them to someone who knows", "Tell them to search online"], answer: 2 },
      { q: "Where do you find the prayer rooms and first aid?", options: ["On the ground map you get at check-in", "Ask the judges", "There are none", "On social media"], answer: 0 },
      { q: "Which languages should you greet visitors in?", options: ["Only English", "Arabic and English", "Only Arabic", "Whatever is fastest"], answer: 1 },
    ],
    passMark: 2,
  },
  {
    id: "safety", title: "Safety and heat", minutes: 3,
    cards: [
      { heading: "On the dune", body: "Stay behind the lane flags during the Well Run, and keep visitors back from the arish builds and the wind-test fan. Only marshals go on the lanes. If someone is hurt, call the shift lead on the radio or run to the nearest medical tent. Do not move an injured person." },
      { heading: "Heat and fire", body: "Drink water every 30 minutes, even in winter. Tell your lead at once if you or anyone feels dizzy or sick. At the machboos firepits, keep visitors, and children above all, two metres from the open fires." },
    ],
    questions: [
      { q: "Someone falls on the dune and looks hurt. What do you do first?", options: ["Carry them to the tent", "Call the shift lead or run to the medical tent, without moving them", "Film it", "Keep working"], answer: 1 },
      { q: "How often should you drink water on shift?", options: ["Only when thirsty", "Every 30 minutes", "Once at lunch", "Never on shift"], answer: 1 },
      { q: "How close can visitors stand to the firepits?", options: ["Anywhere", "No closer than two metres", "Children can go closer", "Only judges keep away"], answer: 1 },
    ],
    passMark: 2,
  },
  {
    id: "respect", title: "Filming and respect", minutes: 2,
    cards: [
      { heading: "Filming", body: "A professional crew films the round. Do not film families or children for your own accounts. Ask before photographing anyone, and stop if they say no." },
      { heading: "Local masters", body: "The local masters who judge the challenges are guests of honour. Greet them first, address them with respect and let them lead. Never argue with a judge about a score: send any question to the organiser." },
    ],
    questions: [
      { q: "Can you film visiting families for your own social media?", options: ["Yes, always", "No, and ask before photographing anyone", "Only if they are smiling", "Only after sunset"], answer: 1 },
      { q: "A team captain is angry about a judge's score. What do you do?", options: ["Argue with the judge", "Send the question to the organiser", "Change the score", "Ignore it"], answer: 1 },
      { q: "Who are the judges?", options: ["Random visitors", "Local masters, our guests of honour", "Other crew members", "The teams"], answer: 1 },
    ],
    passMark: 2,
  },
  {
    id: "usher", role: "Usher", title: "Usher: seating and flow", minutes: 2,
    cards: [{ heading: "Keep people moving", body: "Families sit first in the shaded stands, then everyone else. Keep aisles and exits clear at all times. When a stand is full, close it with the rope and send people to the next one." }],
    questions: [
      { q: "Who sits first in the shaded stands?", options: ["Families", "Whoever pushes first", "Crew", "Teams"], answer: 0 },
      { q: "A stand is full. What do you do?", options: ["Let people stand in the aisle", "Close it with the rope and send people to the next stand", "Ask people to leave", "Nothing"], answer: 1 },
    ],
    passMark: 2,
  },
  {
    id: "marshal", role: "Marshal assistant", title: "Marshal assistant: the course", minutes: 2,
    cards: [{ heading: "Support the marshal", body: "You hold a lane flag and watch for anyone crossing the course. Raise your flag and call the marshal at once if someone is on the course or a runner falls. You never time or judge: that is the marshal's job." }],
    questions: [
      { q: "A visitor walks onto the course. What do you do?", options: ["Raise your flag and call the marshal", "Shout at them", "Ignore it", "Start timing"], answer: 0 },
      { q: "Who records the official times?", options: ["You", "The marshal", "The teams", "Visitors"], answer: 1 },
    ],
    passMark: 2,
  },
  {
    id: "camera", role: "Camera assistant", title: "Camera assistant: on set", minutes: 2,
    cards: [{ heading: "Help the film crew", body: "Carry and guard the kit, keep cables taped down and keep the area behind the camera clear. Batteries are charged in the media tent only. Ask the producer before anyone, including you, stands in a shot." }],
    questions: [
      { q: "Where are camera batteries charged?", options: ["Anywhere", "In the media tent only", "In a car", "At the souq"], answer: 1 },
      { q: "What do you do with loose cables?", options: ["Leave them", "Tape them down", "Hide them under sand", "Cut them"], answer: 1 },
    ],
    passMark: 2,
  },
  {
    id: "presenter", role: "Social presenter", title: "Social presenter: clips", minutes: 2,
    cards: [{ heading: "Short and correct", body: "Clips are 30 to 60 seconds, in Arabic or English. Check every name and score with the organiser before posting. Only post on the official Dhafra7 accounts, never on your own." }],
    questions: [
      { q: "Before posting a score, you…", options: ["Guess it", "Check it with the organiser", "Ask a visitor", "Skip checking"], answer: 1 },
      { q: "Where do you post clips?", options: ["Your own account", "The official Dhafra7 accounts only", "Anywhere", "Group chats"], answer: 1 },
    ],
    passMark: 2,
  },
  {
    id: "souq", role: "Souq staff", title: "Souq staff: stalls and payments", minutes: 2,
    cards: [{ heading: "Help local sellers", body: "You help Al Dhafra vendors set up, serve queues and keep stalls tidy. Payments go to the vendor directly: you never hold cash. Food stalls keep food covered and gloves on." }],
    questions: [
      { q: "Who takes the payment at a stall?", options: ["You keep the cash", "The vendor directly", "The organiser", "Nobody"], answer: 1 },
      { q: "At a food stall, food must be…", options: ["Covered, with gloves on", "Left open to show it", "Handled by visitors", "Kept in the sun"], answer: 0 },
    ],
    passMark: 2,
  },
];

export const CORE_LESSONS = LESSONS.filter((l) => !l.role);
export const roleLesson = (role: CrewRole) => LESSONS.find((l) => l.role === role);

/** Why the course stops this crew member booking a shift in this role, or null when it doesn't.
 *  In a test round anyone who has applied can book before finishing the course. */
export function courseBlocksBooking(a: Pick<CrewApplicant, "status" | "lessons">, role: CrewRole, testRound: boolean): string | null {
  if (testRound) return null;
  if (a.status === "applied") return "Finish the four core lessons of the crew course first";
  const rl = roleLesson(role);
  if (rl && !a.lessons?.[rl.id]?.passed) return `Pass the "${rl.title}" lesson before booking a ${role} shift`;
  return null;
}
