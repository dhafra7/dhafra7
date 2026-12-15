// Visitor content: the season calendar, travel, places, stays, who benefits and the FAQ.
// Every fact here comes from a public source, linked next to it on the page. Checked
// 15 December 2026. Festival dates are the latest published editions; times and fares change.

export const SRC = {
  liwaFestival: "https://www.mediaoffice.abudhabi/en/arts-culture/under-the-patronage-of-hamdan-bin-zayed-liwa-international-festival-2027-liwa-2027-to-take-place-in-al-dhafra-region/",
  liwaDates: "https://www.mediaoffice.abudhabi/en/arts-culture/liwa-rutab-festival-to-kick-off-in-al-dhafra-on-july-14/",
  dhafraDates: "https://www.mediaoffice.abudhabi/en/arts-culture/under-the-patronage-of-hamdan-bin-zayed-5th-al-dhafra-dates-festival-to-take-place-in-al-dhafra-region/",
  dalma: "https://www.mediaoffice.abudhabi/en/arts-culture/under-the-patronage-of-hamdan-bin-zayed-9th-historic-dalma-race-festival-to-take-place-in-abu-dhabi/",
  sila: "https://www.thenationalnews.com/arts-culture/2025/10/31/heritage-festivals-coming-to-abu-dhabi-from-al-sila-to-traditional-handicrafts/",
  dhafraFestival: "https://www.mediaoffice.abudhabi/en/arts-culture/under-patronage-of-uae-president-20th-al-dhafra-festival-to-begin-october-27/",
  railOpening: "https://gulfnews.com/uae/abu-dhabi/etihad-rail-opens-liwa-and-madinat-zayed-stations-train-timings-fares-and-first-journey-1.500765996",
  railFestival: "https://www.khaleejtimes.com/uae/transport/etihad-rail-8-daily-train-trips-liwa-festival-abu-dhabi",
  etihadRail: "https://www.etihadrail.ae",
  liwaGuide: "https://platinumlist.net/guide/liwa-oasis-travel-guide/",
  stays: "https://www.bayut.com/mybayut/hotels-liwa-desert",
};

export type SeasonStop = {
  round: string;
  month: string; // short label on the timeline, e.g. "Jul 2027"
  when: string; // the championship's own dates for this round
  festival: string; place: string;
  festivalWindow: string; // when the host festival runs, or is expected to
  status: "now" | "planned" | "proposed" | "final"; note: string; source: string;
};

// Season 1, December 2026 to December 2027. Each round is a Friday and Saturday inside a festival Al Dhafra already
// holds. Round 1's festival dates are confirmed; later festivals publish their dates nearer the time, so their
// windows are expected from the last edition and the round dates are provisional.
export const SEASON: SeasonStop[] = [
  { round: "Round 1", month: "Dec 2026", when: "Fri 18 – Sat 19 Dec 2026", festival: "Liwa International Festival", place: "Tal Moreeb, Liwa", festivalWindow: "Festival runs 11 Dec 2026 – 2 Jan 2027 (confirmed)", status: "now", note: "The Well Run, Raise the Arish, Firepit Machboos.", source: SRC.liwaFestival },
  { round: "Round 2", month: "Mar 2027", when: "Fri 12 – Sat 13 Mar 2027 (proposed)", festival: "Spring round at Al Mirfa", place: "Al Mirfa beach", festivalWindow: "No large festival runs in spring yet: this round needs a host partner", status: "proposed", note: "Fills the February to June gap in the region's calendar.", source: "" },
  { round: "Round 3", month: "Jul 2027", when: "Fri 16 – Sat 17 Jul 2027", festival: "Liwa Dates Festival", place: "Liwa", festivalWindow: "Festival expected mid to late July 2027 (last edition 14 – 23 Jul 2026)", status: "planned", note: "Evening challenges, after the summer heat of the day.", source: SRC.liwaDates },
  { round: "Round 4", month: "Oct 2027", when: "Fri 22 – Sat 23 Oct 2027", festival: "Al Dhafra Dates Festival", place: "Madinat Zayed", festivalWindow: "Festival expected mid to late October 2027 (last edition 16 – 25 Oct 2026)", status: "planned", note: "Date-farming skills and local knowledge.", source: SRC.dhafraDates },
  { round: "Round 5", month: "Nov 2027", when: "Fri 5 – Sat 6 Nov 2027", festival: "Historic Dalma Race Festival", place: "Dalma Island", festivalWindow: "Festival expected late October to mid November 2027 (last edition 30 Oct – 15 Nov 2026)", status: "planned", note: "Sea and island heritage.", source: SRC.dalma },
  { round: "Round 6", month: "Nov 2027", when: "Fri 12 – Sat 13 Nov 2027", festival: "Al Sila Marine Festival", place: "Al Sila", festivalWindow: "Festival expected in November 2027 (last published edition 7 – 16 Nov 2025)", status: "planned", note: "Marine heritage on the western coast.", source: SRC.sila },
  { round: "Final", month: "Dec 2027", when: "Fri 17 – Sat 18 Dec 2027", festival: "Al Dhafra Festival", place: "Madinat Zayed", festivalWindow: "Festival finale expected mid December 2027 (last finale 12 – 19 Dec 2026)", status: "final", note: "The season final, beside the camel mazayna finale. Season 2 then opens at Liwa.", source: SRC.dhafraFestival },
];

