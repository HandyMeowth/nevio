import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { completeOnboarding } from "@/features/profile/save";
import { planOnboardingWrite, onboardingSchema, type OnboardingInput } from "@/features/profile/schema";
import { assertOwnedIds, deleteOwnedRow, readOwnedRows, updateOwnedRow } from "@/features/profile/ownership";
import { draftToPayload, emptyDraft, stepsFor, type OnboardingDraft } from "@/features/onboarding/flow";
import { dashboardChecklist } from "@/features/profile/account";
import { authGate, resolvePostAuthPath, safeNextPath } from "@/lib/auth/paths";

const userA = "11111111-1111-4111-8111-111111111111";
const userB = "22222222-2222-4222-8222-222222222222";

function payload(overrides: Partial<OnboardingInput> = {}): OnboardingInput {
  return {
    displayName: "Ana Ruiz",
    preferredLanguage: "es",
    acknowledged: true,
    confirmed: true,
    countryOfResidence: "ES",
    taxJurisdiction: "ES",
    currency: "EUR",
    timezone: "Europe/Madrid",
    salaried: true,
    selfEmployed: true,
    configureLater: false,
    employment: {
      employerName: "North Studio",
      startDate: "2024-01-15",
      grossAnnualIncome: "42000.50",
      currency: "EUR",
    },
    business: {
      businessName: "",
      activityDescription: "Design practice",
      registrationStatus: "registered",
      registrationStartDate: null,
      vatRegistered: "unknown",
      taxRegime: "direct",
      vatRegime: "general",
      currency: "EUR",
    },
    ...overrides,
  };
}

describe("profile validation", () => {
  it("accepts a valid employee and self-employed profile", async () => {
    const saves: unknown[] = [];
    const result = await completeOnboarding(userA, payload(), {
      async save(plan) {
        saves.push(plan);
      },
    });
    expect(result.ok).toBe(true);
    expect(saves).toHaveLength(1);
  });

  it("rejects a missing tax jurisdiction before any write", async () => {
    let called = false;
    const result = await completeOnboarding(userA, payload({ taxJurisdiction: "" as "ES" }), {
      async save() {
        called = true;
      },
    });
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.fieldErrors.taxJurisdiction).toMatch(/jurisdiction/i);
    }
    expect(called).toBe(false);
  });

  it("rejects an invalid currency and an impossible date", async () => {
    const invalid: Record<string, unknown> = {
      ...payload(),
      currency: "euro",
      employment: {
        employerName: "",
        startDate: "2024-02-31",
        grossAnnualIncome: "12.345",
        currency: "US",
      },
    };
    const result = await completeOnboarding(userA, invalid, { async save() {} });
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.fieldErrors.currency).toBeTruthy();
      expect(result.fieldErrors["employment.startDate"]).toMatch(/date/i);
      expect(result.fieldErrors["employment.grossAnnualIncome"]).toMatch(/amount/i);
      expect(result.fieldErrors["employment.currency"]).toBeTruthy();
    }
  });

  it("allows employment without an employer or income", async () => {
    const result = await completeOnboarding(
      userA,
      payload({
        selfEmployed: false,
        business: null,
        employment: { employerName: "", startDate: "", grossAnnualIncome: "", currency: "EUR" },
      }),
      { async save() {} },
    );
    expect(result.ok).toBe(true);
    const parsed = onboardingSchema.parse(
      payload({
        selfEmployed: false,
        business: null,
        employment: { employerName: "  ", startDate: "", grossAnnualIncome: "", currency: "EUR" },
      }),
    );
    const plan = planOnboardingWrite(userA, parsed);
    expect(plan.employment).toMatchObject({ employerName: null, startDate: null, grossAnnualIncome: null, currency: "EUR" });
  });

  it("keeps the saved amount as decimal text", () => {
    const plan = planOnboardingWrite(userA, payload());
    expect(plan.employment?.grossAnnualIncome).toBe("42000.50");
    expect(typeof plan.employment?.grossAnnualIncome).toBe("string");
  });
});

