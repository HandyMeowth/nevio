import type { SupabaseClient } from "@supabase/supabase-js";
import { z } from "zod";
import type { UndocumentedExpense } from "@/features/documents/missing-invoices";
import { decimalToMinor } from "@/features/finance/money";
import { documentTypes, type DocumentType } from "@/features/documents/files";

const bucket = "documents";

export type DocumentFailure = "read" | "save" | "transaction" | "delete" | "missing";

export class DocumentStoreError extends Error {
  constructor(public readonly reason: DocumentFailure) {
    super(`Document store: ${reason}`);
    this.name = "DocumentStoreError";
  }
}

export type TransactionLabel = { id: string; bookingDate: string; description: string; amountMinor: number; currency: string };

export type DocumentRecord = {
  id: string;
  fileName: string;
  mimeType: DocumentType;
  sizeBytes: number;
  createdAt: string;
  transaction: TransactionLabel | null;
};

const documentRow = z.object({
  id: z.string().uuid(),
  file_name: z.string(),
  mime_type: z.enum(documentTypes),
  size_bytes: z.number().int().positive(),
  created_at: z.string(),
  transaction_id: z.string().uuid().nullable(),
});

const labelRow = z.object({
  id: z.string().uuid(),
  booking_date: z.string(),
  amount: z.string(),
  currency: z.string(),
  original_description: z.string(),
});

const labelColumns = "id, booking_date, amount::text, currency, original_description";

function toLabels(data: unknown): TransactionLabel[] {
  const rows = z.array(labelRow).safeParse(data ?? []);
  if (!rows.success) {
    throw new DocumentStoreError("read");
  }
  return rows.data.map((row) => {
    const amountMinor = decimalToMinor(row.amount);
    if (amountMinor === null) {
      throw new DocumentStoreError("read");
    }
    return { id: row.id, bookingDate: row.booking_date, description: row.original_description, amountMinor, currency: row.currency };
  });
}

function storagePath(userId: string, documentId: string): string {
  return `${userId}/${documentId}`;
}

export async function listDocuments(supabase: SupabaseClient, userId: string): Promise<DocumentRecord[]> {
  const result = await supabase
    .from("documents")
    .select("id, file_name, mime_type, size_bytes, created_at, transaction_id")
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .order("id", { ascending: false })
    .limit(500);
  const rows = z.array(documentRow).safeParse(result.data ?? []);
  if (result.error || !rows.success) {
    throw new DocumentStoreError("read");
  }
  const ids = [...new Set(rows.data.flatMap((row) => (row.transaction_id ? [row.transaction_id] : [])))];
  const labels = new Map<string, TransactionLabel>();
  for (let index = 0; index < ids.length; index += 100) {
    const chunk = await supabase.from("transactions").select(labelColumns).eq("user_id", userId).in("id", ids.slice(index, index + 100));
    if (chunk.error) {
      throw new DocumentStoreError("read");
    }
    for (const label of toLabels(chunk.data)) {
      labels.set(label.id, label);
    }
  }
  return rows.data.map((row) => ({
    id: row.id,
    fileName: row.file_name,
    mimeType: row.mime_type,
    sizeBytes: row.size_bytes,
    createdAt: row.created_at,
    transaction: row.transaction_id ? (labels.get(row.transaction_id) ?? null) : null,
  }));
}

export async function readTransactionLabel(supabase: SupabaseClient, userId: string, transactionId: string): Promise<TransactionLabel | null> {
  const result = await supabase.from("transactions").select(labelColumns).eq("user_id", userId).eq("id", transactionId).limit(1);
  if (result.error) {
    throw new DocumentStoreError("read");
  }
  return toLabels(result.data)[0] ?? null;
}

/** The latest transactions, to choose one for a document. */
export async function listRecentTransactionLabels(supabase: SupabaseClient, userId: string): Promise<TransactionLabel[]> {
  const result = await supabase
    .from("transactions")
    .select(labelColumns)
    .eq("user_id", userId)
    .order("booking_date", { ascending: false })
    .order("id", { ascending: false })
    .limit(100);
  if (result.error) {
    throw new DocumentStoreError("read");
  }
  return toLabels(result.data);
}

/** How many documents each of these transactions has. */
export async function countDocumentsByTransaction(supabase: SupabaseClient, userId: string, transactionIds: readonly string[]): Promise<Map<string, number>> {
  const counts = new Map<string, number>();
  if (transactionIds.length === 0) {
    return counts;
  }
  const result = await supabase.from("documents").select("transaction_id").eq("user_id", userId).in("transaction_id", [...transactionIds]);
  const rows = z.array(z.object({ transaction_id: z.string().uuid() })).safeParse(result.data ?? []);
  if (result.error || !rows.success) {
    throw new DocumentStoreError("read");
  }
  for (const row of rows.data) {
    counts.set(row.transaction_id, (counts.get(row.transaction_id) ?? 0) + 1);
  }
  return counts;
}

