/**
 * The questionnaire. The site renders from it and scripts/gen-apps-script.ts builds Code.gs from it.
 * Option ids are what get sent: never reuse one for a different meaning.
 */
export type Lang = 'en' | 'ar'
export type Text = Record<Lang, string>

export interface Option {
  id: string
  label: Text
  /** "Nothing" or "not interested": picking it clears the other ticks, and picking another clears it. Always listed last, unshuffled. */
  exclusive?: boolean
  /** A quiet second line inside a place tile, for what its name leaves out. The tile then takes a full row. */
  detail?: Text
  /** Shown lighter, as the exception to the list (Outside the UAE). */
  quiet?: boolean
}

/** Something a respondent answers, stored in its own column of the Responses sheet. */
interface Answerable {
  id: string
  /** Header of this question's column in the Responses sheet. */
  column: string
  title: Text
  /** A short line under the title, for conditions or examples that would make the title long. */
  hint?: Text
}

export interface SingleQuestion extends Answerable {
  kind: 'single'
  options: Option[]
  allowOther?: boolean
  /** Shown as one row of equal parts, for a short ordered set such as age bands. */
  segmented?: boolean
}

export interface MultiQuestion extends Answerable {
  kind: 'multi'
  options: Option[]
  max: number
  allowOther: boolean
  /** Shuffle once per respondent, keeping "Other" last. */
  shuffle: boolean
}

export interface ScaleQuestion extends Answerable {
  kind: 'scale'
  min: number
  max: number
  minLabel: Text
  maxLabel: Text
}

interface FinalQuestion extends Answerable {
  kind: 'final'
}

/** A few quick single picks on one screen. Each keeps its own id and column. */
export interface PairScreen {
  kind: 'pair'
  id: string
  title: Text
  parts: SingleQuestion[]
}

export type IdeaIcon = 'well' | 'arish' | 'firepit'

interface IdeaChallenge {
  icon: IdeaIcon
  title: Text
  /** How it is won or who judges it. */
  judge: Text
}

/** Explains the idea, then asks the one rating everyone gives. */
export interface InfoScreen {
  kind: 'info'
  id: string
  title: Text
  /** The teams, shown with seven marks. */
  teams: Text
  /** Introduces the timeline below it. */
  roundLead: Text
  /** The first step on the timeline: where Round 1 is. Its challenges sit under it. */
  roundLabel: Text
  /** What Round 1 could look like, challenge by challenge. */
  round: IdeaChallenge[]
  /** The rest of the season, after Round 1. The last one is the final. */
  season: { title: Text; detail: Text }[]
  /** Asked of everyone below the idea, so every path gives the same headline number. */
  scale: ScaleQuestion
}

/**
 * Who answers which questions, set by where they live, their age and whether they sell in
 * Al Dhafra. Under-16s are kept apart from the headline numbers.
 */
export type Track = 'under16' | 'abroad' | 'visitor' | 'local-youth' | 'local-adult' | 'seller'

export type Question = SingleQuestion | MultiQuestion | ScaleQuestion | FinalQuestion
export type Screen = Question | PairScreen | InfoScreen

export const SCHEMA_VERSION = 1
export const OTHER_ID = 'other'
/**
 * Answered on every path. The sheet flags a response missing one. The last question is on
 * every path too, but its text is optional and travels apart.
 */
export const ALWAYS_ASKED = ['q1', 'q2', 'q2_gender']
/** The youngest age band, which gets a short path kept apart from the headline numbers. */
export const UNDER_16 = 'under-16'

export const OTHER_LABEL: Text = { en: 'Other', ar: 'غير ذلك' }

const opt = (id: string, en: string, ar: string): Option => ({ id, label: { en, ar } })
const none = (id: string, en: string, ar: string): Option => ({ ...opt(id, en, ar), exclusive: true })

const LIKELY = {
  min: 1,
  max: 5,
  minLabel: { en: 'Not likely at all', ar: 'غير محتمل أبداً' },
  maxLabel: { en: 'Very likely', ar: 'محتمل جداً' },
}

const TRIP_COUNTS = [
  opt('0', '0', '0'),
  opt('1', '1', '1'),
  opt('2', '2', '2'),
  opt('3-plus', '3 or more', '3 أو أكثر'),
  opt('not-sure', 'Not sure', 'لا أعرف بعد'),
]

