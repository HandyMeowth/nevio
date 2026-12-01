import Link from "next/link";

export default function NotFound() {
  return (
    <main id="main" className="mx-auto flex min-h-full w-full max-w-lg flex-col justify-center px-5 py-16">
      <p className="text-sm font-medium text-muted">404</p>
      <h1 className="mt-3 text-4xl font-semibold text-navy">This page is not part of NEVIO.</h1>
      <p className="mt-4 text-muted">Unbuilt modules stay out of the navigation on purpose. They do not have hidden pages.</p>
      <Link
        href="/"
        className="mt-8 inline-flex h-11 w-fit items-center rounded-[10px] bg-brand-action px-5 text-sm font-semibold text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
      >
        Go to the introduction
      </Link>
    </main>
  );
}
