"use client";

import { useState } from "react";
import { beckhamReasons, beckhamVerdict, type BeckhamReason } from "@/features/guides/beckham/check";
import { formatDate } from "@/lib/i18n/format";

const reasonLabels: Record<BeckhamReason, string> = {
  employee: "A job with a Spanish employer, or a posting by a foreign employer",
  "remote-employee": "Working remotely from Spain as an employee of a foreign company",
  director: "Becoming a director of a company",
  enisa: "An innovative business with a favourable ENISA report",
  startups: "Highly qualified services to start-ups, or R&D work above 40% of my income",
  freelance: "My own freelance activity as autónomo (consulting, design, development...)",
};

/** The two-minute check at the top of the Beckham Law article. Nothing leaves the browser. */
export function BeckhamCheck() {
  const [residentBefore, setResidentBefore] = useState<boolean | null>(null);
  const [reason, setReason] = useState<BeckhamReason | "">("");
  const [startDate, setStartDate] = useState("");
  const ready = residentBefore !== null && reason !== "";
  // Only read after an answer, in the browser: the page itself never depends on today's date.
  const verdict = ready ? beckhamVerdict({ residentBefore, reason, startDate, today: new Date().toISOString().slice(0, 10) }) : null;
  const choice = "flex items-start gap-2 text-sm leading-6 text-ink";

  return (
    <section className="rounded-card border border-line bg-surface p-5 shadow-card" aria-labelledby="beckham-check">
      <h2 id="beckham-check" className="text-lg font-semibold text-navy">
        Check in two minutes: could the regime apply to you?
      </h2>
      <fieldset className="mt-4">
        <legend className="text-sm font-semibold text-navy">1. Were you tax resident in Spain in any of the five years before you moved?</legend>
        <div className="mt-2 flex gap-6">
          <label className={choice}>
            <input type="radio" name="resident" checked={residentBefore === true} onChange={() => setResidentBefore(true)} className="mt-1" /> Yes
          </label>
          <label className={choice}>
            <input type="radio" name="resident" checked={residentBefore === false} onChange={() => setResidentBefore(false)} className="mt-1" /> No
          </label>
        </div>
      </fieldset>
      <fieldset className="mt-4">
        <legend className="text-sm font-semibold text-navy">2. Why did you move, or why will you?</legend>
        <div className="mt-2 space-y-2">
          {beckhamReasons.map((item) => (
            <label key={item} className={choice}>
              <input type="radio" name="reason" checked={reason === item} onChange={() => setReason(item)} className="mt-1" /> {reasonLabels[item]}
            </label>
          ))}
        </div>
      </fieldset>
      <label className="mt-4 block text-sm font-semibold text-navy" htmlFor="beckham-start">
        3. Start date of your activity in your Spanish Social Security registration <span className="font-normal text-muted">(if you know it)</span>
      </label>
      <input
        id="beckham-start"
        type="date"
        value={startDate}
        onChange={(event) => setStartDate(event.target.value)}
        className="mt-2 rounded-control border border-line bg-surface px-3 py-2 text-sm text-ink"
      />

      {verdict ? (
        <div className="mt-5 rounded-card bg-brand-soft/50 p-4 text-sm leading-6 text-ink" role="status">
          {verdict.kind === "no" ? (
            <p>
              <strong className="text-navy">Most likely not.</strong>{" "}
              {verdict.why === "resident"
                ? "The regime is only for people who were not tax resident in Spain in the five years before the move."
                : "An ordinary freelance activity is not one of the reasons the law accepts. You stay on the normal regime: NEVIO estimates your quarterly returns and what to set aside."}
            </p>
          ) : (
            <>
              <p>
                <strong className="text-navy">Possibly.</strong> Your reason is on the law&apos;s list. Each route needs its own documents: check your case with a tax adviser before you file Modelo 149.
              </p>
              {verdict.deadline ? (
                <p className="mt-2">
                  {verdict.late ? (
                    <>
                      <strong className="text-danger">The deadline has passed:</strong> it was {formatDate(verdict.deadline, "en")}, six months after your start date, and it cannot be extended.
                    </>
                  ) : (
                    <>
                      <strong className="text-navy">Your deadline for Modelo 149:</strong> {formatDate(verdict.deadline, "en")}, six months after your start date. It cannot be extended.
                    </>
                  )}
                </p>
              ) : (
                <p className="mt-2">Add your start date to see your deadline: six months, and it cannot be extended.</p>
              )}
            </>
          )}
        </div>
      ) : null}
      <p className="mt-3 text-xs text-muted">Your answers stay in your browser. This check reads the law&apos;s list of reasons; it is not tax advice.</p>
    </section>
  );
}
