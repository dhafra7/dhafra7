// Arabic nouns after a number: "نقطة واحدة", "نقطتان", "5 نقاط", "15 نقطة", "100 نقطة".
// Forms: one, two, 3 to 10, 11 to 99, and the form after 0, round hundreds and fractions.
type Forms = [one: string, two: string, few: string, many: string, other: string];

export const UNITS: Record<string, Forms> = {
  point: ["نقطة واحدة", "نقطتان", "نقاط", "نقطة", "نقطة"],
  second: ["ثانية واحدة", "ثانيتان", "ثوانٍ", "ثانية", "ثانية"],
  minute: ["دقيقة واحدة", "دقيقتان", "دقائق", "دقيقة", "دقيقة"],
  hour: ["ساعة واحدة", "ساعتان", "ساعات", "ساعة", "ساعة"],
  dirham: ["درهم واحد", "درهمان", "دراهم", "درهماً", "درهم"],
  question: ["سؤال واحد", "سؤالان", "أسئلة", "سؤالاً", "سؤال"],
  application: ["طلب واحد", "طلبان", "طلبات", "طلباً", "طلب"],
  pass: ["بطاقة واحدة", "بطاقتان", "بطاقات", "بطاقة", "بطاقة"],
  person: ["شخص واحد", "شخصان", "أشخاص", "شخصاً", "شخص"],
  place: ["مكان واحد", "مكانان", "أماكن", "مكاناً", "مكان"],
  visit: ["زيارة واحدة", "زيارتان", "زيارات", "زيارة", "زيارة"],
  lesson: ["درس واحد", "درسان", "دروس", "درساً", "درس"],
  role: ["دور واحد", "دوران", "أدوار", "دوراً", "دور"],
  challenge: ["تحدٍّ واحد", "تحديان", "تحديات", "تحدياً", "تحدٍّ"],
  oyster: ["محارة واحدة", "محارتان", "محارات", "محارة", "محارة"],
  litre: ["لتر واحد", "لتران", "لترات", "لتراً", "لتر"],
  rank: ["مركزاً واحداً", "مركزان", "مراكز", "مركزاً", "مركز"],
};

/** 3 to 10 take the plural noun; every other number takes the singular. */
export const few = (n: number) => n % 100 >= 3 && n % 100 <= 10;

/**
 * A number with its noun in the right form. A unit name ending in "Obj" gives the dual
 * its object form ("نقطتين"), for use after a verb or preposition.
 */
export function arCount(value: string | number, unit: string): string {
  const obj = unit.endsWith("Obj");
  const forms = UNITS[obj ? unit.slice(0, -3) : unit];
  const n = Number(String(value).replace(/,/g, ""));
  if (!forms || !Number.isFinite(n)) return String(value);
  if (!Number.isInteger(n)) return `${value} ${forms[4]}`;
  if (n === 1) return forms[0];
  if (n === 2) return obj ? forms[1].replace(/ان$/, "ين") : forms[1];
  const r = n % 100;
  return `${value} ${few(n) ? forms[2] : r >= 11 ? forms[3] : forms[4]}`;
}
