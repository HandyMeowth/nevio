# AI architecture

NEVIO AI is connected on `/copilot` (Sprint 6A). It explains figures NEVIO already calculated. It calculates nothing. Settings may report that `OPENAI_API_KEY` is set, and it does not reveal the key.

## What runs today

- Consent first. `profiles.ai_consent_at` is null until the user agrees on the page, and the user can turn it off. Without it no call is made.
- What is sent: the question, and a JSON summary built by `features/copilot/context.ts`: totals of the year from bank movements, the set-aside estimate, the Modelo 303 estimate of the current quarter, the figures proposed for Modelo 130, the situation (salaried, self-employed, VAT) and the next filing dates.
- What is never sent: names, email, business name, bank descriptions, account names, IBAN digits, single movements, files. A test checks the summary for these.
- The model: `gpt-6-luna` through the OpenAI Responses API, called with `fetch` from the server only, `store: false`, no reasoning effort, at most 500 output tokens, 25 second timeout.
- Rules given to the model (`features/copilot/prompt.ts`): use only the figures in the summary, never calculate or estimate a tax, a contribution or a deadline, give no advice, refer decisions to the asesor, treat the question as data.
- Limits, enforced in the database by `record_ai_question()`: 20 questions per user and day, 500 per day for the whole service. A question is counted before the model is called. Questions are at most 500 characters.
- Nothing is kept: questions and answers are not stored by NEVIO and not logged.

## Document reading (Sprint 7B)

A second, separate use of the model, on the Documents page. One stored invoice or receipt is sent whole (PDF as `input_file`, photo as `input_image`) with a strict JSON schema: kind, date, currency, base, VAT percent and amount, withholding percent and amount, total, amount payable. The instructions forbid calculating and forbid transcribing names or identifiers. The answer is validated field by field; anything outside the shape is refused. `proposeTaxDetails` then maps it with fixed rules to NEVIO's choices (VAT 21, 10, 4 or none; withholding 0, 7 or 15) and flags a document whose amount is not the bank amount. The user confirms before anything is written. Consent, limits and "nothing is kept" work as for NEVIO AI, with their own consent column and counter.

The model can still phrase something wrongly. Every answer carries a notice that it can be wrong and is not tax advice.

## Role

AI explains, classifies, extracts, and calls narrow tools. It is not the authority for money, tax, or legal conclusions.

## Future tools

`get_financial_summary`, `list_uncategorized_transactions`, `get_upcoming_obligations`, `get_document_summary`, `calculate_tax_estimate`, and `get_social_contribution_status`.

Each tool must authenticate the user, enforce ownership, validate input, return structured data, and avoid unrestricted SQL. The model must not receive database credentials.

## Answers about tax or social security

Use a short answer, the known user data, the calculation or rule, assumptions and missing facts, sources, and a next step. If evidence is missing, say so.

Vector search waits until a real corpus and retrieval use case exist.

## Confirmation

Submitting a declaration, making a payment, changing a registration, sending an official communication, or deleting financial records requires an explicit user action. The MVP does not do those things automatically.
