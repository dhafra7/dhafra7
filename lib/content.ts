// Visitor content: the season calendar, travel, places, stays, who benefits and the FAQ.
// Every fact here comes from a public source, linked next to it on the page. Checked
// 15 December 2026. Festival dates are the latest published editions; times and fares change.

export const SRC = {
  liwaFestival: "https://www.mediaoffice.abudhabi/en/arts-culture/under-the-patronage-of-hamdan-bin-zayed-liwa-international-festival-2027-liwa-2027-to-take-place-in-al-dhafra-region/",
  liwaDates: "https://www.mediaoffice.abudhabi/en/arts-culture/liwa-rutab-festival-to-kick-off-in-al-dhafra-on-july-14/",
  dhafraDates: "https://www.mediaoffice.abudhabi/en/arts-culture/under-the-patronage-of-hamdan-bin-zayed-5th-al-dhafra-dates-festival-to-take-place-in-al-dhafra-region/",
  dalma: "https://www.mediaoffice.abudhabi/en/arts-culture/under-the-patronage-of-hamdan-bin-zayed-9th-historic-dalma-race-festival-to-take-place-in-abu-dhabi/",
  sila: "https://www.mediaoffice.abudhabi/en/arts-culture/under-the-patronage-of-hamdan-bin-zayed-6th-al-sila-marine-festival-to-take-place-in-al-dhafra-region/",
  maritime: "https://www.mediaoffice.abudhabi/en/arts-culture/under-the-patronage-of-hamdan-bin-zayed-16th-al-dhafra-maritime-festival-to-take-place/",
  dhafraFestival: "https://www.mediaoffice.abudhabi/en/arts-culture/under-patronage-of-uae-president-20th-al-dhafra-festival-to-begin-october-27/",
  railOpening: "https://gulfnews.com/uae/abu-dhabi/etihad-rail-opens-liwa-and-madinat-zayed-stations-train-timings-fares-and-first-journey-1.500765996",
  railFestival: "https://www.khaleejtimes.com/uae/transport/etihad-rail-8-daily-train-trips-liwa-festival-abu-dhabi",
  etihadRail: "https://www.etihadrail.ae",
  liwaVisitors: "https://www.wam.ae/en/article/bywhjcw-liwa-international-festival-2026-welcomes-over",
  liwaGuide: "https://platinumlist.net/guide/liwa-oasis-travel-guide/",
  stays: "https://www.bayut.com/mybayut/hotels-liwa-desert",
  liwaVisitorsMO: "https://www.mediaoffice.abudhabi/en/arts-culture/liwa-international-festival-2026-liwa-2026-highlights-al-dhafra-region-as-leading-winter-tourism-destination-in-abu-dhabi/",
  hotelGuests: "https://www.mediaoffice.abudhabi/en/tourism/abu-dhabis-culture-and-tourism-sectors-delivered-strong-growth-in-2025-with-26m-visitors/",
  visaEid: "https://economymiddleeast.com/news/uae-residents-favor-local-luxury-as-domestic-trips-surge-with-dubai-capturing-70-percent-of-spending-visa",
  brief: "https://tatweerhackathon.com/hackathon",
  dalmaFerry: "https://platinumlist.net/guide/new-ferries-abu-dhabi-dalma-island-to-cut-travel-time-to-40-minutes/",
};

// The problem, in three sourced numbers. Checked 18 to 19 Dec 2026.
export const PROBLEM = [
  { n: "700,000+", text: "visits to Liwa International Festival in 23 days (Dec 2025 to Jan 2026).", src: "Abu Dhabi Media Office", href: SRC.liwaVisitorsMO },
  { n: "147,900", text: "guests in Al Dhafra's hotels in the whole of 2025.", src: "Abu Dhabi Media Office", href: SRC.hotelGuests },
  { n: "70%", text: "of UAE residents' local trip spending went to Dubai over Eid Al Adha 2025 (5 to 8 June).", src: "Visa, via Economy Middle East", href: SRC.visaEid },
];

export type SeasonStop = {
  round: string;
  month: string; // short label on the timeline, e.g. "Jul 2027"
  when: string; // the championship's own dates for this round
  festival: string; place: string;
  festivalWindow: string; // when the host festival runs, or is expected to
  status: "now" | "planned" | "proposed" | "final"; note: string; source: string;
};

