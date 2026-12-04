"use client";

import { useState } from "react";
import { zones, serviceBySlug } from "@/lib/services";
import { bookService } from "./BookButton";
import { ArrowRight, ServiceIcon } from "./Icons";
import { SectionLabel } from "./SectionLabel";

/** Carte interactive : le visiteur touche la zone douloureuse et voit les soins adaptés. */
export function BodyMap() {
  const [active, setActive] = useState(zones[3].id);
  const zone = zones.find((z) => z.id === active)!;

  return (
    <section id="trouver" className="relative overflow-hidden bg-ink py-24 text-cream sm:py-32">
      <div className="pointer-events-none absolute -top-32 left-1/3 h-[30rem] w-[30rem] rounded-full bg-teal/30 blur-3xl" />

      <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-5 sm:px-8 lg:grid-cols-2">
        <div className="min-w-0">
          <SectionLabel light>Trouver le bon soin</SectionLabel>
          <h2 className="mt-5 font-display text-[clamp(2.2rem,5vw,4rem)] leading-[1] font-bold tracking-tight">
            Où avez-vous <span className="italic text-mint">mal</span> ?
          </h2>
          <p className="mt-5 max-w-md text-lg leading-relaxed text-cream/70">
            Touchez une zone du corps pour découvrir les soins les plus adaptés. Notre équipe
            confirmera lors du bilan.
          </p>

          {/* Sélecteur accessible (et pratique sur mobile) */}
          <div className="no-scrollbar mt-8 -mx-5 flex gap-2 overflow-x-auto px-5 pb-2 sm:mx-0 sm:flex-wrap sm:px-0">
            {zones.map((z) => (
              <button
                key={z.id}
                type="button"
                onClick={() => setActive(z.id)}
                aria-pressed={active === z.id}
                className={`shrink-0 rounded-full px-4 py-2 text-sm font-semibold transition ${
                  active === z.id
                    ? "bg-coral text-white"
                    : "bg-cream/10 text-cream/80 hover:bg-cream/20"
                }`}
              >
                {z.label}
              </button>
            ))}
          </div>

          <div
            key={zone.id}
            className="mt-8 rounded-[1.75rem] bg-cream p-7 text-ink shadow-2xl"
            aria-live="polite"
          >
            <p className="text-sm font-bold uppercase tracking-[0.18em] text-teal">{zone.label}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {zone.issues.map((i) => (
                <span key={i} className="rounded-full bg-sand px-3 py-1 text-sm font-medium">
                  {i}
                </span>
              ))}
            </div>
            <p className="mt-6 text-sm font-semibold text-muted">Soins recommandés</p>
            <ul className="mt-3 space-y-2">
              {zone.services.map((slug) => {
                const s = serviceBySlug(slug);
                if (!s) return null;
                return (
                  <li key={slug}>
                    <button
                      type="button"
                      onClick={() => bookService(slug)}
                      className="group flex w-full items-center gap-4 rounded-2xl p-3 text-left ring-1 ring-ink/10 transition hover:bg-mint-soft hover:ring-teal/30"
                    >
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-ink text-mint">
                        <ServiceIcon name={s.icon} className="h-5 w-5" />
                      </span>
                      <span className="flex-1">
                        <span className="block font-bold">{s.title}</span>
                        <span className="block text-sm text-muted">{s.short}</span>
                      </span>
                      <ArrowRight className="h-5 w-5 text-coral transition group-hover:translate-x-1" />
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>

        {/* Silhouette */}
        <div className="relative mx-auto w-full max-w-sm">
          <div className="absolute inset-8 rounded-full bg-mint/10 blur-2xl" />
          <svg viewBox="0 0 200 400" className="relative w-full" role="group" aria-label="Silhouette du corps humain">
            <defs>
              <linearGradient id="body" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#8ee3c8" stopOpacity="0.35" />
                <stop offset="1" stopColor="#8ee3c8" stopOpacity="0.12" />
              </linearGradient>
            </defs>
            <g fill="url(#body)" stroke="#8ee3c8" strokeOpacity="0.5" strokeWidth="1.5">
              <circle cx="100" cy="38" r="24" />
              <rect x="70" y="80" width="60" height="122" rx="28" />
            </g>
            <g stroke="url(#body)" strokeWidth="20" strokeLinecap="round" fill="none">
              <path d="M70 94 L52 150 L40 196" />
              <path d="M130 94 L148 150 L160 196" />
              <path d="M86 196 L84 280 L80 360" />
              <path d="M114 196 L116 280 L120 360" />
            </g>
            <g stroke="#8ee3c8" strokeOpacity="0.5" strokeWidth="1.5" fill="none" strokeLinecap="round">
              <path d="M100 86 V196" strokeDasharray="3 6" />
            </g>

            {zones.map((z) => {
              const on = z.id === active;
              return (
                <g
                  key={z.id}
                  role="button"
                  tabIndex={0}
                  aria-label={z.label}
                  aria-pressed={on}
                  className="cursor-pointer outline-none"
                  onClick={() => setActive(z.id)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setActive(z.id);
                    }
                  }}
                >
                  <circle cx={z.x} cy={z.y} r="16" fill="transparent" />
                  {on && (
                    <circle
                      cx={z.x}
                      cy={z.y}
                      r="9"
                      fill="#ff6b4a"
                      className="animate-pulse-ring"
                      style={{ transformOrigin: `${z.x}px ${z.y}px`, transformBox: "view-box" }}
                    />
                  )}
                  <circle
                    cx={z.x}
                    cy={z.y}
                    r={on ? 8 : 6}
                    fill={on ? "#ff6b4a" : "#fffbf5"}
                    stroke={on ? "#fffbf5" : "#0b2e33"}
                    strokeWidth="2.5"
                    className="transition-all"
                  />
                </g>
              );
            })}
          </svg>
        </div>
      </div>
    </section>
  );
}
