"use client";

import { useActionState, useState } from "react";
import { UserCheck } from "lucide-react";
import { Card } from "@/components/ui/card";
import { requestGestorAction, type GestorRequestState } from "@/features/gestor/services/actions";
import { gestorPartner, partnerLink, partnerMode, quarterlyNeedLabel } from "@/features/gestor/partner";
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
    partnerBody: (name: string, percent: number, months: number) =>
      `NEVIO prepara tus cifras y el fichero oficial. ${name}, gestoría colaboradora y Colaborador Social de la AEAT, revisa y presenta por ti, con un ${percent} % de descuento en sus servicios recurrentes durante ${months} meses para clientes de NEVIO.`,
    partnerGo: (name: string) => `Ir a ${name}`,
    partnerShare: "Cuando contrates, comparte tus cifras con un enlace de solo lectura desde Ajustes.",
    partnerEnglish: "Te atienden también en inglés; el asesoramiento en inglés es por escrito.",
    partnerConsent: (name: string) => `Acepto que NEVIO envíe a ${name} mi correo y lo que necesito, para que me escriban.`,
    partnerSend: (name: string) => `Enviar mi solicitud a ${name}`,
    partnerSent: (name: string) => `Hecho. ${name} te escribirá a tu correo. Te hemos enviado una copia de la solicitud.`,
    partnerNext: "Si contratas, dales acceso de solo lectura a tus cifras desde Ajustes. Si al final no sigues con ellos, no cambia nada: presentas tú con el fichero o envías el dossier a tu gestor, en «Tres maneras de presentar».",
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
    partnerBody: (name: string, percent: number, months: number) =>
      `NEVIO prepares your figures and the official file. ${name}, our partner gestoría and an AEAT Colaborador Social (authorised to file on behalf of clients), checks and files for you, with ${percent}% off their recurring services for ${months} months for NEVIO customers.`,
    partnerGo: (name: string) => `Go to ${name}`,
    partnerShare: "Once you sign up, share your figures with a read-only link from Settings.",
    partnerEnglish: "They serve you in English too; advice in English is given in writing.",
    partnerConsent: (name: string) => `I agree that NEVIO sends ${name} my email and what I need, so they can write to me.`,
    partnerSend: (name: string) => `Send my request to ${name}`,
    partnerSent: (name: string) => `Done. ${name} will write to your email. We have sent you a copy of the request.`,
    partnerNext: "If you sign up, give them read-only access to your figures from Settings. If you decide not to go ahead, nothing changes: you file yourself with the file or send the dossier to your gestor, under \u201cThree ways to file\u201d.",
  },
} as const;

const idle: GestorRequestState = { status: "idle" };
const green = "inline-flex items-center justify-center rounded-control bg-[#16a34a] px-4 py-2 text-sm font-semibold text-white hover:bg-[#15803d] disabled:opacity-60";

/** The way to a gestor who files for the person. The same in the app and the demo; the demo sends nothing. */
export function GestorCard({ locale, demo = false, modules = false }: { locale: UiLocale; demo?: boolean; /** Under módulos the quarterly form on the calendar is the 131. The stored choice stays "quarterly". */ modules?: boolean }) {
  const t = text[locale === "es" ? "es" : "en"];
  const quarterly = quarterlyNeedLabel(locale === "es" ? "es" : "en", modules);
  const [state, action, pending] = useActionState(requestGestorAction, idle);
  const [demoSent, setDemoSent] = useState(false);
  const done = state.status === "sent" || demoSent;
  const [need, setNeed] = useState<"quarterly" | "renta" | "both">("both");
  const mode = partnerMode(gestorPartner);
  // With the partner's landing page agreed, the card sends the person there instead of collecting a request.
  if (mode === "landing" && gestorPartner.landingUrl) {
    return (
      <Card id="gestor" className="scroll-mt-6 p-5">
        <h2 className="flex items-center gap-2 text-xl font-semibold text-navy">
          <UserCheck aria-hidden="true" className="h-5 w-5 text-brand-action" />
          {t.title}
        </h2>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-ink">{t.partnerBody(gestorPartner.name, gestorPartner.discountPercent, gestorPartner.months)}</p>
        <div className="mt-4 flex flex-wrap items-end gap-3">
          <fieldset className="flex flex-wrap gap-3 text-sm text-ink">
            <legend className="mb-1 text-sm font-medium text-navy">{t.need}</legend>
            {(["quarterly", "renta", "both"] as const).map((item) => (
              <label key={item} className="flex items-center gap-2">
                <input type="radio" name="need" value={item} checked={need === item} onChange={() => setNeed(item)} />
                {item === "quarterly" ? quarterly : t[item]}
              </label>
            ))}
          </fieldset>
          <a href={partnerLink(gestorPartner.landingUrl, need)} target="_blank" rel="noopener" className={green}>
            {t.partnerGo(gestorPartner.name)}
          </a>
        </div>
        <p className="mt-3 text-xs leading-5 text-muted">{t.partnerShare}</p>
      </Card>
    );
  }
  const toPartner = mode === "email";
  return (
    <Card id="gestor" className="scroll-mt-6 p-5">
      <h2 className="flex items-center gap-2 text-xl font-semibold text-navy">
        <UserCheck aria-hidden="true" className="h-5 w-5 text-brand-action" />
        {t.title}
      </h2>
      <p className="mt-2 max-w-2xl text-sm leading-6 text-ink">
        {toPartner ? t.partnerBody(gestorPartner.name, gestorPartner.discountPercent, gestorPartner.months) : t.body}
      </p>
      {toPartner ? <p className="mt-1 max-w-2xl text-sm leading-6 text-muted">{t.partnerEnglish}</p> : null}
      {done ? (
        <div className="mt-4 space-y-1" role="status">
          <p className="text-sm font-semibold text-sage-ink">{toPartner ? t.partnerSent(gestorPartner.name) : demo ? t.demo : t.sent}</p>
          {toPartner ? <p className="max-w-2xl text-sm leading-6 text-muted">{t.partnerNext}</p> : null}
          {toPartner && demo ? <p className="text-xs text-muted">{t.demo}</p> : null}
        </div>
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
                {need === "quarterly" ? quarterly : t[need]}
              </label>
            ))}
          </fieldset>
          {toPartner ? (
            <>
              <input type="hidden" name="locale" value={locale === "en" ? "en" : "es"} />
              <label className="flex w-full items-start gap-2 text-sm text-ink">
                <input type="checkbox" name="consent" required className="mt-1" />
                {t.partnerConsent(gestorPartner.name)}
              </label>
            </>
          ) : null}
          <button type="submit" disabled={pending} className={green}>
            {pending ? t.sending : toPartner ? t.partnerSend(gestorPartner.name) : t.send}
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
