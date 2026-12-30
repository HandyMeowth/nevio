"use client";

import {
  useActionState,
  useEffect,
  useMemo,
  useRef,
  useTransition,
  type FormEvent,
} from "react";
import Link from "next/link";
import { ChevronDown } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Field, describedBy } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  annualEntriesIdleState,
  type AnnualEntries,
} from "@/features/profile/annual-entries";
import { saveAnnualEntriesAction } from "@/features/profile/services/annual-entries-actions";
import {
  annualIrpfOverview,
  type AnnualOverviewInput,
} from "@/features/taxes/annual-overview";
import { translateLine } from "@/lib/i18n/assumptions";
import { formatMoney } from "@/lib/i18n/format";
import { uiLocale, type UiLocale } from "@/lib/i18n/locale";
import { translateMessage, translateState } from "@/lib/i18n/messages";
import { taxesText } from "@/lib/i18n/taxes";
import { multiActivityText, rentaFilingText } from "@/lib/i18n/renta-filing";
import { SavingsBaseHelper } from "@/features/taxes/components/SavingsBaseHelper";
import { EmploymentIncomeHelper } from "@/features/taxes/components/EmploymentIncomeHelper";
import { CalculatorFigures } from "@/features/taxes/components/CalculatorFigures";
import { DatosFiscalesImport } from "@/features/taxes/components/DatosFiscalesImport";
import { RentalIncomeHelper } from "@/features/taxes/components/RentalIncomeHelper";
import { CapitalGainsHelper } from "@/features/taxes/components/CapitalGainsHelper";
import { asInput } from "@/features/taxes/components/helper-input";
import {
  compareJointReturn,
  type JointComparison,
} from "@/features/taxes/joint-return";
import { householdOfRecords } from "@/features/taxes/household";
import { rentaExtraText } from "@/lib/i18n/renta-extra";
import { rentaWebGuide, type GuideRow } from "@/features/taxes/renta-web-guide";
import { rentaWebGuideText } from "@/lib/i18n/renta-web-guide";

const fiscalYear = 2026;

type FigureName = Exclude<
  keyof AnnualEntries,
  "fiscalYear" | "donationsRecurring"
>;

/** A stated amount as "1.234,56". Absent stays blank, because empty is not zero. */
function amountInput(minor: number | null): string {
  return minor === null ? "" : asInput(minor);
}

function fieldProps(
  id: string,
  hint: string | undefined,
  error: string | undefined,
) {
  return {
    "aria-invalid": Boolean(error) || undefined,
    "aria-describedby": describedBy(id, hint, error),
  };
}

export function RentaCard({
  locale,
  rows,
  issued,
  situation,
  entries,
  loadError,
  demo = false,
}: {
  locale: string;
  rows: AnnualOverviewInput["rows"];
  issued: AnnualOverviewInput["issued"];
  situation: AnnualOverviewInput["situation"];
  entries: AnnualOverviewInput["entries"];
  loadError: string | null;
  /** The demo links to the demo's own pages. */
  demo?: boolean;
}) {
  const language = uiLocale(locale);
  const text = taxesText[language].renta;
  const overview = loadError
    ? null
    : annualIrpfOverview({ rows, issued, situation, entries, fiscalYear });

  return (
    <Card id="renta" className="scroll-mt-24 p-5">
      <h2 className="text-2xl font-semibold text-navy">{text.title}</h2>
      {loadError ? (
        <p className="mt-3 text-sm leading-6 text-danger" role="alert">
          {translateMessage(loadError, language)}
        </p>
      ) : null}
      {overview ? <RentaResult overview={overview} locale={language} /> : null}
      {overview?.ok &&
      entries.employmentNetMinor !== null &&
      overview.estimate.activity.netMinor > 0 ? (
        <MultiActivityNote locale={language} demo={demo} />
      ) : null}
      {overview?.ok &&
      entries.spouseGeneralBaseMinor !== null &&
      situation?.community ? (
        <JointNote
          locale={language}
          comparison={compareJointReturn({
            community: situation.community,
            person: {
              generalBaseMinor: overview.estimate.baseMinor,
              savingsBaseMinor: overview.estimate.savingsBaseMinor,
            },
            spouse: {
              generalBaseMinor: entries.spouseGeneralBaseMinor,
              savingsBaseMinor: entries.spouseSavingsBaseMinor ?? 0,
            },
            household: householdOfRecords(
              situation.taxpayer,
              situation.members,
              fiscalYear,
            ),
            credits: {
              donationsMinor: entries.donationsMinor,
              donationsRecurring: entries.donationsRecurring,
              familyMinor: entries.familyCreditsMinor,
              regionalMinor: entries.regionalCreditsMinor,
            },
          })}
        />
      ) : null}
      <AnnualEntriesForm
        entries={entries}
        locale={language}
        activityNetMinor={
          overview?.ok ? overview.estimate.activity.netMinor : null
        }
        savingsHref={demo ? "/demo/ahorros" : "/savings"}
      />
      <RentaFilingSteps locale={language} demo={demo} />
      <RentaWebGuide
        locale={language}
        rows={rentaWebGuide(entries, overview?.ok ? overview.estimate : null)}
      />
    </Card>
  );
}

