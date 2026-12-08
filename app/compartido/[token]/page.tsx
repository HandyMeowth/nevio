import type { Metadata } from "next";
import { Suspense } from "react";
import { Wordmark } from "@/components/brand/Wordmark";
import { Card } from "@/components/ui/card";
import { isShareToken } from "@/features/gestor/share-token";
import { demoShareToken, demoSharedData } from "@/features/gestor/demo-share";
import { todayIso } from "@/features/taxes/calendar";
import { connection } from "next/server";
import { quarterFigures } from "@/features/gestor/quarters";
import { readSharedData, ShareStoreError } from "@/features/gestor/services/shares";
import { formatDate, formatMoney } from "@/lib/i18n/format";

export const metadata: Metadata = {
  title: "Datos compartidos con su gestor",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

export default function SharedPage({ params }: { params: Promise<{ token: string }> }) {
  return (
    <Suspense fallback={null}>
      <Shared params={params} />
    </Suspense>
  );
}

const money = (minor: number) => formatMoney(minor, "EUR", "es");
const field = "mt-1 w-full rounded-control border border-line bg-surface px-3 py-2 text-sm";

function Closed() {
  return (
    <Card className="p-5">
      <h1 className="text-2xl font-semibold text-navy">Este enlace ya no está disponible</h1>
      <p className="mt-2 text-sm leading-6 text-muted">Ha caducado o se ha cerrado. Pide un enlace nuevo a tu cliente: lo crea en NEVIO, en Ajustes.</p>
    </Card>
  );
}

async function Shared({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  await connection();
  let data = null;
  let failed = false;
  const demo = token === demoShareToken;
  if (demo) {
    data = demoSharedData(todayIso(new Date(), "Europe/Madrid"));
  } else if (isShareToken(token)) {
    try {
      data = await readSharedData(token);
    } catch (error) {
      if (!(error instanceof ShareStoreError)) throw error;
      failed = true;
    }
  }
  const quarters = data ? quarterFigures(data) : [];
  return (
    <div className="min-h-full bg-paper">
      <header className="mx-auto flex w-full max-w-4xl items-center justify-between px-5 py-6">
        <Wordmark />
        <span className="rounded-pill bg-brand-soft px-3 py-1 text-xs font-semibold text-brand-action">Solo lectura</span>
      </header>
      <main id="main" lang="es" className="mx-auto w-full max-w-4xl space-y-6 px-5 pb-16">
        {!data ? (
          failed ? (
            <Card className="p-5">
              <p className="text-sm text-danger" role="alert">No se pudieron leer las cifras. Vuelve a intentarlo en unos minutos.</p>
            </Card>
          ) : (
            <Closed />
          )
        ) : (
          <>
            {demo ? (
              <p className="rounded-control bg-coral-soft px-4 py-3 text-sm font-semibold text-coral-ink">
                Ejemplo con datos ficticios: así ve un gestor lo que le comparte un cliente de NEVIO. Los ficheros también se pueden descargar.
              </p>
            ) : null}
            <section>
              <h1 className="text-3xl font-semibold tracking-tight text-navy">Actividad de {data.displayName} en 2026</h1>
              <p className="mt-2 text-sm leading-6 text-muted">
                Compartido por tu cliente desde NEVIO hasta el {formatDate(data.expiresAt.slice(0, 10), "es")}. Son las cifras que ha registrado: facturas emitidas en NEVIO y pagos de su banco marcados como actividad, con el IVA que indicó. NEVIO no presenta ni asesora.
              </p>
            </section>

            <Card className="overflow-x-auto p-5">
              <h2 className="text-xl font-semibold text-navy">Por trimestre</h2>
              <table className="mt-3 w-full min-w-[640px] text-sm">
                <thead>
                  <tr className="text-left text-xs uppercase tracking-wide text-muted">
                    <th className="py-2">Trimestre</th>
                    <th className="py-2 text-right">Base facturada</th>
                    <th className="py-2 text-right">IVA repercutido</th>
                    <th className="py-2 text-right">Retenciones</th>
                    <th className="py-2 text-right">Base de gastos</th>
                    <th className="py-2 text-right">IVA soportado</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line tabular-nums">
                  {quarters.map((q) => (
                    <tr key={q.quarter}>
                      <td className="py-2 font-semibold text-navy">
                        {q.quarter}T <span className="font-normal text-muted">({q.invoices} facturas)</span>
                      </td>
                      <td className="py-2 text-right">{money(q.incomeBaseMinor)}</td>
                      <td className="py-2 text-right">{money(q.vatChargedMinor)}</td>
                      <td className="py-2 text-right">{money(q.withholdingMinor)}</td>
                      <td className="py-2 text-right">{money(q.expenseBaseMinor)}</td>
                      <td className="py-2 text-right">
                        {money(q.vatPaidMinor)}
                        {q.incompleteExpenses > 0 ? <span className="block text-xs text-coral-ink">{q.incompleteExpenses} pago(s) sin IVA indicado</span> : null}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </Card>

            <Card className="p-5">
              <h2 className="text-xl font-semibold text-navy">Descargas</h2>
              <p className="mt-2 text-sm leading-6 text-muted">
                Los movimientos de la actividad en CSV, y los libros registro de IVA e IRPF en el formato de la AEAT, listos para importar en Renta Web o en vuestro programa. El NIF y el nombre solo se usan para el fichero: no se guardan.
              </p>
              <a href={`/compartido/${token}/movimientos`} className="mt-4 inline-flex rounded-control bg-[#16a34a] px-4 py-2 text-sm font-semibold text-white hover:bg-[#15803d]">
                Descargar los movimientos (CSV)
              </a>
              <form method="post" action={`/compartido/${token}/libros`} className="mt-5 grid gap-3 sm:grid-cols-3">
                <label className="block text-xs font-medium text-navy">NIF del cliente<input name="aeatTaxId" required className={field} /></label>
                <label className="block text-xs font-medium text-navy">Apellidos<input name="aeatSurnames" required className={field} /></label>
                <label className="block text-xs font-medium text-navy">Nombre<input name="aeatFirstName" required className={field} /></label>
                <label className="block text-xs font-medium text-navy">
                  Tipo de actividad
                  <select name="activityType" className={field} defaultValue="03">
                    <option value="03">03: actividad profesional</option>
                    <option value="05">05: actividad empresarial</option>
                  </select>
                </label>
                <label className="block text-xs font-medium text-navy">Epígrafe IAE<input name="iae" required maxLength={4} className={field} /></label>
                <label className="block text-xs font-medium text-navy">
                  Hasta el trimestre
                  <select name="quarter" className={field} defaultValue="4">
                    {[1, 2, 3, 4].map((q) => (
                      <option key={q} value={q}>{q}T</option>
                    ))}
                  </select>
                </label>
                <div className="sm:col-span-3">
                  <button type="submit" className="rounded-control bg-[#16a34a] px-4 py-2 text-sm font-semibold text-white hover:bg-[#15803d]">
                    Descargar los libros registro (XLSX)
                  </button>
                </div>
              </form>
            </Card>

            <Card className="overflow-x-auto p-5">
              <h2 className="text-xl font-semibold text-navy">Facturas emitidas</h2>
              {data.invoices.length === 0 ? (
                <p className="mt-2 text-sm text-muted">Ninguna factura emitida en NEVIO en 2026.</p>
              ) : (
                <table className="mt-3 w-full min-w-[560px] text-sm">
                  <thead>
                    <tr className="text-left text-xs uppercase tracking-wide text-muted">
                      <th className="py-2">Factura</th>
                      <th className="py-2">Fecha</th>
                      <th className="py-2">Cliente</th>
                      <th className="py-2 text-right">Base</th>
                      <th className="py-2 text-right">IVA</th>
                      <th className="py-2 text-right">Total</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line tabular-nums">
                    {data.invoices.map((invoice) => (
                      <tr key={`${invoice.series}-${invoice.number}`}>
                        <td className="py-2">{invoice.series}-{invoice.number}{invoice.rectifying ? " (rectificativa)" : ""}</td>
                        <td className="py-2">{formatDate(invoice.issueDate, "es")}</td>
                        <td className="py-2">{invoice.client.legalName}</td>
                        <td className="py-2 text-right">{money(invoice.baseMinor)}</td>
                        <td className="py-2 text-right">{money(invoice.vatMinor)}</td>
                        <td className="py-2 text-right">{money(invoice.totalMinor)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </Card>
          </>
        )}
      </main>
    </div>
  );
}