/** In the order they appear. Questions that stand in for each other sit side by side. */
export const screens: Screen[] = [
  // ---- Everyone: where, age and gender, together ----
  {
    kind: 'pair',
    id: 'about',
    title: { en: 'First, about you', ar: 'أولاً، معلومات عنك' },
    parts: [
      {
        id: 'q1',
        kind: 'single',
        column: 'Q1 Residence',
        title: { en: 'Where do you live?', ar: 'أين تقيم؟' },
        options: [
          {
            ...opt('al-dhafra', 'Al Dhafra', 'منطقة الظفرة'),
            detail: { en: 'Madinat Zayed, Liwa, Ruwais, Mirfa', ar: 'مدينة زايد، ليوا، الرويس، المرفأ' },
          },
          opt('abu-dhabi', 'Abu Dhabi', 'أبوظبي'),
          opt('dubai', 'Dubai', 'دبي'),
          opt('sharjah', 'Sharjah', 'الشارقة'),
          opt('ajman', 'Ajman', 'عجمان'),
          opt('uaq', 'Umm Al Quwain', 'أم القيوين'),
          opt('rak', 'Ras Al Khaimah', 'رأس الخيمة'),
          opt('fujairah', 'Fujairah', 'الفجيرة'),
          { ...opt('outside-uae', 'Outside the UAE', 'خارج الإمارات'), quiet: true },
        ],
      },
      {
        id: 'q2',
        kind: 'single',
        column: 'Q2 Age',
        title: { en: 'How old are you?', ar: 'كم عمرك؟' },
        segmented: true,
        // Arabic ranges use a plain hyphen, which keeps the lower number first in right-to-left text.
        options: [
          opt(UNDER_16, 'Under 16', 'دون 16'),
          opt('16-20', '16–20', '16-20'),
          opt('21-30', '21–30', '21-30'),
          opt('31-45', '31–45', '31-45'),
          opt('46-plus', '46+', '46 فأكثر'),
        ],
      },
      {
        id: 'q2_gender',
        kind: 'single',
        column: 'Q2B Gender',
        title: { en: 'Gender', ar: 'الجنس' },
        segmented: true,
        options: [opt('male', 'Male', 'ذكر'), opt('female', 'Female', 'أنثى')],
      },
    ],
  },

  // ---- Everyone in the UAE aged 16 and over: selling in Al Dhafra picks the seller set ----
  {
    id: 'q3',
    kind: 'single',
    column: 'Q3 Sells in Al Dhafra',
    title: {
      en: 'Do you run or help run a business or craft that sells in Al Dhafra?',
      ar: 'هل تدير أو تساعد في إدارة مشروع أو حرفة تبيع في منطقة الظفرة؟',
    },
    hint: {
      en: 'In a shop, at a stall, or at its festivals.',
      ar: 'في متجر، أو في كشك، أو في مهرجاناتها.',
    },
    options: [
      opt('decides', 'Yes, I decide about stalls', 'نعم، وأنا من يقرّر بشأن الأكشاك'),
      opt('helps', 'Yes, I help', 'نعم، أساعد في ذلك'),
      opt('no', 'No', 'لا'),
    ],
  },

  // ---- How they use Al Dhafra today, before the idea ----
  {
    id: 'q4_trips',
    kind: 'single',
    column: 'Q4A Trips to Al Dhafra (12 months)',
    title: {
      en: 'In the last 12 months, how many separate trips did you make to Al Dhafra?',
      ar: 'خلال آخر 12 شهراً، كم رحلة منفصلة قمت بها إلى منطقة الظفرة؟',
    },
    options: [
      opt('none', '0 trips', 'ولا رحلة'),
      opt('once-festival', 'Once, for a festival (like Liwa)', 'مرة واحدة، لمهرجان (مثل ليوا)'),
      opt('once-other', 'Once, for something else', 'مرة واحدة، لسبب آخر'),
      opt('two-three', '2 to 3 trips', 'من 2 إلى 3 رحلات'),
      opt('four-plus', '4 or more trips', '4 رحلات أو أكثر'),
    ],
  },
  {
    id: 'q4_local',
    kind: 'multi',
    column: 'Q4B Festival involvement (12 months)',
    max: 3,
    allowOther: false,
    shuffle: false,
    title: {
      en: 'At Al Dhafra festivals in the last 12 months, which of these have you done?',
      ar: 'في مهرجانات الظفرة خلال آخر 12 شهراً، أيّ مما يلي قمت به؟',
    },
    options: [
      opt('attended', 'Went to a festival', 'حضرت مهرجاناً'),
      opt('worked', 'Worked or helped organise', 'عملت أو ساعدت في التنظيم'),
      opt('sold', 'Sold products', 'بعت منتجات'),
      none('none', 'None of these', 'لا شيء مما سبق'),
    ],
  },
  {
    id: 'q4_sold',
    kind: 'single',
    column: 'Q4C Sold at an Al Dhafra festival',
    title: {
      en: 'Have you sold at an Al Dhafra festival?',
      ar: 'هل سبق أن بعت في أحد مهرجانات الظفرة؟',
    },
    options: [
      opt('stall', 'Yes, at a festival stall in the last 12 months', 'نعم، في كشك بالمهرجان خلال آخر 12 شهراً'),
      opt('nearby', 'Yes, from my shop or home during a festival in the last 12 months', 'نعم، من متجري أو منزلي أثناء مهرجان خلال آخر 12 شهراً'),
      opt('before', 'Yes, but not in the last 12 months', 'نعم، لكن ليس خلال آخر 12 شهراً'),
      opt('never', 'Never', 'لم يسبق لي ذلك'),
    ],
  },

  // ---- Barriers for people outside Al Dhafra: a first trip, or another one ----
  {
    id: 'q5_first',
    kind: 'multi',
    column: 'Q5A First-trip barriers',
    max: 3,
    allowOther: true,
    shuffle: true,
    title: {
      en: 'What makes a first trip to Al Dhafra difficult?',
      ar: 'ما الذي يجعل أول رحلة إلى منطقة الظفرة صعبة؟',
    },
    options: [
      opt('distance', 'Long drive or limited public transport', 'بُعد المسافة أو قلة المواصلات العامة'),
      opt('unaware', "I don't know what there is to do there", 'لا أعرف ما يمكن فعله هناك'),
      opt('cost', 'Cost of hotels or fuel', 'تكلفة الفنادق أو الوقود'),
      opt('weather', 'Hot weather for most of the year', 'حرارة الطقس معظم السنة'),
      opt('schedule', 'Work or family schedule', 'الانشغال بالعمل أو الأسرة'),
      none('not-interested', "I don't want to visit Al Dhafra", 'لا أرغب في زيارة منطقة الظفرة'),
    ],
  },
  {
    id: 'q5_again',
    kind: 'multi',
    column: 'Q5B Barriers to another trip',
    max: 3,
    allowOther: true,
    shuffle: true,
    title: {
      en: 'What makes another trip to Al Dhafra difficult?',
      ar: 'ما الذي يجعل رحلة أخرى إلى منطقة الظفرة صعبة؟',
    },
    options: [
      opt('distance', 'Long drive or limited public transport', 'بُعد المسافة أو قلة المواصلات العامة'),
      opt('unaware', 'Hard to know about events outside Liwa Festival', 'صعوبة معرفة الفعاليات الأخرى غير مهرجان ليوا'),
      opt('nothing-new', 'No new reason to go back', 'لا يوجد سبب جديد للعودة'),
      opt('cost', 'Cost of hotels or fuel', 'تكلفة الفنادق أو الوقود'),
      opt('weather', 'Hot weather for most of the year', 'حرارة الطقس معظم السنة'),
      opt('schedule', 'Work or family schedule', 'الانشغال بالعمل أو الأسرة'),
      none('already-go', 'Nothing, I visit as often as I want', 'لا شيء، أزورها بالقدر الذي أريده'),
      none('not-interested', "I don't want to visit more", 'لا أرغب في زيارتها أكثر'),
    ],
  },

  // ---- Local youth and sellers: what they do today ----
  {
    id: 'q5_paid',
    kind: 'single',
    column: 'Q5C Paid at a UAE event before',
    title: {
      en: 'Have you ever been paid to work at a UAE event?',
      ar: 'هل سبق أن عملت بأجر في فعالية داخل الإمارات؟',
    },
    options: [opt('yes', 'Yes', 'نعم'), opt('no', 'No', 'لا')],
  },
  {
    id: 'q5_repeat',
    kind: 'single',
    column: 'Q5D Repeat customers after last festival',
    title: {
      en: 'Think of the last Al Dhafra festival you sold at. How many of its customers ordered from you again afterwards?',
      ar: 'فكّر في آخر مهرجان بالظفرة بعت فيه. كم من زبائنه طلبوا منك مرة أخرى بعد ذلك؟',
    },
    options: [
      opt('none', 'None', 'ولا أحد'),
      opt('few', 'A few', 'قليل منهم'),
      opt('many', 'Many', 'كثير منهم'),
      opt('cant-tell', "I can't tell", 'لا أستطيع أن أعرف'),
    ],
  },
  {
    id: 'q5_find',
    kind: 'multi',
    column: 'Q5E How festival customers find you again',
    max: 3,
    allowOther: true,
    shuffle: false,
    title: {
      en: 'How do festival customers find you again today?',
      ar: 'كيف يجدك زبائن المهرجان مرة أخرى اليوم؟',
    },
    options: [
      opt('whatsapp', 'WhatsApp', 'واتساب'),
      opt('social', 'Social media', 'وسائل التواصل الاجتماعي'),
      opt('shop', 'My shop', 'متجري'),
      none('nothing', "They don't, there's no way yet", 'لا يجدونني، لا توجد طريقة بعد'),
    ],
  },

  // ---- The idea, the same for everyone, and the rating everyone gives ----
  {
    kind: 'info',
    id: 'idea',
    title: { en: 'Here is the idea', ar: 'الفكرة باختصار' },
    teams: { en: '7 teams, one per emirate', ar: '7 فرق، فريق لكل إمارة' },
    roundLead: {
      en: 'They would compete for points in filmed rounds at Al Dhafra festivals through the year.',
      ar: 'ستتنافس الفرق على النقاط في جولات مصوّرة ضمن مهرجانات الظفرة على مدار السنة.',
    },
    roundLabel: { en: 'Round 1 at Liwa Festival', ar: 'الجولة 1 في مهرجان ليوا' },
    round: [
      {
        icon: 'well',
        title: { en: 'The Well Run: carry water up a dune', ar: 'تحدي البئر: حمل الماء إلى أعلى الكثيب' },
        judge: { en: 'First team to fill its tank wins', ar: 'يفوز أول فريق يملأ خزّانه' },
      },
      {
        icon: 'arish',
        title: { en: 'Raise the Arish: a palm-frond house', ar: 'بناء العريش من سعف النخيل' },
        judge: { en: 'Fastest wins, checked by a master', ar: 'يفوز الأسرع بعد فحص معلّم السعف' },
      },
      {
        icon: 'firepit',
        title: { en: 'Firepit Machboos over an open fire', ar: 'مكبوس يُطبخ على نار الحطب' },
        judge: { en: 'Best dish wins, tasted blind by Liwa cooks', ar: 'يفوز أفضل طبق، يتذوّقه طهاة ليوا دون معرفة صاحبه' },
      },
    ],
    season: [
      {
        title: { en: 'Rounds 2 to 6', ar: 'الجولات 2 إلى 6' },
        detail: { en: 'Al Mugheirah, Liwa, Madinat Zayed, Dalma and Sila', ar: 'المغيرة، ليوا، مدينة زايد، دلما، السلع' },
      },
      {
        title: { en: 'Final at Al Dhafra Festival', ar: 'النهائي في مهرجان الظفرة' },
        detail: { en: 'Madinat Zayed. Most points wins', ar: 'مدينة زايد. يفوز صاحب أعلى النقاط' },
      },
    ],
    scale: {
      id: 'q6',
      kind: 'scale',
      column: 'Q6 Follow online (1-5)',
      ...LIKELY,
      title: {
        en: 'How likely are you to follow at least 2 rounds online?',
        ar: 'ما مدى احتمال أن تتابع جولتين على الأقل عبر الإنترنت؟',
      },
      hint: {
        en: 'For example, watching clips or checking which team leads.',
        ar: 'مثلاً بمشاهدة المقاطع أو معرفة الفريق المتصدّر.',
      },
    },
  },

  // ---- Everyone, straight after the idea: which challenges they would want to see ----
  {
    id: 'q6_challenges',
    kind: 'multi',
    column: 'Q6B Challenges to see',
    max: 3,
    allowOther: true,
    shuffle: true,
    title: {
      en: 'Which challenges would you most like to see?',
      ar: 'ما التحديات التي تودّ رؤيتها أكثر؟',
    },
    options: [
      opt('dune-relay', 'Relay race up the Tal Moreeb dune', 'سباق تتابع على كثيب تل مرعب'),
      opt('camel', 'Showing a camel to mazayna judges', 'عرض ناقة على حكّام المزاينة'),
      opt('falconry', 'Falconry', 'الصقارة'),
      opt('rowing', 'Rowing a traditional boat', 'التجديف بقارب تقليدي'),
      opt('stars', 'Finding the way at night by the stars', 'الاهتداء بالنجوم ليلاً'),
      opt('dates', 'Date harvest and grading', 'حصاد التمور وفرزها'),
      opt('majlis', 'Local food contest', 'مسابقة الأكل المحلي'),
      opt('beach-games', 'Emirati beach games', 'ألعاب شاطئية إماراتية'),
      none('none', 'None of these', 'لا شيء مما سبق'),
    ],
  },

  // ---- What each group could do at a round ----
  {
    id: 'q7_crew',
    kind: 'single',
    column: 'Q7A Would take crew shift',
    title: {
      en: 'Would you take this shift if offered?',
      ar: 'هل ستقبل هذه النوبة إذا عُرضت عليك؟',
    },
    hint: {
      en: 'A paid crew shift at one of the rounds: up to 5 hours on a Friday or Saturday, helping guests, marshals or the camera team. AED 40 an hour, after a short course.',
      ar: 'نوبة عمل مدفوعة الأجر في إحدى الجولات: حتى 5 ساعات يوم الجمعة أو السبت، لمساعدة الزوار أو المشرفين الميدانيين أو فريق التصوير. 40 درهماً في الساعة، بعد دورة قصيرة.',
    },
    options: [opt('yes', 'Yes', 'نعم'), opt('maybe', 'Maybe', 'ربما'), opt('no', 'No', 'لا')],
  },
  {
    id: 'q7_conditions',
    kind: 'multi',
    column: 'Q7B Crew conditions',
    max: 3,
    allowOther: true,
    shuffle: true,
    title: {
      en: 'What would you or your family need to say yes?',
      ar: 'ما الذي تحتاجه أنت أو أسرتك للموافقة؟',
    },
    options: [
      opt(
        'official-organiser',
        'A trusted local organiser (like the Municipality, a sports club, or Youth Council)',
        'إشراف جهة محلية موثوقة (مثل البلدية أو النادي الرياضي أو مجلس الشباب)',
      ),
      opt('safe-transport', 'Organised transport, or work in my own town', 'مواصلات منظّمة، أو العمل في مدينتي'),
      opt('clear-pay', 'Clear, guaranteed pay in writing', 'أجر واضح ومضمون ومكتوب'),
      opt('respectful-env', 'A safe, respectful workplace (fair hours and clear supervision)', 'بيئة عمل آمنة ومحترمة (ساعات مناسبة وإشراف واضح)'),
      opt('real-certificate', 'A certificate and proof of hours for my CV or university', 'شهادة وساعات عمل موثّقة للسيرة الذاتية أو الجامعة'),
      opt('off-camera', 'A role off camera', 'دور بعيد عن الكاميرا'),
      none('as-described', "I'd take it as described", 'سأقبلها كما هي موصوفة'),
      none('not-interested', "Nothing, I don't want this work", 'لا شيء، لا أرغب في هذا العمل'),
    ],
  },
  {
    id: 'q7_roles',
    kind: 'multi',
    column: 'Q7C Roles at a round (local 31+)',
    max: 4,
    allowOther: false,
    shuffle: false,
    title: {
      en: 'Which of these could you or your family do at a round?',
      ar: 'أيّ مما يلي يمكنك أنت أو أسرتك القيام به في جولة؟',
    },
    options: [
      opt('judge-teach', 'Judge or teach a heritage skill', 'التحكيم أو تعليم مهارة تراثية'),
      opt('host', 'Host visitors', 'استضافة الزوار'),
      opt('stall', 'Run a stall', 'إدارة كشك'),
      opt('crew', 'Work on the crew', 'العمل ضمن الطاقم'),
      none('none', 'None of these', 'لا شيء مما سبق'),
    ],
  },
  {
    id: 'q7_stall',
    kind: 'scale',
    column: 'Q7D Would book a stall (1-5)',
    ...LIKELY,
    title: {
      en: 'How likely would you be to book a stall at a two-day weekend round in Al Dhafra?',
      ar: 'ما مدى احتمال أن تحجز كشكاً في جولة نهاية أسبوع لمدة يومين في الظفرة؟',
    },
    hint: {
      en: 'No commission on sales. The stall fee is not set yet.',
      ar: 'لا عمولة على المبيعات. رسوم الكشك لم تُحدَّد بعد.',
    },
  },

  // ---- Everyone in the UAE aged 16 and over who doesn't sell there ----
  {
    id: 'q8_team',
    kind: 'single',
    column: 'Q8 Would apply for emirate team',
    title: {
      en: "Would you apply to join your emirate's team for one weekend round in Al Dhafra?",
      ar: 'هل تتقدّم للانضمام إلى فريق إمارتك لجولة نهاية أسبوع واحدة في الظفرة؟',
    },
    hint: {
      en: '5 people per team. Rounds are filmed. No special experience needed. Suppose travel and stay were covered.',
      ar: '5 أشخاص في كل فريق. الجولات مصوّرة. لا تحتاج إلى خبرة خاصة. افترض أن التنقّل والإقامة مغطّيان.',
    },
    options: [
      opt('yes', 'Yes, I would apply', 'نعم، سأتقدّم'),
      opt('maybe', 'Maybe', 'ربما'),
      opt('watch', "No, I'd rather watch", 'لا، أفضّل المشاهدة'),
      opt('no', 'No', 'لا'),
    ],
  },

  // ---- People who would travel there: extra trips, beyond trips they'd make anyway ----
  {
    id: 'q9_trips',
    kind: 'single',
    column: 'Q9A Extra trips for Dhafra7 (12 months)',
    title: {
      en: 'In the next 12 months, how many extra weekend trips to Al Dhafra would you make for Dhafra7?',
      ar: 'خلال الـ12 شهراً القادمة، كم رحلة إضافية في عطلة نهاية الأسبوع ستقوم بها إلى الظفرة من أجل Dhafra7؟',
    },
    hint: {
      en: "Beyond trips you'd make anyway.",
      ar: 'إضافة إلى الرحلات التي كنت ستقوم بها على أي حال.',
    },
    options: TRIP_COUNTS,
  },
  {
    id: 'q9_family',
    kind: 'single',
    column: 'Q9B Extra family trips (under 16)',
    title: {
      en: 'In the next 12 months, how many extra weekend trips to Al Dhafra might you make with your family for Dhafra7?',
      ar: 'خلال الـ12 شهراً القادمة، كم رحلة إضافية في عطلة نهاية الأسبوع قد تقوم بها مع أسرتك إلى الظفرة من أجل Dhafra7؟',
    },
    hint: {
      en: "Beyond trips your family would make anyway.",
      ar: 'إضافة إلى الرحلات التي كانت أسرتك ستقوم بها على أي حال.',
    },
    options: TRIP_COUNTS,
  },

  // ---- Everyone aged 16 and over: what a visit to a round would be worth to local stalls ----
  {
    id: 'q9_spend',
    kind: 'single',
    column: 'Q9C Spend at food and cafe stalls (AED)',
    title: {
      en: 'If you came to watch a round, how much would you spend at the local food and cafe stalls?',
      ar: 'لو حضرت لمشاهدة جولة، كم ستنفق في أكشاك الطعام والمقاهي المحلية؟',
    },
    options: [
      opt('0', 'AED 0', '0 درهم'),
      opt('1-50', 'AED 1–50', 'من 1 إلى 50 درهماً'),
      opt('51-100', 'AED 51–100', 'من 51 إلى 100 درهم'),
      opt('101-200', 'AED 101–200', 'من 101 إلى 200 درهم'),
      opt('over-200', 'More than AED 200', 'أكثر من 200 درهم'),
    ],
  },

  // ---- Everyone ----
  {
    id: 'q10',
    kind: 'final',
    column: 'Q10 Notes',
    title: {
      en: 'Anything else we should know?',
      ar: 'هل هناك شيء آخر تودّ إضافته؟',
    },
    hint: {
      en: "A worry we missed, a town or skill to include, or a suggestion. Please don't write your name or phone number.",
      ar: 'ملاحظة أو قلق لم نذكره، أو مدينة أو مهارة تقترح إضافتها. يُرجى عدم كتابة اسمك أو رقم هاتفك.',
    },
  },
]

/** What a screen asks: a pair's two parts, the idea's rating, or the question itself. */
export const questionsOf = (screen: Screen): Question[] =>
  screen.kind === 'pair' ? screen.parts : screen.kind === 'info' ? [screen.scale] : [screen]

/** Every stored question, in sheet order. */
export const questions: Question[] = screens.flatMap(questionsOf)

export const screenById = Object.fromEntries(screens.map((s) => [s.id, s])) as Record<string, Screen>
export const questionById = Object.fromEntries(questions.map((q) => [q.id, q])) as Record<string, Question>
