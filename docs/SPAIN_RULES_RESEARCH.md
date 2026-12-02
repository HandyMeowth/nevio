# Spain rules research

**Status:** Research notes, consulted on 2026-12-02. Nothing here is active in the product. No rule becomes code until Benoit approves this document, and the whole set needs review by a Spanish tax adviser before a commercial launch. This is not tax advice.

**First profile to support:** a self-employed person (autónomo) in Spain under direct estimation, simplified modality, with a professional or business activity that is not farming, livestock, forestry or fishing. The person may also be salaried. Common territory only: the Basque Country and Navarre have their own tax administrations and are out of scope. Ceuta, Melilla and La Palma have special percentages and are out of scope.

Each rule below says how sure the source is:

- **Official**: read on an Agencia Tributaria, Seguridad Social or BOE page.
- **Secondary**: only seen on adviser or software sites. Must be confirmed on an official page before use.
- **Pending**: not decided by the authorities yet.

## 1. Quarterly income-tax payment on account (Modelo 130)

| Rule | Tax year 2026 | From 1 January 2027 | Source level |
| --- | --- | --- | --- |
| Base | Net income from 1 January to the last day of the quarter, cumulative | Same | Official |
| Percentage | 20% | 19% when the net turnover in the last income-tax return filed was under 250,000 EUR, otherwise 20% | Official |
| Subtract | Payments on account of earlier quarters of the same year, and withholdings suffered since 1 January (professional activities and some listed income types) | Same | Official |
| Low-income reduction | 100, 75, 50 or 25 EUR per quarter when the previous year's net activity income was at most 9,000, 10,000, 11,000 or 12,000 EUR | Same, to be re-read | Official |
| Home-loan deduction | 2% of net income, at most 660.14 EUR per quarter, under three conditions | Same, to be re-read | Official. Out of scope for the first version |
| Not required | Professionals when at least 70% of the previous year's activity income had withholding | Same, plus: no payment required when prior-year net turnover was under 85,000 EUR and all payments on account were refunded | Official |
| Filing with no amount due | A negative return is still filed | Not needed if the person opts for the system below | Official |
| Calculated by the tax agency | Does not exist | Optional system: the agency computes each payment from the last year's tax and collects it in four direct debits, with no Modelo 130. For 2027 the choice is made on Modelo 036 in March | Official |

Deadlines: 1 to 20 April, July and October, and 1 to 30 January of the next year. When the last day is not a working day, the deadline moves to the next working day. Saturday counts as a non-working day.

### 1.1 The form, box by box (section I and the total)

Read on the official Modelo 130 instructions on 2026-12-02. Every amount is cumulative from 1 January to the last day of the quarter, for all the activities together.

| Box | Content |
| --- | --- |
| 01 | Taxable gross income of the activities |
| 02 | Deductible expenses, including depreciation, deductible provisions and, in the simplified modality, the flat item of section 2 |
| 03 | 01 minus 02. May be negative |
| 04 | 20% of box 03 when it is positive, otherwise zero |
| 05 | Sum of the positive box 07 amounts of the earlier quarters of the year, minus the box 16 amounts of those returns. Negative box 07 amounts are ignored |
| 06 | Withholdings and payments on account suffered on this income since 1 January |
| 07 | 04 minus 05 minus 06. May be negative |
| 12 | 07 plus 11 (farming section, zero here). Zero when the sum is negative |
| 13 | Low-income reduction: 100 EUR up to 9,000 EUR of prior-year net activity income, 75 up to 10,000, 50 up to 11,000, 25 up to 12,000. With no activity in the prior year, the prior-year net income counts as zero, so the reduction is 100 EUR |
| 14 | 12 minus 13. May be negative |
| 15 | Only when 14 is positive: negative box 19 results of earlier quarters of the year not yet used, never more than box 14 |
| 16 | Home-loan deduction. Out of scope, zero |
| 17 | 14 minus 15 minus 16. When 14 is negative, 17 equals 14 |
| 18 | Only for a complementary return. Out of scope, zero |
| 19 | 17 minus 18. Positive: amount to pay. Negative in quarters 1 to 3: carried to later quarters. Negative or zero in quarter 4: negative return |

Assumptions NEVIO makes, to confirm with an adviser:

- The yearly cap of the flat item applies to the cumulative amount of each quarter.
- Percentages are rounded to the cent, half up.
- No income covered by the reduction of article 32.1 of the income-tax law. No higher voluntary percentage. No farming, livestock, forestry or fishing activity. Not Ceuta, Melilla or La Palma.

## 2. Net income in simplified direct estimation

Net income is income minus deductible expenses, with one flat item on top for provisions and hard-to-justify expenses.

