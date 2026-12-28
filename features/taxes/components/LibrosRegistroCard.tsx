import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { librosSources } from "@/features/taxes/aeat/libros-registro";
import { aeatText } from "@/lib/i18n/aeat";
import { librosText } from "@/lib/i18n/libros";
import type { UiLocale } from "@/lib/i18n/locale";

export type LibrosSummary = { invoiceLines: number; payments: number; missingSupplier: number; missingVat: number };

type LibrosError = "taxid" | "name" | "activity" | "read" | "plan";

/** The AEAT record books, the same card in the app and in the demo. The demo cannot download. */
export function LibrosRegistroCard({
  locale,
  summary,
  quarter,
  error = null,
  demo = false,
  dossierPreview = null,
}: {
  locale: UiLocale;
  summary: LibrosSummary;
  quarter: number;
  error?: LibrosError | null;
  demo?: boolean;
  /** The dossier's readme with the demo's figures, shown where the demo cannot download. */
  dossierPreview?: string | null;
}) {
  const t = librosText[locale];
  const a = aeatText[locale];
  return (
    <section id="libros-registro" className="rounded-card border border-line bg-surface p-5 shadow-card sm:p-6">
      <h2 className="text-lg font-semibold text-navy">{t.title}</h2>
      <p className="mt-1 max-w-2xl text-sm leading-6 text-muted">{t.intro}</p>
      <p className="mt-3 text-sm leading-6 text-ink">{t.counts(summary.invoiceLines, summary.payments)}</p>
      {summary.missingSupplier > 0 ? <p className="mt-2 text-sm leading-6 text-coral-ink">{t.missingSupplier(summary.missingSupplier)}</p> : null}
      {summary.missingVat > 0 ? <p className="mt-2 text-sm leading-6 text-coral-ink">{t.missingVat(summary.missingVat)}</p> : null}
      <ol className="mt-3 list-decimal space-y-1 pl-5 text-sm leading-6 text-ink">
        {t.steps.map((step) => (
          <li key={step}>{step}</li>
        ))}
      </ol>
      <p className="mt-3 text-sm leading-6 text-muted">{t.choices}</p>
      {error ? (
        <p className="mt-3 text-sm leading-6 text-danger" role="alert">
          {t.errors[error]}
        </p>
      ) : null}
      <form action="/api/aeat/libros-registro" method="post" className="mt-4 space-y-4">
        <div className="grid gap-4 sm:grid-cols-3">
          <label className="block text-sm font-medium text-navy">
            {a.taxId}
            <Input name="aeatTaxId" maxLength={12} autoComplete="off" spellCheck={false} className="mt-2" disabled={demo} />
          </label>
          <label className="block text-sm font-medium text-navy">
            {a.m130.surnames}
            <Input name="aeatSurnames" maxLength={60} autoComplete="off" className="mt-2" disabled={demo} />
          </label>
          <label className="block text-sm font-medium text-navy">
            {a.m130.firstName}
            <Input name="aeatFirstName" maxLength={20} autoComplete="off" className="mt-2" disabled={demo} />
          </label>
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          <label className="block text-sm font-medium text-navy">
            {t.activityType}
            <Select name="activityType" defaultValue="05" className="mt-2" disabled={demo}>
              <option value="05">{t.professional}</option>
              <option value="03">{t.business}</option>
            </Select>
          </label>
          <label className="block text-sm font-medium text-navy">
            {t.iae}
            <Input name="iae" maxLength={4} autoComplete="off" spellCheck={false} className="mt-2" disabled={demo} />
            <span className="mt-1 block text-xs font-normal text-muted">{t.iaeHint}</span>
          </label>
          <label className="block text-sm font-medium text-navy">
            {t.quarter}
            <Select name="quarter" defaultValue={String(quarter)} className="mt-2" disabled={demo}>
              {[1, 2, 3, 4].map((q) => (
                <option key={q} value={q}>
                  {t.quarterOption(q)}
                </option>
              ))}
            </Select>
          </label>
        </div>
        <p className="text-sm leading-6 text-muted">{a.privacy}</p>
        <div className="flex flex-wrap gap-3">
          <Button type="submit" disabled={demo} className="bg-[#16a34a]! text-white! hover:bg-[#15803d]!">
            {t.download}
          </Button>
          <Button type="submit" formAction="/api/aeat/dossier" disabled={demo} className="bg-[#16a34a]! text-white! hover:bg-[#15803d]!">
            {t.dossier}
          </Button>
        </div>
        <p className="text-sm leading-6 text-muted">{t.dossierHint}</p>
        {demo ? <p className="text-sm text-muted">{t.demo}</p> : null}
        {demo && dossierPreview ? (
          <details id="dossier-ejemplo" open className="rounded-card border border-[#16a34a]/30 bg-[#16a34a]/5 p-4">
            <summary className="cursor-pointer text-sm font-semibold text-navy">{t.dossierExample}</summary>
            <pre className="mt-3 overflow-x-auto whitespace-pre-wrap text-xs leading-5 text-ink">{dossierPreview}</pre>
          </details>
        ) : null}
      </form>
      <p className="mt-4 text-xs leading-5 text-muted">
        {t.sources}{" "}
        {librosSources.map((source, index) => (
          <span key={source.url}>
            {index > 0 ? " · " : ""}
            <a href={source.url} target="_blank" rel="noreferrer" className="underline decoration-line underline-offset-2">
              {source.title}
            </a>
          </span>
        ))}
      </p>
    </section>
  );
}
