# Tax engine

Three estimates exist, all for 2026: Modelo 303 for any quarter (`features/taxes/modelo303.ts`), Modelo 130 for the fourth quarter, and a RETA contribution range. None is stored. Modelo 303 and the figures proposed for Modelo 130 read the business movements the user marked. Both models can be downloaded as a file in the AEAT import format (`features/taxes/aeat`). Three rules are stated and not applied to any figure: the VAT deduction checks, the reduced contribution for new registrations, and the refund for people who are also employees. The yearly return card adds up the year's activity figures and computes no tax. Modelo 100, Modelo 390, other Modelo 130 quarters and the 2027 tables are not calculated. The public list of rules is `features/taxes/rules/catalog.ts`, shown on `/reglas`.

## What exists

`features/taxes/rules/` is a versioned registry. A rule has an identifier, jurisdiction `ES`, subject, version, `validFrom`, `validTo` or null, a typed value, sources (title, publisher, URL, consultation date), assumptions, and a status: draft, reviewed, active, or superseded. An optional `pendingLegalBasis` can record a reason and a re-check date.

The registry returns the single rule of a subject that covers a date. It refuses two rules of the same subject whose periods overlap. Draft rules are stored and are not returned as applicable.

Spain filing windows for Modelo 130 and Modelo 303 are registered with status reviewed. They are not active. Each quarter opens on day 1 and closes on day 20 of April, July, and October. The fourth quarter opens on 1 January and closes on 30 January of the next year. Saturday and Sunday move that closing day to the next working day. Public holidays are not handled. That assumption is written on the rule.

`features/taxes/calendar.ts` turns those windows into dates. Fiscal year 2026 is marked `official-calendar` because the Agencia Tributaria 2026 taxpayer calendar was consulted on 2026-12-02, including the fourth-quarter date of 1 February 2027. Every other fiscal year is marked `computed`. Dates are calendar days (`YYYY-MM-DD`) with no time zone.

The page `/calendar` lists upcoming dates when the tax jurisdiction is Spain. It does not decide whether the person must file, and it files nothing.

## Modelo 130, fourth quarter of 2026

`features/taxes/modelo130.ts` estimates section I for fiscal year 2026, quarter 4 only. Any other quarter is refused. Amounts are integer cents. A percentage is rounded to the cent, half up. The result kind is always `estimate`.

Inputs are cumulative from 1 January to 31 December 2026: taxable gross income, deductible expenses excluding the flat item, whether the simplified modality applies, withholdings, box 07 of quarters 1 to 3 (a signed amount, or not filed), unused negative results from earlier quarters, and the previous year's net activity income or no activity.

Boxes 01 to 07 and 12 to 19 follow the Modelo 130 instructions consulted on 2026-12-02. Boxes 11, 16, and 18 are zero. The flat item is a percentage of the positive difference between income and deductible expenses, then capped, and only in the simplified modality. It is included in box 02.

The 2026 payment-on-account percentage is 20%, reviewed. A 2027 percentage (19% when turnover in the last return filed was under 250,000 EUR, otherwise 20%) is stored as draft with a pending legal basis and is not used. The low-income reduction is 100, 75, 50, or 25 EUR. No activity in the previous year is zero. The simplified flat item is 5% capped at 2,000 EUR for 2025 (superseded) and 10% capped at 3,000 EUR for 2026 (reviewed, pending legal basis). There is no 2027 flat-item rule. The pending basis is Real Decreto-ley 43/2026, to re-check on 2026-12-28.

The page `/taxes` shows this estimate when the tax jurisdiction is Spain. It files nothing.

## RETA contribution range, 2026

`features/social-security/reta.ts` estimates the monthly RETA contribution range for calendar year 2026 only. Any other year is refused with the message that the 2027 contribution tables are not published yet. Amounts are integer cents. A percentage and a division by 12 are rounded to the cent, half up. The result kind is always `estimate`.

Inputs are the expected annual net result of the activities, the annual social contributions already included in the expenses, and whether the person is a company partner.

The income for the bracket is that net result plus the contributions, minus a generic-expense deduction of 7%, or 3% for a stated company partner. The 90-day registration condition for the 3% is not checked. A zero or negative sum has no deduction. The yearly figure is divided by 12. The matching 2026 bracket supplies the minimum and maximum contribution base. Each monthly contribution is that base times the sum of the five 2026 rates, rounded to the cent, half up. The five rates are stored separately. Their total is calculated.

The 15 brackets and the rates are reviewed, valid from 2026-01-01 to 2026-12-31. There is no 2027 rule. The person chooses a base inside the range. This estimate shows the minimum and the maximum, not a chosen payment. Seguridad Social regularizes after the year from the real income. Reductions such as the cuota reducida are not applied. The reduced flat rate for new self-employed workers is not shown.

The page `/social-security` shows this estimate when the tax jurisdiction is Spain. It registers nothing and pays nothing.

A RETA result exposes the monthly contribution range (minimum and maximum) in place of a single amount, because the base is chosen inside the bracket. It also exposes currency, period, jurisdiction, calculation date, each income step, the rules used (identifier, version, status, pending legal basis), inputs, assumptions, missing information, source references, and kind `estimate`.

## Rule

Calculations are deterministic code with tests. The copilot may explain a result, ask for missing facts, or call a calculation tool. It must not invent or change the calculation.

Historical results keep the rule version that produced them. This estimate is not stored, so nothing is kept.

## A result must expose

Amount, currency, period, jurisdiction, calculation date, every box, the rules used (identifier, version, status, pending legal basis), inputs, assumptions, missing information, source references, and kind `estimate`.

## Jurisdiction boundary

A Spain pack can grow from the first real use case. Do not build a large adapter framework before that use case exists. RETA stays a Spain calculation in `features/social-security`. Do not put RETA or pluriactividad on a universal European model.

## Official sources

Agencia Tributaria, Seguridad Social, and the BOE are the official publishers (decision D8). A rule is not marked reviewed until the source, consultation date, and tests are recorded. Reviewed is not active. The Modelo 130 estimate and the RETA 2026 range use reviewed rules and do not mark any rule active. Adviser and software sites are not rule sources.
