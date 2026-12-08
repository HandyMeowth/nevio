"use client";

import { useEffect, useState } from "react";
import { BellRing } from "lucide-react";
import { subscribePushAction, testPushAction, unsubscribePushAction } from "@/features/push/services/actions";
import type { UiLocale } from "@/lib/i18n/locale";

const text = {
  es: {
    title: "Avisos en este dispositivo",
    body: "Además del correo, NEVIO te avisa en el móvil o el ordenador unos días antes de cada plazo, sin importes. En iPhone, instala antes NEVIO en la pantalla de inicio (Compartir › Añadir a pantalla de inicio).",
    on: "Activar los avisos",
    off: "Desactivar en este dispositivo",
    active: "Activados en este dispositivo.",
    denied: "Los avisos están bloqueados en este navegador: actívalos en sus ajustes.",
    unsupported: "Este navegador no admite avisos. En iPhone, abre NEVIO desde la pantalla de inicio.",
    failed: "No se pudo activar. Vuelve a intentarlo.",
    demo: "En la demo no se activa nada.",
    test: "Enviar un aviso de prueba",
    testSent: "Enviado: debería aparecer en unos segundos.",
    testFailed: "No llegó. Desactiva y vuelve a activar los avisos.",
  },
  en: {
    title: "Alerts on this device",
    body: "On top of the email, NEVIO alerts you on your phone or computer a few days before each deadline, with no amounts. On iPhone, first add NEVIO to the home screen (Share › Add to Home Screen).",
    on: "Turn alerts on",
    off: "Turn off on this device",
    active: "On for this device.",
    denied: "Alerts are blocked in this browser: allow them in its settings.",
    unsupported: "This browser does not support alerts. On iPhone, open NEVIO from the home screen.",
    failed: "It could not be turned on. Try again.",
    demo: "In the demo, nothing is turned on.",
    test: "Send a test alert",
    testSent: "Sent: it should show in a few seconds.",
    testFailed: "It did not arrive. Turn the alerts off and on again.",
  },
} as const;

function keyBytes(base64: string): Uint8Array<ArrayBuffer> {
  const padded = (base64 + "=".repeat((4 - (base64.length % 4)) % 4)).replace(/-/g, "+").replace(/_/g, "/");
  const raw = atob(padded);
  const bytes = new Uint8Array(new ArrayBuffer(raw.length));
  for (let i = 0; i < raw.length; i += 1) bytes[i] = raw.charCodeAt(i);
  return bytes;
}

type Status = "loading" | "unsupported" | "denied" | "off" | "on" | "failed";

/** Turns the filing alerts on or off for this browser. Shown only once the VAPID key is set. */
export function PushToggle({ locale, publicKey, demo = false }: { locale: UiLocale; publicKey: string; demo?: boolean }) {
  const t = text[locale];
  const [status, setStatus] = useState<Status>("loading");
  const [busy, setBusy] = useState(false);
  const [demoOn, setDemoOn] = useState(false);
  const [test, setTest] = useState<"idle" | "sent" | "failed">("idle");

  useEffect(() => {
    let cancelled = false;
    async function check() {
      if (!("serviceWorker" in navigator) || !("PushManager" in window) || !("Notification" in window)) {
        if (!cancelled) setStatus("unsupported");
        return;
      }
      if (Notification.permission === "denied") {
        if (!cancelled) setStatus("denied");
        return;
      }
      const registration = await navigator.serviceWorker.getRegistration("/");
      const existing = await registration?.pushManager.getSubscription();
      if (!cancelled) setStatus(existing ? "on" : "off");
    }
    void check();
    return () => {
      cancelled = true;
    };
  }, []);

  async function turnOn() {
    setBusy(true);
    try {
      const permission = await Notification.requestPermission();
      if (permission !== "granted") {
        setStatus(permission === "denied" ? "denied" : "off");
        return;
      }
      const registration = await navigator.serviceWorker.register("/sw.js", { scope: "/" });
      await navigator.serviceWorker.ready;
      const subscription = await registration.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: keyBytes(publicKey) });
      setStatus((await subscribePushAction(subscription.toJSON())) ? "on" : "failed");
    } catch {
      setStatus("failed");
    } finally {
      setBusy(false);
    }
  }

  async function turnOff() {
    setBusy(true);
    try {
      const registration = await navigator.serviceWorker.getRegistration("/");
      const subscription = await registration?.pushManager.getSubscription();
      if (subscription) {
        await unsubscribePushAction(subscription.endpoint);
        await subscription.unsubscribe();
      }
      setStatus("off");
    } finally {
      setBusy(false);
    }
  }

  const green = "inline-flex items-center justify-center rounded-control bg-[#16a34a] px-4 py-2 text-sm font-semibold text-white hover:bg-[#15803d] disabled:opacity-60";
  return (
    <section className="rounded-card border border-line bg-surface p-5 shadow-card" aria-labelledby="push-heading">
      <h2 id="push-heading" className="flex items-center gap-2 text-lg font-semibold text-navy">
        <BellRing aria-hidden="true" className="h-5 w-5 text-brand-action" />
        {t.title}
      </h2>
      <p className="mt-2 max-w-2xl text-sm leading-6 text-muted">{t.body}</p>
      <div className="mt-4 flex flex-wrap items-center gap-3 text-sm">
        {demo ? (
          <>
            <button type="button" className={green} onClick={() => setDemoOn(true)}>
              {t.on}
            </button>
            {demoOn ? <span className="text-sage-ink">{t.demo}</span> : null}
          </>
        ) : status === "on" ? (
          <>
            <span className="font-semibold text-sage-ink">{t.active}</span>
            <button
              type="button"
              disabled={busy}
              onClick={async () => setTest((await testPushAction(locale)) ? "sent" : "failed")}
              className={green}
            >
              {t.test}
            </button>
            <button type="button" disabled={busy} onClick={turnOff} className="rounded-control px-3 py-2 font-semibold text-navy ring-1 ring-line hover:bg-paper">
              {t.off}
            </button>
            {test === "sent" ? <span className="text-sage-ink">{t.testSent}</span> : test === "failed" ? <span className="text-danger">{t.testFailed}</span> : null}
          </>
        ) : status === "off" || status === "failed" ? (
          <>
            <button type="button" disabled={busy} onClick={turnOn} className={green}>
              {t.on}
            </button>
            {status === "failed" ? <span className="text-danger">{t.failed}</span> : null}
          </>
        ) : status === "denied" ? (
          <span className="text-muted">{t.denied}</span>
        ) : status === "unsupported" ? (
          <span className="text-muted">{t.unsupported}</span>
        ) : null}
      </div>
    </section>
  );
}