export type DocumentCoverage = { year: number; business: number; withDocument: number };

/** Of the movements marked as business in a year, how many have at least one document. */
export async function readDocumentCoverage(supabase: SupabaseClient, userId: string, year: number): Promise<DocumentCoverage> {
  const from = `${year}-01-01`;
  const to = `${year}-12-31`;
  const business = await supabase
    .from("transactions")
    .select("id", { count: "exact", head: true })
    .eq("user_id", userId)
    .eq("activity_scope", "business")
    .gte("booking_date", from)
    .lte("booking_date", to);
  if (business.error || typeof business.count !== "number") {
    throw new DocumentStoreError("read");
  }
  if (business.count === 0) {
    return { year, business: 0, withDocument: 0 };
  }

  const attached = new Set<string>();
  for (let start = 0; ; start += 1000) {
    const page = await supabase
      .from("documents")
      .select("transaction_id")
      .eq("user_id", userId)
      .not("transaction_id", "is", null)
      .order("id", { ascending: true })
      .range(start, start + 999);
    const rows = z.array(z.object({ transaction_id: z.string().uuid() })).safeParse(page.data ?? []);
    if (page.error || !rows.success) {
      throw new DocumentStoreError("read");
    }
    for (const row of rows.data) {
      attached.add(row.transaction_id);
    }
    if (rows.data.length < 1000) {
      break;
    }
  }

  const ids = [...attached];
  let withDocument = 0;
  for (let index = 0; index < ids.length; index += 100) {
    const chunk = await supabase
      .from("transactions")
      .select("id", { count: "exact", head: true })
      .eq("user_id", userId)
      .eq("activity_scope", "business")
      .gte("booking_date", from)
      .lte("booking_date", to)
      .in("id", ids.slice(index, index + 100));
    if (chunk.error || typeof chunk.count !== "number") {
      throw new DocumentStoreError("read");
    }
    withDocument += chunk.count;
  }
  return { year, business: business.count, withDocument };
}

/** Saves the row, then the file. If the file cannot be stored, the row is removed again. */
export async function createDocument(
  supabase: SupabaseClient,
  userId: string,
  input: { fileName: string; mimeType: DocumentType; bytes: Uint8Array; transactionId: string | null },
): Promise<string> {
  const id = crypto.randomUUID();
  const path = storagePath(userId, id);
  const inserted = await supabase
    .from("documents")
    .insert({
      id,
      user_id: userId,
      transaction_id: input.transactionId,
      file_name: input.fileName,
      mime_type: input.mimeType,
      size_bytes: input.bytes.length,
      storage_path: path,
    })
    .select("id");
  if (inserted.error) {
    // 23503: the transaction does not exist or belongs to someone else.
    throw new DocumentStoreError(inserted.error.code === "23503" ? "transaction" : "save");
  }
  const uploaded = await supabase.storage.from(bucket).upload(path, input.bytes, { contentType: input.mimeType, upsert: false });
  if (uploaded.error) {
    await supabase.from("documents").delete().eq("id", id).eq("user_id", userId);
    throw new DocumentStoreError("save");
  }
  return id;
}

async function readOwnDocument(supabase: SupabaseClient, userId: string, documentId: string) {
  const result = await supabase.from("documents").select("id, file_name, mime_type, transaction_id").eq("user_id", userId).eq("id", documentId).maybeSingle();
  if (result.error) {
    throw new DocumentStoreError("read");
  }
  const row = z
    .object({ id: z.string().uuid(), file_name: z.string(), mime_type: z.enum(documentTypes), transaction_id: z.string().uuid().nullable() })
    .safeParse(result.data);
  if (!row.success) {
    throw new DocumentStoreError("missing");
  }
  return row.data;
}

/** The file first, then the row: a row never points at nothing by accident. */
export async function deleteDocument(supabase: SupabaseClient, userId: string, documentId: string): Promise<void> {
  const row = await readOwnDocument(supabase, userId, documentId);
  const removed = await supabase.storage.from(bucket).remove([storagePath(userId, row.id)]);
  if (removed.error) {
    throw new DocumentStoreError("delete");
  }
  const deleted = await supabase.from("documents").delete().eq("id", row.id).eq("user_id", userId).select("id");
  if (deleted.error || (deleted.data ?? []).length !== 1) {
    throw new DocumentStoreError("delete");
  }
}

