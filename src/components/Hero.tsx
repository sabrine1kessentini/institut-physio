import Image from "next/image";
import { site, whatsappLink } from "@/lib/site";
import { BookButton } from "./BookButton";
import { ArrowRight, Star, Whatsapp } from "./Icons";

export function Stars({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <span className="flex text-amber-400" aria-hidden>
      {Array.from({ length: 5 }).map((_, i) => (
        <Star key={i} className={className} />
      ))}
    </span>
  );
}

export function Hero() {
  const rating = site.rating.value.toLocaleString("fr-FR");

  return (
    <section className="relative flex min-h-[100svh] items-end overflow-hidden bg-ink text-cream">
      {site.heroImage && (
        <Image
          src={site.heroImage}
          alt={`Séance de kinésithérapie au ${site.name}`}
          fill
          priority
          sizes="100vw"
          className="object-cover object-[70%_center] lg:object-center"
        />
      )}
      {/* Dégradés pour la lisibilité du texte */}
      <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/70 to-ink/20 lg:bg-gradient-to-r lg:from-ink/95 lg:via-ink/60 lg:to-transparent" />
      <div className="absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-ink/60 to-transparent" />

      <div className="relative mx-auto w-full max-w-7xl px-5 pt-36 pb-14 sm:px-8 sm:pb-20 lg:pb-24">
        <div className="max-w-2xl">
          <h1 className="font-display text-[clamp(2.7rem,7vw,5.4rem)] leading-[0.95] font-bold tracking-[-0.035em]">
            Bougez mieux.
            <br />
            <span className="italic text-mint">Vivez</span> sans douleur.
          </h1>

          <p className="mt-6 max-w-xl text-lg leading-relaxed text-cream/80">
            Kinésithérapie et rééducation au cœur de Sfax : un bilan précis, des séances
            adaptées et un suivi attentif jusqu&apos;à votre pleine récupération.
          </p>

          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <BookButton className="group inline-flex items-center justify-center gap-3 rounded-full bg-coral px-7 py-4 text-base font-bold text-white shadow-xl shadow-coral/30 transition hover:bg-coral-dark">
              Réserver ma séance
              <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
            </BookButton>
            <a
              href={whatsappLink("Bonjour, je souhaite des informations sur vos soins.")}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-cream/10 px-7 py-4 text-base font-bold ring-1 ring-cream/25 backdrop-blur transition hover:bg-cream/20"
            >
              <Whatsapp className="h-5 w-5 text-emerald-400" />
              Poser une question
            </a>
          </div>

          <a href="#avis" className="mt-10 inline-flex items-center gap-4 transition hover:opacity-80">
            <span className="font-display text-4xl font-bold">{rating}</span>
            <span>
              <Stars />
              <span className="mt-1 block text-sm text-cream/70">
                Note Google · {site.rating.count} avis patients
              </span>
            </span>
          </a>
        </div>
      </div>
    </section>
  );
}
