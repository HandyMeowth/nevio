import { AlertTriangle, CheckCircle2, Info } from "lucide-react";
import type { DeductionChecks } from "@/features/taxes/deduction-checks";
import { filingChecks, type FilingCheckId, type ReceiptLinkCheck } from "@/features/taxes/filing-checks";
import type { Modelo303Estimate } from "@/features/taxes/modelo303";
import { formatMoney } from "@/lib/i18n/format";
import type { UiLocale } from "@/lib/i18n/locale";

const text: Record<
  UiLocale,
  { title: string; clean: string; stop: string; look: string; lines: Record<FilingCheckId, (count: string, carPercent: number) => string>; note: string }
> = {
  en: {
    title: "Before you download the file",
    clean: "Nothing to check: every business movement of the quarter has its VAT details.",
    stop: "Fix first",
    look: "Worth a look",
    lines: {
      noMovements: () => "No business movement in this quarter, so the file would be all zeros.",
      missingDetails: (count) => `${count} business movement(s) have no VAT details. They are in no box of this file.`,
      otherCurrency: (count) => `${count} business movement(s) are not in euros. They are left out.`,
      receiptsWithoutVat: (count) => `${count} of receipts are marked "No VAT". They are in no box: check that is right.`,
      withoutDocument: (count) => `${count} expense(s) have VAT and no attached invoice. The invoice is needed to deduct it.`,
      transport: (count, carPercent) => `${count} transport expense(s). A car used in private too is presumed used for the activity at ${carPercent}%.`,
      unlinkedReceipts: (count) =>
        `${count} client receipt(s) belong to no invoice of yours. If you already invoiced them in NEVIO, link them on the Billing screen: otherwise the quarter counts them twice.`,
    },
    note: "NEVIO counts what it can see. It does not know whether an expense is deductible: you decide.",
  },
  es: {
    title: "Antes de descargar el fichero",
    clean: "Nada que revisar: todos los movimientos de la actividad del trimestre tienen datos de IVA.",
    stop: "Corrige primero",
    look: "Conviene revisar",
    lines: {
      noMovements: () => "No hay movimientos de la actividad en este trimestre, así que el fichero saldría a cero.",
      missingDetails: (count) => `${count} movimiento(s) de la actividad no tienen datos de IVA. No están en ninguna casilla de este fichero.`,
      otherCurrency: (count) => `${count} movimiento(s) de la actividad no están en euros. Se quedan fuera.`,
      receiptsWithoutVat: (count) => `${count} de cobros están marcados como "Sin IVA". No están en ninguna casilla: comprueba que es correcto.`,
      withoutDocument: (count) => `${count} gasto(s) con IVA no tienen factura asociada. La factura es necesaria para deducirlo.`,
      transport: (count, carPercent) => `${count} gasto(s) de transporte. Un turismo usado también en privado se presume afecto a la actividad al ${carPercent} %.`,
      unlinkedReceipts: (count) =>
        `${count} cobro(s) de cliente no pertenecen a ninguna factura tuya. Si ya los facturaste en NEVIO, asócialos en Facturación: si no, el trimestre los cuenta dos veces.`,
    },
    note: "NEVIO cuenta lo que puede ver. No sabe si un gasto es deducible: lo decides tú.",
  },
};

/** The last look before the file is downloaded. It counts, it never changes a figure. */
export function FilingChecksCard({
  estimate,
  deduction,
  links = null,
  locale,
}: {
  estimate: Modelo303Estimate;
  deduction: DeductionChecks | null;
  /** Receipts of the quarter that belong to no issued invoice. */
  links?: ReceiptLinkCheck | null;
  locale: UiLocale;
}) {
  const checks = filingChecks(estimate, deduction, links);
  const t = text[locale];
  const carPercent = deduction?.carPercent ?? 50;

  return (
    <section aria-labelledby="filing-checks-heading" className="rounded-card border border-line bg-paper p-5">
      <h3 id="filing-checks-heading" className="flex items-center gap-2 text-base font-semibold text-navy">
        {checks.length === 0 ? (
          <CheckCircle2 aria-hidden="true" className="h-5 w-5 text-sage-ink" />
        ) : (
          <AlertTriangle aria-hidden="true" className="h-5 w-5 text-brand-action" />
        )}
        {t.title}
      </h3>
      {checks.length === 0 ? (
        <p className="mt-2 text-sm leading-6 text-ink">{t.clean}</p>
      ) : (
        <ul className="mt-3 space-y-2">
          {checks.map((check) => {
            const count = check.id === "receiptsWithoutVat" ? formatMoney(check.count, "EUR", locale) : String(check.count);
            return (
              <li key={check.id} className="flex gap-3 text-sm leading-6 text-ink">
                {check.level === "stop" ? (
                  <AlertTriangle aria-hidden="true" className="mt-1 h-4 w-4 shrink-0 text-coral-ink" />
                ) : (
                  <Info aria-hidden="true" className="mt-1 h-4 w-4 shrink-0 text-brand-action" />
                )}
                <span>
                  <span className="font-semibold text-navy">{check.level === "stop" ? t.stop : t.look}:</span> {t.lines[check.id](count, carPercent)}
                </span>
              </li>
            );
          })}
        </ul>
      )}
      <p className="mt-3 text-xs leading-5 text-muted">{t.note}</p>
    </section>
  );
}
