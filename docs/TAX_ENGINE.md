# Tax engine

No tax calculation is implemented. No Spain form is supported. Modelo 100, 130, 303, 390, IRPF, and IVA are research candidates, not active rules.

## Rule

Calculations are deterministic code with tests. The copilot may explain a result, ask for missing facts, or call a calculation tool. It must not invent or change the calculation.

Historical results keep the rule version that produced them.

## A result, when one exists, must expose

Amount, currency, period, jurisdiction, calculation time, rule version, inputs, assumptions, missing information, source references, and whether the figure is an estimate or a confirmed official amount.

## Jurisdiction boundary

A Spain pack can grow from the first real use case. Do not build a large adapter framework before that use case exists. Do not put RETA or pluriactividad on a universal European model.

## Official sources

Not selected. Do not mark a rule reviewed until the source, retrieval date, and tests are recorded.