function AnnualEntriesForm({
  entries,
  locale,
  activityNetMinor,
  savingsHref,
}: {
  entries: AnnualEntries;
  locale: UiLocale;
  activityNetMinor: number | null;
  savingsHref: string;
}) {
  const text = taxesText[locale].renta;
  const detailsRef = useRef<HTMLDetailsElement>(null);
  const [rawState, action, pending] = useActionState(
    saveAnnualEntriesAction,
    annualEntriesIdleState,
  );
  const state = useMemo(
    () => translateState(rawState, locale),
    [rawState, locale],
  );
  const [, startTransition] = useTransition();

  useEffect(() => {
    if (state.status === "error" && detailsRef.current) {
      detailsRef.current.open = true;
    }
  }, [state]);

  const x = rentaExtraText[locale];
  const fields: {
    name: FigureName;
    label: string;
    hint?: string;
    group?: string;
    groupHint?: string;
  }[] = [
    {
      name: "instalmentsMinor",
      label: text.instalmentsPaid,
      group: x.groups.payments,
    },
    {
      name: "employmentGrossMinor",
      label: x.employmentGross,
      hint: x.employmentGrossHint,
      group: x.groups.employment,
    },
    {
      name: "employmentNetMinor",
      label: text.employmentNet,
      hint: text.employmentNetHint,
    },
    { name: "employmentWithholdingsMinor", label: text.employmentWithholdings },
    {
      name: "savingsBaseMinor",
      label: text.savingsBase,
      hint: text.savingsBaseHint,
      group: x.groups.savings,
    },
    { name: "savingsWithholdingsMinor", label: text.savingsWithholdings },
    {
      name: "rentalNetMinor",
      label: x.rentalNet,
      hint: x.rentalNetHint,
      group: x.groups.rental,
    },
    {
      name: "donationsMinor",
      label: x.donations,
      hint: x.donationsHint,
      group: x.groups.credits,
    },
    {
      name: "familyCreditsMinor",
      label: x.familyCredits,
      hint: x.familyCreditsHint,
    },
    {
      name: "regionalCreditsMinor",
      label: x.regionalCredits,
      hint: x.regionalCreditsHint,
    },
    {
      name: "spouseGeneralBaseMinor",
      label: x.spouseGeneral,
      hint: x.spouseGeneralHint,
      group: x.groups.spouse,
      groupHint: x.spouseHint,
    },
    { name: "spouseSavingsBaseMinor", label: x.spouseSavings },
    { name: "spouseWithholdingsMinor", label: x.spouseWithholdings },
  ];
  const named = new Set<string>(fields.map((field) => field.name));
  const otherErrors = Object.entries(state.fieldErrors).filter(
    ([key, value]) => value && !named.has(key),
  );

  // Called by hand so an empty field stays empty. A form action resets the fields when it finishes.
  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    startTransition(() => action(formData));
  }

  return (
    <>
      <div className="mt-5">
        <CalculatorFigures
          locale={locale}
          activityNetMinor={activityNetMinor}
        />
      </div>
      <details
        ref={detailsRef}
        id="renta-figures"
        className="group mt-5 rounded-control border border-line"
      >
        <summary className="flex cursor-pointer list-none items-center justify-between gap-4 rounded-control px-4 py-3 hover:bg-brand-soft/40 [&::-webkit-details-marker]:hidden">
          <span className="text-sm font-semibold text-navy">
            {text.figures}
          </span>
          <ChevronDown
            aria-hidden="true"
            className="h-5 w-5 shrink-0 text-muted transition-transform group-open:rotate-180"
          />
        </summary>
        <form
          onSubmit={onSubmit}
          className="space-y-4 border-t border-line px-4 py-4"
          noValidate
        >
          <DatosFiscalesImport
            locale={locale}
            fiscalYear={fiscalYear}
            activityNetMinor={activityNetMinor}
          />
          {fields.map((field) => {
            const error = state.fieldErrors[field.name] || undefined;
            return (
              <div key={field.name} className="space-y-2">
                {field.group ? (
                  <div className="border-t border-line pt-4 first:border-0 first:pt-0">
                    <h3 className="text-sm font-semibold uppercase tracking-wide text-muted">
                      {field.group}
                    </h3>
                    {field.groupHint ? (
                      <p className="mt-1 text-xs leading-5 text-muted">
                        {field.groupHint}
                      </p>
                    ) : null}
                  </div>
                ) : null}
                <Field
                  id={field.name}
                  label={field.label}
                  hint={field.hint}
                  error={error}
                >
                  <Input
                    id={field.name}
                    name={field.name}
                    inputMode="decimal"
                    autoComplete="off"
                    defaultValue={amountInput(entries[field.name])}
                    {...fieldProps(field.name, field.hint, error)}
                  />
                </Field>
                {field.name === "savingsBaseMinor" ? (
                  <SavingsBaseHelper locale={locale} targetId={field.name} />
                ) : null}
                {field.name === "employmentNetMinor" ? (
                  <EmploymentIncomeHelper
                    locale={locale}
                    targetId={field.name}
                    activityNetMinor={activityNetMinor}
                  />
                ) : null}
                {field.name === "savingsBaseMinor" ? (
                  <CapitalGainsHelper
                    locale={locale}
                    targetId={field.name}
                    year={fiscalYear}
                  />
                ) : null}
                {field.name === "rentalNetMinor" ? (
                  <RentalIncomeHelper locale={locale} targetId={field.name} />
                ) : null}
                {field.name === "donationsMinor" ? (
                  <label className="flex items-start gap-2 text-sm text-ink">
                    <input
                      type="checkbox"
                      name="donationsRecurring"
                      value="yes"
                      defaultChecked={entries.donationsRecurring}
                      className="mt-1"
                    />
                    {x.donationsRecurring}
                  </label>
                ) : null}
                {field.name === "regionalCreditsMinor" ? (
                  <Link
                    href={savingsHref}
                    className="inline-block text-xs font-semibold text-sage-ink underline underline-offset-2"
                  >
                    {x.savingsLink}
                  </Link>
                ) : null}
              </div>
            );
          })}
          {state.message ? (
            <p
              className={`rounded-control px-3 py-3 text-sm leading-6 ${state.status === "success" ? "bg-sage-soft text-sage-ink" : "bg-coral-soft text-coral-ink"}`}
              role={state.status === "error" ? "alert" : "status"}
            >
              {state.message}
            </p>
          ) : null}
          {otherErrors.map(([key, value]) => (
            <p key={key} className="text-sm text-danger" role="alert">
              {value}
            </p>
          ))}
          <button
            type="submit"
            disabled={pending}
            className="inline-flex h-11 items-center justify-center rounded-control bg-sage-ink px-5 text-sm font-semibold text-white shadow-[0_6px_16px_rgba(4,120,87,0.35)] transition-colors hover:brightness-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sage-ink disabled:cursor-not-allowed disabled:opacity-60"
          >
            {pending ? text.savingFigures : text.saveFigures}
          </button>
        </form>
      </details>
    </>
  );
}

