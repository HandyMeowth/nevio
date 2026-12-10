"use client";

import { useActionState, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Field, describedBy } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { GestorCard } from "@/features/gestor/components/GestorCard";
import { saveProfessionalAction, saveProfileAction } from "@/features/onboarding/services/actions";
import type { AccountSnapshot } from "@/features/profile/account";
import {
  countryOptions,
  currencyOptions,
  languageOptions,
  registrationStatuses,
  timezoneOptions,
} from "@/features/profile/options";
import { uiLocale } from "@/lib/i18n/locale";
import { translateState } from "@/lib/i18n/messages";
import { currencyLabel, timezoneLabel } from "@/lib/i18n/names";
import { modulesNoteOnTaxes } from "@/features/taxes/regime-view";
import { onboardingText } from "@/lib/i18n/onboarding";
import { settingsText } from "@/lib/i18n/settings";

const idle = { status: "idle" as const, message: "", fieldErrors: {} as Record<string, string> };

function ActionMessage({ status, message }: { status: "idle" | "error" | "success"; message: string }) {
  if (!message) {
    return null;
  }
  const tone = status === "success" ? "bg-sage-soft text-sage-ink" : "bg-coral-soft text-coral-ink";
  return (
    <p className={`rounded-control px-3 py-3 text-sm leading-6 ${tone}`} role={status === "error" ? "alert" : "status"}>
      {message}
    </p>
  );
}

export function ProfileSettingsForm({ snapshot, email, locale }: { snapshot: AccountSnapshot; email: string; locale: string }) {
  const language = uiLocale(locale);
  const t = settingsText[language].profile;
  const o = onboardingText[language];
  const [rawState, action, pending] = useActionState(saveProfileAction, idle);
  const state = useMemo(() => translateState(rawState, uiLocale(locale)), [rawState, locale]);
  const profile = snapshot.profile;
  return (
    <form action={action} className="space-y-5" noValidate>
      <ActionMessage status={state.status} message={state.message} />
      <p className="text-sm leading-6 text-muted">
        {t.email(email || t.emailMissing)}
      </p>
      <Field id="displayName" label={t.name} error={state.fieldErrors.displayName}>
        <Input id="displayName" name="displayName" defaultValue={profile.displayName} autoComplete="name" required aria-invalid={Boolean(state.fieldErrors.displayName)} />
      </Field>
      <Field id="preferredLanguage" label={o.welcome.language} hint={o.welcome.languageHint} error={state.fieldErrors.preferredLanguage}>
        <Select id="preferredLanguage" name="preferredLanguage" defaultValue={profile.preferredLanguage} aria-invalid={Boolean(state.fieldErrors.preferredLanguage)} aria-describedby={describedBy("preferredLanguage", o.welcome.languageHint, state.fieldErrors.preferredLanguage)}>
          {languageOptions.map((language) => (
            <option key={language.code} value={language.code}>{language.name}</option>
          ))}
        </Select>
      </Field>
      <Field id="countryOfResidence" label={o.place.country} error={state.fieldErrors.countryOfResidence}>
        <Select id="countryOfResidence" name="countryOfResidence" defaultValue={profile.countryOfResidence} aria-invalid={Boolean(state.fieldErrors.countryOfResidence)}>
          {countryOptions.map((country) => (
            <option key={country.code} value={country.code}>{o.country(country.code)}</option>
          ))}
        </Select>
      </Field>
      <Field id="taxJurisdiction" label={o.place.jurisdiction} hint={t.jurisdictionHint} error={state.fieldErrors.taxJurisdiction}>
        <Select id="taxJurisdiction" name="taxJurisdiction" defaultValue={profile.taxJurisdiction} aria-invalid={Boolean(state.fieldErrors.taxJurisdiction)}>
          {countryOptions.map((country) => (
            <option key={country.code} value={country.code}>{o.country(country.code)}</option>
          ))}
        </Select>
      </Field>
      <Field id="currency" label={o.place.currency} error={state.fieldErrors.currency}>
        <Select id="currency" name="currency" defaultValue={profile.currency} aria-invalid={Boolean(state.fieldErrors.currency)}>
          {currencyOptions.map((currency) => (
            <option key={currency.code} value={currency.code}>{currencyLabel(currency.code, language)}</option>
          ))}
        </Select>
      </Field>
      <Field id="timezone" label={o.place.timezone} error={state.fieldErrors.timezone}>
        <Select id="timezone" name="timezone" defaultValue={profile.timezone} aria-invalid={Boolean(state.fieldErrors.timezone)}>
          {timezoneOptions.map((timezone) => (
            <option key={timezone.id} value={timezone.id}>{timezoneLabel(timezone.id, language)}</option>
          ))}
        </Select>
      </Field>
      <Button type="submit" disabled={pending}>{pending ? t.saving : t.save}</Button>
    </form>
  );
}

