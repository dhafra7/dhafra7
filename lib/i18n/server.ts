import { cookies, headers } from "next/headers";
import { isLang, LANG_COOKIE, LANG_HEADER, makeT, type Lang } from "./index";

/** The page language: ?lang= on this request (passed on by middleware), then the saved cookie, then English. */
export async function getLang(): Promise<Lang> {
  const fromQuery = (await headers()).get(LANG_HEADER);
  if (isLang(fromQuery)) return fromQuery;
  const saved = (await cookies()).get(LANG_COOKIE)?.value;
  return isLang(saved) ? saved : "en";
}

export async function getT() {
  return makeT(await getLang());
}
