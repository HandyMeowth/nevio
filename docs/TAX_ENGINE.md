# Tax engine

One estimate exists: Modelo 130 for the fourth quarter of 2026. It is not stored. It does not read bank data. There is no migration. Modelo 100, Modelo 390, any other Modelo 130 quarter, annual IRPF, IVA, and social-security contributions are not calculated.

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

## Rule

Calculations are deterministic code with tests. The copilot may explain a result, ask for missing facts, or call a calculation tool. It must not invent or change the calculation.

Historical results keep the rule version that produced them. This estimate is not stored, so nothing is kept.

## A result must expose

Amount, currency, period, jurisdiction, calculation date, every box, the rules used (identifier, version, status, pending legal basis), inputs, assumptions, missing information, source references, and kind `estimate`.

## Jurisdiction boundary

A Spain pack can grow from the first real use case. Do not build a large adapter framework before that use case exists. Do not put RETA or pluriactividad on a universal European model.

## Official sources

Agencia Tributaria, Seguridad Social, and the BOE are the official publishers (decision D8). A rule is not marked reviewed until the source, consultation date, and tests are recorded. Reviewed is not active. The Modelo 130 estimate uses reviewed rules and does not mark any rule active. Adviser and software sites are not rule sources.
