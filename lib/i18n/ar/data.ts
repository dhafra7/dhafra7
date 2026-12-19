// The seeded round: its name, challenges, judges, shifts and cafes (lib/seed.ts, lib/fanpass.ts, lib/simseason.ts).
export const data: Record<string, string> = {
  "Round 1: Liwa": "الجولة الأولى: ليوا",
  "Liwa International Festival 2027": "مهرجان ليوا الدولي 2027",
  "Tal Moreeb festival ground": "أرض المهرجان في تل مرعب",

  // Challenge types
  "Physical": "بدني",
  "Heritage skill": "مهارة تراثية",
  "Cooking": "طبخ",

  // Challenges
  "The Well Run": "تحدي البئر",
  "Raise the Arish": "بناء العريش",
  "Firepit Machboos": "مكبوس على الحطب",
  "What they do: One player pulls water from a well with a rope and bucket. Two players carry it in cans up a sand dune. They pour it into a big clear tank.":
    "ماذا يفعلون: يسحب لاعب الماء من البئر بالحبل والدلو، ويحمله لاعبان في جالونات إلى أعلى كثيب رملي، ثم يصبّانه في خزان شفاف كبير.",
  "How to win: The first team to fill the tank to 150 litres wins. Spilled water is lost. Dropping a can costs 10 seconds.":
    "كيف يفوزون: أول فريق يملأ الخزان حتى 150 لتراً يفوز. الماء المسكوب يضيع، وسقوط الجالون يكلّف 10 ثوانٍ.",
  "Why it's fun to watch: You can see every tank fill up, side by side. This is how Liwa got its water long ago.":
    "لماذا تستمتع بمشاهدته: ترى الخزانات تمتلئ جنباً إلى جنب. هكذا كان أهل ليوا يحصلون على الماء قديماً.",
  "What they do: A local master teaches each team for 10 minutes. Then the team builds a small house from palm trunks and leaves, called an arish. Liwa families once lived in houses like this.":
    "ماذا يفعلون: يعلّم أحد أهل الخبرة كل فريق لمدة 10 دقائق، ثم يبني الفريق بيتاً صغيراً من جذوع النخل وسعفه يُسمّى العريش. عاشت أسر ليوا قديماً في بيوت كهذه.",
  "How to win: The fastest team wins, but the master checks every house. Loose knots and parts that move in a wind test add time.":
    "كيف يفوزون: يفوز الفريق الأسرع، لكن المعلّم يفحص كل بيت. العُقد المرتخية والأجزاء التي تتحرك في اختبار الريح تُضيف وقتاً.",
  "Why it's fun to watch: Seven houses go up at once. Then the wind test shows which ones are strong.":
    "لماذا تستمتع بمشاهدته: سبعة بيوت تُبنى في وقت واحد، ثم يكشف اختبار الريح أيّها متين.",
  "What they do: Each team gets AED 150 and 10 minutes to shop at a market of Liwa farmers. Then they cook machboos over an open fire in 75 minutes.":
    "ماذا يفعلون: يحصل كل فريق على 150 درهماً و10 دقائق للتسوّق من سوق مزارعي ليوا، ثم يطبخ المكبوس على نار مكشوفة خلال 75 دقيقة.",
  "How to win: Three Liwa cooks taste every dish without knowing whose it is. The best score wins. Visitors vote too, and their favourite gets 5 extra points.":
    "كيف يفوزون: يتذوّق ثلاثة طهاة من ليوا كل طبق دون أن يعرفوا صاحبه، وتفوز أعلى درجة. ويصوّت الزوار أيضاً، ويحصل الطبق المفضّل لديهم على 5 نقاط إضافية.",
  "Why it's fun to watch: You smell the fires, watch the teams race, and taste and vote yourself.":
    "لماذا تستمتع بمشاهدته: تشمّ رائحة الحطب، وتتابع سباق الفرق، وتتذوّق وتصوّت بنفسك.",
  "The first team to fill the tank to 150 litres wins.": "أول فريق يملأ الخزان حتى 150 لتراً يفوز.",
  "The fastest team wins, but the master checks every house.": "يفوز الفريق الأسرع، لكن المعلّم يفحص كل بيت.",
  "Three Liwa cooks taste every dish without knowing whose it is.": "يتذوّق ثلاثة طهاة من ليوا كل طبق دون أن يعرفوا صاحبه.",
  "Head marshal, with a youth crew helper at each tank": "كبير المراقبين، ومعه مساعد من طاقم الشباب عند كل خزان",
  "Palm-frond master from the Liwa heritage village": "معلّم سعف النخيل من القرية التراثية في ليوا",
  "Three Liwa cooks, plus a visitors' vote": "ثلاثة طهاة من ليوا، إضافة إلى تصويت الزوار",
  "seconds to build, with penalties added": "زمن البناء بالثواني، مع إضافة الجزاءات",
  "tasting score out of 30, plus visitor bonus, minus penalties": "درجة التذوّق من 30، مع مكافأة الزوار وخصم الجزاءات",

  // Judges
  "Well Run head marshal": "كبير مراقبي تحدي البئر",
  "Palm-frond master": "معلّم سعف النخيل",
  "Cook-off head judge": "رئيس حكّام مسابقة الطبخ",
  "Head marshal, Liwa Sports Club (simulated)": "كبير المراقبين، نادي ليوا الرياضي (محاكاة)",
  "Palm-frond craft master, Liwa heritage village (simulated)": "معلّم حرفة السعف، القرية التراثية في ليوا (محاكاة)",
  "Liwa cook who leads the blind tasting (simulated)": "طاهٍ من ليوا يقود التذوّق الأعمى (محاكاة)",

  // Crew roles
  "Usher": "مرشد الجمهور",
  "Marshal assistant": "مساعد المراقب",
  "Camera assistant": "مساعد التصوير",
  "Social presenter": "مقدّم محتوى التواصل الاجتماعي",
  "Souq staff": "فريق السوق",

  // Shifts
  "Arrival and team parade": "الاستقبال واستعراض الفرق",
  "Well Run tanks and lanes": "خزانات ومسارات تحدي البئر",
  "Raise the Arish follow cams": "كاميرات متابعة بناء العريش",
  "Dhafra7 Souq, evening session": "سوق Dhafra7، الفترة المسائية",
  "Machboos cook clips": "مقاطع طبخ المكبوس",
  "Results and podium": "النتائج ومنصة التتويج",
  "Main gate, Tal Moreeb ground": "البوابة الرئيسية، أرض تل مرعب",
  "Well Run dune lanes": "مسارات الكثيب في تحدي البئر",
  "Arish build area": "منطقة بناء العريش",
  "Dhafra7 Souq, heritage market side": "سوق Dhafra7، بجانب السوق التراثي",
  "Firepit kitchen": "مطبخ الحطب",
  "Main stage": "المنصة الرئيسية",

  // Cafes
  "Town to be confirmed": "المدينة بانتظار التأكيد",
  "Offer to be confirmed by the cafe.": "العرض بانتظار تأكيد المقهى.",
  "Dalma Island": "جزيرة دلما",

  // Simulated season (lib/simseason.ts)
  "Liwa": "ليوا",
  "Liwa International Festival": "مهرجان ليوا الدولي",
  "Historic Dalma Race Festival": "مهرجان سباق دلما التاريخي",
  "First team to fill 150 litres": "أول فريق يملأ الخزان بـ150 لتراً",
  "Fastest strong arish, after the wind test": "أسرع فريق يبني عريشاً يصمد أمام اختبار الريح",
  "Best blind tasting score": "أعلى درجة في التذوّق الأعمى",
  "Pearl Dive Relay": "تتابع الغوص على اللؤلؤ",
  "Dhow Rowing Sprint": "سباق قوارب التجديف التراثية",
  "Hammour on the Grill": "هامور مشوي",
  "Most oysters landed in 20 minutes": "أكبر عدد من المحار يُستخرج خلال 20 دقيقة",
  "First boat over 500 metres": "أول قارب يقطع 500 متر",
  "oysters": "محارة",
  "pts": "نقطة",
  "Round 1, Liwa": "الجولة الأولى، ليوا",
  "Round 2, Al Mugheirah": "الجولة الثانية، المغيرة",
  "Round 3, Liwa": "الجولة الثالثة، ليوا",
  "Round 4, Madinat Zayed": "الجولة الرابعة، مدينة زايد",
  "Round 5, Dalma": "الجولة الخامسة، دلما",
  "Round 6, Sila": "الجولة السادسة، السلع",
  "Final, Madinat Zayed": "الختام، مدينة زايد",
  "Liwa, Al Dhafra Region, Abu Dhabi": "ليوا، منطقة الظفرة، أبوظبي",
  "Placeholder captain": "قائد مؤقت",
  "time to fill 150 L (if time runs out: 15:00, plus 5 sec for each litre missing)": "زمن ملء 150 لتراً (إذا انتهى الوقت: 15:00، وتُضاف 5 ثوانٍ عن كل لتر ناقص)",
  "Young people from Al Dhafra": "شباب الظفرة",
  "Paid course for up to 40 people, AED 150 each": "دورة مدفوعة لما يصل إلى 40 شخصاً، 150 درهماً لكل منهم",
  "Local masters who judge": "أهل الخبرة الذين يحكّمون",
  "Local suppliers": "المورّدون المحليون",
  "Well and lane 6,000. Palm fronds 7,000. Firepits 3,500. Market tokens 2,800": "البئر والمسار 6,000. سعف النخيل 7,000. مواقد الحطب 3,500. قسائم السوق 2,800",
  "This round is a disclosed simulation. The festival, dates, venue and coordinates are real and public. The teams, judges, scores, shifts and souq list are placeholders. No real event has been staged.": "هذه الجولة محاكاة معلنة. المهرجان والمواعيد والموقع والإحداثيات حقيقية ومعلنة، أما الفرق والحكّام والنتائج والمناوبات وقائمة السوق فبيانات مؤقتة. لم تُقَم أي فعالية حقيقية.",
};
