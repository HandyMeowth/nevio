/**
 * The frame of the panel, drawn while a screen loads: the dark sidebar and grey blocks where the
 * content will be. It replaces the blank page between two tabs. Language-neutral; screen readers
 * get both languages.
 */
export function AppLoading() {
  return (
    <div className="min-h-screen bg-paper md:grid md:grid-cols-[16.5rem_minmax(0,1fr)]" role="status">
      <span className="sr-only">Loading. Cargando.</span>
      <aside aria-hidden="true" className="hidden bg-sidebar px-4 py-6 md:block md:min-h-screen">
        <div className="h-8 w-28 rounded-control bg-white/15" />
        <div className="mt-8 space-y-3">
          {Array.from({ length: 11 }, (_, index) => (
            <div key={index} className="h-9 rounded-control bg-white/[0.07]" />
          ))}
        </div>
      </aside>
      <div aria-hidden="true" className="min-w-0">
        <div className="h-10 border-b border-line bg-navy md:h-9" />
        <div className="mx-auto w-full max-w-5xl animate-pulse px-5 py-8 sm:px-8">
          <div className="h-3 w-24 rounded-pill bg-line" />
          <div className="mt-4 h-9 w-72 max-w-full rounded-control bg-line" />
          <div className="mt-4 h-4 w-full max-w-xl rounded-pill bg-line/70" />
          <div className="mt-2 h-4 w-2/3 max-w-md rounded-pill bg-line/70" />
          <div className="mt-8 h-48 rounded-[1.75rem] bg-navy/90" />
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div className="h-56 rounded-card bg-surface shadow-card" />
            <div className="h-56 rounded-card bg-surface shadow-card" />
          </div>
        </div>
      </div>
    </div>
  );
}
