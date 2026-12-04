import { site } from "@/lib/site";
import { services } from "@/lib/services";
import { Logo } from "./Logo";
import { BookButton } from "./BookButton";
import { ArrowRight, Facebook, Instagram } from "./Icons";

async function currentYear() {
  "use cache";
  return new Date().getFullYear();
}

export async function Footer() {
  const year = await currentYear();
  return (
    <footer className="bg-ink pb-28 text-cream sm:pb-10">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="flex flex-col items-start justify-between gap-8 border-b border-cream/10 py-16 md:flex-row md:items-end">
          <h2 className="max-w-2xl font-display text-[clamp(2.2rem,6vw,4.5rem)] leading-[0.95] font-bold tracking-tight">
            Prêt à vous sentir <span className="italic text-mint">mieux</span> ?
          </h2>
          <BookButton className="group inline-flex shrink-0 items-center gap-3 rounded-full bg-coral px-8 py-5 text-lg font-bold text-white transition hover:bg-coral-dark">
            Prendre rendez-vous
            <ArrowRight className="h-5 w-5 transition group-hover:translate-x-1" />
          </BookButton>
        </div>

        <div className="grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-4">
          <div className="lg:col-span-2">
            <Logo light />
            <p className="mt-5 max-w-sm text-cream/60">{site.tagline}.</p>
            <div className="mt-6 flex gap-3">
              {site.social.facebook && (
                <a href={site.social.facebook} target="_blank" rel="noopener noreferrer" aria-label="Facebook" className="flex h-11 w-11 items-center justify-center rounded-full bg-cream/10 transition hover:bg-cream/20">
                  <Facebook className="h-5 w-5" />
                </a>
              )}
              {site.social.instagram && (
                <a href={site.social.instagram} target="_blank" rel="noopener noreferrer" aria-label="Instagram" className="flex h-11 w-11 items-center justify-center rounded-full bg-cream/10 transition hover:bg-cream/20">
                  <Instagram className="h-5 w-5" />
                </a>
              )}
            </div>
          </div>
          <div>
            <p className="text-sm font-bold uppercase tracking-[0.18em] text-mint">Soins</p>
            <ul className="mt-4 space-y-2 text-cream/70">
              {services.slice(0, 6).map((s) => (
                <li key={s.slug}>
                  <a href="#soins" className="hover:text-cream">{s.title}</a>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="text-sm font-bold uppercase tracking-[0.18em] text-mint">Contact</p>
            <ul className="mt-4 space-y-2 text-cream/70">
              <li>{site.address.street}, {site.address.city}</li>
              <li><a href={`tel:${site.phone}`} className="hover:text-cream">{site.phoneDisplay}</a></li>
              {site.email && (
                <li><a href={`mailto:${site.email}`} className="hover:text-cream">{site.email}</a></li>
              )}
              <li><a href="#contact" className="hover:text-cream">Horaires & plan d&apos;accès</a></li>
            </ul>
          </div>
        </div>

        <div className="flex flex-col justify-between gap-2 border-t border-cream/10 py-6 text-sm text-cream/50 sm:flex-row">
          <p>© {year} {site.name}. Tous droits réservés.</p>
          <p>Les informations du site ne remplacent pas un avis médical.</p>
        </div>
      </div>
    </footer>
  );
}
