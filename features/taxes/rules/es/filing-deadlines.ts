import { createRuleRegistry, type RuleRegistry } from "@/features/taxes/rules/registry";
import type { RuleSource, TaxRule } from "@/features/taxes/rules/types";

export const filingModels = ["130", "303"] as const;

export type FilingModel = (typeof filingModels)[number];

export type FilingWindow = {
  quarter: 1 | 2 | 3 | 4;
  opens: { month: number; day: number; yearOffset: 0 | 1 };
  closes: { month: number; day: number; yearOffset: 0 | 1 };
};

export type QuarterlyFilingWindowValue = {
  model: FilingModel;
  windows: readonly FilingWindow[];
  weekendDays: readonly ["saturday", "sunday"];
  whenDeadlineIsNotAWorkingDay: "next-working-day";
  officialCalendarFiscalYears: readonly number[];
};

const consultedOn = "2026-12-02";

const quarterlyWindows = [
  { quarter: 1, opens: { month: 4, day: 1, yearOffset: 0 }, closes: { month: 4, day: 20, yearOffset: 0 } },
  { quarter: 2, opens: { month: 7, day: 1, yearOffset: 0 }, closes: { month: 7, day: 20, yearOffset: 0 } },
  { quarter: 3, opens: { month: 10, day: 1, yearOffset: 0 }, closes: { month: 10, day: 20, yearOffset: 0 } },
  { quarter: 4, opens: { month: 1, day: 1, yearOffset: 1 }, closes: { month: 1, day: 30, yearOffset: 1 } },
] as const satisfies readonly FilingWindow[];

const assumptions = [
  "Public holidays are not handled. Only Saturday and Sunday count as non-working days.",
  "The validity start is the first fiscal year this calendar computes. It is not a claim that the legal text began on that day.",
] as const;

const calendar2026: RuleSource = {
  title: "2026 calendar, until 1 February 2027",
  publisher: "Agencia Tributaria",
  url: "https://sede.agenciatributaria.gob.es/Sede/ayuda/contenidos-lectura-facil/calendario-contribuyente-2026-simplificado-personas-fisicas/calendario-anual/febrero-2027/hasta-1-febrero-2027.html",
  consultedOn,
};

const sourcesByModel = {
  "130": [
    {
      title: "Payments on account, deadlines",
      publisher: "Agencia Tributaria",
      url: "https://sede.agenciatributaria.gob.es/Sede/irpf/retenciones-ingresos-cuenta-pagos-fraccionados/pagos-fraccionados/plazos-declaracion-ingreso.html",
      consultedOn,
    },
    calendar2026,
  ],
  "303": [
    {
      title: "Modelo 303 deadline",
      publisher: "Agencia Tributaria",
      url: "https://sede.agenciatributaria.gob.es/Sede/iva/presentar-declaracion-iva-modelo-303/plazo-presentacion-modelo-303.html",
      consultedOn,
    },
    calendar2026,
  ],
} as const satisfies Record<FilingModel, readonly RuleSource[]>;

export function filingSubject(model: FilingModel): string {
  return `modelo-${model}.quarterly-filing-window`;
}

function filingWindowRule(model: FilingModel): TaxRule<QuarterlyFilingWindowValue> {
  return {
    id: `es.modelo-${model}.quarterly-filing-window`,
    jurisdiction: "ES",
    subject: filingSubject(model),
    version: consultedOn,
    validFrom: "2025-01-01",
    validTo: null,
    value: {
      model,
      windows: quarterlyWindows,
      weekendDays: ["saturday", "sunday"],
      whenDeadlineIsNotAWorkingDay: "next-working-day",
      officialCalendarFiscalYears: [2026],
    },
    sources: sourcesByModel[model],
    assumptions,
    status: "reviewed",
  };
}

export const modelo130FilingWindow = filingWindowRule("130");

export const modelo303FilingWindow = filingWindowRule("303");

export const spainFilingRules = [modelo130FilingWindow, modelo303FilingWindow] as const;

export const spainFilingRegistry: RuleRegistry<QuarterlyFilingWindowValue> = createRuleRegistry(spainFilingRules);
