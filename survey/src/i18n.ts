import type { Lang } from './survey/definition'

export const BRAND = 'Dhafra7'

const en = {
  htmlTitle: 'Dhafra7: short community survey',
  coverIntro:
    "We're a small team working on **{brand}**: an idea for a yearly championship between the seven emirates, held at Al\u00a0Dhafra's festivals. It doesn't exist yet.",
  coverAsk:
    'We want **honest answers** from UAE residents, young people and local businesses, even if you wouldn\'t take part.',
  coverTime: 'About 2 minutes',
  coverAnon: 'Anonymous',
  start: 'Start',
  next: 'Continue',
  back: 'Back',
  send: 'Send answers',
  sending: 'Sending',
  stillSending: 'Still sending. This can take a moment.',
  retry: 'Try again',
  progress: 'Step {n} of {total}',
  lastStep: 'Last step',
  language: 'Language',
  chooseUpTo: 'Choose up to {max}.',
  overLimit: "You've chosen {n}. Remove {over} to continue.",
  chosen: '{n} of {max} chosen',
  autoAdvance: 'Choosing an answer takes you to the next question.',
  otherLabel: 'Write your answer',
  optional: 'Optional',
  errRequired: 'Choose an answer to continue.',
  errRequiredMulti: 'Choose at least one to continue.',
  errRequiredAll: 'Answer each question to continue.',
  errLimit: 'You reached the text limit.',
  errSendTitle: "Your answers weren't sent.",
  errSendBody: "They're still saved on this device. Try again.",
  errOffline: 'No internet connection. Your answers are saved on this device. Reconnect and try again.',
  errBusy: 'The survey is busy right now. Your answers are saved on this device. Please try again in a minute.',
  doneTitle: 'Thank you!',
  doneBody: 'Your answers will help us decide whether to try a first round in Al Dhafra.',
  doneAgainTitle: 'We already received your answers.',
  doneAgainBody: 'Answers were already sent from this device. Thank you. You can share this link with friends or family in the UAE.',
  doneCtaLead: 'Want to compete for your emirate?',
  doneCtaLeadAdults: '18 or older? You can compete for your emirate.',
  doneCtaButton: 'Apply to compete',
  doneCrewLead: 'Paid work at every round.',
  doneCrewButton: 'Join the youth crew',
  shareButton: 'Share this survey',
  linkCopied: 'Link copied',
  answerAgain: 'Answer again',
  scaleChoice: '{n} out of {max}',
}

export type StringKey = keyof typeof en

const ar: Record<StringKey, string> = {
  htmlTitle: 'استبيان مجتمعي قصير: Dhafra7',
  coverIntro:
    'نحن فريق صغير نعمل على **{brand}**: فكرة لبطولة سنوية بين الإمارات السبع تُقام ضمن مهرجانات الظفرة. البطولة غير موجودة بعد.',
  coverAsk:
    'نريد **رأيك الصريح** من سكان الإمارات والشباب وأصحاب المشاريع المحلية، حتى لو لم تكن مهتماً بالمشاركة.',
  coverTime: 'حوالي دقيقتين',
  coverAnon: 'مجهول الهوية',
  start: 'ابدأ',
  next: 'متابعة',
  back: 'رجوع',
  send: 'إرسال الإجابات',
  sending: 'جارٍ الإرسال',
  stillSending: 'ما زال الإرسال جارياً، وقد يستغرق ذلك لحظات.',
  retry: 'إعادة المحاولة',
  progress: 'الخطوة {n} من {total}',
  lastStep: 'الخطوة الأخيرة',
  language: 'اللغة',
  chooseUpTo: 'يمكنك اختيار {max} إجابات على الأكثر.',
  overLimit: 'اخترت {n} إجابات. يُرجى إزالة {over} للمتابعة.',
  chosen: 'تم اختيار {n} من {max}',
  autoAdvance: 'اختيار الإجابة ينقلك إلى السؤال التالي.',
  otherLabel: 'اكتب إجابتك هنا',
  optional: 'اختياري',
  errRequired: 'يُرجى اختيار إجابة للمتابعة.',
  errRequiredMulti: 'يُرجى اختيار إجابة واحدة على الأقل للمتابعة.',
  errRequiredAll: 'يُرجى الإجابة عن كل سؤال للمتابعة.',
  errLimit: 'وصلت إلى الحد الأقصى للنص.',
  errSendTitle: 'لم تُرسل إجاباتك.',
  errSendBody: 'ما زالت محفوظة على هذا الجهاز. يُرجى إعادة المحاولة.',
  errOffline: 'لا يوجد اتصال بالإنترنت. إجاباتك محفوظة على هذا الجهاز. أعد الاتصال وحاول مرة أخرى.',
  errBusy: 'الموقع مشغول حالياً. إجاباتك محفوظة على هذا الجهاز. حاول مرة أخرى بعد دقيقة.',
  doneTitle: 'شكراً لمشاركتك!',
  doneBody: 'ستساعدنا إجاباتك على أن نقرر إن كنا سنجرّب جولة أولى في الظفرة.',
  doneAgainTitle: 'وصلتنا إجاباتك من قبل.',
  doneAgainBody: 'تم إرسال إجابة من هذا الجهاز من قبل. شكراً لك، ويمكنك مشاركة الرابط مع أصدقائك أو عائلتك في الإمارات.',
  doneCtaLead: 'هل تريد أن تنافس باسم إمارتك؟',
  doneCtaLeadAdults: 'عمرك 18 سنة أو أكثر؟ يمكنك أن تنافس باسم إمارتك.',
  doneCtaButton: 'قدّم طلب المشاركة',
  doneCrewLead: 'عمل مدفوع الأجر في كل جولة.',
  doneCrewButton: 'انضم إلى طاقم الشباب',
  shareButton: 'شارك الاستبيان',
  linkCopied: 'تم نسخ الرابط',
  answerAgain: 'الإجابة مرة أخرى',
  scaleChoice: '{n} من {max}',
}

const strings = { en, ar }

/** The apostrophe English shows. For the screen only: what the sheet stores keeps the straight one. */
export const curly = (text: string) => text.replace(/'/g, '’')

/** {over} in overLimit. Arabic has its own words for one and two, where a numeral reads like a filled-in template. */
export const toRemove = (lang: Lang, over: number) => {
  if (lang === 'en') return String(over)
  return over === 1 ? 'إجابة واحدة' : over === 2 ? 'إجابتين' : `${over} إجابات`
}

export type Translate = (key: StringKey, vars?: Record<string, string | number>) => string

export const translator =
  (lang: Lang): Translate =>
  (key, vars) =>
    curly(strings[lang][key].replace(/\{(\w+)\}/g, (match, name) => (vars && name in vars ? String(vars[name]) : match)))
