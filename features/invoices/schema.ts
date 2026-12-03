import { z } from "zod";
import { isPersonalTaxId } from "@/features/taxes/aeat/tax-id";

function clean(value: FormDataEntryValue | null): string {
  return typeof value === "string" ? value.replace(/\s+/g, " ").trim() : "";
}

function taxId(value: FormDataEntryValue | null): string {
  return typeof value === "string" ? value.toUpperCase().replace(/[\s.-]/g, "") : "";
}

export type PartyField = "legalName" | "taxId" | "address" | "postalCode" | "city" | "country" | "paymentNote";

const base = {
  legalName: z.string().min(2).max(120),
  address: z.string().min(3).max(160),
  postalCode: z
    .string()
    .transform((value) => value.toUpperCase())
    .pipe(z.string().regex(/^[A-Z0-9 -]{3,10}$/)),
  city: z.string().min(2).max(80),
};

const issuerSchema = z.object({
  ...base,
  // The issuer is a self-employed person: a DNI or a NIE with its check letter.
  taxId: z.string().refine(isPersonalTaxId),
  paymentNote: z.string().max(300),
});

const clientSchema = z.object({
  ...base,
  // A client can be a person, a company or a foreign business: only the shape is checked.
  taxId: z.string().regex(/^[A-Z0-9]{5,16}$/),
  country: z.string().regex(/^[A-Z]{2}$/),
});

export type IssuerInput = z.infer<typeof issuerSchema>;
export type ClientInput = z.infer<typeof clientSchema>;

export type PartyRead<T> = { ok: true; value: T } | { ok: false; field: PartyField };

function firstField(error: z.ZodError): PartyField {
  const key = error.issues[0]?.path[0];
  return typeof key === "string" ? (key as PartyField) : "legalName";
}

export function readIssuerForm(form: FormData): PartyRead<IssuerInput> {
  const parsed = issuerSchema.safeParse({
    legalName: clean(form.get("legalName")),
    taxId: taxId(form.get("taxId")),
    address: clean(form.get("address")),
    postalCode: clean(form.get("postalCode")),
    city: clean(form.get("city")),
    paymentNote: clean(form.get("paymentNote")),
  });
  return parsed.success ? { ok: true, value: parsed.data } : { ok: false, field: firstField(parsed.error) };
}

export function readClientForm(form: FormData): PartyRead<ClientInput> {
  const parsed = clientSchema.safeParse({
    legalName: clean(form.get("legalName")),
    taxId: taxId(form.get("taxId")),
    address: clean(form.get("address")),
    postalCode: clean(form.get("postalCode")),
    city: clean(form.get("city")),
    country: clean(form.get("country")).toUpperCase() || "ES",
  });
  return parsed.success ? { ok: true, value: parsed.data } : { ok: false, field: firstField(parsed.error) };
}
