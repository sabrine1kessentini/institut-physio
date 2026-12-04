"use client";

import type { ReactNode } from "react";

export const BOOK_EVENT = "institut:book";

/** Ouvre la section rendez-vous, avec un soin présélectionné si fourni. */
export function bookService(slug?: string) {
  window.dispatchEvent(new CustomEvent(BOOK_EVENT, { detail: slug ?? null }));
  document.getElementById("rdv")?.scrollIntoView({ behavior: "smooth" });
}

export function BookButton({
  service,
  className = "",
  children,
  onClick,
}: {
  service?: string;
  className?: string;
  children: ReactNode;
  onClick?: () => void;
}) {
  return (
    <a
      href="#rdv"
      className={className}
      onClick={(e) => {
        e.preventDefault();
        onClick?.();
        bookService(service);
      }}
    >
      {children}
    </a>
  );
}
