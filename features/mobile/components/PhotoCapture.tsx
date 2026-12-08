"use client";

import { Camera } from "lucide-react";
import { useRouter } from "next/navigation";
import { useId, useState } from "react";
import { captureDocumentAction } from "@/features/documents/services/actions";
import { maxDocumentBytes } from "@/features/documents/files";
import { fitWithin, photoFileName, photoQualities } from "@/features/mobile/photo";
import { mobileText } from "@/lib/i18n/mobile";
import type { UiLocale } from "@/lib/i18n/locale";

type Status = { kind: "idle" } | { kind: "busy"; step: "preparing" | "saving" } | { kind: "error"; code: keyof (typeof mobileText)["es"]["photoErrors"] } | { kind: "demo" };

function canvasBlob(canvas: HTMLCanvasElement, quality: number): Promise<Blob | null> {
  return new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", quality));
}

/** Shrinks a phone photo to a JPEG under 4 MB. PDFs and small files pass as they are. */
async function prepare(file: File, today: string): Promise<File | null> {
  if (!file.type.startsWith("image/")) {
    return file;
  }
  // A small JPEG or PNG is kept as taken. Anything else is redrawn as a JPEG.
  if ((file.type === "image/jpeg" || file.type === "image/png") && file.size < 1_500_000) {
    return file;
  }
  const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  const size = fitWithin(bitmap.width, bitmap.height);
  const canvas = document.createElement("canvas");
  canvas.width = size.width;
  canvas.height = size.height;
  const context = canvas.getContext("2d");
  if (!context) {
    return null;
  }
  context.fillStyle = "#ffffff";
  context.fillRect(0, 0, size.width, size.height);
  context.drawImage(bitmap, 0, 0, size.width, size.height);
  bitmap.close();
  for (const quality of photoQualities) {
    const blob = await canvasBlob(canvas, quality);
    if (blob && blob.size <= maxDocumentBytes) {
      return new File([blob], photoFileName(today), { type: "image/jpeg" });
    }
  }
  return null;
}

/** One green button that opens the camera, then saves the receipt in Documents. */
export function PhotoCapture({ locale, today, demo = false }: { locale: UiLocale; today: string; demo?: boolean }) {
  const t = mobileText[locale];
  const router = useRouter();
  const inputId = useId();
  const [status, setStatus] = useState<Status>({ kind: "idle" });

  async function onChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) {
      return;
    }
    setStatus({ kind: "busy", step: "preparing" });
    let ready: File | null;
    try {
      ready = await prepare(file, today);
    } catch {
      setStatus({ kind: "error", code: "camera" });
      return;
    }
    if (!ready) {
      setStatus({ kind: "error", code: "too-large" });
      return;
    }
    if (demo) {
      setStatus({ kind: "demo" });
      return;
    }
    setStatus({ kind: "busy", step: "saving" });
    const form = new FormData();
    form.set("file", ready);
    try {
      const result = await captureDocumentAction(form);
      if (result.status === "success") {
        setStatus({ kind: "idle" });
        router.push(`/documents#document-${result.documentId}`);
        router.refresh();
        return;
      }
      setStatus({ kind: "error", code: result.code === "too-large" ? "too-large" : result.code === "type" ? "type" : "save" });
    } catch {
      setStatus({ kind: "error", code: "other" });
    }
  }

  const busy = status.kind === "busy";
  return (
    <div className="space-y-2">
      <input
        id={inputId}
        type="file"
        accept="image/*,application/pdf"
        capture="environment"
        className="sr-only"
        onChange={onChange}
        disabled={busy}
      />
      <label
        htmlFor={inputId}
        aria-disabled={busy}
        className={`inline-flex min-h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-pill px-5 text-base font-semibold bg-[#16a34a]! text-white! hover:bg-[#15803d]! ${busy ? "pointer-events-none opacity-70" : ""}`}
      >
        <Camera aria-hidden="true" className="h-5 w-5" />
        {status.kind === "busy" ? (status.step === "preparing" ? t.preparing : t.saving) : t.photo}
      </label>
      {status.kind === "error" ? (
        <p className="text-sm text-danger" role="alert">
          {t.photoErrors[status.code]}
        </p>
      ) : status.kind === "demo" ? (
        <p className="text-sm text-sage-ink" role="status">
          {t.demoSaved}
        </p>
      ) : (
        <p className="text-sm leading-6 text-muted">{t.photoHint}</p>
      )}
    </div>
  );
}
