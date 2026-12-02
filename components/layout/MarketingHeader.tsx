import Link from "next/link";
import { Wordmark } from "@/components/brand/Wordmark";

export function MarketingHeader({ createAccount = "Create account", signIn = "Sign in" }: { createAccount?: string; signIn?: string }) {
  return (
    <header className="flex flex-wrap items-center justify-between gap-3">
      <Wordmark />
      <nav aria-label="Marketing" className="flex items-center gap-2 text-sm font-semibold">
        <Link
          href="/sign-up"
          className="rounded-control px-3 py-2 text-ink hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
        >
          {createAccount}
        </Link>
        <Link
          href="/sign-in"
          className="whitespace-nowrap rounded-control bg-navy px-4 py-2 text-white hover:bg-navy-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
        >
          {signIn}
        </Link>
      </nav>
    </header>
  );
}
