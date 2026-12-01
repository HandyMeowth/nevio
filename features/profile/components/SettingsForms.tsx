"use client";

import { useActionState, useState } from "react";
import { Button } from "@/components/ui/button";
import { Field, describedBy } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { saveProfessionalAction, saveProfileAction } from "@/features/onboarding/services/actions";
import type { AccountSnapshot } from "@/features/profile/account";
import {
  countryOptions,
  currencyOptions,
  languageOptions,
  registrationStatuses,
  timezoneOptions,
} from "@/features/profile/options";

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

export function ProfileSettingsForm({ snapshot, email }: { snapshot: AccountSnapshot; email: string }) {
  const [state, action, pending] = useActionState(saveProfileAction, idle);
  const profile = snapshot.profile;
  return (
    <form action={action} className="space-y-5" noValidate>
      <ActionMessage status={state.status} message={state.message} />
      <p className="text-sm leading-6 text-muted">
        Sign-in email: <span className="break-all font-semibold text-navy">{email || "Not available"}</span>. Email changes are not available here.
      </p>
      <Field id="displayName" label="Name" error={state.fieldErrors.displayName}>
        <Input id="displayName" name="displayName" defaultValue={profile.displayName} autoComplete="name" required aria-invalid={Boolean(state.fieldErrors.displayName)} />
      </Field>
      <Field id="preferredLanguage" label="Language" hint="The public introduction stays in English." error={state.fieldErrors.preferredLanguage}>
        <Select id="preferredLanguage" name="preferredLanguage" defaultValue={profile.preferredLanguage} aria-invalid={Boolean(state.fieldErrors.preferredLanguage)} aria-describedby={describedBy("preferredLanguage", "The public introduction stays in English.", state.fieldErrors.preferredLanguage)}>
          {languageOptions.map((language) => (
            <option key={language.code} value={language.code}>{language.name}</option>
          ))}
        </Select>
      </Field>
      <Field id="countryOfResidence" label="Country of residence" error={state.fieldErrors.countryOfResidence}>
        <Select id="countryOfResidence" name="countryOfResidence" defaultValue={profile.countryOfResidence} aria-invalid={Boolean(state.fieldErrors.countryOfResidence)}>
          {countryOptions.map((country) => (
            <option key={country.code} value={country.code}>{country.name}</option>
          ))}
        </Select>
      </Field>
      <Field id="taxJurisdiction" label="Tax jurisdiction" hint="Changing this does not turn tax rules on." error={state.fieldErrors.taxJurisdiction}>
        <Select id="taxJurisdiction" name="taxJurisdiction" defaultValue={profile.taxJurisdiction} aria-invalid={Boolean(state.fieldErrors.taxJurisdiction)}>
          {countryOptions.map((country) => (
            <option key={country.code} value={country.code}>{country.name}</option>
          ))}
        </Select>
      </Field>
      <Field id="currency" label="Currency" error={state.fieldErrors.currency}>
        <Select id="currency" name="currency" defaultValue={profile.currency} aria-invalid={Boolean(state.fieldErrors.currency)}>
          {currencyOptions.map((currency) => (
            <option key={currency.code} value={currency.code}>{currency.name}</option>
          ))}
        </Select>
      </Field>
      <Field id="timezone" label="Time zone" error={state.fieldErrors.timezone}>
        <Select id="timezone" name="timezone" defaultValue={profile.timezone} aria-invalid={Boolean(state.fieldErrors.timezone)}>
          {timezoneOptions.map((timezone) => (
            <option key={timezone.id} value={timezone.id}>{timezone.name}</option>
          ))}
        </Select>
      </Field>
      <Button type="submit" disabled={pending}>{pending ? "Saving…" : "Save profile"}</Button>
    </form>
  );
}

