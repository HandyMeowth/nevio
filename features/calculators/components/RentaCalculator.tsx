"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { writeHandoff } from "@/features/calculators/renta-handoff";
import { buttonClassName } from "@/components/ui/button";
import { describedBy, Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { communities, type CommunityId } from "@/features/taxes/communities";
import { toMinor } from "@/features/taxes/components/helper-input";
import { salariedReturn } from "@/features/taxes/salaried-return";
import { formatMoney } from "@/lib/i18n/format";
import type { UiLocale } from "@/lib/i18n/locale";
import { rentaSalariedText } from "@/lib/i18n/renta-salaried";

/** The Renta of an employee, worked out in the browser as the visitor types. Nothing is sent anywhere. */
export function RentaCalculator({ locale }: { locale: UiLocale }) {
  const t = rentaSalariedText[locale];
  const [community, setCommunity] = useState<CommunityId>("MD");
  const [gross, setGross] = useState("");
  const [social, setSocial] = useState("");
  const [withheld, setWithheld] = useState("");
  const [several, setSeveral] = useState(false);
  const [second, setSecond] = useState("");
  const [birthYear, setBirthYear] = useState("");
  const [children, setChildren] = useState("0");
  const [underThree, setUnderThree] = useState("0");
  const [shared, setShared] = useState(true);
  const [regional, setRegional] = useState("");
  const [family, setFamily] = useState("");
  const [donations, setDonations] = useState("");
  const [married, setMarried] = useState(false);
  const [spouseGross, setSpouseGross] = useState("");
  const [spouseSocial, setSpouseSocial] = useState("");
  const [spouseWithheld, setSpouseWithheld] = useState("");

  const grossMinor = toMinor(gross);
  const result = useMemo(() => {
    if (grossMinor <= 0) {
      return null;
    }
    const year = Number(birthYear);
    return salariedReturn({
      community,
      grossMinor,
      socialMinor: toMinor(social),
      withheldMinor: toMinor(withheld),
      secondPayersMinor: several ? toMinor(second) : 0,
      birthYear: Number.isInteger(year) && year > 1900 && year <= 2026 ? year : null,
      children: Number(children) || 0,
      childrenUnderThree: Number(underThree) || 0,
      childrenShared: shared,
      credits: { regionalMinor: toMinor(regional), familyMinor: toMinor(family), donationsMinor: toMinor(donations) },
      spouse: married ? { grossMinor: toMinor(spouseGross), socialMinor: toMinor(spouseSocial), withheldMinor: toMinor(spouseWithheld) } : null,
    });
  }, [community, grossMinor, social, withheld, several, second, birthYear, children, underThree, shared, regional, family, donations, married, spouseGross, spouseSocial, spouseWithheld]);
  // Kept in this browser so the account opened next can reuse the figures.
  useEffect(() => {
    if (result) {
      writeHandoff({ grossMinor: result.employment.grossMinor, socialMinor: result.employment.socialMinor, withheldMinor: result.withheldMinor });
    }
  }, [result]);
  const money = (minor: number) => formatMoney(minor, "EUR", locale);
  const amountField = (id: string, label: string, hint: string, value: string, set: (value: string) => void) => (
    <Field id={id} label={label} hint={hint}>
      <Input id={id} inputMode="decimal" autoComplete="off" placeholder="0,00" value={value} onChange={(event) => set(event.target.value)} aria-describedby={describedBy(id, hint)} />
    </Field>
  );

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <Field id="community" label={t.community} hint={t.foral}>
            <Select id="community" value={community} onChange={(event) => setCommunity(event.target.value as CommunityId)} aria-describedby={describedBy("community", t.foral)}>
              {communities.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name}
                </option>
              ))}
            </Select>
          </Field>
        </div>
        <div className="sm:col-span-2">{amountField("gross", t.gross, t.grossHint, gross, setGross)}</div>
        {amountField("social", t.social, t.socialHint, social, setSocial)}
        {amountField("withheld", t.withheld, t.withheldHint, withheld, setWithheld)}
        <Field id="payers" label={t.payers}>
          <Select id="payers" value={several ? "several" : "one"} onChange={(event) => setSeveral(event.target.value === "several")}>
            <option value="one">{t.onePayer}</option>
            <option value="several">{t.severalPayers}</option>
          </Select>
        </Field>
        {several ? amountField("second", t.second, t.secondHint, second, setSecond) : <div className="hidden sm:block" />}
        <Field id="birth" label={t.birthYear}>
          <Input id="birth" inputMode="numeric" autoComplete="off" placeholder="1990" value={birthYear} onChange={(event) => setBirthYear(event.target.value.replace(/\D/g, "").slice(0, 4))} />
        </Field>
        <Field id="children" label={t.children} hint={t.childrenHint}>
          <Select id="children" value={children} onChange={(event) => setChildren(event.target.value)} aria-describedby={describedBy("children", t.childrenHint)}>
            {[0, 1, 2, 3, 4, 5, 6].map((count) => (
              <option key={count} value={count}>
                {count}
              </option>
            ))}
          </Select>
        </Field>
        {Number(children) > 0 ? (
          <>
            <Field id="under-three" label={t.underThree}>
              <Select id="under-three" value={underThree} onChange={(event) => setUnderThree(event.target.value)}>
                {Array.from({ length: Number(children) + 1 }, (_, count) => (
                  <option key={count} value={count}>
                    {count}
                  </option>
                ))}
              </Select>
            </Field>
            <label className="flex items-center gap-3 self-end pb-3 text-sm font-medium text-navy">
              <input type="checkbox" checked={shared} onChange={(event) => setShared(event.target.checked)} className="h-5 w-5 accent-[#16a34a]" />
              {t.shared}
            </label>
          </>
        ) : null}
      </div>

      <details className="group rounded-card border border-line bg-surface p-4">
        <summary className="cursor-pointer list-none font-semibold text-navy [&::-webkit-details-marker]:hidden">
          <span className="mr-2 inline-block transition-transform group-open:rotate-90">›</span>
          {t.more}
        </summary>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {amountField("regional", t.regional, t.regionalHint, regional, setRegional)}
          {amountField("family", t.family, t.familyHint, family, setFamily)}
          {amountField("donations", t.donations, t.donationsHint, donations, setDonations)}
          <label className="flex items-center gap-3 self-end pb-3 text-sm font-medium text-navy sm:col-span-2">
            <input type="checkbox" checked={married} onChange={(event) => setMarried(event.target.checked)} className="h-5 w-5 accent-[#16a34a]" />
            {t.married}
          </label>
          {married ? (
            <>
              <div className="sm:col-span-2">{amountField("spouse-gross", t.spouseGross, t.grossHint, spouseGross, setSpouseGross)}</div>
              {amountField("spouse-social", t.spouseSocial, t.socialHint, spouseSocial, setSpouseSocial)}
              {amountField("spouse-withheld", t.spouseWithheld, t.withheldHint, spouseWithheld, setSpouseWithheld)}
            </>
          ) : null}
        </div>
      </details>

      <section aria-live="polite" className="rounded-card border border-line bg-surface p-5 shadow-card">
        {result ? (
          <>
            <p className="text-sm font-semibold text-muted">{result.resultMinor < 0 ? t.refund : result.resultMinor > 0 ? t.pay : t.zero}</p>
            <p className={`mt-1 text-5xl font-semibold tracking-tight tabular-nums ${result.resultMinor < 0 ? "text-[#15803d]" : "text-navy"}`}>{money(Math.abs(result.resultMinor))}</p>
            <p className="mt-3 text-sm leading-6 text-ink">
              {result.mustFile
                ? t.obliged(money(result.limitMinor))
                : result.resultMinor < 0
                  ? t.notObligedRefund(money(result.limitMinor))
                  : t.notObliged(money(result.limitMinor))}
            </p>
            <dl className="mt-5 divide-y divide-line text-sm">
              {[
                [t.lines.gross, result.employment.grossMinor],
                [t.lines.social, -result.employment.socialMinor],
                [t.lines.flat, -result.employment.otherExpensesMinor],
                [t.lines.reduction, -result.employment.reductionMinor],
                [t.lines.base, result.baseMinor],
                [t.lines.quota, result.quotaMinor],
                ...(result.credits.totalMinor > 0 ? [[t.creditsLine, -result.credits.totalMinor] as const] : []),
                [t.lines.deduction, -result.deductionMinor],
                [t.lines.tax, result.taxMinor],
                [t.lines.withheld, -result.withheldMinor],
              ].map(([label, value]) => (
                <div key={label as string} className="flex justify-between gap-4 py-2">
                  <dt className="text-ink">{label}</dt>
                  <dd className="font-semibold tabular-nums text-navy">{money(value as number)}</dd>
                </div>
              ))}
            </dl>
            {result.joint ? (
              <div className="mt-5 rounded-control border border-line bg-brand-soft/40 p-4">
                <p className="font-semibold text-navy">{t.jointTitle}</p>
                <p className="mt-1 text-sm leading-6 text-ink">
                  {t.jointLine(
                    t.outcome(result.joint.individualResultMinor, money(Math.abs(result.joint.individualResultMinor))),
                    t.outcome(result.joint.jointResultMinor, money(Math.abs(result.joint.jointResultMinor))),
                  )}
                </p>
                <p className="mt-1 text-sm font-semibold text-[#15803d]">
                  {result.joint.better === "joint" ? t.jointBetter : result.joint.better === "individual" ? t.individualBetter : t.sameBoth}
                </p>
                {result.joint.deductionLeftOut ? <p className="mt-1 text-xs leading-5 text-muted">{t.jointNote}</p> : null}
              </div>
            ) : null}
          </>
        ) : (
          <p className="text-sm text-muted">{t.empty}</p>
        )}
      </section>

      {result ? (
        <section className="rounded-card border border-line bg-brand-soft/50 p-5">
          <h2 className="text-lg font-bold text-navy">{t.ctaTitle}</h2>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-ink">{t.ctaBody}</p>
          <Link href="/sign-up" className={buttonClassName("primary", "mt-4 bg-[#16a34a]! text-white! hover:bg-[#15803d]!")}>
            {t.ctaButton}
          </Link>
          <p className="mt-4 text-sm leading-6 text-ink">
            {t.selfEmployed}{" "}
            <Link href="/guias/pluriactividad-autonomo-y-asalariado" className="font-semibold text-brand-action underline decoration-line underline-offset-4">
              {t.selfEmployedLink}
            </Link>
          </p>
        </section>
      ) : null}
    </div>
  );
}
