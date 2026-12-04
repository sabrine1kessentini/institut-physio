import { site } from "@/lib/site";
import { reviews, exampleReviews } from "@/lib/reviews";
import { Reveal } from "./Reveal";
import { SectionLabel } from "./SectionLabel";
import { ArrowUpRight, Star } from "./Icons";

export function Reviews() {
  const isDemo = reviews.length === 0 && process.env.NODE_ENV === "development";
  const list = reviews.length > 0 ? reviews : isDemo ? exampleReviews : [];

  return (
    <section id="avis" className="relative overflow-hidden bg-mint py-24 sm:py-32">
      <div className="pointer-events-none absolute -right-24 -bottom-24 h-96 w-96 rounded-full bg-cream/40 blur-2xl" />
      <div className="relative mx-auto max-w-7xl px-5 sm:px-8">
        <div className="grid items-center gap-10 lg:grid-cols-[0.9fr_1.1fr]">
          <Reveal>
            <SectionLabel>Ils nous font confiance</SectionLabel>
            <h2 className="mt-5 font-display text-[clamp(2.2rem,5vw,4rem)] leading-[1] font-bold tracking-tight">
              La parole à nos <span className="italic">patients</span>.
            </h2>
            <div className="mt-8 flex items-center gap-5">
              <p className="font-display text-[5.5rem] leading-none font-bold tracking-tighter">
                {site.rating.value.toLocaleString("fr-FR")}
              </p>
              <div>
                <div className="flex text-ink" aria-label={`${site.rating.value} sur 5`}>
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} className="h-6 w-6" />
                  ))}
                </div>
                <p className="mt-1.5 font-semibold text-ink-soft">
                  {site.rating.count} avis sur Google
                </p>
              </div>
            </div>
            <div className="mt-8 flex flex-wrap gap-3">
              <a
                href={site.reviewsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-ink px-6 py-3.5 font-bold text-cream transition hover:bg-teal"
              >
                Lire les avis sur Google <ArrowUpRight className="h-4 w-4" />
              </a>
              <a
                href={site.reviewsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-cream/60 px-6 py-3.5 font-bold text-ink transition hover:bg-cream"
              >
                Laisser un avis
              </a>
            </div>
          </Reveal>

          {list.length > 0 ? (
            <div className="columns-1 gap-4 sm:columns-2 [&>*]:mb-4">
              {list.map((r, i) => (
                <Reveal key={r.author + i} delay={i * 90} className="break-inside-avoid">
                  <figure className="relative rounded-[1.75rem] bg-cream p-7 shadow-xl shadow-ink/5">
                    {isDemo && (
                      <span className="absolute top-4 right-4 rounded-full bg-coral px-2.5 py-0.5 text-[0.65rem] font-bold uppercase tracking-wider text-white">
                        Exemple
                      </span>
                    )}
                    <span className="font-display text-6xl leading-none text-coral" aria-hidden>
                      &ldquo;
                    </span>
                    <blockquote className="-mt-4 leading-relaxed text-ink-soft">{r.text}</blockquote>
                    <figcaption className="mt-5 flex items-center gap-3">
                      <span className="flex h-10 w-10 items-center justify-center rounded-full bg-ink font-bold text-mint">
                        {r.author.charAt(0)}
                      </span>
                      <span className="flex-1">
                        <span className="block font-bold">{r.author}</span>
                        <span className="flex text-amber-500">
                          {Array.from({ length: r.rating }).map((_, k) => (
                            <Star key={k} className="h-3.5 w-3.5" />
                          ))}
                        </span>
                      </span>
                      <span className="text-right text-xs text-muted">
                        <span className="block font-semibold">via {r.source}</span>
                        {r.date && <span className="block">{r.date}</span>}
                      </span>
                    </figcaption>
                  </figure>
                </Reveal>
              ))}
            </div>
          ) : (
            <Reveal delay={100} className="rounded-[2rem] bg-cream p-8 shadow-xl shadow-ink/5 sm:p-10">
              <p className="font-display text-3xl font-bold leading-tight tracking-tight">
                {site.rating.count} patients ont partagé leur expérience.
              </p>
              <p className="mt-4 leading-relaxed text-muted">
                Une note de {site.rating.value.toLocaleString("fr-FR")}/5 qui reflète notre
                engagement au quotidien. Leurs témoignages sont à lire directement sur notre fiche
                Google.
              </p>
              <div className="mt-8 flex gap-1 text-amber-400" aria-hidden>
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} className="h-8 w-8" />
                ))}
              </div>
            </Reveal>
          )}
        </div>
      </div>
    </section>
  );
}