export function ProfessionalSettingsForm({ snapshot }: { snapshot: AccountSnapshot }) {
  const [state, action, pending] = useActionState(saveProfessionalAction, idle);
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
          currency: businessCurrency,
        }
      : null,
  };

  return (
    <form action={action} className="space-y-6" noValidate>
      <input type="hidden" name="payload" value={JSON.stringify(payload)} />
      <ActionMessage status={state.status} message={state.message} />
      <p className="text-sm leading-6 text-muted">
        Self-employment is stored under the tax jurisdiction on your profile ({snapshot.profile.taxJurisdiction}). Business owner remains unavailable.
      </p>
      <fieldset className="space-y-3">
        <legend className="text-sm font-semibold text-navy">Situation</legend>
        <label className="flex gap-3 text-sm text-ink" htmlFor="salaried">
          <input id="salaried" type="checkbox" className="mt-1 h-4 w-4 accent-[#6A4DFF]" checked={salaried} onChange={(event) => setSalaried(event.target.checked)} />
          Salaried employee
        </label>
        <label className="flex gap-3 text-sm text-ink" htmlFor="selfEmployed">
          <input id="selfEmployed" type="checkbox" className="mt-1 h-4 w-4 accent-[#6A4DFF]" checked={selfEmployed} onChange={(event) => setSelfEmployed(event.target.checked)} />
          Self-employed or freelancer
        </label>
        <label className="flex gap-3 text-sm text-muted" htmlFor="businessOwner">
          <input id="businessOwner" type="checkbox" className="mt-1 h-4 w-4" disabled />
          Business owner · Later
        </label>
        <label className="flex gap-3 text-sm text-ink" htmlFor="configureLater">
          <input id="configureLater" type="checkbox" className="mt-1 h-4 w-4 accent-[#6A4DFF]" checked={configureLater} onChange={(event) => setConfigureLater(event.target.checked)} />
          Configure the rest later
        </label>
        {state.fieldErrors.configureLater ? <p className="text-sm text-danger" role="alert">{state.fieldErrors.configureLater}</p> : null}
      </fieldset>

      {salaried ? (
        <fieldset className="space-y-5">
          <legend className="text-2xl font-semibold text-navy">Employment</legend>
          <Field id="employerName" label="Employer" hint="Optional" error={state.fieldErrors["employment.employerName"]}>
            <Input id="employerName" value={employerName} onChange={(event) => setEmployerName(event.target.value)} />
          </Field>
          <Field id="startDate" label="Start date" hint="Optional. YYYY-MM-DD." error={state.fieldErrors["employment.startDate"]}>
            <Input id="startDate" value={startDate} inputMode="numeric" onChange={(event) => setStartDate(event.target.value)} />
          </Field>
          <Field id="income" label="Gross annual income" hint="Optional. This stays the amount you type." error={state.fieldErrors["employment.grossAnnualIncome"]}>
            <Input id="income" value={income} inputMode="decimal" onChange={(event) => setIncome(event.target.value)} />
          </Field>
          <Field id="employmentCurrency" label="Income currency" error={state.fieldErrors["employment.currency"]}>
            <Select id="employmentCurrency" value={employmentCurrency} aria-invalid={Boolean(state.fieldErrors["employment.currency"])} onChange={(event) => setEmploymentCurrency(event.target.value)}>
              <option value="">Select a currency</option>
              {currencyOptions.map((currency) => (
                <option key={currency.code} value={currency.code}>{currency.name}</option>
              ))}
            </Select>
          </Field>
        </fieldset>
      ) : null}

      {selfEmployed ? (
        <fieldset className="space-y-5">
          <legend className="text-2xl font-semibold text-navy">Self-employment</legend>
          <Field id="activityDescription" label="Activity" error={state.fieldErrors["business.activityDescription"]}>
            <Textarea id="activityDescription" value={description} onChange={(event) => setDescription(event.target.value)} />
          </Field>
          <Field id="businessName" label="Business name" hint="Optional" error={state.fieldErrors["business.businessName"]}>
            <Input id="businessName" value={businessName} onChange={(event) => setBusinessName(event.target.value)} />
          </Field>
          <Field id="registrationStatus" label="Registration status" error={state.fieldErrors["business.registrationStatus"]}>
            <Select id="registrationStatus" value={registrationStatus} onChange={(event) => setRegistrationStatus(event.target.value)}>
              <option value="">Select a status</option>
              {registrationStatuses.map((status) => (
                <option key={status.value} value={status.value}>{status.label}</option>
              ))}
            </Select>
          </Field>
          <Field id="registrationStartDate" label="Registration start date" hint="Optional. YYYY-MM-DD." error={state.fieldErrors["business.registrationStartDate"]}>
            <Input id="registrationStartDate" value={registrationStartDate} onChange={(event) => setRegistrationStartDate(event.target.value)} />
          </Field>
          <Field id="vatRegistered" label="VAT registered" error={state.fieldErrors["business.vatRegistered"]}>
            <Select id="vatRegistered" value={vatRegistered} onChange={(event) => setVatRegistered(event.target.value)}>
              <option value="">Select an answer</option>
              <option value="yes">Yes</option>
              <option value="no">No</option>
              <option value="unknown">Not sure</option>
            </Select>
          </Field>
          <Field id="businessCurrency" label="Activity currency" error={state.fieldErrors["business.currency"]}>
            <Select id="businessCurrency" value={businessCurrency} onChange={(event) => setBusinessCurrency(event.target.value)}>
              <option value="">Select a currency</option>
              {currencyOptions.map((currency) => (
                <option key={currency.code} value={currency.code}>{currency.name}</option>
              ))}
            </Select>
          </Field>
        </fieldset>
      ) : null}

      <Button type="submit" disabled={pending}>{pending ? "Saving…" : "Save professional details"}</Button>
    </form>
  );
}