// The proposed 2026–27 season, December 2026 to December 2027. Each round is a Friday and Saturday inside a festival Al Dhafra already
// holds. Round 1's festival dates are confirmed; later festivals publish their dates nearer the time, so their
// windows are expected from the last edition and the round dates are provisional.
export const SEASON: SeasonStop[] = [
  { round: "Round 1", month: "Dec 2026", when: "Fri 18 – Sat 19 Dec 2026", festival: "Liwa International Festival", place: "Tal Moreeb, Liwa", festivalWindow: "Festival runs 11 Dec 2026 – 2 Jan 2027 (confirmed)", status: "now", note: "The Well Run, Raise the Arish, Firepit Machboos.", source: SRC.liwaFestival },
  { round: "Round 2", month: "Feb 2027", when: "Fri 19 – Sat 20 Feb 2027", festival: "Al Dhafra Maritime Festival", place: "Al Mugheirah coast", festivalWindow: "2027 dates not announced yet. Last edition we found: 14 – 23 Feb 2025", status: "planned", note: "Challenges about boats and the sea.", source: SRC.maritime },
  { round: "Round 3", month: "Jul 2027", when: "Fri 16 – Sat 17 Jul 2027", festival: "Liwa Dates Festival", place: "Liwa", festivalWindow: "Festival expected mid to late July 2027 (last edition 14 – 23 Jul 2026)", status: "planned", note: "Challenges in the evening, when it is cooler.", source: SRC.liwaDates },
  { round: "Round 4", month: "Oct 2027", when: "Fri 22 – Sat 23 Oct 2027", festival: "Al Dhafra Dates Festival", place: "Madinat Zayed", festivalWindow: "Festival expected mid to late October 2027 (last edition 16 – 25 Oct 2026)", status: "planned", note: "Challenges about date farming.", source: SRC.dhafraDates },
  { round: "Round 5", month: "Nov 2027", when: "Fri 5 – Sat 6 Nov 2027", festival: "Historic Dalma Race Festival", place: "Dalma Island", festivalWindow: "Festival expected late October to mid November 2027 (last edition 30 Oct – 15 Nov 2026)", status: "planned", note: "Challenges about the sea and island life.", source: SRC.dalma },
  { round: "Round 6", month: "Dec 2027", when: "Fri 3 – Sat 4 Dec 2027", festival: "Al Sila Marine Festival", place: "Sila waterfront", festivalWindow: "Festival expected in early December 2027 (last edition 2 – 7 Dec 2026)", status: "planned", note: "Challenges about the sea, on the west coast.", source: SRC.sila },
  { round: "Final", month: "Dec 2027", when: "Fri 17 – Sat 18 Dec 2027", festival: "Al Dhafra Festival", place: "Madinat Zayed", festivalWindow: "Festival finale expected mid December 2027 (last finale 12 – 19 Dec 2026)", status: "final", note: "The last round of the season, next to the big camel show.", source: SRC.dhafraFestival },
];

export const TRAINS = {
  summary: "During the Liwa festival, trains go from Abu Dhabi (Mohamed bin Zayed City) to Liwa in about 80 minutes. They stop at Madinat Zayed.",
  festival: "Festival trains run only from 10 December 2026 to 3 January 2027: 8 a day, 4 each way. For other rounds, plan to drive.",
  toLiwa: ["08:00", "14:10", "15:25", "17:20"],
  fromLiwa: ["00:55", "09:40", "19:20", "21:20"],
  fares: [
    ["Abu Dhabi → Liwa", "from AED 59", "AED 149"],
    ["Abu Dhabi → Madinat Zayed", "from AED 49", "AED 139"],
    ["Madinat Zayed → Liwa", "from AED 19", "AED 49"],
  ] as [string, string, string][],
  booking: "Book on the Etihad Rail app or etihadrail.ae. Check times before you go.",
  lastMile: "There is no bus from Liwa station to Tal Moreeb yet. Take a taxi or ask for a lift.",
};