describe("conditional onboarding profiles", () => {
  it("saves an employee-only profile", () => {
    const plan = planOnboardingWrite(userA, payload({ selfEmployed: false, business: null }));
    expect(plan.employment?.userId).toBe(userA);
    expect(plan.business).toBeNull();
  });

  it("saves a self-employed-only profile", () => {
    const plan = planOnboardingWrite(
      userA,
      payload({
        salaried: false,
        employment: null,
        business: { ...payload().business!, vatRegistered: "no" },
      }),
    );
    expect(plan.employment).toBeNull();
    expect(plan.business).toMatchObject({ userId: userA, vatRegistered: false, jurisdictionCode: "ES" });
  });

  it("saves an employee and self-employed profile", () => {
    const plan = planOnboardingWrite(userA, payload());
    expect(plan.employment).not.toBeNull();
    expect(plan.business).toMatchObject({ vatRegistered: null });
  });

  it("accepts each income-tax regime and rejects one that was never answered", async () => {
    for (const taxRegime of ["direct", "modules", "unknown"] as const) {
      const result = await completeOnboarding(
        userA,
        payload({ business: { ...payload().business!, taxRegime } }),
        { async save() {} },
      );
      expect(result.ok).toBe(true);
    }

    const business = { ...payload().business! };
    delete (business as { taxRegime?: string }).taxRegime;
    let called = false;
    const rejected = await completeOnboarding(userA, payload({ business }), {
      async save() {
        called = true;
      },
    });
    expect(rejected.ok).toBe(false);
    if (!rejected.ok) {
      expect(rejected.fieldErrors["business.taxRegime"]).toMatch(/income tax/i);
    }
    expect(called).toBe(false);
  });

  it("round-trips the three regimes through the onboarding payload", () => {
    for (const taxRegime of ["direct", "modules", "unknown"] as const) {
      const draft: OnboardingDraft = {
        ...emptyDraft("Ana Ruiz"),
        preferredLanguage: "es",
        acknowledged: true,
        confirmed: true,
        salaried: false,
        selfEmployed: true,
        activityDescription: "Design practice",
        registrationStatus: "registered",
        vatRegistered: "unknown",
        taxRegime,
        vatRegime: "general",
      };
      const parsed = onboardingSchema.parse(draftToPayload(draft));
      expect(parsed.business?.taxRegime).toBe(taxRegime);
      expect(planOnboardingWrite(userA, parsed).business?.taxRegime).toBe(taxRegime);
    }
  });

  it("accepts each VAT regime and rejects one that was never answered", async () => {
    for (const vatRegime of ["general", "recargo_equivalencia", "simplificado", "agricultura", "other", "unknown"] as const) {
      const result = await completeOnboarding(
        userA,
        payload({ business: { ...payload().business!, vatRegime } }),
        { async save() {} },
      );
      expect(result.ok).toBe(true);
    }

    const business = { ...payload().business! };
    delete (business as { vatRegime?: string }).vatRegime;
    let called = false;
    const rejected = await completeOnboarding(userA, payload({ business }), {
      async save() {
        called = true;
      },
    });
    expect(rejected.ok).toBe(false);
    if (!rejected.ok) {
      expect(rejected.fieldErrors["business.vatRegime"]).toMatch(/VAT regime/i);
    }
    expect(called).toBe(false);
  });

  it("round-trips each VAT regime through the onboarding payload", () => {
    for (const vatRegime of ["general", "recargo_equivalencia", "simplificado", "agricultura", "other", "unknown"] as const) {
      const draft: OnboardingDraft = {
        ...emptyDraft("Ana Ruiz"),
        preferredLanguage: "es",
        acknowledged: true,
        confirmed: true,
        salaried: false,
        selfEmployed: true,
        activityDescription: "Design practice",
        registrationStatus: "registered",
        vatRegistered: "unknown",
        taxRegime: "direct",
        vatRegime,
      };
      const parsed = onboardingSchema.parse(draftToPayload(draft));
      expect(parsed.business?.vatRegime).toBe(vatRegime);
      expect(planOnboardingWrite(userA, parsed).business?.vatRegime).toBe(vatRegime);
    }
  });

  it("rejects a situation with no implemented role and no later confirmation", async () => {
    const result = await completeOnboarding(
      userA,
      payload({ salaried: false, selfEmployed: false, configureLater: false, employment: null, business: null }),
      { async save() {} },
    );
    expect(result.ok).toBe(false);
  });

  it("shows employment and self-employment steps only when selected", () => {
    const base = { salaried: false, selfEmployed: false } satisfies Pick<OnboardingDraft, "salaried" | "selfEmployed">;
    expect(stepsFor({ ...base, salaried: true })).toContain("employment");
    expect(stepsFor({ ...base, salaried: true })).not.toContain("business");
    expect(stepsFor({ ...base, selfEmployed: true })).toContain("business");
    expect(stepsFor({ ...base, selfEmployed: true })).not.toContain("employment");
    expect(stepsFor({ salaried: true, selfEmployed: true })).toEqual([
      "welcome",
      "place",
      "situation",
      "employment",
      "business",
      "review",
    ]);
  });
});

