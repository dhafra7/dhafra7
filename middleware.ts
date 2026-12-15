import { NextResponse, type NextRequest } from "next/server";

// The survey's files load relative to /survey/, so a bare /survey gets its trailing slash here.
export function middleware(request: NextRequest) {
  if (request.nextUrl.pathname !== "/survey") return;
  return NextResponse.redirect(new URL("/survey/" + request.nextUrl.search, request.url));
}

export const config = { matcher: "/survey" };
