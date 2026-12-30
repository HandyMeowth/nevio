import { NextResponse, type NextRequest } from "next/server";
import { authGate } from "@/lib/auth/paths";
import { isUiLocale, localeCookie, visitorLocale } from "@/lib/i18n/locale-choice";
import { refreshSession } from "@/lib/supabase/proxy";

/**
 * The demo is static, one copy per language: Spanish under /demo, English under /demo/en. It holds
 * no account data, so it skips the session check. A visitor who chose English, or whose browser
 * asks for it, lands on the English copy; one who explicitly chose Spanish lands on the Spanish one.
 * Arriving on the English copy by a link counts as choosing English: without it, a reader whose
 * browser is in Spanish would get the landing, the prices and the sign-up in Spanish from there.
 */
function demoRoute(request: NextRequest): NextResponse | null {
  const { pathname } = request.nextUrl;
  if (pathname !== "/demo" && !pathname.startsWith("/demo/")) {
    return null;
  }
  const english = pathname === "/demo/en" || pathname.startsWith("/demo/en/");
  const cookie = request.cookies.get(localeCookie)?.value;
  const wanted = visitorLocale(cookie, request.headers.get("accept-language"));
  let target: string | null = null;
  if (wanted === "en" && !english) {
    target = pathname === "/demo" ? "/demo/en" : `/demo/en${pathname.slice("/demo".length)}`;
  } else if (english && cookie === "es") {
    target = pathname === "/demo/en" ? "/demo" : `/demo${pathname.slice("/demo/en".length)}`;
  }
  if (target) {
    const url = request.nextUrl.clone();
    url.pathname = target;
    return NextResponse.redirect(url);
  }
  const response = NextResponse.next();
  if (english && !isUiLocale(cookie)) {
    response.cookies.set(localeCookie, "en", {
      path: "/",
      maxAge: 60 * 60 * 24 * 365,
      sameSite: "lax",
      httpOnly: true,
      secure: request.nextUrl.protocol === "https:",
    });
  }
  return response;
}

export async function proxy(request: NextRequest) {
  // The anonymous page count reads no session, so it skips the session check.
  if (request.nextUrl.pathname === "/api/visit") {
    return NextResponse.next();
  }

  const demo = demoRoute(request);
  if (demo) {
    return demo;
  }

  const { response, userId, configured } = await refreshSession(request);
  const decision = authGate({
    pathname: request.nextUrl.pathname,
    hasUser: Boolean(userId),
    configured,
  });

  if (decision.type === "redirect") {
    const url = request.nextUrl.clone();
    url.pathname = decision.pathname;
    url.search = decision.search;
    const redirectResponse = NextResponse.redirect(url);
    for (const cookie of response.cookies.getAll()) {
      redirectResponse.cookies.set(cookie);
    }
    return redirectResponse;
  }

  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|txt|xml)$).*)"],
};
