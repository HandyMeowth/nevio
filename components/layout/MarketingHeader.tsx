import Link from "next/link";
import { Wordmark } from "@/components/brand/Wordmark";

export function MarketingHeader() {
  return (
    <header className="flex flex-wrap items-center justify-between gap-3">
      <Wordmark />
      <nav aria-label="Marketing" className="flex items-center gap-2 text-sm font-semibold">
        <Link
          href="/overview"
          className="rounded-[10px] px-3 py-2 text-ink hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
        >
          Overview
        </Link>
        <Link
          href="/sign-in"
          className="whitespace-nowrap rounded-[10px] bg-navy px-4 py-2 text-white hover:bg-[#1c2640] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
        >
          Sign in
        </Link>
      </nav>
    </header>
  );
}
