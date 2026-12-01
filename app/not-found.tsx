import Link from "next/link";
import { buttonClassName } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main id="main" className="mx-auto flex min-h-full w-full max-w-lg flex-col justify-center px-5 py-16">
      <p className="text-sm font-medium text-muted">404</p>
      <h1 className="mt-3 text-4xl font-semibold text-navy">This page is not part of NEVIO.</h1>
      <p className="mt-4 text-muted">Unbuilt modules stay out of the navigation on purpose. They do not have hidden pages.</p>
      <Link
        href="/"
        className={buttonClassName("primary", "mt-8 w-fit")}
      >
        Go to the introduction
      </Link>
    </main>
  );
}
