// The Arabic dictionary: exact English text → Arabic. Split by area so parallel edits stay apart.
import { common } from "./common";
import { content } from "./content";
import { crew } from "./crew";
import { data } from "./data";
import { home } from "./home";
import { organiser } from "./organiser";
import { pages } from "./pages";
import { roles } from "./roles";
import { server, SERVER_PATTERNS } from "./server";

export const AR: Record<string, string> = { ...common, ...data, ...content, ...home, ...pages, ...roles, ...crew, ...organiser, ...server };

/** English messages built from values, e.g. "Pick a winner for The Well Run". `tr` translates a captured part. */
export type Pattern = [RegExp, (m: RegExpMatchArray, tr: (s: string) => string) => string];
export const AR_PATTERNS: Pattern[] = SERVER_PATTERNS;