describe("ownership", () => {
  const rows = [
    { id: "row-a", ownerId: userA, name: "Ana" },
    { id: "row-b", ownerId: userB, name: "Ben" },
  ];

  it("lets a user read only their own profile", () => {
    expect(readOwnedRows({ userId: userA }, rows).map((row) => row.id)).toEqual(["row-a"]);
  });

  it("denies cross-user read, update, and delete", () => {
    expect(readOwnedRows({ userId: userA }, rows).some((row) => row.ownerId === userB)).toBe(false);
    const updated = updateOwnedRow({ userId: userA }, rows, "row-b", { name: "Stolen" });
    expect(updated.updated).toBe(false);
    expect(updated.rows.find((row) => row.id === "row-b")?.name).toBe("Ben");
    const deleted = deleteOwnedRow({ userId: userA }, rows, "row-b");
    expect(deleted.deleted).toBe(false);
    expect(deleted.rows).toHaveLength(2);
  });

  it("denies anonymous access", () => {
    expect(readOwnedRows(null, rows)).toEqual([]);
    expect(updateOwnedRow(null, rows, "row-a", { name: "Stolen" }).updated).toBe(false);
    expect(deleteOwnedRow(null, rows, "row-a").deleted).toBe(false);
  });

  it("does not let an update move a row to another owner", () => {
    const updated = updateOwnedRow({ userId: userA }, rows, "row-a", { ownerId: userB, name: "Ana" });
    expect(updated.rows.find((row) => row.id === "row-a")?.ownerId).toBe(userA);
  });

  it("writes the authenticated user id and ignores an id in the payload", async () => {
    let savedId = "";
    await completeOnboarding(userA, { ...payload(), userId: userB }, {
      async save(plan) {
        savedId = plan.profile.id;
        expect(plan.employment?.userId).toBe(userA);
        expect(plan.business?.userId).toBe(userA);
      },
    });
    expect(savedId).toBe(userA);
  });

  it("refuses a plan whose owner is not the signed-in user", () => {
    expect(() => assertOwnedIds(userA, [userB])).toThrow(/another user/);
  });
});