function RentaResult({
  overview,
  locale,
}: {
  overview: NonNullable<ReturnType<typeof annualIrpfOverview>>;
  locale: ReturnType<typeof uiLocale>;
}) {
  const text = taxesText[locale].renta;
  const message = translateMessage(overview.ok ? "" : overview.message, locale);
  if (!overview.ok) {
    return (
      <div className="mt-5">
        <p className="text-sm leading-6 text-ink" role="status">
          {message}
        </p>
        {overview.reason === "no-community" ? (
          <p className="mt-3 text-sm">
            <Link
              href="/settings/tax-situation"
              className="font-semibold text-navy underline decoration-line underline-offset-4"
            >
              {text.setSituation}
            </Link>
          </p>
        ) : null}
      </div>
    );
  }

  const estimate = overview.estimate;
  const rows: [string, number][] = [
    [text.net, estimate.activity.netMinor],
    [text.base, estimate.baseMinor],
    [text.allowance, estimate.allowanceMinor],
    [text.stateQuota, estimate.quota.stateMinor],
    [text.communityQuota, estimate.quota.communityMinor],
  ];
  if (estimate.savingsBaseMinor > 0) {
    rows.push(
      [text.savingsBaseLine, estimate.savingsBaseMinor],
      [text.savingsQuotaLine, estimate.savingsQuota.totalMinor],
    );
  }
  if (estimate.credits.totalMinor > 0) {
    rows.push([
      rentaExtraText[locale].creditsLine,
      -estimate.credits.totalMinor,
    ]);
  }
  if (estimate.employmentDeductionMinor > 0) {
    rows.push([
      rentaExtraText[locale].employmentDeductionLine,
      -estimate.employmentDeductionMinor,
    ]);
  }
  return (
    <div className="mt-5">
      <p className="text-sm font-semibold text-navy">
        {estimate.refund ? text.toRecover : text.toPay}
      </p>
      <p
        className={`mt-1 text-4xl font-semibold tabular-nums tracking-tight ${estimate.refund ? "text-sage-ink" : "text-navy"}`}
      >
        {/* The balance is negative when it is a refund; the label already says which way it goes. */}
        {formatMoney(
          Math.abs(estimate.balanceMinor),
          estimate.currency,
          locale,
        )}
      </p>
      <dl className="mt-5 divide-y divide-line text-sm">
        {rows.map(([label, minor]) => (
          <div
            key={label}
            className="flex items-baseline justify-between gap-4 py-2"
          >
            <dt className="text-ink">{label}</dt>
            <dd className="font-semibold tabular-nums text-navy">
              {formatMoney(minor, estimate.currency, locale)}
            </dd>
          </div>
        ))}
      </dl>
      <details className="mt-4">
        <summary className="cursor-pointer text-sm font-semibold text-navy">
          {text.assumptions}
        </summary>
        <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-6 text-muted">
          {estimate.assumptions.map((line) => (
            <li key={line}>{translateLine(line, locale)}</li>
          ))}
        </ul>
      </details>
    </div>
  );
}

