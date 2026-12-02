"use client";

import { useActionState, useState } from "react";
import { Button, buttonClassName } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { attachDocumentAction, deleteDocumentAction, uploadDocumentAction, type DocumentState } from "@/features/documents/services/actions";
import { documentsText } from "@/lib/i18n/documents";
import { uiLocale } from "@/lib/i18n/locale";

const idle: DocumentState = { status: "idle" };
const green = "bg-sage text-white hover:bg-sage-ink";

function ErrorLine({ state, locale }: { state: DocumentState; locale: string }) {
  if (state.status !== "error") {
    return null;
  }
  return (
    <p className="text-sm text-danger" role="alert">
      {documentsText[uiLocale(locale)].errors[state.code]}
    </p>
  );
}

export function UploadForm({ locale, transactionId, transactionLabel }: { locale: string; transactionId: string | null; transactionLabel: string | null }) {
  const t = documentsText[uiLocale(locale)];
  const [state, formAction, pending] = useActionState(uploadDocumentAction, idle);
  return (
    <form action={formAction} className="space-y-3">
      {transactionId ? <input type="hidden" name="transactionId" value={transactionId} /> : null}
      <p className="text-sm leading-6 text-ink">
        {transactionLabel ? (
          <>
            {t.forTransaction} <span className="font-medium text-navy">{transactionLabel}</span>
          </>
        ) : (
          t.withoutTransaction
        )}
      </p>
      <label className="block text-sm font-medium text-navy" htmlFor="file">
        {t.file}
        <Input id="file" name="file" type="file" accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png" required aria-describedby="file-hint" className="mt-2" />
      </label>
      <p id="file-hint" className="text-sm leading-6 text-muted">
        {t.fileHint}
      </p>
      <ErrorLine state={state} locale={locale} />
      {state.status === "success" ? (
        <p className="text-sm text-sage-ink" role="status">
          {t.uploaded}
        </p>
      ) : null}
      <Button type="submit" disabled={pending} className={green}>
        {pending ? t.uploading : t.upload}
      </Button>
    </form>
  );
}

export function AttachForm({
  locale,
  documentId,
  attached,
  options,
}: {
  locale: string;
  documentId: string;
  attached: boolean;
  options: readonly { id: string; label: string }[];
}) {
  const t = documentsText[uiLocale(locale)];
  const [state, formAction, pending] = useActionState(attachDocumentAction, idle);
  if (attached) {
    return (
      <form action={formAction} className="mt-2 space-y-2">
        <input type="hidden" name="documentId" value={documentId} />
        <input type="hidden" name="transactionId" value="" />
        <ErrorLine state={state} locale={locale} />
        <Button type="submit" variant="secondary" disabled={pending}>
          {pending ? t.saving : t.detach}
        </Button>
      </form>
    );
  }
  if (options.length === 0) {
    return null;
  }
  return (
    <form action={formAction} className="mt-2 flex min-w-60 flex-col items-start gap-2">
      <input type="hidden" name="documentId" value={documentId} />
      <Select name="transactionId" defaultValue="" required aria-label={t.chooseTransaction} className="w-full max-w-xs">
        <option value="" disabled>
          {t.chooseTransaction}
        </option>
        {options.map((option) => (
          <option key={option.id} value={option.id}>
            {option.label}
          </option>
        ))}
      </Select>
      <ErrorLine state={state} locale={locale} />
      <Button type="submit" disabled={pending} className={green}>
        {pending ? t.saving : t.attach}
      </Button>
    </form>
  );
}

export function DocumentActions({ locale, documentId }: { locale: string; documentId: string }) {
  const t = documentsText[uiLocale(locale)];
  const [open, setOpen] = useState(false);
  const [state, formAction, pending] = useActionState(deleteDocumentAction, idle);
  if (!open) {
    return (
      <div className="flex flex-wrap gap-2">
        <a href={`/documents/${documentId}/download`} className={buttonClassName("primary", green)}>
          {t.download}
        </a>
        <Button type="button" variant="secondary" onClick={() => setOpen(true)}>
          {t.delete}
        </Button>
      </div>
    );
  }
  return (
    <form action={formAction} className="flex min-w-52 flex-col items-start gap-2">
      <input type="hidden" name="documentId" value={documentId} />
      <p className="text-sm leading-6 text-ink">{t.deleteConfirm}</p>
      <ErrorLine state={state} locale={locale} />
      <div className="flex flex-wrap gap-2">
        <Button type="submit" variant="destructive" disabled={pending}>
          {pending ? t.deleting : t.delete}
        </Button>
        <Button type="button" variant="secondary" onClick={() => setOpen(false)}>
          {t.cancel}
        </Button>
      </div>
    </form>
  );
}
