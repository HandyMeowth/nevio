"use client";

import { parseHandoff, rentaHandoffKey } from "@/features/calculators/renta-handoff";
import { useEffect, useState, useSyncExternalStore } from "react";
import { useActionState } from "react";
import Link from "next/link";
import { Mascot } from "@/components/brand/Mascot";
import { Button, buttonClassName } from "@/components/ui/button";
import { Field, describedBy } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { GestorCard } from "@/features/gestor/components/GestorCard";
import { completeOnboardingAction } from "@/features/onboarding/services/actions";
import { draftToPayload, errorsForStep, resumeDraft, stepsFor, type OnboardingDraft } from "@/features/onboarding/flow";
import {
  countryOptions,
  currencyOptions,
  languageName,
  languageOptions,
  registrationStatuses,
  timezoneOptions,
} from "@/features/profile/options";
import { issueMap, onboardingSchema } from "@/features/profile/schema";
import { uiLocale } from "@/lib/i18n/locale";
import { translateErrors, translateMessage } from "@/lib/i18n/messages";
import { currencyLabel, timezoneLabel } from "@/lib/i18n/names";
import { modulesNoteOnTaxes } from "@/features/taxes/regime-view";
import { onboardingText } from "@/lib/i18n/onboarding";

// The draft is kept per account. A shared key would show one person's answers
// to the next person who signs in from the same browser tab.
const storageKeyPrefix = "nevio.onboarding.draft.v2";

function storageKeyFor(userId: string) {
  return `${storageKeyPrefix}.${userId}`;
}

const idle = { status: "idle" as const, message: "", fieldErrors: {} as Record<string, string> };

function subscribeToDraft(onStoreChange: () => void) {
  window.addEventListener("storage", onStoreChange);
  return () => window.removeEventListener("storage", onStoreChange);
}

function readStoredDraft(storageKey: string) {
  try {
    return sessionStorage.getItem(storageKey);
  } catch {
    return null;
  }
}

function readCalculatorRaw(): string | null {
  try {
    return window.localStorage.getItem(rentaHandoffKey);
  } catch {
    return null;
  }
}

function resumeStored(raw: string | null, displayName: string, language: string, calculator: string | null) {
  if (!raw) {
    // Coming from the public Renta calculator: an employee, with the salary already typed.
    const handoff = parseHandoff(calculator, Date.now());
    const draft = resumeDraft(null, displayName, language);
    if (handoff) {
      draft.salaried = true;
      draft.selfEmployed = false;
      draft.grossAnnualIncome = (handoff.grossMinor / 100).toFixed(2);
    }
    return draft;
  }
  try {
    return resumeDraft(JSON.parse(raw) as unknown, displayName, language);
  } catch {
    return resumeDraft(null, displayName, language);
  }
}

function Choice({
  id,
  label,
  detail,
  checked,
  disabled,
  badge,
  onChange,
}: {
  id: string;
  label: string;
  detail: string;
  checked: boolean;
  disabled?: boolean;
  badge?: string;
  onChange?: (checked: boolean) => void;
}) {
  return (
    <label htmlFor={id} className={`flex min-w-0 gap-3 rounded-card border border-line bg-surface p-4 ${disabled ? "opacity-70" : ""}`}>
      <input
        id={id}
        type="checkbox"
        className="mt-1 h-4 w-4 shrink-0 accent-brand-action"
        checked={checked}
        disabled={disabled}
        onChange={(event) => onChange?.(event.target.checked)}
      />
      <span className="min-w-0">
        <span className="flex flex-wrap items-center gap-2 text-sm font-semibold text-navy">
          {label}
          {badge ? <span className="rounded-pill bg-cream px-2 py-0.5 text-xs font-semibold text-muted">{badge}</span> : null}
        </span>
        <span className="mt-1 block text-sm leading-6 text-muted">{detail}</span>
      </span>
    </label>
  );
}