/** Each NEVIO figure and where it goes in Renta Web, by menu path. */
function RentaWebGuide({
  locale,
  rows,
}: {
  locale: UiLocale;
  rows: GuideRow[];
}) {
  const t = rentaWebGuideText[locale];
  return (
    <details className="group mt-4 rounded-control border border-line">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-4 rounded-control px-4 py-3 hover:bg-brand-soft/40 [&::-webkit-details-marker]:hidden">
        <span className="text-sm font-semibold text-navy">{t.title}</span>
        <ChevronDown
          aria-hidden="true"
          className="h-5 w-5 shrink-0 text-muted transition-transform group-open:rotate-180"
        />
      </summary>
      <div className="border-t border-line px-4 py-4">
        <p className="text-sm leading-6 text-muted">{t.intro}</p>
        <ol className="mt-3 space-y-3">
          {rows.map((row) => (
            <li key={row.id} className="rounded-control bg-paper p-3 text-sm">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <p className="font-semibold text-navy">
                  {t.rows[row.id].where}
                </p>
                <span
                  className={`rounded-pill px-2 py-0.5 text-xs font-semibold ${row.prefilled ? "bg-sage-soft text-sage-ink" : "bg-coral-soft text-coral-ink"}`}
                >
                  {row.prefilled ? t.prefilled : t.type}
                </span>
              </div>
              <p className="mt-1 leading-6 text-ink">{t.rows[row.id].what}</p>
              {row.amountMinor !== null ? (
                <p className="mt-1 font-semibold tabular-nums text-navy">
                  NEVIO: {formatMoney(row.amountMinor, "EUR", locale)}
                </p>
              ) : null}
            </li>
          ))}
        </ol>
      </div>
    </details>
  );
}

