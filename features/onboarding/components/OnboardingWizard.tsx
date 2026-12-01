"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { useActionState } from "react";
import Link from "next/link";
import { Mascot } from "@/components/brand/Mascot";
import { Button, buttonClassName } from "@/components/ui/button";
import { Field, describedBy } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { completeOnboardingAction } from "@/features/onboarding/services/actions";
import { draftToPayload, errorsForStep, resumeDraft, stepsFor, type OnboardingDraft } from "@/features/onboarding/flow";
import {
  countryName,
  countryOptions,
  currencyName,
  currencyOptions,
  languageName,
  languageOptions,
  registrationLabel,
  registrationStatuses,
  timezoneName,
  timezoneOptions,
} from "@/features/profile/options";
import { issueMap, onboardingSchema } from "@/features/profile/schema";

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

function resumeStored(raw: string | null, displayName: string) {
  if (!raw) {
    return resumeDraft(null, displayName);
  }
  try {
    return resumeDraft(JSON.parse(raw) as unknown, displayName);
  } catch {
    return resumeDraft(null, displayName);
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
        className="mt-1 h-4 w-4 shrink-0 accent-[#6A4DFF]"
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

export function OnboardingWizard({ userId, initialDisplayName }: { userId: string; initialDisplayName: string }) {
  const storageKey = storageKeyFor(userId);
  const storedRaw = useSyncExternalStore(subscribeToDraft, () => readStoredDraft(storageKey), () => null);
  const [override, setOverride] = useState<OnboardingDraft | null>(null);
  const [stepIndex, setStepIndex] = useState(0);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [state, action, pending] = useActionState(completeOnboardingAction, idle);
  const [seenAction, setSeenAction] = useState(state);
  const baseDraft = resumeStored(storedRaw, initialDisplayName);
  const draft = override ?? baseDraft;
  const steps = stepsFor(draft);
  const step = steps[Math.min(stepIndex, steps.length - 1)] ?? "welcome";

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

  const progress = `${steps.indexOf(step) + 1} of ${steps.length}`;

  return (
    <form action={action} className="min-w-0" noValidate>
      <input type="hidden" name="payload" value={JSON.stringify(draftToPayload(draft))} />
      <p className="text-sm font-semibold text-brand-action">Step {progress}</p>
      <div className="mt-3 h-1 overflow-hidden rounded-pill bg-line" aria-hidden="true">
        <div className="h-full bg-brand-action" style={{ width: `${(steps.indexOf(step) + 1) * (100 / steps.length)}%` }} />
      </div>

      <div className="mt-8">
        {step === "welcome" ? (
          <section className="space-y-6">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
              <Mascot pose="helper" size={112} />
              <div className="min-w-0">
                <h1 className="text-4xl font-semibold tracking-tight text-navy">Welcome to NEVIO</h1>
                <p className="mt-3 text-lg leading-8 text-muted">
                  NEVIO keeps your work situation, income context, and later your records in one place. Estimates are not available yet. Nothing here is an official filing or professional advice.
                </p>
              </div>
            </div>
            <Field id="displayName" label="What should NEVIO call you?" error={errors.displayName}>
              <Input id="displayName" value={draft.displayName} autoComplete="name" aria-invalid={Boolean(errors.displayName)} onChange={(event) => update("displayName", event.target.value)} />
            </Field>
            <Field id="preferredLanguage" label="Language" hint="The public introduction stays in English." error={errors.preferredLanguage}>
              <Select id="preferredLanguage" value={draft.preferredLanguage} aria-invalid={Boolean(errors.preferredLanguage)} aria-describedby={describedBy("preferredLanguage", "The public introduction stays in English.", errors.preferredLanguage)} onChange={(event) => update("preferredLanguage", event.target.value)}>
                <option value="">Select a language</option>
                {languageOptions.map((language) => (
                  <option key={language.code} value={language.code}>
                    {language.name}
                  </option>
                ))}
              </Select>
            </Field>
            <label className="flex gap-3 text-sm leading-6 text-ink" htmlFor="acknowledged">
              <input id="acknowledged" type="checkbox" className="mt-1 h-4 w-4 shrink-0 accent-[#6A4DFF]" checked={draft.acknowledged} onChange={(event) => update("acknowledged", event.target.checked)} />
              <span>I understand that NEVIO does not file returns, pay authorities, or give professional advice.</span>
            </label>
            {errors.acknowledged ? <p className="text-sm text-danger" role="alert">{errors.acknowledged}</p> : null}
          </section>
        ) : null}

        {step === "place" ? (
          <section className="space-y-6">
            <header>
              <h1 className="text-4xl font-semibold tracking-tight text-navy">Country and jurisdiction</h1>
              <p className="mt-3 text-lg leading-8 text-muted">Choose these yourself. NEVIO does not infer tax residence from your IP address or browser language. Saving a country does not turn tax rules on.</p>
            </header>
            <Field id="countryOfResidence" label="Country of residence" error={errors.countryOfResidence}>
              <Select id="countryOfResidence" value={draft.countryOfResidence} aria-invalid={Boolean(errors.countryOfResidence)} onChange={(event) => update("countryOfResidence", event.target.value)}>
                <option value="">Select a country</option>
                {countryOptions.map((country) => (
                  <option key={country.code} value={country.code}>{country.name}</option>
                ))}
              </Select>
            </Field>
            <Field id="taxJurisdiction" label="Tax jurisdiction" hint="Spain is the first jurisdiction under research. No tax rule is active." error={errors.taxJurisdiction}>
              <Select id="taxJurisdiction" value={draft.taxJurisdiction} aria-invalid={Boolean(errors.taxJurisdiction)} aria-describedby={describedBy("taxJurisdiction", "Spain is the first jurisdiction under research. No tax rule is active.", errors.taxJurisdiction)} onChange={(event) => update("taxJurisdiction", event.target.value)}>
                <option value="">Select a tax jurisdiction</option>
                {countryOptions.map((country) => (
                  <option key={country.code} value={country.code}>{country.name}</option>
                ))}
              </Select>
            </Field>
            <Field id="currency" label="Currency" error={errors.currency}>
              <Select id="currency" value={draft.currency} aria-invalid={Boolean(errors.currency)} onChange={(event) => update("currency", event.target.value)}>
                <option value="">Select a currency</option>
                {currencyOptions.map((currency) => (
                  <option key={currency.code} value={currency.code}>{currency.name}</option>
                ))}
              </Select>
            </Field>
            <Field id="timezone" label="Time zone" error={errors.timezone}>
              <Select id="timezone" value={draft.timezone} aria-invalid={Boolean(errors.timezone)} onChange={(event) => update("timezone", event.target.value)}>
                <option value="">Select a time zone</option>
                {timezoneOptions.map((timezone) => (
                  <option key={timezone.id} value={timezone.id}>{timezone.name}</option>
                ))}
              </Select>
            </Field>
          </section>
        ) : null}

        {step === "situation" ? (
          <section className="space-y-4">
            <header>
              <h1 className="text-4xl font-semibold tracking-tight text-navy">Professional situation</h1>
              <p className="mt-3 text-lg leading-8 text-muted">You can be salaried, self-employed, or both. The first supported profile is a person in Spain who may have either or both. Other situations stay marked for later.</p>
            </header>
            <Choice id="salaried" label="Salaried employee" detail="You have an employer and a salary. Employer name and income stay optional." checked={draft.salaried} onChange={(checked) => update("salaried", checked)} />
            <Choice id="selfEmployed" label="Self-employed or freelancer" detail="You have an activity of your own. VAT and registration are asked separately, without assuming they match every autónomo." checked={draft.selfEmployed} onChange={(checked) => update("selfEmployed", checked)} />
            <Choice id="businessOwner" label="Business owner" detail="A distinct company profile is not available in this version." checked={false} disabled badge="Later" />
            <Choice id="configureLater" label="Configure the rest later" detail="Save the country and jurisdiction now, and leave employment or self-employment empty." checked={draft.configureLater} onChange={(checked) => update("configureLater", checked)} />
            {errors.configureLater ? <p className="text-sm text-danger" role="alert">{errors.configureLater}</p> : null}
          </section>
        ) : null}

        {step === "employment" ? (
          <section className="space-y-6">
            <header>
              <h1 className="text-4xl font-semibold tracking-tight text-navy">Employment</h1>
              <p className="mt-3 text-lg leading-8 text-muted">Employer and gross annual income are optional. This figure is what you enter. It is not a calculated income total.</p>
            </header>
            <Field id="employerName" label="Employer" hint="Optional" error={errors["employment.employerName"]}>
              <Input id="employerName" value={draft.employerName} onChange={(event) => update("employerName", event.target.value)} />
            </Field>
            <Field id="employmentStartDate" label="Start date" hint="Optional. Use YYYY-MM-DD." error={errors["employment.startDate"]}>
              <Input id="employmentStartDate" value={draft.employmentStartDate} inputMode="numeric" placeholder="YYYY-MM-DD" aria-invalid={Boolean(errors["employment.startDate"])} onChange={(event) => update("employmentStartDate", event.target.value)} />
            </Field>
            <Field id="grossAnnualIncome" label="Gross annual income" hint="Optional. Digits with up to 2 decimal places." error={errors["employment.grossAnnualIncome"]}>
              <Input id="grossAnnualIncome" value={draft.grossAnnualIncome} inputMode="decimal" aria-invalid={Boolean(errors["employment.grossAnnualIncome"])} onChange={(event) => update("grossAnnualIncome", event.target.value)} />
            </Field>
            <Field id="employmentCurrency" label="Income currency" error={errors["employment.currency"]}>
              <Select id="employmentCurrency" value={draft.employmentCurrency} aria-invalid={Boolean(errors["employment.currency"])} onChange={(event) => update("employmentCurrency", event.target.value)}>
                <option value="">Select a currency</option>
                {currencyOptions.map((currency) => (
                  <option key={currency.code} value={currency.code}>{currency.name}</option>
                ))}
              </Select>
            </Field>
          </section>
        ) : null}

        {step === "business" ? (
          <section className="space-y-6">
            <header>
              <h1 className="text-4xl font-semibold tracking-tight text-navy">Self-employment</h1>
              <p className="mt-3 text-lg leading-8 text-muted">Registration and VAT are separate facts. Not sure is a valid answer. NEVIO does not assume an obligation from either one.</p>
            </header>
            <Field id="activityDescription" label="Activity" error={errors["business.activityDescription"]}>
              <Textarea id="activityDescription" value={draft.activityDescription} aria-invalid={Boolean(errors["business.activityDescription"])} onChange={(event) => update("activityDescription", event.target.value)} />
            </Field>
            <Field id="businessName" label="Business name" hint="Optional" error={errors["business.businessName"]}>
              <Input id="businessName" value={draft.businessName} onChange={(event) => update("businessName", event.target.value)} />
            </Field>
            <Field id="registrationStatus" label="Registration status" error={errors["business.registrationStatus"]}>
              <Select id="registrationStatus" value={draft.registrationStatus} aria-invalid={Boolean(errors["business.registrationStatus"])} onChange={(event) => update("registrationStatus", event.target.value)}>
                <option value="">Select a status</option>
                {registrationStatuses.map((status) => (
                  <option key={status.value} value={status.value}>{status.label}</option>
                ))}
              </Select>
            </Field>
            <Field id="registrationStartDate" label="Registration start date" hint="Optional. Use YYYY-MM-DD." error={errors["business.registrationStartDate"]}>
              <Input id="registrationStartDate" value={draft.registrationStartDate} inputMode="numeric" placeholder="YYYY-MM-DD" onChange={(event) => update("registrationStartDate", event.target.value)} />
            </Field>
            <Field id="vatRegistered" label="VAT registered" error={errors["business.vatRegistered"]}>
              <Select id="vatRegistered" value={draft.vatRegistered} aria-invalid={Boolean(errors["business.vatRegistered"])} onChange={(event) => update("vatRegistered", event.target.value)}>
                <option value="">Select an answer</option>
                <option value="yes">Yes</option>
                <option value="no">No</option>
                <option value="unknown">Not sure</option>
              </Select>
            </Field>
            <Field id="businessCurrency" label="Activity currency" error={errors["business.currency"]}>
              <Select id="businessCurrency" value={draft.businessCurrency} aria-invalid={Boolean(errors["business.currency"])} onChange={(event) => update("businessCurrency", event.target.value)}>
                <option value="">Select a currency</option>
                {currencyOptions.map((currency) => (
                  <option key={currency.code} value={currency.code}>{currency.name}</option>
                ))}
              </Select>
            </Field>
          </section>
        ) : null}

        {step === "review" ? (
          <section className="space-y-6">
            <header>
              <h1 className="text-4xl font-semibold tracking-tight text-navy">Review</h1>
              <p className="mt-3 text-lg leading-8 text-muted">NEVIO stores this profile in your account so the dashboard and settings can show it. It is not sent to a tax authority. NEVIO does not file a return or pay anyone for you.</p>
            </header>
            <dl className="divide-y divide-line rounded-card border border-line bg-surface">
              <ReviewRow label="Name" value={draft.displayName || "Not set"} onEdit={() => setStepIndex(steps.indexOf("welcome"))} />
              <ReviewRow label="Language" value={languageName(draft.preferredLanguage)} onEdit={() => setStepIndex(steps.indexOf("welcome"))} />
              <ReviewRow label="Country" value={countryName(draft.countryOfResidence)} onEdit={() => setStepIndex(steps.indexOf("place"))} />
              <ReviewRow label="Tax jurisdiction" value={countryName(draft.taxJurisdiction)} onEdit={() => setStepIndex(steps.indexOf("place"))} />
              <ReviewRow label="Currency" value={currencyName(draft.currency)} onEdit={() => setStepIndex(steps.indexOf("place"))} />
              <ReviewRow label="Time zone" value={timezoneName(draft.timezone)} onEdit={() => setStepIndex(steps.indexOf("place"))} />
              <ReviewRow label="Salaried" value={draft.salaried ? "Yes" : "No"} onEdit={() => setStepIndex(steps.indexOf("situation"))} />
              <ReviewRow label="Self-employed" value={draft.selfEmployed ? "Yes" : "No"} onEdit={() => setStepIndex(steps.indexOf("situation"))} />
              {draft.salaried ? (
                <ReviewRow label="Gross annual income" value={draft.grossAnnualIncome ? `${draft.grossAnnualIncome} ${draft.employmentCurrency}` : "Not provided"} onEdit={() => setStepIndex(steps.indexOf("employment"))} />
              ) : null}
              {draft.selfEmployed ? (
                <ReviewRow label="Activity" value={draft.activityDescription || "Not set"} onEdit={() => setStepIndex(steps.indexOf("business"))} />
              ) : null}
              {draft.selfEmployed ? (
                <ReviewRow label="Registration" value={registrationLabel(draft.registrationStatus)} onEdit={() => setStepIndex(steps.indexOf("business"))} />
              ) : null}
            </dl>
            <label className="flex gap-3 text-sm leading-6 text-ink" htmlFor="confirmed">
              <input id="confirmed" type="checkbox" className="mt-1 h-4 w-4 shrink-0 accent-[#6A4DFF]" checked={draft.confirmed} onChange={(event) => update("confirmed", event.target.checked)} />
              <span>Save this profile. I can change it later in settings.</span>
            </label>
            {errors.confirmed ? <p className="text-sm text-danger" role="alert">{errors.confirmed}</p> : null}
            {state.message ? <p className="rounded-control bg-coral-soft px-3 py-3 text-sm leading-6 text-coral-ink" role="alert">{state.message}</p> : null}
          </section>
        ) : null}
      </div>

      <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
        {steps.indexOf(step) > 0 ? (
          <Button type="button" variant="secondary" onClick={() => setStepIndex((index) => Math.max(0, index - 1))}>
            Back
          </Button>
        ) : (
          <Link href="/" className={buttonClassName("secondary")}>
            Cancel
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
            {pending ? "Saving profile…" : "Save and open overview"}
          </Button>
        ) : (
          <Button key="continue" type="button" onClick={() => { if (validateCurrent()) setStepIndex((index) => index + 1); }}>
            Continue
          </Button>
        )}
      </div>
    </form>
  );
}

function ReviewRow({ label, value, onEdit }: { label: string; value: string; onEdit: () => void }) {
  return (
    <div className="flex items-start justify-between gap-4 px-4 py-3">
      <div className="min-w-0">
        <dt className="text-sm font-semibold text-muted">{label}</dt>
        <dd className="mt-1 break-words text-sm text-navy">{value}</dd>
      </div>
      <button type="button" className="shrink-0 text-sm font-semibold text-navy underline decoration-line underline-offset-4" onClick={onEdit}>
        Edit
      </button>
    </div>
  );
}