export const TRAINS = {
  summary: "Etihad Rail opened passenger stations at Madinat Zayed and Liwa on 30 November 2026. Abu Dhabi (Mohamed bin Zayed City) to Liwa takes about 80 minutes, with a stop at Madinat Zayed after 52 minutes.",
  festival: "During the Liwa festival, from 10 December 2026 to 3 January 2027, eight trains run a day, four each way.",
  toLiwa: ["08:00", "14:10", "15:25", "17:20"],
  fromLiwa: ["00:55", "09:40", "19:20", "21:20"],
  fares: [
    ["Abu Dhabi → Liwa", "from AED 59", "AED 149"],
    ["Abu Dhabi → Madinat Zayed", "from AED 49", "AED 139"],
    ["Madinat Zayed → Liwa", "from AED 19", "AED 49"],
  ] as [string, string, string][],
  booking: "Book on the Etihad Rail app or etihadrail.ae. Times and fares change, so check before you travel.",
  lastMile: "Transport from Liwa station to Tal Moreeb is not published yet. Plan a taxi or a lift for the last stretch.",
};

export const DRIVE = [
  "Abu Dhabi to Liwa is about 250 km, around 2 hours 30 minutes, via Madinat Zayed.",
  "Tal Moreeb is about 20 km south of Mezaira'a, the main Liwa town, on a sealed road.",
  "Fill up with fuel and buy water in Madinat Zayed or Mezaira'a: services are far apart out in the dunes.",
  "Only take a 4×4 onto the sand, never alone, and download offline maps: the signal is patchy among the dunes. In an emergency, call 999.",
];

export const PLACES = [
  { name: "Tal Moreeb", what: "One of the highest dunes in the UAE, about 300 m. Best at sunrise or late afternoon; park at the base.", where: "About 20 km south of Mezaira'a", source: SRC.liwaGuide },
  { name: "Liwa Village", what: "The festival ground: rides, Heritage Village, Falconry Tent, House of Poetry, Emirati Majlis and traditional games.", where: "Tal Moreeb, festival days", source: SRC.liwaFestival },
  { name: "Liwa forts", what: "Dhafeer, Al Meel, Al Yabana, Khanour and Mezaira'a forts host retail, dining and crafts during the festival.", where: "Around the Liwa oasis", source: SRC.liwaFestival },
  { name: "Mezaira'a", what: "Liwa's main town and the practical centre: fuel, shops and food.", where: "Liwa oasis", source: SRC.liwaGuide },
  { name: "Date palm groves", what: "Palm groves line the roads around the oasis villages. The farms are private, so enjoy them from the road.", where: "Liwa oasis villages", source: SRC.liwaGuide },
  { name: "Al Dhafra Festival finale", what: "Camel mazayna plus falconry, saluki racing, Arabian horse racing and Shillat Al Dhafra at the Al Dhafra Traditional Market.", where: "Madinat Zayed, 12 – 19 Dec 2026", source: SRC.dhafraFestival },
];

