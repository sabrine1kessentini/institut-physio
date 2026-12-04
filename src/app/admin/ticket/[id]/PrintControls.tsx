"use client";

import Link from "next/link";
import { useEffect } from "react";

/** Barre d'actions (masquée à l'impression) + ouverture automatique de la boîte d'impression. */
export function PrintControls({ id, width }: { id: number; width: number }) {
  useEffect(() => {
    // Hauteur de page = hauteur réelle du ticket : pas de papier gaspillé sur les rouleaux.
    const ticket = document.querySelector<HTMLElement>(".ticket");
    if (ticket) {
      const heightMm = Math.ceil((ticket.offsetHeight * 25.4) / 96) + 6;
      let style = document.getElementById("ticket-page-size");
      if (!style) {
        style = document.createElement("style");
        style.id = "ticket-page-size";
        document.head.appendChild(style);
      }
      style.textContent = `@page { size: ${width}mm ${heightMm}mm; margin: 0; }`;
    }
    const t = setTimeout(() => window.print(), 400);
    return () => clearTimeout(t);
  }, [width]);

  const btn = "rounded-xl px-4 py-2 text-sm font-bold ring-1 ring-ink/15 bg-white hover:bg-sand";
  return (
    <div className="no-print sticky top-0 z-10 flex flex-wrap items-center justify-center gap-2 bg-sand/95 p-3 backdrop-blur">
      <button type="button" onClick={() => window.print()} className="rounded-xl bg-ink px-4 py-2 text-sm font-bold text-cream">
        Imprimer
      </button>
      <Link href={`/admin/ticket/${id}?largeur=${width === 80 ? 58 : 80}`} className={btn}>
        Format {width === 80 ? "58" : "80"} mm
      </Link>
      <Link href={`/admin/rdv/${id}`} className={btn}>
        Retour au rendez-vous
      </Link>
    </div>
  );
}
