import { NextResponse, type NextRequest } from "next/server";
import { isUiLocale, localeCookie } from "@/lib/i18n/request";

/** A path of this site to come back to. Anything else goes to the landing. */
function safeReturnPath(value: string | null): string {
  if (!value || value.length > 200 || !value.startsWith("/") || value.startsWith("//")) {
    return "/";
  }
  return value.includes("\\") || value.includes("://") ? "/" : value;
}

/** Keeps the language the visitor chose and sends them back to the page they were on. */
export async function GET(request: NextRequest) {
  const asked = request.nextUrl.searchParams.get("a");
  const back = safeReturnPath(request.nextUrl.searchParams.get("next"));
  const response = NextResponse.redirect(new URL(back, request.nextUrl.origin));
  if (isUiLocale(asked)) {
    response.cookies.set(localeCookie, asked, {
      path: "/",
      maxAge: 60 * 60 * 24 * 365,
      sameSite: "lax",
      httpOnly: true,
      secure: request.nextUrl.protocol === "https:",
    });
  }
  return response;
}
