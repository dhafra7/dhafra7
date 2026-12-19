// Reading request fields safely: a field may arrive as any JSON type, at any length.

/** A field as trimmed text of at most `max` characters. Numbers become text; anything else is empty. */
export function text(v: unknown, max: number): string {
  return typeof v === "string" || typeof v === "number" ? String(v).trim().slice(0, max) : "";
}

/** Arabic-Indic (٠–٩) and Persian (۰–۹) digits as 0–9, for numbers typed on an Arabic keyboard. */
export function latinDigits(s: string): string {
  // Both digit ranges start at a code point divisible by 16, so the digit is the code point mod 16.
  return s.replace(/[\u0660-\u0669\u06F0-\u06F9]/g, (d) => String(d.charCodeAt(0) % 16));
}

/** A numeric field (PIN, phone, score, bill) as trimmed text with Latin digits and a Latin decimal point. */
export const digitsText = (v: unknown, max: number) => latinDigits(text(v, max)).replace(/\u066B/g, ".");
