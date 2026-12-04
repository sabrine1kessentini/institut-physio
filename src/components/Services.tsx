import { services } from "@/lib/services";
import { BookButton } from "./BookButton";
import { ArrowUpRight, Check, ServiceIcon } from "./Icons";
import { Reveal } from "./Reveal";
import { SectionLabel } from "./SectionLabel";

export function Services() {
  const [first, second, ...rest] = services;

  return (
    <section id="soins" className="relative py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
          <Reveal className="max-w-2xl">
            <SectionLabel>Nos soins</SectionLabel>
            <h2 className="mt-5 font-display text-[clamp(2.2rem,5vw,4rem)] leading-[1] font-bold tracking-tight">
              Des soins pensés pour <span className="italic text-teal">votre</span> corps.
            </h2>
          </Reveal>
          <Reveal delay={120} className="max-w-md text-lg leading-relaxed text-muted">
            Chaque prise en charge commence par un bilan et se poursuit avec un programme
            adapté à votre douleur, votre rythme et vos objectifs.
          </Reveal>
        </div>

        <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {/* Deux cartes mises en avant */}
          {[first, second].map((s, i) => (
            <Reveal key={s.slug} delay={i * 80} className="sm:col-span-2 lg:col-span-2">
              <article
                className={`group relative flex h-full flex-col overflow-hidden rounded-[2rem] p-8 sm:p-10 ${
                  i === 0 ? "bg-ink text-cream" : "bg-mint text-ink"
                }`}
              >
                <div
                  className={`pointer-events-none absolute -right-16 -bottom-16 h-64 w-64 rounded-full transition duration-700 group-hover:scale-125 ${
                    i === 0 ? "bg-teal/40" : "bg-cream/50"
                  }`}
                />
                <div className="relative flex items-start justify-between">
                  <span
                    className={`flex h-14 w-14 items-center justify-center rounded-2xl ${
                      i === 0 ? "bg-cream/10 text-mint" : "bg-ink text-mint"
                    }`}
                  >
                    <ServiceIcon name={s.icon} className="h-7 w-7" />
                  </span>
                  <span className={`text-sm font-semibold ${i === 0 ? "text-mint" : "text-teal"}`}>
                    {s.short}
                  </span>
                </div>
                <h3 className="relative mt-10 font-display text-3xl font-bold tracking-tight sm:text-4xl">
                  {s.title}
                </h3>
                <p className={`relative mt-3 max-w-md leading-relaxed ${i === 0 ? "text-cream/75" : "text-ink-soft"}`}>
                  {s.description}
                </p>
                <ul className="relative mt-6 flex flex-wrap gap-2">
                  {s.points.map((p) => (
                    <li
                      key={p}
                      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-semibold ${
                        i === 0 ? "bg-cream/10" : "bg-cream/60"
                      }`}
                    >
                      <Check className="h-4 w-4" /> {p}
                    </li>
                  ))}
                </ul>
                <BookButton
                  service={s.slug}
                  className={`relative mt-auto inline-flex w-fit items-center gap-2 pt-10 font-bold ${
                    i === 0 ? "text-coral" : "text-ink"
                  }`}
                >
                  Réserver ce soin
                  <ArrowUpRight className="h-5 w-5 transition group-hover:translate-x-1 group-hover:-translate-y-1" />
                </BookButton>
              </article>
            </Reveal>
          ))}

          {rest.map((s, i) => (
            <Reveal key={s.slug} delay={(i % 4) * 70}>
              <article className="group relative flex h-full flex-col rounded-[1.75rem] bg-cream p-7 ring-1 ring-ink/5 transition duration-500 hover:-translate-y-1.5 hover:shadow-2xl hover:shadow-ink/10">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-mint-soft text-teal transition duration-500 group-hover:rotate-[-8deg] group-hover:bg-ink group-hover:text-mint">
                  <ServiceIcon name={s.icon} className="h-6 w-6" />
                </span>
                <h3 className="mt-6 font-display text-xl font-bold tracking-tight">{s.title}</h3>
                <p className="mt-1 text-sm font-semibold text-teal">{s.short}</p>
                <p className="mt-3 text-sm leading-relaxed text-muted">{s.description}</p>
                <BookButton
                  service={s.slug}
                  className="mt-auto inline-flex w-fit items-center gap-1.5 pt-6 text-sm font-bold text-ink"
                >
                  Réserver
                  <ArrowUpRight className="h-4 w-4 text-coral transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </BookButton>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