export function OnboardingWizard({
  userId,
  initialDisplayName,
  initialLocale,
}: {
  userId: string;
  initialDisplayName: string;
  /** Used until a language is chosen in the first step. */
  initialLocale: string;
}) {
  const storageKey = storageKeyFor(userId);
  const storedRaw = useSyncExternalStore(subscribeToDraft, () => readStoredDraft(storageKey), () => null);
  const [override, setOverride] = useState<OnboardingDraft | null>(null);
  const [stepIndex, setStepIndex] = useState(0);
  const [rawErrors, setErrors] = useState<Record<string, string>>({});
  const [state, action, pending] = useActionState(completeOnboardingAction, idle);
  const [seenAction, setSeenAction] = useState(state);
  const calculatorRaw = useSyncExternalStore(subscribeToDraft, readCalculatorRaw, () => null);
  const baseDraft = resumeStored(storedRaw, initialDisplayName, initialLocale, calculatorRaw);
  const draft = override ?? baseDraft;
  const steps = stepsFor(draft);
  const step = steps[Math.min(stepIndex, steps.length - 1)] ?? "welcome";
  // The wizard follows the language picked in its first step as soon as it is picked.
  const language = uiLocale(draft.preferredLanguage || initialLocale);
  const t = onboardingText[language];
  const errors = translateErrors(rawErrors, language);

  if (state !== seenAction) {
    setSeenAction(state);
    if (state.status === "error" && Object.keys(state.fieldErrors).length > 0) {
      setErrors(state.fieldErrors);
      const match = steps.find((item) => Object.keys(errorsForStep(item, draft, state.fieldErrors)).length > 0);
      if (match) {
        setStepIndex(steps.indexOf(match));
      }
    }
  }

  useEffect(() => {
    if (!override) {
      return;
    }
    sessionStorage.setItem(storageKey, JSON.stringify(override));
  }, [override, storageKey]);

  function update<K extends keyof OnboardingDraft>(key: K, value: OnboardingDraft[K]) {
    setOverride((current) => ({ ...(current ?? baseDraft), [key]: value }));
  }

  function validateCurrent() {
    const parsed = onboardingSchema.safeParse(draftToPayload(draft));
    if (parsed.success) {
      setErrors({});
      return true;
    }
    const fieldErrors = issueMap(parsed.error);
    const relevant = errorsForStep(step, draft, fieldErrors);
    if (Object.keys(relevant).length > 0) {
      setErrors(relevant);
      return false;
    }
    setErrors({});
    return true;
  }

  const progress = t.step(steps.indexOf(step) + 1, steps.length);

  return (
    <form action={action} className="min-w-0" noValidate>
      <input type="hidden" name="payload" value={JSON.stringify(draftToPayload(draft))} />
      <p className="text-sm font-semibold text-brand-action">{progress}</p>
      <div className="mt-3 h-1 overflow-hidden rounded-pill bg-line" aria-hidden="true">
        <div className="h-full bg-brand-action" style={{ width: `${(steps.indexOf(step) + 1) * (100 / steps.length)}%` }} />
      </div>

      <div className="mt-8">
        {step === "welcome" ? (
          <section className="space-y-6">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
              <Mascot pose="helper" size={112} />
              <div className="min-w-0">
                <h1 className="text-4xl font-semibold tracking-tight text-navy">{t.welcome.title}</h1>
                <p className="mt-3 text-lg leading-8 text-muted">
                  {t.welcome.lede}
                </p>
              </div>
            </div>
            <Field id="displayName" label={t.welcome.name} error={errors.displayName}>
              <Input id="displayName" value={draft.displayName} autoComplete="name" aria-invalid={Boolean(errors.displayName)} onChange={(event) => update("displayName", event.target.value)} />
            </Field>
            <Field id="preferredLanguage" label={t.welcome.language} hint={t.welcome.languageHint} error={errors.preferredLanguage}>
              <Select id="preferredLanguage" value={draft.preferredLanguage} aria-invalid={Boolean(errors.preferredLanguage)} aria-describedby={describedBy("preferredLanguage", t.welcome.languageHint, errors.preferredLanguage)} onChange={(event) => update("preferredLanguage", event.target.value)}>
                <option value="">{t.welcome.selectLanguage}</option>
                {languageOptions.map((language) => (
                  <option key={language.code} value={language.code}>
                    {language.name}
                  </option>
                ))}
              </Select>
            </Field>
            <label className="flex gap-3 text-sm leading-6 text-ink" htmlFor="acknowledged">
              <input id="acknowledged" type="checkbox" className="mt-1 h-4 w-4 shrink-0 accent-brand-action" checked={draft.acknowledged} onChange={(event) => update("acknowledged", event.target.checked)} />
              <span>{t.welcome.acknowledge}</span>
            </label>
            {errors.acknowledged ? <p className="text-sm text-danger" role="alert">{errors.acknowledged}</p> : null}
          </section>
        ) : null}

        {step === "place" ? (
          <section className="space-y-6">
            <header>
              <h1 className="text-4xl font-semibold tracking-tight text-navy">{t.place.title}</h1>
              <p className="mt-3 text-lg leading-8 text-muted">{t.place.lede}</p>
            </header>
            <Field id="countryOfResidence" label={t.place.country} error={errors.countryOfResidence}>
              <Select id="countryOfResidence" value={draft.countryOfResidence} aria-invalid={Boolean(errors.countryOfResidence)} onChange={(event) => update("countryOfResidence", event.target.value)}>
                <option value="">{t.place.selectCountry}</option>
                {countryOptions.map((country) => (
                  <option key={country.code} value={country.code}>{t.country(country.code)}</option>
                ))}
              </Select>
            </Field>
            <Field id="taxJurisdiction" label={t.place.jurisdiction} hint={t.place.jurisdictionHint} error={errors.taxJurisdiction}>
              <Select id="taxJurisdiction" value={draft.taxJurisdiction} aria-invalid={Boolean(errors.taxJurisdiction)} aria-describedby={describedBy("taxJurisdiction", t.place.jurisdictionHint, errors.taxJurisdiction)} onChange={(event) => update("taxJurisdiction", event.target.value)}>
                <option value="">{t.place.selectJurisdiction}</option>
                {countryOptions.map((country) => (
                  <option key={country.code} value={country.code}>{t.country(country.code)}</option>
                ))}
              </Select>
            </Field>
            <Field id="currency" label={t.place.currency} error={errors.currency}>
              <Select id="currency" value={draft.currency} aria-invalid={Boolean(errors.currency)} onChange={(event) => update("currency", event.target.value)}>
                <option value="">{t.place.selectCurrency}</option>
                {currencyOptions.map((currency) => (
                  <option key={currency.code} value={currency.code}>{currencyLabel(currency.code, language)}</option>
                ))}
              </Select>
            </Field>
            <Field id="timezone" label={t.place.timezone} error={errors.timezone}>
              <Select id="timezone" value={draft.timezone} aria-invalid={Boolean(errors.timezone)} onChange={(event) => update("timezone", event.target.value)}>
                <option value="">{t.place.selectTimezone}</option>
                {timezoneOptions.map((timezone) => (
                  <option key={timezone.id} value={timezone.id}>{timezoneLabel(timezone.id, language)}</option>
                ))}
              </Select>
            </Field>
          </section>
        ) : null}

        {step === "situation" ? (
          <section className="space-y-4">
            <header>
              <h1 className="text-4xl font-semibold tracking-tight text-navy">{t.situation.title}</h1>
              <p className="mt-3 text-lg leading-8 text-muted">{t.situation.lede}</p>
            </header>
            <Choice id="salaried" label={t.situation.salaried} detail={t.situation.salariedDetail} checked={draft.salaried} onChange={(checked) => update("salaried", checked)} />
            <Choice id="selfEmployed" label={t.situation.selfEmployed} detail={t.situation.selfEmployedDetail} checked={draft.selfEmployed} onChange={(checked) => update("selfEmployed", checked)} />
            <Choice id="businessOwner" label={t.situation.owner} detail={t.situation.ownerDetail} checked={false} disabled badge={t.later} />
            <Choice id="configureLater" label={t.situation.configureLater} detail={t.situation.configureLaterDetail} checked={draft.configureLater} onChange={(checked) => update("configureLater", checked)} />
            {errors.configureLater ? <p className="text-sm text-danger" role="alert">{errors.configureLater}</p> : null}
          </section>
        ) : null}

        {step === "employment" ? (
          <section className="space-y-6">
            <header>
              <h1 className="text-4xl font-semibold tracking-tight text-navy">{t.employment.title}</h1>
              <p className="mt-3 text-lg leading-8 text-muted">{t.employment.lede}</p>
            </header>
            <Field id="employerName" label={t.employment.employer} hint={t.optional} error={errors["employment.employerName"]}>
              <Input id="employerName" value={draft.employerName} onChange={(event) => update("employerName", event.target.value)} />
            </Field>
            <Field id="employmentStartDate" label={t.employment.startDate} hint={t.optionalDate} error={errors["employment.startDate"]}>
              <Input id="employmentStartDate" value={draft.employmentStartDate} inputMode="numeric" placeholder="YYYY-MM-DD" aria-invalid={Boolean(errors["employment.startDate"])} onChange={(event) => update("employmentStartDate", event.target.value)} />
            </Field>
            <Field id="grossAnnualIncome" label={t.employment.income} hint={t.employment.incomeHint} error={errors["employment.grossAnnualIncome"]}>
              <Input id="grossAnnualIncome" value={draft.grossAnnualIncome} inputMode="decimal" aria-invalid={Boolean(errors["employment.grossAnnualIncome"])} onChange={(event) => update("grossAnnualIncome", event.target.value)} />
            </Field>
            <Field id="employmentCurrency" label={t.employment.incomeCurrency} error={errors["employment.currency"]}>
              <Select id="employmentCurrency" value={draft.employmentCurrency} aria-invalid={Boolean(errors["employment.currency"])} onChange={(event) => update("employmentCurrency", event.target.value)}>
                <option value="">{t.place.selectCurrency}</option>
                {currencyOptions.map((currency) => (
                  <option key={currency.code} value={currency.code}>{currencyLabel(currency.code, language)}</option>
                ))}
              </Select>
            </Field>
          </section>
        ) : null}

        {step === "business" ? (
          <section className="space-y-6">
            <header>
              <h1 className="text-4xl font-semibold tracking-tight text-navy">{t.business.title}</h1>
              <p className="mt-3 text-lg leading-8 text-muted">{t.business.lede}</p>
            </header>
            <Field id="activityDescription" label={t.business.activity} error={errors["business.activityDescription"]}>
              <Textarea id="activityDescription" value={draft.activityDescription} aria-invalid={Boolean(errors["business.activityDescription"])} onChange={(event) => update("activityDescription", event.target.value)} />
            </Field>
            <Field id="businessName" label={t.business.name} hint={t.optional} error={errors["business.businessName"]}>
              <Input id="businessName" value={draft.businessName} onChange={(event) => update("businessName", event.target.value)} />
            </Field>
            <Field id="registrationStatus" label={t.business.status} hint={t.business.statusHint} error={errors["business.registrationStatus"]}>
              <Select id="registrationStatus" value={draft.registrationStatus} aria-invalid={Boolean(errors["business.registrationStatus"])} onChange={(event) => update("registrationStatus", event.target.value)}>
                <option value="">{t.business.selectStatus}</option>
                {registrationStatuses.map((status) => (
                  <option key={status.value} value={status.value}>{t.registration(status.value)}</option>
                ))}
              </Select>
            </Field>
            <Field id="registrationStartDate" label={t.business.startDate} hint={`${t.business.startDateHint} ${t.optionalDate}`} error={errors["business.registrationStartDate"]}>
              <Input id="registrationStartDate" value={draft.registrationStartDate} inputMode="numeric" placeholder="YYYY-MM-DD" onChange={(event) => update("registrationStartDate", event.target.value)} />
            </Field>
            <Field id="vatRegistered" label={t.business.vat} hint={t.business.vatHint} error={errors["business.vatRegistered"]}>
              <Select id="vatRegistered" value={draft.vatRegistered} aria-invalid={Boolean(errors["business.vatRegistered"])} onChange={(event) => update("vatRegistered", event.target.value)}>
                <option value="">{t.business.selectAnswer}</option>
                <option value="yes">{t.yes}</option>
                <option value="no">{t.no}</option>
                <option value="unknown">{t.notSure}</option>
              </Select>
            </Field>
            <Field id="taxRegime" label={t.business.taxRegime} hint={t.business.taxRegimeHint} error={errors["business.taxRegime"]}>
              <Select id="taxRegime" value={draft.taxRegime} aria-invalid={Boolean(errors["business.taxRegime"])} onChange={(event) => update("taxRegime", event.target.value)}>
                <option value="">{t.business.selectAnswer}</option>
                <option value="direct">{t.business.taxRegimeDirect}</option>
                <option value="modules">{t.business.taxRegimeModules}</option>
                <option value="unknown">{t.notSure}</option>
              </Select>
            </Field>
            {draft.taxRegime === "modules" ? <p className="text-sm leading-6 text-ink">{modulesNoteOnTaxes(t.business.taxRegimeModulesNote, false)}</p> : null}
            {draft.taxRegime === "unknown" ? <p className="text-sm leading-6 text-muted">{t.business.taxRegimeUnknownNote}</p> : null}
            <Field id="vatRegime" label={t.business.vatRegime} hint={t.business.vatRegimeHint} error={errors["business.vatRegime"]}>
              <Select id="vatRegime" value={draft.vatRegime} aria-invalid={Boolean(errors["business.vatRegime"])} onChange={(event) => update("vatRegime", event.target.value)}>
                <option value="">{t.business.selectAnswer}</option>
                <option value="general">{t.business.vatRegimeGeneral}</option>
                <option value="recargo_equivalencia">{t.business.vatRegimeRecargo}</option>
                <option value="simplificado">{t.business.vatRegimeSimplificado}</option>
                <option value="agricultura">{t.business.vatRegimeAgricultura}</option>
                <option value="other">{t.business.vatRegimeOther}</option>
                <option value="unknown">{t.business.vatRegimeUnknown}</option>
              </Select>
            </Field>
            {draft.vatRegime === "recargo_equivalencia" ? <p className="text-sm leading-6 text-ink">{t.business.vatRegimeRecargoNote}</p> : null}
            {draft.vatRegime === "simplificado" ? <p className="text-sm leading-6 text-ink">{t.business.vatRegimeSimplificadoNote}</p> : null}
            {draft.vatRegime === "agricultura" ? <p className="text-sm leading-6 text-ink">{t.business.vatRegimeAgriculturaNote}</p> : null}
            {draft.vatRegime === "other" ? <p className="text-sm leading-6 text-ink">{t.business.vatRegimeOtherNote}</p> : null}
            {draft.vatRegime === "unknown" ? <p className="text-sm leading-6 text-muted">{t.business.vatRegimeCaution}</p> : null}
            {draft.taxRegime === "modules" || draft.vatRegime === "recargo_equivalencia" || draft.vatRegime === "simplificado" || draft.vatRegime === "agricultura" || draft.vatRegime === "other" ? (
              <GestorCard locale={language} modules={draft.taxRegime === "modules"} />
            ) : null}
            <Field id="businessCurrency" label={t.business.currency} error={errors["business.currency"]}>
              <Select id="businessCurrency" value={draft.businessCurrency} aria-invalid={Boolean(errors["business.currency"])} onChange={(event) => update("businessCurrency", event.target.value)}>
                <option value="">{t.place.selectCurrency}</option>
                {currencyOptions.map((currency) => (
                  <option key={currency.code} value={currency.code}>{currencyLabel(currency.code, language)}</option>
                ))}
              </Select>
            </Field>
          </section>
        ) : null}

        {step === "review" ? (
          <section className="space-y-6">
            <header>
              <h1 className="text-4xl font-semibold tracking-tight text-navy">{t.review.title}</h1>
              <p className="mt-3 text-lg leading-8 text-muted">{t.review.lede}</p>
            </header>
            <dl className="divide-y divide-line rounded-card border border-line bg-surface">
              <ReviewRow editLabel={t.review.edit} label={t.review.name} value={draft.displayName || t.notSet} onEdit={() => setStepIndex(steps.indexOf("welcome"))} />
              <ReviewRow editLabel={t.review.edit} label={t.review.language} value={languageName(draft.preferredLanguage)} onEdit={() => setStepIndex(steps.indexOf("welcome"))} />
              <ReviewRow editLabel={t.review.edit} label={t.review.country} value={t.country(draft.countryOfResidence)} onEdit={() => setStepIndex(steps.indexOf("place"))} />
              <ReviewRow editLabel={t.review.edit} label={t.review.jurisdiction} value={t.country(draft.taxJurisdiction)} onEdit={() => setStepIndex(steps.indexOf("place"))} />
              <ReviewRow editLabel={t.review.edit} label={t.review.currency} value={currencyLabel(draft.currency, language)} onEdit={() => setStepIndex(steps.indexOf("place"))} />
              <ReviewRow editLabel={t.review.edit} label={t.review.timezone} value={timezoneLabel(draft.timezone, language)} onEdit={() => setStepIndex(steps.indexOf("place"))} />
              <ReviewRow editLabel={t.review.edit} label={t.review.salaried} value={draft.salaried ? t.yes : t.no} onEdit={() => setStepIndex(steps.indexOf("situation"))} />
              <ReviewRow editLabel={t.review.edit} label={t.review.selfEmployed} value={draft.selfEmployed ? t.yes : t.no} onEdit={() => setStepIndex(steps.indexOf("situation"))} />
              {draft.salaried ? (
                <ReviewRow editLabel={t.review.edit} label={t.review.income} value={draft.grossAnnualIncome ? `${draft.grossAnnualIncome} ${draft.employmentCurrency}` : t.notProvided} onEdit={() => setStepIndex(steps.indexOf("employment"))} />
              ) : null}
              {draft.selfEmployed ? (
                <ReviewRow editLabel={t.review.edit} label={t.review.activity} value={draft.activityDescription || t.notSet} onEdit={() => setStepIndex(steps.indexOf("business"))} />
              ) : null}
              {draft.selfEmployed ? (
                <ReviewRow editLabel={t.review.edit} label={t.review.registration} value={t.registration(draft.registrationStatus)} onEdit={() => setStepIndex(steps.indexOf("business"))} />
              ) : null}
            </dl>
            <label className="flex gap-3 text-sm leading-6 text-ink" htmlFor="confirmed">
              <input id="confirmed" type="checkbox" className="mt-1 h-4 w-4 shrink-0 accent-brand-action" checked={draft.confirmed} onChange={(event) => update("confirmed", event.target.checked)} />
              <span>{t.review.confirm}</span>
            </label>
            {errors.confirmed ? <p className="text-sm text-danger" role="alert">{errors.confirmed}</p> : null}
            {state.message ? <p className="rounded-control bg-coral-soft px-3 py-3 text-sm leading-6 text-coral-ink" role="alert">{translateMessage(state.message, language)}</p> : null}
          </section>
        ) : null}
      </div>

      <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
        {steps.indexOf(step) > 0 ? (
          <Button type="button" variant="secondary" onClick={() => setStepIndex((index) => Math.max(0, index - 1))}>
            {t.back}
          </Button>
        ) : (
          <Link href="/" className={buttonClassName("secondary")}>
            {t.cancel}
          </Link>
        )}
        {step === "review" ? (
          <Button
            key="save"
            type="submit"
            disabled={pending}
            onClick={(event) => {
              if (!validateCurrent()) {
                event.preventDefault();
              }
            }}
          >
            {pending ? t.saving : t.save}
          </Button>
        ) : (
          <Button key="continue" type="button" onClick={() => { if (validateCurrent()) setStepIndex((index) => index + 1); }}>
            {t.continue}
          </Button>
        )}
      </div>
    </form>
  );
}

function ReviewRow({ label, value, editLabel, onEdit }: { label: string; value: string; editLabel: string; onEdit: () => void }) {
  return (
    <div className="flex items-start justify-between gap-4 px-4 py-3">
      <div className="min-w-0">
        <dt className="text-sm font-semibold text-muted">{label}</dt>
        <dd className="mt-1 break-words text-sm text-navy">{value}</dd>
      </div>
      <button type="button" className="shrink-0 text-sm font-semibold text-navy underline decoration-line underline-offset-4" onClick={onEdit}>
        {editLabel}
      </button>
    </div>
  );
}