describe("routes and session", () => {
  it("protects overview, onboarding, and settings on the server gate", () => {
    expect(authGate({ pathname: "/overview", hasUser: false, configured: true })).toMatchObject({
      type: "redirect",
      pathname: "/sign-in",
    });
    expect(authGate({ pathname: "/settings/professional", hasUser: false, configured: true }).type).toBe("redirect");
    expect(authGate({ pathname: "/transactions/import", hasUser: false, configured: true }).type).toBe("redirect");
    expect(authGate({ pathname: "/calendar", hasUser: false, configured: true }).type).toBe("redirect");
    expect(authGate({ pathname: "/taxes", hasUser: false, configured: true }).type).toBe("redirect");
    expect(authGate({ pathname: "/social-security", hasUser: false, configured: true }).type).toBe("redirect");
    expect(authGate({ pathname: "/onboarding", hasUser: true, configured: true })).toEqual({ type: "continue" });
    expect(authGate({ pathname: "/", hasUser: false, configured: false })).toEqual({ type: "continue" });
  });

  it("sends a signed-out session away from the app and a signed-in session out of sign-in", () => {
    expect(authGate({ pathname: "/overview", hasUser: false, configured: true }).type).toBe("redirect");
    expect(authGate({ pathname: "/sign-in", hasUser: true, configured: true })).toEqual({
      type: "redirect",
      pathname: "/overview",
      search: "",
    });
    expect(authGate({ pathname: "/reset-password", hasUser: true, configured: true })).toEqual({ type: "continue" });
  });

  it("rejects open redirects", () => {
    expect(safeNextPath("https://evil.example/phish")).toBe("/overview");
    expect(safeNextPath("//evil.example")).toBe("/overview");
    expect(safeNextPath("/\\evil.example")).toBe("/overview");
    expect(safeNextPath("/overview/../../evil")).toBe("/overview");
    expect(safeNextPath("/settings/profile")).toBe("/settings/profile");
    expect(safeNextPath("/transactions/import")).toBe("/transactions/import");
    expect(safeNextPath("/calendar")).toBe("/calendar");
    expect(safeNextPath("/taxes")).toBe("/taxes");
    expect(safeNextPath("/social-security")).toBe("/social-security");
  });

  it("sends an unfinished account to onboarding after sign-in", () => {
    expect(resolvePostAuthPath({ requested: "/settings", onboarded: false })).toBe("/onboarding");
    expect(resolvePostAuthPath({ requested: "/settings/profile", onboarded: true })).toBe("/settings/profile");
    expect(resolvePostAuthPath({ requested: "/transactions", onboarded: true })).toBe("/transactions");
    expect(resolvePostAuthPath({ requested: "/calendar", onboarded: true })).toBe("/calendar");
    expect(resolvePostAuthPath({ requested: "/calendar", onboarded: false })).toBe("/onboarding");
    expect(resolvePostAuthPath({ requested: "/taxes", onboarded: true })).toBe("/taxes");
    expect(resolvePostAuthPath({ requested: "/taxes", onboarded: false })).toBe("/onboarding");
    expect(resolvePostAuthPath({ requested: "/social-security", onboarded: true })).toBe("/social-security");
    expect(resolvePostAuthPath({ requested: "/social-security", onboarded: false })).toBe("/onboarding");
  });
});

describe("dashboard honesty", () => {
  it("marks unfinished modules as later and does not invent amounts", () => {
    const items = dashboardChecklist({ salaried: true, selfEmployed: true });
    const later = items.filter((item) => item.state === "later");
    expect(later.map((item) => item.id)).toEqual([]);
    expect(later.every((item) => item.href === undefined)).toBe(true);
    const transactions = items.find((item) => item.id === "transactions");
    expect(transactions?.state).toBe("open");
    expect(transactions?.href).toBe("/transactions");
    expect(JSON.stringify(items)).not.toMatch(/\d+[.,]\d{2}/);
  });
});

describe("database policies", () => {
  const sql = readFileSync("supabase/migrations/20261201120000_user_foundation.sql", "utf8");
  const checks = readFileSync("supabase/tests/rls_checks.sql", "utf8");

  it("enables row level security and owner policies for every user table", () => {
    for (const table of ["profiles", "employment_records", "business_activities"]) {
      expect(sql).toContain(`alter table public.${table} enable row level security`);
      expect(sql).toContain(`revoke all on table public.${table} from anon`);
      expect(sql).toContain(`grant select, insert, update, delete on table public.${table} to authenticated`);
    }
    for (const action of ["select", "insert", "update", "delete"]) {
      expect(sql).toContain(`profiles_${action}_own`);
      expect(sql).toContain(`employment_records_${action}_own`);
      expect(sql).toContain(`business_activities_${action}_own`);
    }
    expect(sql).toContain("id = auth.uid()");
    expect(sql).toContain("user_id = auth.uid()");
    expect(sql).toContain("gross_annual_income numeric(14, 2)");
    expect(sql).not.toContain("service_role");
  });

  it("has an executable cross-user and anonymous procedure", () => {
    expect(checks).toContain("cross-user read: user B can read user A profile");
    expect(checks).toContain("cross-user update: user B updated user A profile");
    expect(checks).toContain("cross-user delete: user B deleted user A employment");
    expect(checks).toContain("anonymous read returned profile rows");
    expect(checks).toContain("rollback");
  });
});

describe("auth implementation boundaries", () => {
  it("does not log credentials or use the service role for profile writes", () => {
    const authActions = readFileSync("features/auth/services/actions.ts", "utf8");
    const store = readFileSync("features/profile/services/store.ts", "utf8");
    expect(authActions).not.toContain("console.");
    expect(store).not.toContain("createSupabaseAdminClient");
    expect(store).not.toContain("SERVICE_ROLE");
    expect(store).not.toContain("console.");
  });
});
