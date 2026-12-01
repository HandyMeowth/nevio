import { connection } from "next/server";
import { NextResponse } from "next/server";
import { safeNextPath } from "@/lib/auth/paths";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { readSupabasePublicConfig } from "@/lib/env/parse";

const otpTypes = ["signup", "invite", "magiclink", "recovery", "email_change", "email"] as const;

type OtpType = (typeof otpTypes)[number];

function isOtpType(value: string | null): value is OtpType {
  return otpTypes.some((type) => type === value);
}

export async function GET(request: Request) {
  await connection();
  const url = new URL(request.url);
  const type = url.searchParams.get("type");
  const next = safeNextPath(url.searchParams.get("next") ?? (type === "recovery" ? "/reset-password" : "/onboarding"));
  const failure = NextResponse.redirect(new URL("/sign-in?notice=callback", url.origin));

  if (!readSupabasePublicConfig(process.env)) {
    return NextResponse.redirect(new URL("/sign-in?notice=unconfigured", url.origin));
  }

  const supabase = await createSupabaseServerClient();
  const code = url.searchParams.get("code");
  const tokenHash = url.searchParams.get("token_hash");

  if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (error) {
      return failure;
    }
    return NextResponse.redirect(new URL(next, url.origin));
  }

  if (tokenHash && isOtpType(type)) {
    const { error } = await supabase.auth.verifyOtp({ token_hash: tokenHash, type });
    if (error) {
      return failure;
    }
    return NextResponse.redirect(new URL(next, url.origin));
  }

  return failure;
}
