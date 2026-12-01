import Link from "next/link";
import { Logo } from "@/components/brand/Logo";

export function Wordmark({ tone = "dark" }: { tone?: "dark" | "light" }) {
  return (
    <Link
      href="/"
      className="inline-flex rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand"
    >
      <Logo variant={tone === "light" ? "light" : "primary"} tagline={tone === "dark"} />
    </Link>
  );
}
