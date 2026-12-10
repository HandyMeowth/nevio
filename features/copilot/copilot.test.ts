import { describe, expect, it } from "vitest";
import { buildCopilotContext } from "@/features/copilot/context";
import { checkQuestion, copilotInput, copilotInstructions, copilotQuestionMaxLength, extractAnswer } from "@/features/copilot/prompt";
import type { AccountSnapshot } from "@/features/profile/account";

const snapshot: AccountSnapshot = {
  profile: {
    id: "11111111-1111-4111-8111-111111111111",
    displayName: "Private Name",
    preferredLanguage: "es",
    countryOfResidence: "ES",
    taxJurisdiction: "ES",
    currency: "EUR",
    timezone: "Europe/Madrid",
    onboardingCompletedAt: "2026-12-01T00:00:00.000Z",
    deletionRequestedAt: null,
  },
  employment: null,
  business: {
    id: "22222222-2222-4222-8222-222222222222",
    userId: "11111111-1111-4111-8111-111111111111",
    jurisdictionCode: "ES",
    businessName: "Private Business SL",
    activityDescription: "Private activity description",
    registrationStatus: "registered",
    registrationStartDate: null,
    vatRegistered: true,
    taxRegime: "direct",
    vatRegime: "general",
    currency: "EUR",
    isCurrent: true,
  },
};

describe("buildCopilotContext", () => {
  it("carries totals and estimates as decimal text, and nothing personal", () => {
    const context = buildCopilotContext({
      today: "2026-12-02",
      snapshot,
      year: 2026,
      activity: [
        {
          currency: "EUR",
          months: [],
          total: {
            incomeMinor: 331_000,
            expensesMinor: -9_420,
            taxSocialMinor: -29_400,
            otherMinor: 2_590,
            netMinor: 294_770,
            businessInMinor: 121_000,
            businessOutMinor: -29_400,
            movements: 8,
          },
          outflowsByCategory: [],
        },
      ],
      setAside: null,
      modelo303: null,
      modelo130: { incomeMinor: 114_151, expensesMinor: 29_400, withholdingsMinor: 17_123, contributionsMinor: 29_400, counts: { used: 2, missingDetails: 0, otherCurrency: 0, otherLabel: 0 } },
      deadlines: [],
    });
    expect(context.situation).toEqual({ taxJurisdiction: "ES", salaried: false, selfEmployed: true, vatRegistered: "yes" });
    expect(context.bankYear).toMatchObject({ year: 2026, income: "3310.00", expenses: "-94.20", net: "2947.70", movements: 8 });
    expect(context.modelo130Figures).toMatchObject({ incomeWithoutVat: "1141.51", withholdings: "171.23", movementsUsed: 2 });
    expect(context.toSetAside).toBeNull();
    const sent = JSON.stringify(context);
    for (const secret of ["Private Name", "Private Business", "Private activity", "11111111", "22222222", "Europe/Madrid"]) {
      expect(sent).not.toContain(secret);
    }
  });

  it("leaves a section null when there is no data for it", () => {
    const context = buildCopilotContext({
      today: "2026-12-02",
      snapshot: { ...snapshot, business: null },
      year: 2026,
      activity: [],
      setAside: null,
      modelo303: null,
      modelo130: { incomeMinor: 0, expensesMinor: 0, withholdingsMinor: 0, contributionsMinor: 0, counts: { used: 0, missingDetails: 3, otherCurrency: 0, otherLabel: 0 } },
      deadlines: [],
    });
    expect(context.bankYear).toBeNull();
    expect(context.modelo130Figures).toBeNull();
    expect(context.situation.vatRegistered).toBe("not applicable");
  });
});

describe("question and prompt", () => {
  it("accepts a normal question and refuses an empty or too long one", () => {
    expect(checkQuestion("  ¿Cuánto   debo reservar?  ")).toEqual({ ok: true, question: "¿Cuánto debo reservar?" });
    expect(checkQuestion("   ")).toEqual({ ok: false, reason: "empty" });
    expect(checkQuestion("a".repeat(copilotQuestionMaxLength + 1))).toEqual({ ok: false, reason: "too-long" });
    expect(checkQuestion("a".repeat(copilotQuestionMaxLength)).ok).toBe(true);
  });

  it("tells the model to explain and never to calculate, in the reader's language", () => {
    const spanish = copilotInstructions("es");
    expect(spanish).toContain("Answer in Spanish");
    expect(spanish).toContain("Never calculate a tax");
    expect(spanish).toContain("asesor");
    expect(copilotInstructions("en")).toContain("Answer in English");
  });

  it("puts the context and the question in the input as data", () => {
    const context = buildCopilotContext({ today: "2026-12-02", snapshot, year: 2026, activity: [], setAside: null, modelo303: null, modelo130: null, deadlines: [] });
    const input = copilotInput(context, "What is my net?");
    expect(input).toContain('"today":"2026-12-02"');
    expect(input.endsWith("Question from the user:\nWhat is my net?")).toBe(true);
  });
});

describe("extractAnswer", () => {
  it("reads the text of the message items and ignores the rest", () => {
    expect(
      extractAnswer({
        output: [
          { type: "reasoning", summary: [] },
          { type: "message", content: [{ type: "output_text", text: "Hola. " }, { type: "refusal", refusal: "no" }, { type: "output_text", text: "Adiós." }] },
        ],
      }),
    ).toBe("Hola. \nAdiós.");
  });

  it("removes bold markers", () => {
    expect(extractAnswer({ output: [{ type: "message", content: [{ type: "output_text", text: "Son **239,72 EUR**." }] }] })).toBe("Son 239,72 EUR.");
  });

  it("returns null when there is no text", () => {
    expect(extractAnswer(null)).toBeNull();
    expect(extractAnswer({})).toBeNull();
    expect(extractAnswer({ output: [] })).toBeNull();
    expect(extractAnswer({ output: [{ type: "message", content: [{ type: "output_text", text: "   " }] }] })).toBeNull();
    expect(extractAnswer({ output: "text" })).toBeNull();
  });
});
