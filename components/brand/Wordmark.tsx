import Image from "next/image";
import Link from "next/link";

export function Wordmark({ tone = "dark" }: { tone?: "dark" | "light" }) {
  const label = tone === "light" ? "text-white" : "text-navy";

  return (
    <Link
      href="/"
      className="inline-flex items-center gap-2.5 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand"
    >
      <Image src="/brand/logo/nevio-symbol.svg" alt="" width={32} height={32} className="h-8 w-8" unoptimized />
      <span className="flex flex-col leading-none">
        <span className={`font-sans text-lg font-bold uppercase tracking-tight ${label}`}>NEVIO</span>
        {tone === "dark" ? <span className="mt-1 text-xs text-muted">A Stackedge product</span> : null}
      </span>
    </Link>
  );
}
