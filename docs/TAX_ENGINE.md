# Tax engine

No tax calculation is implemented. No amount is produced. Modelo 100, Modelo 390, IRPF amounts, IVA amounts, and social-security contributions are not rules in this repository.

## What exists

`features/taxes/rules/` is a versioned registry. A rule has an identifier, jurisdiction `ES`, subject, version, `validFrom`, `validTo` or null, a typed value, sources (title, publisher, URL, consultation date), assumptions, and a status: draft, reviewed, active, or superseded. An optional `pendingLegalBasis` can record a reason and a re-check date.

The registry returns the single rule of a subject that covers a date. It refuses two rules of the same subject whose periods overlap. Draft rules are stored and are not returned as applicable.

Spain filing windows for Modelo 130 and Modelo 303 are registered with status reviewed. They are not active. Each quarter opens on day 1 and closes on day 20 of April, July, and October. The fourth quarter opens on 1 January and closes on 30 January of the next year. Saturday and Sunday move that closing day to the next working day. Public holidays are not handled. That assumption is written on the rule.

`features/taxes/calendar.ts` turns those windows into dates. Fiscal year 2026 is marked `official-calendar` because the Agencia Tributaria 2026 taxpayer calendar was consulted on 2026-12-02, including the fourth-quarter date of 1 February 2027. Every other fiscal year is marked `computed`. Dates are calendar days (`YYYY-MM-DD`) with no time zone.

The page `/calendar` lists upcoming dates when the tax jurisdiction is Spain. It does not decide whether the person must file, and it files nothing.

## Rule

Calculations, when they exist, are deterministic code with tests. The copilot may explain a result, ask for missing facts, or call a calculation tool. It must not invent or change the calculation.

Historical results keep the rule version that produced them. No result exists yet.

## A result, when one exists, must expose

Amount, currency, period, jurisdiction, calculation time, rule version, inputs, assumptions, missing information, source references, and whether the figure is an estimate or a confirmed official amount.

## Jurisdiction boundary

A Spain pack can grow from the first real use case. Do not build a large adapter framework before that use case exists. Do not put RETA or pluriactividad on a universal European model.

## Official sources

Agencia Tributaria, Seguridad Social, and the BOE are the official publishers (decision D8). A rule is not marked reviewed until the source, consultation date, and tests are recorded. Reviewed is not active. Adviser and software sites are not rule sources.