| Rule | Tax year 2025 | Tax year 2026 | Tax year 2027 | Source level |
| --- | --- | --- | --- | --- |
| Flat percentage on positive net income before this item | 5% | 10% | Not stated. Assume the 2026 change is for 2026 only until confirmed | Official for 2025 and 2026 |
| Yearly cap | 2,000 EUR | 3,000 EUR | Not stated | Official for 2025 and 2026 |

The 2026 change comes from Real Decreto-ley 43/2026 and already counts for the fourth-quarter 2026 payment on account. The flat item cannot be combined with the reduction for economically dependent self-employed workers. Condition to stay in the simplified modality: net turnover of all activities at most 600,000 EUR in the previous year.

Which expenses are deductible is the hard part and is **not** researched here. A bank category is not a deductible expense.

## 3. Quarterly VAT return (Modelo 303)

| Rule | Value | Source level |
| --- | --- | --- |
| Quarterly deadlines | 1 to 20 April, July and October. Fourth quarter: 1 to 30 January, together with the annual summary (Modelo 390) where it applies | Official |
| Non-working last day | Moves to the next working day. The fourth quarter of 2026 is due by 1 February 2027 | Official |
| Direct debit | The filing window closes about five days earlier | Official |
| New yearly VAT scheme from 2027 | Optional for individuals whose operations in the previous calendar year did not exceed 85,000 EUR. One return a year | Official for who and threshold. Secondary for "three payments on account" and "choice in March 2027" |
| Rates | General 21%, reduced 10%, super-reduced 4% | From the VAT law. Not re-read on an official page today |

VAT needs invoices, not bank lines: a bank movement does not say the rate, the tax base, or whether VAT is recoverable. No VAT figure can come from Sprint 3 data.

### 3.1 Modelo 303 boxes, general regime (read on 2026-12-02)

Read on the Agencia Tributaria instruction page for 2026 "01-1T" and on the 2026 rate sheet. The page "02 a 12 y 2T a 4T", which covers the fourth quarter, was then read: same boxes and formulas, plus box 44 (regularization of provisional deductions, last period only) and the annual boxes 80 to 88 for taxpayers exempt from Modelo 390.

| Item | Boxes | Source level |
| --- | --- | --- |
| VAT charged at 0% | 150, 151, 152 | Official |
| VAT charged at 4% | 01, 02, 03 | Official |
| VAT charged at 10% | 04, 05, 06 | Official |
| VAT charged at 21% | 07, 08, 09 | Official |
| Deductible input VAT, bases and amounts, current items and investment goods | 28 to 39 | Official for the range. The split 28-29 current, 30-31 investment goods is printed on the form and was not in the text read |
| Total charged, total deductible, general regime result | 27, 45, 46 = 27 - 45 | Printed on the form. Not defined in the text read. Secondary sites agree |
| Sum of results | 64 = 46 + 58 + 76 | Official |
| Share for the State | 66 = 64, unless there is joint taxation with the Basque Country or Navarre (66 = 64 x 65) | Official |
| Credits from earlier periods | 110 available, 78 used now, 87 = 110 - 78 left. 78 cannot exceed 66 + 77 | Official |
| Result | 69 = 66 + 77 - 78 + 68 + 108 | Official |
| Result of the return | 71 = 69 - 70 + 109. 70 and 109 only in a corrective return | Official |
| Negative result | Quarters 1 to 3: carried forward. Last period of the year: a refund can be requested | Official |

Rates in 2026, Agencia Tributaria rate sheet: general 21% (article 90.Uno of Ley 37/1992), reduced 10% (91.Uno), super-reduced 4% and 0% (91.Dos). Temporary 2026 measure on energy: 21% from 1 January to 21 March, 10% from 22 March to 30 June, with a possible early end. The sheet read does not say what applies after 30 June 2026.

Not found on an official page today: the 10% rate for tourist rentals from 1 December 2026 that secondary sites mention.

What a bank movement cannot say, and what NEVIO must ask instead of guessing:

- The VAT rate, or that the operation is exempt or outside Spanish VAT.
- Whether the client withheld income tax. A professional invoice of base 1,000 at 21% with a 15% withholding is paid 1,060, not 1,210. Dividing a receipt by 1.21 is wrong in that case.
- Whether the input VAT of an expense is deductible, and in what share.
- The invoice date. The return follows the invoice date unless the cash-accounting scheme applies. A bank date is only an approximation.

Withholding on professional invoices, Agencia Tributaria 2026 withholding table: 15% in general, 7% for professionals in the year the activity starts and the two following years (article 101.5.a of the income tax law, article 95.1 of its regulation). Read in the search extract of the official PDF, not in the full document.

