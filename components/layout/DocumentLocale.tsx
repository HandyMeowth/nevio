"use client";

import { useEffect } from "react";

const skipLinkText: Record<string, string> = {
  es: "Saltar al contenido",
};

/**
 * Sets the document language once the reader's language is known, and the text of the
 * skip link, which is rendered by the root layout before that.
 */
export function DocumentLocale({ locale }: { locale: string }) {
  useEffect(() => {
    const previous = document.documentElement.lang;
    document.documentElement.lang = locale;
    const skipLink = document.getElementById("skip-link");
    const previousText = skipLink?.textContent ?? null;
    const text = skipLinkText[locale];
    if (skipLink && text) {
      skipLink.textContent = text;
    }
    return () => {
      document.documentElement.lang = previous;
      if (skipLink && previousText !== null) {
        skipLink.textContent = previousText;
      }
    };
  }, [locale]);

  return null;
}