export const STAYS = [
  { name: "Liwa Hotel", what: "Hotel overlooking the Rub Al Khali, with a restaurant and desert activities.", where: "Mezaira'a, Liwa" },
  { name: "Tilal Liwa Hotel", what: "Traditional-style hotel with more than 110 rooms, a spa and desert activities.", where: "Madinat Zayed" },
  { name: "Qasr Al Sarab Desert Resort by Anantara", what: "Luxury resort in the Empty Quarter, south-east of Mezaira'a.", where: "Liwa desert" },
  { name: "Liwa Nights Bedouin Glamping", what: "Tented glamping with hiking and camel riding.", where: "Tal Moreeb Road" },
  { name: "Festival camping and RV spaces", what: "Book a camping spot or RV space in the official Liwa festival app.", where: "Tal Moreeb, festival days" },
];

export const BENEFITS = [
  { who: "Local vendors", gain: "A stall at every round in the Seven Souq. Places go to the host town first, then the rest of Al Dhafra. No commission: vendors sell through their own channels, and visitors can keep ordering after they go home." },
  { who: "Local masters", gain: "Al Dhafra's marshals, craft masters and cooks teach, set and judge the challenges, and are paid for what they know. Round 1 also buys palm trunks and fronds from Liwa farms, frond mats from local craftswomen and ingredients from village vendors." },
  { who: "Young people", gain: "Paid, certified shifts at every round for ages 16 to 30: ushers, marshal assistants, camera assistants, presenters and souq staff. Every hour is logged for their CV." },
  { who: "Host festivals and towns", gain: "Teams, families and fans from all seven emirates come to the festival, and stay, eat and shop nearby. Rounds move between towns, so the whole region gets visitors." },
];

export const FAQ: [string, string][] = [
  ["Is Dhafra7 happening for real?", "Dhafra7 is being built for the Tatweer Hackathon. Round 1 is a declared simulation: the Liwa International Festival, its dates and Tal Moreeb are real, but the teams, scores and shifts on this site are test data. The next step is a pilot round inside a real festival with its organisers."],
  ["Who can compete?", "Anyone 18 or older can apply to represent the emirate they live in. Applying is free. Squads are picked through a shortlist and a short trial: up to five people per emirate, one of them captain, plus reserves."],
  ["How are points scored?", "Each round has three challenges: physical, heritage skill and cooking. In each challenge, first place earns 7 points and seventh earns 1. Points add up across the season on one table."],
  ["Who judges?", "Local masters from Al Dhafra, picked by the organiser: for Round 1, a head marshal, a palm-frond master and three Liwa cooks. Judges enter results on their phones and the standings update within seconds."],
  ["How do I watch?", "Come to the round at the host festival, or follow the live standings on this site. The broadcast view is the big-screen version for the festival ground or a stream."],
  ["How do I get to Liwa without a car?", "Take Etihad Rail to Liwa station: about 80 minutes from Abu Dhabi, with extra trains during the festival. Transport from the station to Tal Moreeb is not published yet, so plan a taxi or a lift."],
  ["Can young people from Al Dhafra work at the rounds?", "Yes. The youth crew is for ages 16 to 30, with a parent's consent under 18. Apply, take the short crew course, then book paid shifts. No driving licence is needed."],
  ["Is it safe in the desert?", "Rounds are run with marshals and medical cover from the host festival. On your own trips: carry water, keep off the sand without a 4×4, never drive the dunes alone, and call 999 in an emergency."],
];
