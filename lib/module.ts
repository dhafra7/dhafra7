// Crew academy: one short training module with a five-question check.
// Pass mark: 4 out of 5. Content is deliberately plain so a 16-year-old can
// read it on a phone in under five minutes.

export const MODULE = {
  id: "m1",
  title: "Round day basics",
  minutes: 5,
  cards: [
    {
      heading: "What The Seven is",
      body: "Seven teams, one per emirate, compete in three challenges over a festival weekend. First place in a challenge earns 7 points, last place earns 1. Points carry across rounds all year on one season table. You are part of the crew that makes the round run.",
    },
    {
      heading: "Your shift",
      body: "Arrive 15 minutes before your shift starts. Find your shift lead at the location on your roster. Your lead will show you a check-in code. Enter it in your crew page to start your paid hours. If you cannot come, cancel on your crew page at least 24 hours before.",
    },
    {
      heading: "Visitors first",
      body: "Most visitors are families and many are in Al Dhafra for the first time. Greet in Arabic and English. If you do not know an answer, walk them to someone who does. Never point and leave. Toilets, water, prayer rooms and first aid are marked on the ground map you will be given.",
    },
    {
      heading: "Safety on the dune",
      body: "Stay behind the lane flags during the sand-ascent relay and off the course during night navigation. Only marshals go on the course. If someone is hurt, call the shift lead on the radio or run to the nearest medical tent. Do not move an injured person.",
    },
    {
      heading: "Filming and respect",
      body: "A professional crew films the round. Do not film families, children or the majlis without the producer's go-ahead. Ask before photographing anyone. Local masters who judge the challenges are guests of honour: address them with respect and let them lead.",
    },
  ],
  questions: [
    {
      q: "How many points does the team that finishes first in a challenge earn?",
      options: ["1", "3", "7", "21"],
      answer: 2,
    },
    {
      q: "When should you arrive for your shift?",
      options: ["Exactly on time", "15 minutes before it starts", "When the first visitors arrive", "An hour late is fine"],
      answer: 1,
    },
    {
      q: "A visitor asks something you do not know. What do you do?",
      options: ["Guess", "Point in a direction and move on", "Walk them to someone who knows", "Tell them to download an app"],
      answer: 2,
    },
    {
      q: "Someone falls on the dune and looks hurt. What do you do first?",
      options: ["Carry them to the tent", "Call the shift lead or run to the medical tent, do not move them", "Film it for the clip", "Keep working"],
      answer: 1,
    },
    {
      q: "Can you film the majlis families for your own social media?",
      options: ["Yes, always", "Only with the producer's go-ahead and their permission", "Only if they are smiling", "Only after sunset"],
      answer: 1,
    },
  ],
  passMark: 4,
};