export async function setDocumentTransaction(supabase: SupabaseClient, userId: string, documentId: string, transactionId: string | null): Promise<void> {
  const updated = await supabase.from("documents").update({ transaction_id: transactionId }).eq("id", documentId).eq("user_id", userId).select("id");
  if (updated.error) {
    throw new DocumentStoreError(updated.error.code === "23503" ? "transaction" : "save");
  }
  if ((updated.data ?? []).length !== 1) {
    throw new DocumentStoreError("missing");
  }
}

export async function downloadDocument(
  supabase: SupabaseClient,
  userId: string,
  documentId: string,
): Promise<{ fileName: string; mimeType: DocumentType; file: Blob }> {
  const row = await readOwnDocument(supabase, userId, documentId);
  const file = await supabase.storage.from(bucket).download(storagePath(userId, row.id));
  if (file.error || !file.data) {
    throw new DocumentStoreError("missing");
  }
  return { fileName: row.file_name, mimeType: row.mime_type, file: file.data };
}

/** The transaction a document is attached to, or null. */
export async function readDocumentTransaction(supabase: SupabaseClient, userId: string, documentId: string): Promise<TransactionLabel | null> {
  const row = await readOwnDocument(supabase, userId, documentId);
  return row.transaction_id ? readTransactionLabel(supabase, userId, row.transaction_id) : null;
}

/** When the user agreed to send whole documents to the model provider, or null. */
export async function readReadingConsent(supabase: SupabaseClient, userId: string): Promise<string | null> {
  const result = await supabase.from("profiles").select("document_reading_consent_at").eq("id", userId).maybeSingle();
  if (result.error) {
    throw new DocumentStoreError("read");
  }
  const row = z.object({ document_reading_consent_at: z.string().nullable() }).safeParse(result.data);
  return row.success ? row.data.document_reading_consent_at : null;
}

export async function saveReadingConsent(supabase: SupabaseClient, userId: string, consent: boolean): Promise<void> {
  const result = await supabase
    .from("profiles")
    .update({ document_reading_consent_at: consent ? new Date().toISOString() : null })
    .eq("id", userId)
    .select("id");
  if (result.error || (result.data ?? []).length !== 1) {
    throw new DocumentStoreError("save");
  }
}

/** Counts one reading in the database. Null when the user's limit or the service limit is reached. */
export async function recordDocumentRead(supabase: SupabaseClient): Promise<number | null> {
  const result = await supabase.rpc("record_document_read");
  const count = z.number().int().safeParse(result.data);
  if (result.error || !count.success) {
    throw new DocumentStoreError("read");
  }
  return count.data < 1 ? null : count.data;
}

/** Business payments of a year with no document attached, newest first. For the list of invoices still to find. */
export async function listUndocumentedExpenses(supabase: SupabaseClient, userId: string, year: number): Promise<UndocumentedExpense[]> {
  const attached = new Set<string>();
  for (let start = 0; ; start += 1000) {
    const page = await supabase.from("documents").select("transaction_id").eq("user_id", userId).not("transaction_id", "is", null).order("id", { ascending: true }).range(start, start + 999);
    const rows = z.array(z.object({ transaction_id: z.string().uuid() })).safeParse(page.data ?? []);
    if (page.error || !rows.success) {
      throw new DocumentStoreError("read");
    }
    for (const row of rows.data) {
      attached.add(row.transaction_id);
    }
    if (rows.data.length < 1000) {
      break;
    }
  }
  const shape = z.array(
    z.object({ id: z.string().uuid(), booking_date: z.string(), amount: z.string(), original_description: z.string(), category: z.string(), vat_treatment: z.string().nullable() }),
  );
  const out: UndocumentedExpense[] = [];
  for (let start = 0; ; start += 1000) {
    const page = await supabase
      .from("transactions")
      .select("id, booking_date, amount::text, original_description, category, vat_treatment")
      .eq("user_id", userId)
      .eq("activity_scope", "business")
      .eq("currency", "EUR")
      .lt("amount", 0)
      .gte("booking_date", `${year}-01-01`)
      .lte("booking_date", `${year}-12-31`)
      .order("booking_date", { ascending: false })
      .order("id", { ascending: true })
      .range(start, start + 999);
    const rows = shape.safeParse(page.data ?? []);
    if (page.error || !rows.success) {
      throw new DocumentStoreError("read");
    }
    for (const row of rows.data) {
      const amountMinor = decimalToMinor(row.amount);
      if (!attached.has(row.id) && amountMinor !== null) {
        out.push({ id: row.id, description: row.original_description, bookingDate: row.booking_date, amountMinor, category: row.category, vatTreatment: row.vat_treatment });
      }
    }
    if (rows.data.length < 1000) {
      break;
    }
  }
  return out;
}
