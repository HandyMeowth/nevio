"use client";

import { useActionState, useState } from "react";
import { UserCheck } from "lucide-react";
import { Card } from "@/components/ui/card";
import { requestGestorAction, type GestorRequestState } from "@/features/gestor/services/actions";
import type { UiLocale } from "@/lib/i18n/locale";

const text = {
  es: {
    title: "¿Prefieres que un gestor lo presente por ti?",
    body: "NEVIO prepara tus cifras y el fichero oficial. Si quieres que un gestor profesional los revise y los presente en tu nombre, dínoslo: estamos cerrando el acuerdo con una gestoría colaboradora y te escribiremos con el precio para clientes de NEVIO antes de nada. Sin compromiso.",
    need: "¿Para qué?",
    quarterly: "Trimestrales (303 y 130)",
    renta: "La Renta",
    both: "Las dos",
    send: "Avisarme",
    sending: "Enviando…",
    sent: "Hecho. Te escribiremos a tu correo.",
    error: "No se pudo enviar. Vuelve a intentarlo.",
    demo: "En la demo no se envía nada.",
  },
  en: {
    title: "Would you rather have a gestor file for you?",
    body: "NEVIO prepares your figures and the official file. If you want a professional gestor to check them and file them on your behalf, tell us: we are closing an agreement with a partner gestoría and will write to you with the price for NEVIO customers before anything else. No commitment.",
    need: "For what?",
    quarterly: "Quarterly returns (303 and 130)",
    renta: "The Renta",
    both: "Both",
    send: "Let me know",
    sending: "Sending…",
    sent: "Done. We will write to your email.",
    error: "It could not be sent. Try again.",
    demo: "In the demo, nothing is sent.",
  },
} as const;

const idle: GestorRequestState = { status: "idle" };
const green = "inline-flex items-center justify-center rounded-control bg-[#16a34a] px-4 py-2 text-sm font-semibold text-white hover:bg-[#15803d] disabled:opacity-60";

/** The way to a gestor who files for the person. The same in the app and the demo; the demo sends nothing. */
export function GestorCard({ locale, demo = false }: { locale: UiLocale; demo?: boolean }) {
  const t = text[locale];
  const [state, action, pending] = useActionState(requestGestorAction, idle);
  const [demoSent, setDemoSent] = useState(false);
  const done = state.status === "sent" || demoSent;
  return (
    <Card className="p-5">
      <h2 className="flex items-center gap-2 text-xl font-semibold text-navy">
        <UserCheck aria-hidden="true" className="h-5 w-5 text-brand-action" />
        {t.title}
      </h2>
      <p className="mt-2 max-w-2xl text-sm leading-6 text-ink">{t.body}</p>
      {done ? (
        <p className="mt-4 text-sm font-semibold text-sage-ink" role="status">
          {demo ? t.demo : t.sent}
        </p>
      ) : (
        <form
          action={demo ? undefined : action}
          onSubmit={
            demo
              ? (event) => {
                  event.preventDefault();
                  setDemoSent(true);
                }
              : undefined
          }
          className="mt-4 flex flex-wrap items-end gap-3"
        >
          <fieldset className="flex flex-wrap gap-3 text-sm text-ink">
            <legend className="mb-1 text-sm font-medium text-navy">{t.need}</legend>
            {(["quarterly", "renta", "both"] as const).map((need) => (
              <label key={need} className="flex items-center gap-2">
                <input type="radio" name="need" value={need} defaultChecked={need === "both"} />
                {t[need]}
              </label>
            ))}
          </fieldset>
          <button type="submit" disabled={pending} className={green}>
            {pending ? t.sending : t.send}
          </button>
          {state.status === "error" ? (
            <p className="w-full text-sm text-danger" role="alert">
              {t.error}
            </p>
          ) : null}
        </form>
      )}
    </Card>
  );
}
