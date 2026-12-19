import { NextResponse, type NextRequest } from "next/server";
import { isLang, LANG_COOKIE, LANG_HEADER } from "@/lib/i18n/lang";

const YEAR = 60 * 60 * 24 * 365;

export function middleware(request: NextRequest) {
  // The survey's files load relative to /survey/, so a bare /survey gets its trailing slash here.
  if (request.nextUrl.pathname === "/survey") {
    return NextResponse.redirect(new URL("/survey/" + request.nextUrl.search, request.url));
  }
  // ?lang=ar or ?lang=en picks the language for this page and remembers it in a cookie.
  const lang = request.nextUrl.searchParams.get("lang");
  if (!isLang(lang)) {
    // The application pages open in Arabic for a browser set to Arabic, until the visitor picks a language.
    const path = request.nextUrl.pathname;
    if ((path === "/join" || path.startsWith("/join/")) && !request.cookies.has(LANG_COOKIE) && (request.headers.get("accept-language") ?? "").trim().toLowerCase().startsWith("ar")) {
      const headers = new Headers(request.headers);
      headers.set(LANG_HEADER, "ar");
      return NextResponse.next({ request: { headers } });
    }
    return;
  }
  const headers = new Headers(request.headers);
  headers.set(LANG_HEADER, lang);
  const response = NextResponse.next({ request: { headers } });
  response.cookies.set(LANG_COOKIE, lang, { path: "/", maxAge: YEAR, sameSite: "lax" });
  return response;
}

export const config = { matcher: ["/survey", "/((?!api|_next|survey/|.*\\.).*)"] };
