"use client";

import { useEffect, useState } from "react";
import { Logo } from "./Logo";
import { BookButton } from "./BookButton";
import { Close, Menu, Phone, ArrowRight } from "./Icons";
import { site } from "@/lib/site";

const links = [
  { href: "#soins", label: "Soins" },
  { href: "#trouver", label: "Où avez-vous mal ?" },
  { href: "#centre", label: "Le centre" },
  { href: "#avis", label: "Avis" },
  { href: "#faq", label: "FAQ" },
  { href: "#contact", label: "Contact" },
];

export function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
  }, [open]);

  return (
    <header className="fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-5">
      <div
        className={`mx-auto flex max-w-7xl items-center justify-between gap-4 rounded-full px-4 py-2.5 transition-all duration-500 sm:px-6 ${
          scrolled
            ? "bg-cream/85 shadow-[0_8px_30px_-12px_rgba(11,46,51,0.25)] ring-1 ring-ink/5 backdrop-blur-xl"
            : "bg-transparent"
        }`}
      >
        <a href="#" aria-label={`${site.name}, retour en haut`}>
          <Logo light={!scrolled} />
        </a>

        <nav className="hidden items-center gap-1 lg:flex" aria-label="Navigation principale">
          {links.map((l) => (
            <a
              key={l.href}
              href={l.href}
              className={`rounded-full px-3.5 py-2 text-sm font-semibold transition ${
                scrolled
                  ? "text-ink-soft hover:bg-ink/5 hover:text-ink"
                  : "text-cream/85 hover:bg-cream/10 hover:text-cream"
              }`}
            >
              {l.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <a
            href={`tel:${site.phone}`}
            className={`hidden h-11 w-11 items-center justify-center rounded-full ring-1 transition sm:flex ${
              scrolled ? "ring-ink/15 hover:bg-ink hover:text-cream" : "text-cream ring-cream/30 hover:bg-cream hover:text-ink"
            }`}
            aria-label="Appeler le centre"
          >
            <Phone className="h-5 w-5" />
          </a>
          <BookButton className="group hidden items-center gap-2 rounded-full bg-coral px-5 py-3 text-sm font-bold text-white shadow-lg shadow-coral/30 transition hover:bg-coral-dark sm:inline-flex">
            Prendre rendez-vous
            <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
          </BookButton>
          <button
            type="button"
            onClick={() => setOpen(true)}
            className={`flex h-11 w-11 items-center justify-center rounded-full lg:hidden ${
              scrolled ? "bg-ink text-cream" : "bg-cream text-ink"
            }`}
            aria-label="Ouvrir le menu"
            aria-expanded={open}
          >
            <Menu className="h-5 w-5" />
          </button>
        </div>
      </div>

      {/* Menu mobile */}
      <div
        className={`fixed inset-0 z-50 bg-ink text-cream transition-all duration-500 lg:hidden ${
          open ? "visible opacity-100" : "invisible opacity-0"
        }`}
        role="dialog"
        aria-modal="true"
        aria-label="Menu"
      >
        <div className="flex items-center justify-between px-6 pt-6">
          <Logo light />
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="flex h-11 w-11 items-center justify-center rounded-full bg-cream/10"
            aria-label="Fermer le menu"
          >
            <Close className="h-5 w-5" />
          </button>
        </div>
        <nav className="mt-10 flex flex-col px-6" aria-label="Navigation mobile">
          {links.map((l, i) => (
            <a
              key={l.href}
              href={l.href}
              onClick={() => setOpen(false)}
              className={`border-b border-cream/10 py-4 font-display text-3xl font-semibold transition-all duration-500 ${
                open ? "translate-x-0 opacity-100" : "-translate-x-6 opacity-0"
              }`}
              style={{ transitionDelay: open ? `${100 + i * 50}ms` : "0ms" }}
            >
              {l.label}
            </a>
          ))}
        </nav>
        <div className="absolute inset-x-6 bottom-8 flex flex-col gap-3">
          <BookButton
            onClick={() => setOpen(false)}
            className="flex items-center justify-center gap-2 rounded-full bg-coral py-4 font-bold text-white"
          >
            Prendre rendez-vous
          </BookButton>
          <a
            href={`tel:${site.phone}`}
            className="flex items-center justify-center gap-2 rounded-full bg-cream/10 py-4 font-semibold"
          >
            <Phone className="h-5 w-5" /> {site.phoneDisplay}
          </a>
        </div>
      </div>
    </header>
  );
}
