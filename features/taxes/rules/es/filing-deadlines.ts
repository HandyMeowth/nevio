import { createRuleRegistry, type RuleRegistry } from "@/features/taxes/rules/registry";
import type { RuleSource, TaxRule } from "@/features/taxes/rules/types";

export const filingModels = ["111", "115", "130", "131", "303", "349"] as const;

/** The returns every autónomo in estimación directa files. The others depend on what the person does. */
export const coreFilingModels = ["130", "303"] as const satisfies readonly (typeof filingModels)[number][];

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

// Withholdings (111, 115): the fourth quarter closes on 20 January, not 30.
const withholdingWindows = [
  quarterlyWindows[0],
  quarterlyWindows[1],
  quarterlyWindows[2],
  { quarter: 4, opens: { month: 1, day: 1, yearOffset: 1 }, closes: { month: 1, day: 20, yearOffset: 1 } },
] as const satisfies readonly FilingWindow[];

const windowsByModel = {
  "111": withholdingWindows,
  "115": withholdingWindows,
  "130": quarterlyWindows,
  "131": quarterlyWindows,
  "303": quarterlyWindows,
  // Quarterly 349: the same days as the quarterly 303.
  "349": quarterlyWindows,
} as const;

const assumptions = [
  "Public holidays are not handled. Only Saturday and Sunday count as non-working days.",
  "The validity start is the first fiscal year this calendar computes. It is not a claim that the legal text began on that day.",
] as const;

/** The 2026 taxpayer calendar lists the 130 and the 131 in the same window. NEVIO does not prepare the 131. */
const modelo131SharesWindows =
  "The Modelo 131 shares the Modelo 130's windows, as the 2026 taxpayer calendar lists both in the same window.";

const calendar2026: RuleSource = {
  title: "2026 calendar, until 1 February 2027",
  publisher: "Agencia Tributaria",
  url: "https://sede.agenciatributaria.gob.es/Sede/ayuda/contenidos-lectura-facil/calendario-contribuyente-2026-simplificado-personas-fisicas/calendario-anual/febrero-2027/hasta-1-febrero-2027.html",
  consultedOn,
};

const calendar2025: RuleSource = {
  title: "Calendario del contribuyente 2025 (111 and 115 until 20 January, 349 until 30 January)",
  publisher: "Agencia Tributaria",
  url: "https://sede.agenciatributaria.gob.es/static_files/Sede/Calendario_Contribuyente/Anyos_anteriores/Calendario_del_contribuyente_2025_es_es.pdf",
  consultedOn: "2026-12-07",
};

const sourcesByModel = {
  "111": [calendar2025, calendar2026],
  "115": [calendar2025, calendar2026],
  "349": [calendar2025, calendar2026],
  "130": [
    {
      title: "Payments on account, deadlines",
      publisher: "Agencia Tributaria",
      url: "https://sede.agenciatributaria.gob.es/Sede/irpf/retenciones-ingresos-cuenta-pagos-fraccionados/pagos-fraccionados/plazos-declaracion-ingreso.html",
      consultedOn,
    },
    calendar2026,
  ],
  "131": [calendar2026],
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

function filingWindowRule(model: FilingModel, extraAssumptions: readonly string[] = []): TaxRule<QuarterlyFilingWindowValue> {
  return {
    id: `es.modelo-${model}.quarterly-filing-window`,
    jurisdiction: "ES",
    subject: filingSubject(model),
    version: consultedOn,
    validFrom: "2025-01-01",
    validTo: null,
    value: {
      model,
      windows: windowsByModel[model],
      weekendDays: ["saturday", "sunday"],
      whenDeadlineIsNotAWorkingDay: "next-working-day",
      officialCalendarFiscalYears: [2026],
    },
    sources: sourcesByModel[model],
    assumptions: extraAssumptions.length > 0 ? [...assumptions, ...extraAssumptions] : assumptions,
    status: "reviewed",
  };
}

export const modelo130FilingWindow = filingWindowRule("130");

export const modelo131FilingWindow = filingWindowRule("131", [modelo131SharesWindows]);

export const modelo303FilingWindow = filingWindowRule("303");

export const modelo111FilingWindow = filingWindowRule("111");

export const modelo115FilingWindow = filingWindowRule("115");

export const modelo349FilingWindow = filingWindowRule("349");

export const spainFilingRules = [modelo111FilingWindow, modelo115FilingWindow, modelo130FilingWindow, modelo131FilingWindow, modelo303FilingWindow, modelo349FilingWindow] as const;

export const spainFilingRegistry: RuleRegistry<QuarterlyFilingWindowValue> = createRuleRegistry(spainFilingRules);
