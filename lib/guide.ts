// Round 1 guide: what a first-time visitor needs before coming to the Liwa round.
// Facts marked with a source were checked on 12-13 December 2026 against public
// news reports; times and fares change, so the page tells visitors to confirm.

export const GUIDE = {
  gettingThere: [
    {
      mode: "Etihad Rail (new, opened 30 Nov 2026)",
      detail:
        "Abu Dhabi to Liwa in about 1 hour 20 minutes, with a stop at Madinat Zayed (52 minutes). Example departure 14:25 from Abu Dhabi, arriving Liwa 15:45. Comfort fares from AED 59 (Madinat Zayed to Liwa from AED 19). During the festival, 10 Dec to 3 Jan, Etihad Rail runs eight trips a day, four each way, from early morning to late night. Book on etihadrail.ae or the app.",
      source: "https://gulfnews.com/uae/transport/etihad-rail-liwa-madinat-zayed-ticket-prices-train-times-1.500765486",
      source2: "https://gulfnews.com/uae/transport/etihad-rail-liwa-international-festival-2027-train-schedule-1.500772979",
    },
    {
      mode: "By car",
      detail:
        "About 250 km from Abu Dhabi, around 2 hours 30 minutes via the E11 and E45 through Madinat Zayed. Fuel stations with toilets and cafés at ADNOC stops on the way, including Madinat Zayed and Mezaira'a. Tal Moreeb is about 25 km south of the Liwa oasis villages; the last stretch is sealed road.",
      source: "https://en.wikipedia.org/wiki/Moreeb_Dune",
    },
    {
      mode: "From Liwa station to the ground",
      detail:
        "Station-to-festival transport is not published at the time of writing. The organiser's round guide should list the shuttle or taxi arrangement here before each round. Treat this line as an open item.",
      source: "",
    },
  ],
  nearby: [
    { name: "Liwa Village (festival ground)", what: "Rides, heritage fareej, falconry tent, majlis experience, food", where: "Tal Moreeb", open: "Festival days, 11 Dec 2026 to 2 Jan 2027" },
    { name: "Tal Moreeb", what: "The UAE's highest dune, about 300 m; sunset viewpoint and the car championship", where: "Next to the ground", open: "Daylight" },
    { name: "Liwa oasis villages and forts", what: "Mezaira'a, Dhafeer Fort, date farms, local cafés", where: "25 km north", open: "Daytime" },
    { name: "Liwa Hotel and desert resorts", what: "Stays for the round weekend; book early", where: "Mezaira'a and Qasr Al Sarab", open: "Year round" },
    { name: "Al Dhafra Mall", what: "Shops, cinema, food court, a useful stop on the way", where: "Madinat Zayed", open: "Daily" },
    { name: "Madinat Zayed heritage market and camel track", what: "Camel mazayna season in December and January", where: "Madinat Zayed", open: "Season dates vary" },
  ],
  souq: [
    { stall: "Liwa dates and date syrup", from: "Liwa farm family (placeholder)", town: "Liwa", type: "Producer" },
    { stall: "Gahwa and luqaimat corner", from: "Home kitchen (placeholder)", town: "Madinat Zayed", type: "Food" },
    { stall: "Sadu weaving and team kits", from: "Artisan collective (placeholder)", town: "Ghayathi", type: "Artisan" },
    { stall: "Honey and ghee", from: "Smallholder (placeholder)", town: "Al Mirfa", type: "Producer" },
    { stall: "Dune photography prints", from: "Youth maker (placeholder)", town: "Liwa", type: "Creator" },
  ],
  souqNote:
    "Sample stall list for the simulation. Stalls are allocated local-first: host town first, then the rest of Al Dhafra. Vendors sell through their own channels; the championship takes no commission.",
  festivalSource: "https://gulfnews.com/uae/abu-dhabi/liwa-festival-2027-dates-nitro-circus-and-top-attractions-in-abu-dhabi-1.500715332",
};
