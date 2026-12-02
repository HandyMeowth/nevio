"use client";

import { useEffect } from "react";

const skipLinkText: Record<string, string> = {
  es: "Saltar al contenido",
};

/**
 * Sets the document language once the reader's language is known, the text of the
 * skip link, which is rendered by the root layout before that, and, when a title is
 * given, the browser tab title, which the page metadata only has in English.
 */
export function DocumentLocale({ locale, title }: { locale: string; title?: string }) {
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

  useEffect(() => {
    if (!title) {
      return;
    }
    const apply = () => {
      if (document.title !== title) {
        document.title = title;
      }
    };
    apply();
    // The framework can write the English title again after this runs.
    const observer = new MutationObserver(apply);
    observer.observe(document.head, { childList: true, subtree: true, characterData: true });
    return () => observer.disconnect();
  }, [title]);

  return null;
}
