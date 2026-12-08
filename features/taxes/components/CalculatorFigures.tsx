"use client";

import { Calculator } from "lucide-react";
import { useState, useSyncExternalStore } from "react";
import { clearHandoff, parseHandoff, rentaHandoffKey } from "@/features/calculators/renta-handoff";
import { setField } from "@/features/taxes/components/helper-input";
import { employmentIncome } from "@/features/taxes/employment-income";
import { formatMoney } from "@/lib/i18n/format";
import type { UiLocale } from "@/lib/i18n/locale";

const text = {
  es: {
    title: "Tienes cifras de la calculadora de la Renta",
    body: (gross: string) => `Salario bruto de ${gross}. Las pasamos al formulario: revísalas y guarda.`,
    use: "Usar estas cifras",
    dismiss: "No, gracias",
  },
  en: {
    title: "You have figures from the Renta calculator",
    body: (gross: string) => `Gross salary of ${gross}. They go into the form: check them and save.`,
    use: "Use these figures",
    dismiss: "No, thanks",
  },
} as const;

function subscribe(onChange: () => void) {
  window.addEventListener("storage", onChange);
  return () => window.removeEventListener("storage", onChange);
}

/** The stored figures as text, and only while they are recent, so the snapshot stays stable. */
function readRaw(): string | null {
  try {
    const raw = window.localStorage.getItem(rentaHandoffKey);
    return parseHandoff(raw, Date.now()) ? raw : null;
  } catch {
    return null;
  }
}

/** Offers the salary typed in the public calculator, kept in this browser, to the yearly figures. */
export function CalculatorFigures({ locale, activityNetMinor }: { locale: UiLocale; activityNetMinor: number | null }) {
  const raw = useSyncExternalStore(subscribe, readRaw, () => null);
  const [closed, setClosed] = useState(false);
  const handoff = raw ? parseHandoff(raw, Number.NEGATIVE_INFINITY) : null;
  if (!handoff || closed) {
    return null;
  }
  const t = text[locale];
  return (
    <div className="mb-4 rounded-control border border-[#16a34a]/30 bg-[#16a34a]/5 p-4">
      <p className="flex items-center gap-2 font-semibold text-navy">
        <Calculator aria-hidden="true" className="h-4 w-4 text-[#15803d]" />
        {t.title}
      </p>
      <p className="mt-1 text-sm leading-6 text-ink">{t.body(formatMoney(handoff.grossMinor, "EUR", locale))}</p>
      <div className="mt-3 flex flex-wrap gap-3">
        <button
          type="button"
          onClick={() => {
            const employment = employmentIncome({ grossMinor: handoff.grossMinor, socialMinor: handoff.socialMinor, otherIncomeMinor: Math.max(0, activityNetMinor ?? 0) });
            const details = document.getElementById("renta-figures") as HTMLDetailsElement | null;
            if (details) {
              details.open = true;
            }
            setField("employmentGrossMinor", handoff.grossMinor);
            setField("employmentWithholdingsMinor", handoff.withheldMinor);
            setField("employmentNetMinor", employment.reducedNetMinor);
            clearHandoff();
            setClosed(true);
          }}
          className="rounded-control px-3 py-1.5 text-sm font-semibold bg-[#16a34a]! text-white! hover:bg-[#15803d]!"
        >
          {t.use}
        </button>
        <button
          type="button"
          onClick={() => {
            clearHandoff();
            setClosed(true);
          }}
          className="rounded-control px-3 py-1.5 text-sm font-semibold text-muted underline"
        >
          {t.dismiss}
        </button>
      </div>
    </div>
  );
}