export const DRIVE = [
  "Abu Dhabi to Liwa is about 250 km, about 2.5 hours, through Madinat Zayed.",
  "Tal Moreeb is about 20 km south of Mezaira'a, the main town in Liwa. The road is paved.",
  "Get fuel and water in Madinat Zayed or Mezaira'a. There are few shops in the desert.",
  "Drive on sand only in a 4×4, and never alone. Download maps first: the phone signal is weak. In an emergency, call 999.",
];

export const PLACES = [
  { name: "Tal Moreeb", what: "One of the highest dunes in the UAE, about 300 m. Go at sunrise or late afternoon.", where: "About 20 km south of Mezaira'a", source: SRC.liwaGuide },
  { name: "Liwa Village", what: "The festival ground: rides, a heritage village, falcons, poetry, a majlis and old games.", where: "Tal Moreeb, festival days", source: SRC.liwaFestival },
  { name: "Liwa forts", what: "Five old forts with shops, food and crafts during the festival.", where: "Around the Liwa oasis", source: SRC.liwaFestival },
  { name: "Mezaira'a", what: "Liwa's main town, with fuel, shops and food.", where: "Liwa oasis", source: SRC.liwaGuide },
  { name: "Date palm groves", what: "Palm farms along the roads. They are private, so look from the road.", where: "Liwa oasis villages", source: SRC.liwaGuide },
  { name: "Al Dhafra Festival finale", what: "Camel beauty show, falcons, saluki and horse racing, and a traditional market.", where: "Madinat Zayed, 12 – 19 Dec 2026", source: SRC.dhafraFestival },
];

export const STAYS = [
  { name: "Liwa Hotel", what: "Hotel with desert views, a restaurant and desert trips.", where: "Mezaira'a, Liwa" },
  { name: "Tilal Liwa Hotel", what: "Large hotel in a traditional style, with a spa.", where: "Madinat Zayed" },
  { name: "Qasr Al Sarab Desert Resort by Anantara", what: "Luxury resort in the desert.", where: "Liwa desert" },
  { name: "Liwa Nights Bedouin Glamping", what: "Comfortable tents, with walks and camel rides.", where: "Tal Moreeb Road" },
  { name: "Festival camping and RV spaces", what: "Book a camping or caravan space in the Liwa festival app.", where: "Tal Moreeb, festival days" },
];

export const BENEFITS = [
  { who: "Local vendors", gain: "A stall at every round, with no commission. People from the host town get stalls first." },
  { who: "Local masters", gain: "Local marshals, craft masters and cooks teach and judge the challenges, and get paid. Round 1 also buys palms, mats and food from Liwa farms and families." },
  { who: "Young people", gain: "Paid work at every round for ages 16 to 30, after taking a short course. Their hours are saved for their CV." },
  { who: "Host festivals and towns", gain: "Fans from all seven emirates come, stay, eat and shop. Each round is in a different town." },
];

export const WHO_PAYS = [
  "Team sponsors pay for the championship.",
  "Bigger vendors pay for their stalls.",
  "Local families and farms get stalls first, at a lower price.",
];

export const FAQ: [string, string][] = [
  ["Is Dhafra7 happening for real?", "Not yet. We are building it for the Tatweer Hackathon. The festival, dates and place are real. The teams, scores and shifts are test data. Next, we want to run a real test round at a festival."],
  ["Who can compete?", "Anyone 18 or older can apply for the emirate they live in. It is free. We pick up to 5 people per emirate after a short trial."],
  ["How are points scored?", "Each round has 3 challenges. In each one, 1st place gets 7 points and 7th gets 1. Points add up over the whole season."],
  ["Who judges?", "Local experts from Al Dhafra, chosen by the organiser. They type results on their phone and the leaderboard updates in seconds."],
  ["How do I watch?", "Come to the festival, or follow the live leaderboard on this site."],
  ["How do I get to Liwa without a car?", "For Round 1, take the festival train to Liwa. See Plan your visit for times."],
  ["Can young people from Al Dhafra work at the rounds?", "Yes, if you are 16 to 30. Under 18 needs a parent's OK. Apply, do a short course, then book paid shifts. No driving licence needed."],
  ["Is it safe in the desert?", "Yes. Each round has marshals and a medical team. On your own, carry water and call 999 in an emergency."],
];