Sprint 5E stores, on each business movement, the VAT treatment (21%, 10%, 4% or no VAT) and, on a receipt, the withholding (0, 7 or 15%), both stated by the user. Formula used, NEVIO's own arithmetic and not an official text: receipt = base + VAT - withholding, so base = receipt x 100 / (100 + VAT% - withholding%), rounded to the cent half up; VAT takes the remainder. Payment = base + VAT. The 0% rate and other withholding percentages are not offered.

## 4. Self-employed social contributions (RETA)

| Rule | 2026 | 2027 | Source level |
| --- | --- | --- | --- |
| System | Contribution base chosen inside a bracket set by expected monthly net income. 15 brackets: 3 in the reduced table, 12 in the general table | Tables not approved as of late November 2026. Advisers expect the 2026 tables to carry over | Official for 2026. Pending for 2027 |
| Lowest bracket | Net income up to 670 EUR a month: base from 653.59 to 718.94 EUR | Pending | Official |
| Maximum base | 5,101.20 EUR a month, whatever the income | Pending | Official |
| Total rate applied to the base | 31.5%, which includes the 0.9% intergenerational equity mechanism | 31.6% if the mechanism rises to 1.0% as scheduled | Secondary for the totals. The 0.9% is official |
| Flat rate for new self-employed | 80 EUR a month for the first 12 months, about 88.64 EUR with the equity mechanism | Not confirmed | Secondary. One source says the 2026 amount is not fixed by any 2026 rule |
| Yearly true-up | Social Security compares the bases paid with the real net income reported by the tax agency, then charges or refunds the difference | Same | Secondary |

The full 2026 table is in Orden PJC/297/2026. It must be copied from the BOE text into a versioned rule file, not from this summary.

### 4.1 Official 2026 table, rates and income definition

Read on the Seguridad Social "bases and rates" page and on the Importass guide on 2026-12-02. Amounts in EUR per month.

| Table | Bracket | Monthly net income | Minimum base | Maximum base |
| --- | --- | --- | --- | --- |
| Reduced | 1 | up to 670 | 653.59 | 718.94 |
| Reduced | 2 | over 670, up to 900 | 718.95 | 900.00 |
| Reduced | 3 | over 900, under 1,166.70 | 849.67 | 1,166.70 |
| General | 1 | from 1,166.70, up to 1,300 | 950.98 | 1,300.00 |
| General | 2 | over 1,300, up to 1,500 | 960.78 | 1,500.00 |
| General | 3 | over 1,500, up to 1,700 | 960.78 | 1,700.00 |
| General | 4 | over 1,700, up to 1,850 | 1,143.79 | 1,850.00 |
| General | 5 | over 1,850, up to 2,030 | 1,209.15 | 2,030.00 |
| General | 6 | over 2,030, up to 2,330 | 1,274.51 | 2,330.00 |
| General | 7 | over 2,330, up to 2,760 | 1,356.21 | 2,760.00 |
| General | 8 | over 2,760, up to 3,190 | 1,437.91 | 3,190.00 |
| General | 9 | over 3,190, up to 3,620 | 1,519.61 | 3,620.00 |
| General | 10 | over 3,620, up to 4,050 | 1,601.31 | 4,050.00 |
| General | 11 | over 4,050, up to 6,000 | 1,732.03 | 5,101.20 |
| General | 12 | over 6,000 | 1,928.10 | 5,101.20 |

Rates applied to the chosen base in 2026: common contingencies 28.30%, professional contingencies 1.30%, cessation of activity 0.90%, vocational training 0.10%, intergenerational equity mechanism 0.90%. The page gives no total. Their sum is 31.50%.

Net income for this purpose is not the tax figure as is. Official description: take the net income of all the self-employed activities for the year, add back the Social Security contributions paid, then subtract a flat 7% for generic expenses (3% for company partners; the person must have been registered for 90 days). The monthly average of that yearly figure selects the bracket.

Not found on an official page: the 2026 amount of the reduced flat rate for new self-employed workers. NEVIO does not show it.

Assumptions to confirm with an adviser: the monthly contribution is the chosen base times the summed rate, rounded to the cent; the 7% is applied to the income after adding back the contributions.

## 5. Other dates

- Existing invoicing software must meet the new requirements before 6 October 2028. Official.
- The 250,000 EUR limit of the objective estimation method is extended to 2027. Official. Out of scope: the first profile is direct estimation.

## 6. Risks for the product

1. **Real Decreto-ley 43/2026 is one week old.** A decree-law has to be validated by the Congress within thirty days. One adviser site lists it as pending validation. If it is not validated, the 2027 rules above fall back to the 2026 ones. Every rule that comes from it needs a flag and a re-check date.
2. **Rules change inside a year.** The 2026 flat-expense change arrived in November and reaches back to January. Rule versions must carry a validity period and the date they were published, and a figure already shown to a user must be recomputable under the rule set of its day.
3. **2027 contribution tables are not approved.** The product must be able to say "not published yet" instead of showing a guess.
4. **The 19% depends on a fact NEVIO does not have**: the turnover in the last return filed. The user has to state it.
5. **Deductibility and VAT need documents.** Bank data alone supports cash-flow figures, not tax bases.