/** Two individual returns against one joint return, once the spouse's figures are entered. */
function JointNote({
  locale,
  comparison,
}: {
  locale: UiLocale;
  comparison: JointComparison;
}) {
  const t = rentaExtraText[locale].joint;
  const money = (minor: number) => formatMoney(minor, "EUR", locale);
  return (
    <div
      className={`mt-5 rounded-control border p-4 ${comparison.better === "joint" ? "border-[#16a34a]/40 bg-[#16a34a]/10" : "border-line bg-paper"}`}
    >
      <h3 className="text-base font-semibold text-navy">{t.title}</h3>
      <dl className="mt-2 space-y-1 text-sm">
        <div className="flex justify-between gap-3">
          <dt>{t.individual}</dt>
          <dd className="font-semibold tabular-nums">
            {money(comparison.individualMinor)}
          </dd>
        </div>
        <div className="flex justify-between gap-3">
          <dt>{t.jointLabel}</dt>
          <dd className="font-semibold tabular-nums">
            {money(comparison.jointMinor)}
          </dd>
        </div>
      </dl>
      <p className="mt-2 text-sm font-semibold text-navy">
        {comparison.better === "joint"
          ? t.better(money(comparison.jointSavingMinor))
          : comparison.better === "individual"
            ? t.worse(money(-comparison.jointSavingMinor))
            : t.same}
      </p>
      <p className="mt-1 text-xs leading-5 text-muted">{t.note}</p>
    </div>
  );
}

/** Shown once the person has a salary and an activity: why the return tends to end with tax to pay, and what to do. */
function MultiActivityNote({
  locale,
  demo,
}: {
  locale: UiLocale;
  demo: boolean;
}) {
  const t = multiActivityText[locale];
  return (
    <div className="mt-5 rounded-control border border-coral/40 bg-coral-soft/40 p-4">
      <h3 className="text-base font-semibold text-navy">{t.title}</h3>
      <ul className="mt-2 list-disc space-y-1 pl-5 text-sm leading-6 text-ink">
        {t.points.map((point) => (
          <li key={point}>{point}</li>
        ))}
      </ul>
      <p className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm font-medium">
        <Link
          href={demo ? "/demo/seguridad-social" : "/social-security"}
          className="text-sage-ink underline underline-offset-2"
        >
          {t.socialSecurity}
        </Link>
        <Link
          href="/guias/pluriactividad-autonomo-y-asalariado"
          className="text-sage-ink underline underline-offset-2"
        >
          {t.guide}
        </Link>
      </p>
    </div>
  );
}

/** How the annual return is filed with what NEVIO prepares: the record books go into Renta Web. */
function RentaFilingSteps({
  locale,
  demo,
}: {
  locale: UiLocale;
  demo: boolean;
}) {
  const t = rentaFilingText[locale];
  return (
    <details className="group mt-4 rounded-control border border-line">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-4 rounded-control px-4 py-3 hover:bg-brand-soft/40 [&::-webkit-details-marker]:hidden">
        <span className="text-sm font-semibold text-navy">{t.title}</span>
        <ChevronDown aria-hidden="true" className="h-5 w-5 shrink-0 text-muted transition-transform group-open:rotate-180" />
      </summary>
      <div className="border-t border-line px-4 py-4">
      <ol className="list-decimal space-y-1 pl-5 text-sm leading-6 text-ink">
        {t.steps.map((step) => (
          <li key={step}>{step}</li>
        ))}
      </ol>
      <p className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm font-medium">
        <a
          href="#libros-registro"
          className="text-sage-ink underline underline-offset-2"
        >
          {t.books}
        </a>
        <Link
          href={demo ? "/demo/ahorros" : "/savings"}
          className="text-sage-ink underline underline-offset-2"
        >
          {t.savings}
        </Link>
        <Link
          href="/guias/renta-autonomo-con-nevio"
          className="text-sage-ink underline underline-offset-2"
        >
          {t.guide}
        </Link>
      </p>
      </div>
    </details>
  );
}
