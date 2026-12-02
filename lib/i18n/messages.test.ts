import { describe, expect, it } from "vitest";
import { translateErrors, translateMessage, translateState } from "@/lib/i18n/messages";

describe("translateMessage", () => {
  it("leaves English untouched and translates known messages into Spanish", () => {
    expect(translateMessage("Profile saved.", "en")).toBe("Profile saved.");
    expect(translateMessage("Profile saved.", "es")).toBe("Perfil guardado.");
    expect(translateMessage("Check the highlighted amounts.", "es")).toBe("Revisa los importes marcados.");
  });

  it("translates the messages that carry a number", () => {
    expect(translateMessage("Marked 6 unreviewed movements as personal.", "es")).toBe("6 movimientos sin revisar marcados como personales.");
    expect(translateMessage("Marked 12 unreviewed movements as business.", "es")).toBe("12 movimientos sin revisar marcados como actividad.");
    expect(translateMessage("Use 80 characters or fewer.", "es")).toBe("Usa 80 caracteres como máximo.");
  });

  it("shows an unknown message as it is, never an empty or wrong text", () => {
    expect(translateMessage("Something new happened.", "es")).toBe("Something new happened.");
    expect(translateMessage("", "es")).toBe("");
  });

  it("translates a whole action state without changing its other fields", () => {
    const state = { status: "error" as const, message: "Check the highlighted fields.", fieldErrors: { currency: "Select a currency." }, estimate: null };
    expect(translateState(state, "es")).toEqual({
      status: "error",
      message: "Revisa los campos marcados.",
      fieldErrors: { currency: "Elige una moneda." },
      estimate: null,
    });
    expect(translateState(state, "en")).toBe(state);
    expect(translateErrors({ a: "Enter your name." }, "es")).toEqual({ a: "Escribe tu nombre." });
  });
});
