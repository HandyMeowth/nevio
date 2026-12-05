const ALLOWED_PATHS = ["/overview", "/activity", "/onboarding", "/settings", "/transactions", "/calendar", "/taxes", "/social-security", "/retirement", "/copilot", "/documents", "/invoices", "/reset-password"] as const;

const PROTECTED_PREFIXES = ["/overview", "/activity", "/onboarding", "/settings", "/transactions", "/calendar", "/taxes", "/social-security", "/retirement", "/copilot", "/documents", "/invoices"] as const;

const GUEST_AUTH_PATHS = ["/sign-in", "/sign-up", "/forgot-password"] as const;

export type AuthGate =
  | { type: "continue" }
  | { type: "redirect"; pathname: string; search: string };

function isAllowedPath(pathname: string): boolean {
  return ALLOWED_PATHS.some((path) => pathname === path || pathname.startsWith(`${path}/`));
}

export function safeNextPath(input: string | null | undefined): string {
  if (!input) {
    return "/overview";
  }

  const trimmed = input.trim();
  if (trimmed.length === 0 || trimmed.length > 200) {
    return "/overview";
  }

  let value = trimmed;
  try {
    value = decodeURIComponent(trimmed);
  } catch {
    return "/overview";
  }

  if (!value.startsWith("/") || value.startsWith("//") || value.includes("\\") || value.includes("://")) {
    return "/overview";
  }

  const queryIndex = value.indexOf("?");
  const pathname = queryIndex === -1 ? value : value.slice(0, queryIndex);
  const query = queryIndex === -1 ? "" : value.slice(queryIndex);
  if (pathname.split("/").some((part) => part === "." || part === "..")) {
    return "/overview";
  }
  if (!isAllowedPath(pathname)) {
    return "/overview";
  }
  return `${pathname}${query}`;
}

export function isProtectedPath(pathname: string): boolean {
  return PROTECTED_PREFIXES.some((path) => pathname === path || pathname.startsWith(`${path}/`));
}

export function signInPath(nextPath: string, notice?: "unconfigured" | "callback"): string {
  const params = new URLSearchParams();
  params.set("next", safeNextPath(nextPath));
  if (notice) {
    params.set("notice", notice);
  }
  return `/sign-in?${params.toString()}`;
}

export function resolvePostAuthPath(input: { requested: string | null | undefined; onboarded: boolean }): string {
  if (!input.onboarded) {
    return "/onboarding";
  }
  const requested = safeNextPath(input.requested);
  if (requested === "/onboarding" || requested === "/reset-password") {
    return "/overview";
  }
  return requested;
}

export function authGate(input: { pathname: string; hasUser: boolean; configured: boolean }): AuthGate {
  if (isProtectedPath(input.pathname) && !input.hasUser) {
    const notice = input.configured ? undefined : "unconfigured";
    const target = signInPath(input.pathname, notice);
    const queryIndex = target.indexOf("?");
    return {
      type: "redirect",
      pathname: "/sign-in",
      search: target.slice(queryIndex),
    };
  }

  if (input.hasUser && GUEST_AUTH_PATHS.some((path) => input.pathname === path)) {
    return { type: "redirect", pathname: "/overview", search: "" };
  }

  return { type: "continue" };
}
