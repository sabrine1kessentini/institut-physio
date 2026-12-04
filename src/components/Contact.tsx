"use client";

import { dayNames, openingHours, site, whatsappLink } from "@/lib/site";
import { fmt, nowInTunis } from "@/lib/hours";
import { useMinute } from "@/lib/useMinute";
import { SectionLabel } from "./SectionLabel";
import { ArrowUpRight, Clock, Phone, Pin, Whatsapp } from "./Icons";
import { OpenStatus } from "./OpenStatus";

const order = [1, 2, 3, 4, 5, 6, 0];

export function Contact() {
  const minute = useMinute();
  const today = minute === null ? null : nowInTunis(new Date(minute)).day;

  return (
    <section id="contact" className="pb-24 sm:pb-32">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="overflow-hidden rounded-[2.5rem] bg-cream ring-1 ring-ink/5">
          <div className="grid lg:grid-cols-2">
            <div className="p-8 sm:p-12">
              <SectionLabel>Nous trouver</SectionLabel>
              <h2 className="mt-5 font-display text-[clamp(2rem,4.5vw,3.5rem)] leading-[1] font-bold tracking-tight">
                Au cœur de <span className="italic text-teal">Sfax</span>.
              </h2>

              <div className="mt-8 space-y-5">
                <a href={site.mapsUrl} target="_blank" rel="noopener noreferrer" className="group flex items-start gap-4">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-mint-soft text-teal">
                    <Pin className="h-6 w-6" />
                  </span>
                  <span>
                    <span className="block font-bold group-hover:underline">{site.name}</span>
                    <span className="text-muted">
                      {site.address.street}, {site.address.postalCode} {site.address.city}
                      <span className="block text-sm">{site.address.landmark}</span>
                    </span>
                  </span>
                </a>
                <a href={`tel:${site.phone}`} className="group flex items-start gap-4">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-mint-soft text-teal">
                    <Phone className="h-6 w-6" />
                  </span>
                  <span>
                    <span className="block font-bold group-hover:underline">{site.phoneDisplay}</span>
                    <span className="text-muted">Appel ou SMS</span>
                  </span>
                </a>
                <a
                  href={whatsappLink("Bonjour, j'ai une question.")}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-start gap-4"
                >
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-600">
                    <Whatsapp className="h-6 w-6" />
                  </span>
                  <span>
                    <span className="block font-bold group-hover:underline">WhatsApp</span>
                    <span className="text-muted">Réponse rapide pendant les horaires d&apos;ouverture</span>
                  </span>
                </a>
              </div>

              <div className="mt-10 rounded-[1.5rem] bg-sand p-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="flex items-center gap-2 font-bold">
                    <Clock className="h-5 w-5 text-teal" /> Horaires
                  </p>
                  <OpenStatus className="text-sm font-semibold" />
                </div>
                <ul className="mt-4 space-y-1.5 text-sm">
                  {order.map((d) => {
                    const h = openingHours[d];
                    const isToday = d === today;
                    return (
                      <li
                        key={d}
                        className={`flex justify-between rounded-lg px-3 py-1.5 ${isToday ? "bg-ink font-bold text-cream" : ""}`}
                      >
                        <span>{dayNames[d]}</span>
                        <span className={!h && !isToday ? "text-muted" : ""}>
                          {h ? `${fmt(h.open)} – ${fmt(h.close)}` : "Fermé"}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </div>

            <div className="relative min-h-[24rem] bg-sand lg:min-h-full">
              <iframe
                title={`Plan d'accès au ${site.name}`}
                src={site.mapsEmbed}
                className="absolute inset-0 h-full w-full grayscale-[30%]"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
              <a
                href={site.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="absolute right-4 bottom-4 inline-flex items-center gap-2 rounded-full bg-ink px-5 py-3 text-sm font-bold text-cream shadow-xl"
              >
                Itinéraire <ArrowUpRight className="h-4 w-4" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