export function ProfessionalSettingsForm({ snapshot, locale }: { snapshot: AccountSnapshot; locale: string }) {
  const language = uiLocale(locale);
  const t = settingsText[language].professional;
  const saving = settingsText[language].profile.saving;
  const o = onboardingText[language];
  const [rawState, action, pending] = useActionState(saveProfessionalAction, idle);
  const state = useMemo(() => translateState(rawState, uiLocale(locale)), [rawState, locale]);
  const [salaried, setSalaried] = useState(Boolean(snapshot.employment));
  const [selfEmployed, setSelfEmployed] = useState(Boolean(snapshot.business));
  const [configureLater, setConfigureLater] = useState(!snapshot.employment && !snapshot.business);
  const [employerName, setEmployerName] = useState(snapshot.employment?.employerName ?? "");
  const [startDate, setStartDate] = useState(snapshot.employment?.startDate ?? "");
  const [income, setIncome] = useState(snapshot.employment?.grossAnnualIncome ?? "");
  const [employmentCurrency, setEmploymentCurrency] = useState(snapshot.employment?.currency ?? "");
  const [businessName, setBusinessName] = useState(snapshot.business?.businessName ?? "");
  const [description, setDescription] = useState(snapshot.business?.activityDescription ?? "");
  const [registrationStatus, setRegistrationStatus] = useState(snapshot.business?.registrationStatus ?? "");
  const [registrationStartDate, setRegistrationStartDate] = useState(snapshot.business?.registrationStartDate ?? "");
  const [vatRegistered, setVatRegistered] = useState(
    snapshot.business ? (snapshot.business.vatRegistered === true ? "yes" : snapshot.business.vatRegistered === false ? "no" : "unknown") : "",
  );
  const [taxRegime, setTaxRegime] = useState(snapshot.business?.taxRegime ?? "");
  const [vatRegime, setVatRegime] = useState(snapshot.business?.vatRegime ?? "");
  const [businessCurrency, setBusinessCurrency] = useState(snapshot.business?.currency ?? "");

  const payload = {
    salaried,
    selfEmployed,
    configureLater,
    employment: salaried
      ? { employerName, startDate, grossAnnualIncome: income, currency: employmentCurrency }
      : null,
    business: selfEmployed
      ? {
          businessName,
          activityDescription: description,
          registrationStatus,
          registrationStartDate,
          vatRegistered,
          taxRegime,
          vatRegime,
          currency: businessCurrency,
        }
      : null,
  };

  return (
    <form action={action} className="space-y-6" noValidate>
      <input type="hidden" name="payload" value={JSON.stringify(payload)} />
      <ActionMessage status={state.status} message={state.message} />
      <p className="text-sm leading-6 text-muted">
        {t.stored(snapshot.profile.taxJurisdiction)}
      </p>
      <fieldset className="space-y-3">
        <legend className="text-sm font-semibold text-navy">{t.situation}</legend>
        <label className="flex gap-3 text-sm text-ink" htmlFor="salaried">
          <input id="salaried" type="checkbox" className="mt-1 h-4 w-4 accent-brand-action" checked={salaried} onChange={(event) => setSalaried(event.target.checked)} />
          {o.situation.salaried}
        </label>
        <label className="flex gap-3 text-sm text-ink" htmlFor="selfEmployed">
          <input id="selfEmployed" type="checkbox" className="mt-1 h-4 w-4 accent-brand-action" checked={selfEmployed} onChange={(event) => setSelfEmployed(event.target.checked)} />
          {o.situation.selfEmployed}
        </label>
        <label className="flex gap-3 text-sm text-muted" htmlFor="businessOwner">
          <input id="businessOwner" type="checkbox" className="mt-1 h-4 w-4" disabled />
          {t.ownerLater}
        </label>
        <label className="flex gap-3 text-sm text-ink" htmlFor="configureLater">
          <input id="configureLater" type="checkbox" className="mt-1 h-4 w-4 accent-brand-action" checked={configureLater} onChange={(event) => setConfigureLater(event.target.checked)} />
          {o.situation.configureLater}
        </label>
        {state.fieldErrors.configureLater ? <p className="text-sm text-danger" role="alert">{state.fieldErrors.configureLater}</p> : null}
      </fieldset>

      {salaried ? (
        <fieldset className="space-y-5">
          <legend className="text-2xl font-semibold text-navy">{o.employment.title}</legend>
          <Field id="employerName" label={o.employment.employer} hint={o.optional} error={state.fieldErrors["employment.employerName"]}>
            <Input id="employerName" value={employerName} onChange={(event) => setEmployerName(event.target.value)} />
          </Field>
          <Field id="startDate" label={o.employment.startDate} hint={o.optionalDate} error={state.fieldErrors["employment.startDate"]}>
            <Input id="startDate" value={startDate} inputMode="numeric" onChange={(event) => setStartDate(event.target.value)} />
          </Field>
          <Field id="income" label={o.employment.income} hint={t.incomeHint} error={state.fieldErrors["employment.grossAnnualIncome"]}>
            <Input id="income" value={income} inputMode="decimal" onChange={(event) => setIncome(event.target.value)} />
          </Field>
          <Field id="employmentCurrency" label={o.employment.incomeCurrency} error={state.fieldErrors["employment.currency"]}>
            <Select id="employmentCurrency" value={employmentCurrency} aria-invalid={Boolean(state.fieldErrors["employment.currency"])} onChange={(event) => setEmploymentCurrency(event.target.value)}>
              <option value="">{o.place.selectCurrency}</option>
              {currencyOptions.map((currency) => (
                <option key={currency.code} value={currency.code}>{currencyLabel(currency.code, language)}</option>
              ))}
            </Select>
          </Field>
        </fieldset>
      ) : null}

      {selfEmployed ? (
        <fieldset className="space-y-5">
          <legend className="text-2xl font-semibold text-navy">{o.business.title}</legend>
          <Field id="activityDescription" label={o.business.activity} error={state.fieldErrors["business.activityDescription"]}>
            <Textarea id="activityDescription" value={description} onChange={(event) => setDescription(event.target.value)} />
          </Field>
          <Field id="businessName" label={o.business.name} hint={o.optional} error={state.fieldErrors["business.businessName"]}>
            <Input id="businessName" value={businessName} onChange={(event) => setBusinessName(event.target.value)} />
          </Field>
          <Field id="registrationStatus" label={o.business.status} error={state.fieldErrors["business.registrationStatus"]}>
            <Select id="registrationStatus" value={registrationStatus} onChange={(event) => setRegistrationStatus(event.target.value)}>
              <option value="">{o.business.selectStatus}</option>
              {registrationStatuses.map((status) => (
                <option key={status.value} value={status.value}>{o.registration(status.value)}</option>
              ))}
            </Select>
          </Field>
          <Field id="registrationStartDate" label={o.business.startDate} hint={o.optionalDate} error={state.fieldErrors["business.registrationStartDate"]}>
            <Input id="registrationStartDate" value={registrationStartDate} onChange={(event) => setRegistrationStartDate(event.target.value)} />
          </Field>
          <Field id="vatRegistered" label={o.business.vat} error={state.fieldErrors["business.vatRegistered"]}>
            <Select id="vatRegistered" value={vatRegistered} onChange={(event) => setVatRegistered(event.target.value)}>
              <option value="">{o.business.selectAnswer}</option>
              <option value="yes">{o.yes}</option>
              <option value="no">{o.no}</option>
              <option value="unknown">{o.notSure}</option>
            </Select>
          </Field>
          <Field id="taxRegime" label={o.business.taxRegime} hint={o.business.taxRegimeHint} error={state.fieldErrors["business.taxRegime"]}>
            <Select id="taxRegime" value={taxRegime} aria-invalid={Boolean(state.fieldErrors["business.taxRegime"])} onChange={(event) => setTaxRegime(event.target.value)}>
              <option value="">{o.business.selectAnswer}</option>
              <option value="direct">{o.business.taxRegimeDirect}</option>
              <option value="modules">{o.business.taxRegimeModules}</option>
              <option value="unknown">{o.notSure}</option>
            </Select>
          </Field>
          {taxRegime === "modules" ? <p className="text-sm leading-6 text-ink">{modulesNoteOnTaxes(o.business.taxRegimeModulesNote, false)}</p> : null}
          {taxRegime === "unknown" ? <p className="text-sm leading-6 text-muted">{o.business.taxRegimeUnknownNote}</p> : null}
          <Field id="vatRegime" label={o.business.vatRegime} hint={o.business.vatRegimeHint} error={state.fieldErrors["business.vatRegime"]}>
            <Select id="vatRegime" value={vatRegime} aria-invalid={Boolean(state.fieldErrors["business.vatRegime"])} onChange={(event) => setVatRegime(event.target.value)}>
              <option value="">{o.business.selectAnswer}</option>
              <option value="general">{o.business.vatRegimeGeneral}</option>
              <option value="recargo_equivalencia">{o.business.vatRegimeRecargo}</option>
              <option value="simplificado">{o.business.vatRegimeSimplificado}</option>
              <option value="agricultura">{o.business.vatRegimeAgricultura}</option>
              <option value="other">{o.business.vatRegimeOther}</option>
              <option value="unknown">{o.business.vatRegimeUnknown}</option>
            </Select>
          </Field>
          {vatRegime === "recargo_equivalencia" ? <p className="text-sm leading-6 text-ink">{o.business.vatRegimeRecargoNote}</p> : null}
          {vatRegime === "simplificado" ? <p className="text-sm leading-6 text-ink">{o.business.vatRegimeSimplificadoNote}</p> : null}
          {vatRegime === "agricultura" ? <p className="text-sm leading-6 text-ink">{o.business.vatRegimeAgriculturaNote}</p> : null}
          {vatRegime === "other" ? <p className="text-sm leading-6 text-ink">{o.business.vatRegimeOtherNote}</p> : null}
          {vatRegime === "unknown" ? <p className="text-sm leading-6 text-muted">{o.business.vatRegimeCaution}</p> : null}
          {taxRegime === "modules" || vatRegime === "recargo_equivalencia" || vatRegime === "simplificado" || vatRegime === "agricultura" || vatRegime === "other" ? (
            <GestorCard locale={language} modules={taxRegime === "modules"} />
          ) : null}
          <Field id="businessCurrency" label={o.business.currency} error={state.fieldErrors["business.currency"]}>
            <Select id="businessCurrency" value={businessCurrency} onChange={(event) => setBusinessCurrency(event.target.value)}>
              <option value="">{o.place.selectCurrency}</option>
              {currencyOptions.map((currency) => (
                <option key={currency.code} value={currency.code}>{currencyLabel(currency.code, language)}</option>
              ))}
            </Select>
          </Field>
        </fieldset>
      ) : null}

      <Button type="submit" disabled={pending}>{pending ? saving : t.save}</Button>
    </form>
  );
}
