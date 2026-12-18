// Pilot episode: who in Al Dhafra is paid, and how much. Estimates from the team's pilot budget (18 Dec 2026).
// Nothing here has been paid yet. Replace each estimate with a written quote when one arrives.
export const CREW_RATE_AED = 60; // proposed hourly rate for youth crew (also used by the test shifts)
export const CREW_POSTS = 20;
export const SHIFT_HOURS = 5; // two 5-hour shifts per post, so no one works over 8 hours (UAE private-sector rule)
export const SHIFTS_PER_POST = 2;

export const LOCAL_PAY = [
  { who: "Young people from Al Dhafra", what: `${CREW_POSTS * SHIFTS_PER_POST} paid shifts of ${SHIFT_HOURS} hours at AED ${CREW_RATE_AED} an hour`, aed: CREW_POSTS * SHIFTS_PER_POST * SHIFT_HOURS * CREW_RATE_AED },
  { who: "Young people from Al Dhafra", what: "Paid course for up to 40 people, AED 150 each", aed: 6000 },
  { who: "Local masters who judge", what: "3 judges, AED 2,000 a day each", aed: 6000 },
  { who: "Local suppliers", what: "Well and lane 6,000. Palm fronds 7,000. Firepits 3,500. Market tokens 2,800", aed: 19300 },
];
export const LOCAL_PAY_TOTAL = LOCAL_PAY.reduce((s, l) => s + l.aed, 0); // 43,300
export const PILOT_TOTAL_AED = 94160;
export const SHIFT_PAY_AED = SHIFT_HOURS * CREW_RATE_AED; // 300
