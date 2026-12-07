"use client";

import { useActionState, useState } from "react";
import { Link2 } from "lucide-react";
import { Card } from "@/components/ui/card";
import { createShareAction, revokeShareAction, type ShareState } from "@/features/gestor/services/actions";
import { formatDate } from "@/lib/i18n/format";
import type { UiLocale } from "@/lib/i18n/locale";

const text = {
  es: {
    title: "Acceso para tu gestor",
    body: "Un enlace de solo lectura con tus cifras de 2026 por trimestre, tus facturas y tus gastos de la actividad, y la descarga de los libros registro. Sin cuenta de NEVIO. Caduca a los 90 días y lo puedes cerrar cuando quieras.",
    create: "Crear el enlace",
    renew: "Crear un enlace nuevo",
    revoke: "Cerrar el enlace",
    open: (until: string) => `Hay un enlace abierto hasta el ${until}.`,
    opened: (date: string) => `Tu gestor lo abrió por última vez el ${date}.`,
    created: "Copia el enlace y envíaselo a tu gestor. Por seguridad no se vuelve a mostrar: si lo pierdes, crea uno nuevo.",
    copy: "Copiar",
    copied: "Copiado",
    revoked: "Enlace cerrado.",
    error: "No se pudo hacer. Vuelve a intentarlo.",
    missing: "Disponible en cuanto se active en tu cuenta.",
    demo: "En la demo no se crea ningún enlace.",
  },
  en: {
    title: "Access for your gestor",
    body: "A read-only link with your 2026 figures by quarter, your invoices and your business expenses, and the record books download. No NEVIO account needed. It expires after 90 days and you can close it whenever you want.",
    create: "Create the link",
    renew: "Create a new link",
    revoke: "Close the link",
    open: (until: string) => `A link is open until ${until}.`,
    opened: (date: string) => `Your gestor last opened it on ${date}.`,
    created: "Copy the link and send it to your gestor. For safety it is not shown again: if you lose it, create a new one.",
    copy: "Copy",
    copied: "Copied",
    revoked: "Link closed.",
    error: "It did not work. Try again.",
    missing: "Available as soon as it is switched on for your account.",
    demo: "In the demo, no link is created.",
  },
} as const;

const green = "inline-flex items-center justify-center rounded-control bg-[#16a34a] px-4 py-2 text-sm font-semibold text-white hover:bg-[#15803d] disabled:opacity-60";
const idle: ShareState = { status: "idle" };

export function GestorShareCard({
  locale,
  active,
  demo = false,
}: {
  locale: UiLocale;
  active: { expiresAt: string; lastOpenedAt: string | null } | null | "missing";
  demo?: boolean;
}) {
  const t = text[locale];
  const [created, create, creating] = useActionState(createShareAction, idle);
  const [revoked, revoke, revoking] = useActionState(revokeShareAction, idle);
  const [copied, setCopied] = useState(false);
  const [demoDone, setDemoDone] = useState(false);
  const open = revoked.status === "revoked" ? null : active === "missing" ? null : active;
  return (
    <Card className="p-5">
      <h2 className="flex items-center gap-2 text-2xl font-semibold text-navy">
        <Link2 aria-hidden="true" className="h-5 w-5 text-brand-action" />
        {t.title}
      </h2>
      <p className="mt-2 max-w-2xl text-sm leading-6 text-muted">{t.body}</p>
      {active === "missing" && !demo ? (
        <p className="mt-3 text-sm text-muted">{t.missing}</p>
      ) : (
        <>
          {open && created.status !== "created" ? (
            <p className="mt-3 text-sm text-ink">
              {t.open(formatDate(open.expiresAt.slice(0, 10), locale))} {open.lastOpenedAt ? t.opened(formatDate(open.lastOpenedAt.slice(0, 10), locale)) : null}
            </p>
          ) : null}
          {created.status === "created" && created.link ? (
            <div className="mt-3 space-y-2">
              <p className="text-sm text-ink">{t.created}</p>
              <div className="flex flex-wrap items-center gap-2">
                <input readOnly value={created.link} onFocus={(event) => event.currentTarget.select()} className="min-w-0 flex-1 rounded-control border border-line bg-surface px-3 py-2 font-mono text-xs" />
                <button
                  type="button"
                  className={green}
                  onClick={() => {
                    void navigator.clipboard?.writeText(created.link ?? "");
                    setCopied(true);
                  }}
                >
                  {copied ? t.copied : t.copy}
                </button>
              </div>
            </div>
          ) : null}
          {revoked.status === "revoked" ? <p className="mt-3 text-sm text-sage-ink">{t.revoked}</p> : null}
          {created.status === "error" || revoked.status === "error" ? <p className="mt-3 text-sm text-danger" role="alert">{t.error}</p> : null}
          {demo && demoDone ? <p className="mt-3 text-sm text-sage-ink">{t.demo}</p> : null}
          <div className="mt-4 flex flex-wrap gap-3">
            {demo ? (
              <button type="button" className={green} onClick={() => setDemoDone(true)}>
                {t.create}
              </button>
            ) : (
              <form action={create}>
                <button type="submit" disabled={creating} className={green}>
                  {open || created.status === "created" ? t.renew : t.create}
                </button>
              </form>
            )}
            {!demo && (open || created.status === "created") ? (
              <form action={revoke}>
                <button type="submit" disabled={revoking} className="inline-flex items-center rounded-control px-4 py-2 text-sm font-semibold text-danger ring-1 ring-line hover:bg-coral-soft">
                  {t.revoke}
                </button>
              </form>
            ) : null}
          </div>
        </>
      )}
    </Card>
  );
}
