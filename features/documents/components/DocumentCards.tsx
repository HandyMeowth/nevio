import type { ReactNode } from "react";
import { FileImage, FileText, File, Link2, Unlink } from "lucide-react";
import { documentViewText } from "@/lib/i18n/document-view";
import { documentsText } from "@/lib/i18n/documents";
import { formatDate } from "@/lib/i18n/format";
import type { UiLocale } from "@/lib/i18n/locale";

export type DocumentCardItem = {
  id: string;
  fileName: string;
  /** The MIME type when known; the demo guesses it from the extension. */
  mimeType: string;
  addedOn: string;
  /** Type and size, when known. */
  detail?: string;
  /** The movement it backs, as a line of text, or null. */
  attached: string | null;
  /** Forms of the signed-in page: attach, delete, read. */
  footer?: ReactNode;
};

function kindOf(mimeType: string): { icon: typeof File; tone: string; label: string } {
  if (mimeType === "application/pdf") {
    return { icon: FileText, tone: "bg-coral-soft text-coral-ink", label: "PDF" };
  }
  if (mimeType.startsWith("image/")) {
    return { icon: FileImage, tone: "bg-sage-soft text-sage-ink", label: mimeType === "image/png" ? "PNG" : "JPG" };
  }
  return { icon: File, tone: "bg-paper text-muted", label: "" };
}

/** The documents as file cards with a summary on top, the same in the app and the demo. */
export function DocumentCards({ items, locale }: { items: readonly DocumentCardItem[]; locale: UiLocale }) {
  const t = documentsText[locale];
  const v = documentViewText[locale];
  const attached = items.filter((item) => item.attached !== null).length;
  const loose = items.length - attached;
  return (
    <div className="@container space-y-4">
      <div className="flex flex-wrap gap-2 text-sm">
        <span className="rounded-pill bg-navy px-3 py-1.5 font-semibold text-white">{v.total(items.length)}</span>
        <span className="rounded-pill bg-sage-soft px-3 py-1.5 font-semibold text-sage-ink">{v.attached(attached)}</span>
        {loose > 0 ? <span className="rounded-pill bg-coral-soft px-3 py-1.5 font-semibold text-coral-ink">{v.loose(loose)}</span> : null}
      </div>
      <ul className="grid gap-3 @2xl:grid-cols-2 @5xl:grid-cols-3">
        {items.map((item) => {
          const kind = kindOf(item.mimeType);
          const Icon = kind.icon;
          return (
            <li key={item.id} id={`document-${item.id}`} className="scroll-mt-24 flex flex-col rounded-card border border-line bg-surface p-4 shadow-card">
              <div className="flex items-start gap-3">
                <span className={`relative grid h-14 w-12 shrink-0 place-items-center rounded-md ${kind.tone}`}>
                  <Icon aria-hidden="true" className="h-6 w-6" />
                  {kind.label ? <span className="absolute -bottom-1.5 rounded bg-surface px-1 text-[10px] font-bold ring-1 ring-line">{kind.label}</span> : null}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="break-words font-semibold text-navy">{item.fileName}</p>
                  <p className="mt-0.5 text-xs text-muted">{item.detail ?? v.addedOn(formatDate(item.addedOn, locale))}</p>
                  {item.detail ? <p className="text-xs text-muted">{v.addedOn(formatDate(item.addedOn, locale))}</p> : null}
                </div>
              </div>
              <p
                className={`mt-3 flex items-center gap-2 rounded-control px-3 py-2 text-sm ${item.attached !== null ? "bg-sage-soft text-sage-ink" : "bg-coral-soft text-coral-ink"}`}
              >
                {item.attached !== null ? <Link2 aria-hidden="true" className="h-4 w-4 shrink-0" /> : <Unlink aria-hidden="true" className="h-4 w-4 shrink-0" />}
                <span className="min-w-0 break-words font-medium">{item.attached ?? t.notAttached}</span>
              </p>
              {item.footer ? <div className="mt-3 space-y-3 border-t border-line pt-3">{item.footer}</div> : null}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
