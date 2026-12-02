import { transactionsToCsv } from "@/features/finance/export-format";
import { exportTransactions, readDataExport } from "@/features/finance/services/export";
import { FinanceStoreError } from "@/features/finance/services/store";
import { getSessionContext } from "@/lib/auth/session";

const privateHeaders = { "Cache-Control": "no-store" };

function privateJson(body: unknown, status: number) {
  return Response.json(body, { status, headers: privateHeaders });
}

export async function GET(request: Request) {
  const context = await getSessionContext();
  if (!context) {
    return privateJson({ ok: false }, 401);
  }
  const format = new URL(request.url).searchParams.get("format");
  if (format !== "json" && format !== "csv") {
    return privateJson({ ok: false }, 400);
  }
  try {
    const data = await readDataExport(context.supabase, context.user.id);
    if (format === "csv") {
      return new Response(transactionsToCsv(exportTransactions(data)), {
        headers: {
          ...privateHeaders,
          "Content-Type": "text/csv; charset=utf-8",
          "Content-Disposition": 'attachment; filename="nevio-transactions.csv"',
        },
      });
    }
    return new Response(JSON.stringify(data), {
      headers: {
        ...privateHeaders,
        "Content-Type": "application/json; charset=utf-8",
        "Content-Disposition": 'attachment; filename="nevio-data.json"',
      },
    });
  } catch (error) {
    if (error instanceof FinanceStoreError) {
      return privateJson({ ok: false }, 500);
    }
    throw error;
  }
}
