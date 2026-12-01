# AI architecture

The copilot is not connected. No OpenAI call is made, even if `OPENAI_API_KEY` is present. Settings may report that the key is set, and it does not reveal the key.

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
