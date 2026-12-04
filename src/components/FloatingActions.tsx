"use client";

import { useEffect, useState } from "react";
import { site, whatsappLink } from "@/lib/site";
import { BookButton } from "./BookButton";
import { Calendar, Phone, Whatsapp } from "./Icons";

/** Barre d'actions fixe sur mobile + bulle WhatsApp sur ordinateur. */
export function FloatingActions() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const onScroll = () => setShow(window.scrollY > 500);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const wa = whatsappLink("Bonjour, je souhaite prendre rendez-vous.");

  return (
    <>
      <div
        className={`fixed inset-x-3 bottom-3 z-40 grid grid-cols-[auto_auto_1fr] gap-2 rounded-full bg-ink/95 p-2 shadow-2xl backdrop-blur transition-all duration-500 sm:hidden ${
          show ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-24 opacity-0"
        }`}
      >
        <a href={`tel:${site.phone}`} aria-label="Appeler" className="flex h-12 w-12 items-center justify-center rounded-full bg-cream/10 text-cream">
          <Phone className="h-5 w-5" />
        </a>
        <a href={wa} target="_blank" rel="noopener noreferrer" aria-label="WhatsApp" className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-500 text-white">
          <Whatsapp className="h-6 w-6" />
        </a>
        <BookButton className="flex items-center justify-center gap-2 rounded-full bg-coral font-bold text-white">
          <Calendar className="h-5 w-5" /> Rendez-vous
        </BookButton>
      </div>

      <a
        href={wa}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Nous écrire sur WhatsApp"
        className={`fixed right-6 bottom-6 z-40 hidden h-16 w-16 items-center justify-center rounded-full bg-emerald-500 text-white shadow-2xl shadow-emerald-500/40 transition-all duration-500 hover:scale-110 sm:flex ${
          show ? "scale-100 opacity-100" : "pointer-events-none scale-50 opacity-0"
        }`}
      >
        <Whatsapp className="h-8 w-8" />
      </a>
    </>
  );
}