## 7. Proposed first version (for approval)

1. A rule registry: each rule has an identifier, a jurisdiction, a validity period, a value, a source link, a consulted date, and a status (active, pending validation, superseded).
2. A deadline calendar for Modelo 130 and Modelo 303, with the working-day shift. It needs no user data, so it carries the least risk.
3. A Modelo 130 **estimate**, clearly labeled as an estimate, from figures the user confirms: cumulative income, cumulative deductible expenses, withholdings, earlier payments, and the turnover question for 2027. Not from bank categories on their own.
4. The RETA bracket for a net income the user enters, for 2026 only, with "2027 not published".
5. No yearly income-tax estimate, no VAT figure, and no filing in this version.

## 8. Sources consulted on 2026-12-02

Official:

- Agencia Tributaria, payments on account, amount: https://sede.agenciatributaria.gob.es/Sede/irpf/retenciones-ingresos-cuenta-pagos-fraccionados/pagos-fraccionados/importe-pagos-fraccionados.html
- Agencia Tributaria, payments on account, deadlines: https://sede.agenciatributaria.gob.es/Sede/irpf/retenciones-ingresos-cuenta-pagos-fraccionados/pagos-fraccionados/plazos-declaracion-ingreso.html
- Agencia Tributaria, Modelo 130 instructions: https://sede.agenciatributaria.gob.es/Sede/impuestos-tasas/impuesto-sobre-renta-personas-fisicas/modelo-130-irpf______esionales-estimacion-directa-fraccionado_/instrucciones.html
- Agencia Tributaria, measures of Real Decreto-ley 43/2026 (25 November 2026): https://sede.agenciatributaria.gob.es/Sede/todas-noticias/2026/noviembre/25/medidas-tributarias-introducidas-real-decreto-432026.html
- Agencia Tributaria, simplified direct estimation: https://sede.agenciatributaria.gob.es/Sede/irpf/empresarios-individuales-profesionales/regimenes-determinar-rendimiento-actividad/estimacion-directa-simplificada.html
- Agencia Tributaria, Modelo 303 deadline: https://sede.agenciatributaria.gob.es/Sede/iva/presentar-declaracion-iva-modelo-303/plazo-presentacion-modelo-303.html
- Agencia Tributaria, 2026 calendar, entry "until 1 February 2027": https://sede.agenciatributaria.gob.es/Sede/ayuda/contenidos-lectura-facil/calendario-contribuyente-2026-simplificado-personas-fisicas/calendario-anual/febrero-2027/hasta-1-febrero-2027.html
- Agencia Tributaria, Modelo 303 instructions 2026 (01-1T): https://sede.agenciatributaria.gob.es/Sede/todas-gestiones/impuestos-tasas/iva/modelo-303-iva-autoliquidacion_/instrucciones-2026.html
- Agencia Tributaria, Modelo 303 instructions 2026 (02 a 12 y 2T a 4T): https://sede.agenciatributaria.gob.es/Sede/todas-gestiones/impuestos-tasas/iva/modelo-303-iva-autoliquidacion_/instrucciones-2026/instrucciones-02-12-2t-4t-2026.html
- Agencia Tributaria, VAT rates 2026: https://sede.agenciatributaria.gob.es/static_files/Sede/Tema/IVA/IVA_reperc/Tipos_IVA_2026_26_02_2026.pdf
- Agencia Tributaria, withholding rates table 2026: https://sede.agenciatributaria.gob.es/static_files/Sede/Programas_ayuda/Retenciones/2026/CUADRO_TIPOS_RETENCION_IRPF_2026.pdf
- BOE, Orden PJC/297/2026 (2026 contribution rules): https://www.boe.es/buscar/act.php?id=BOE-A-2026-7296
- Seguridad Social, bases and rates 2026: https://www.seg-social.es/wps/portal/wss/internet/Trabajadores/10777/36537

Secondary, used only to spot what to verify: adviser and software sites on the 2026 and 2027 contribution amounts, the flat rate, and the pending validation of the decree-law. None of their figures is a rule source.

## 9. Questions for a tax adviser

- Does the 10% flat item with the 3,000 EUR cap apply to 2027, or only to 2026?
- For a person who is both salaried and self-employed, which interactions matter for the payments on account and for the contribution base (pluriactivity refund)?
- Which expense types can the product safely present as "usually deductible", and with what wording?
- Is the low-income reduction of the Modelo 130 unchanged for 2027?
