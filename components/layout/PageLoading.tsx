/**
 * Shown for a moment while a page loads, before the reader's language is known.
 * The visible mark is language-neutral. Screen readers get both languages.
 */
export function PageLoading() {
  return (
    <p className="px-5 py-8 text-sm text-muted" role="status">
      <span aria-hidden="true">…</span>
      <span className="sr-only">Loading. Cargando.</span>
    </p>
  );
}
