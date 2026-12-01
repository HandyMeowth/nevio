"use client";

export default function AppError({ reset }: { error: Error; reset: () => void }) {
  return (
    <main id="main" className="mx-auto max-w-xl px-5 py-16">
      <p className="text-sm font-medium text-danger">Something went wrong</p>
      <h1 className="mt-3 text-4xl font-semibold text-navy">This screen could not be loaded.</h1>
      <p className="mt-3 text-muted">No financial data was changed. You can try the screen again.</p>
      <button
        type="button"
        onClick={reset}
        className="mt-6 inline-flex h-11 items-center rounded-[10px] bg-brand-action px-5 text-sm font-semibold text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
      >
        Try again
      </button>
    </main>
  );
}
