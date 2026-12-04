import { Reveal } from "./Reveal";
import { SectionLabel } from "./SectionLabel";
import { Plus } from "./Icons";
import { site } from "@/lib/site";

/** TODO : faire relire et ajuster les réponses par l'équipe du centre. */
const faqs = [
  {
    q: "Faut-il une ordonnance pour venir ?",
    a: "Une prescription médicale est généralement demandée pour une prise en charge par l'assurance maladie ou une mutuelle. Vous n'en avez pas ? Contactez-nous : nous vous expliquons la marche à suivre.",
  },
  {
    q: "Que dois-je apporter à la première séance ?",
    a: "Votre ordonnance, vos examens (radiographie, IRM, échographie, compte rendu opératoire) et une tenue confortable qui permet de bouger librement.",
  },
  {
    q: "Combien de séances vais-je faire ?",
    a: "Cela dépend de votre situation. Le nombre de séances est estimé lors du bilan initial, puis ajusté selon vos progrès.",
  },
  {
    q: "Comment fonctionne la réservation en ligne ?",
    a: "Vous choisissez un soin et un créneau souhaité, puis vous laissez vos coordonnées. Le centre vous rappelle pour confirmer le rendez-vous. Aucun compte n'est nécessaire.",
  },
  {
    q: "Comment se passe la prise en charge (CNAM, assurances) ?",
    a: "Les modalités varient selon votre organisme. Appelez-nous ou écrivez-nous sur WhatsApp et nous vous indiquons les démarches.",
  },
  {
    q: "Prenez-vous en charge les enfants ?",
    a: "Oui, la kinésithérapie pédiatrique fait partie de nos soins : respiratoire, torticolis, troubles posturaux et développement moteur.",
  },
];

export function Faq() {
  return (
    <section id="faq" className="py-24 sm:py-32">
      <div className="mx-auto grid max-w-7xl gap-12 px-5 sm:px-8 lg:grid-cols-[0.8fr_1.2fr]">
        <Reveal>
          <SectionLabel>Questions fréquentes</SectionLabel>
          <h2 className="mt-5 font-display text-[clamp(2.2rem,5vw,4rem)] leading-[1] font-bold tracking-tight">
            Tout ce qu&apos;il faut <span className="italic text-teal">savoir</span>.
          </h2>
          <p className="mt-5 max-w-sm text-lg leading-relaxed text-muted">
            Une autre question ? Appelez-nous au{" "}
            <a href={`tel:${site.phone}`} className="whitespace-nowrap font-bold text-ink underline decoration-mint decoration-4 underline-offset-4">
              {site.phoneDisplay}
            </a>
            .
          </p>
        </Reveal>

        <div className="space-y-3">
          {faqs.map((f, i) => (
            <Reveal key={f.q} delay={i * 60}>
              <details className="group rounded-[1.5rem] bg-cream ring-1 ring-ink/5 transition open:shadow-xl open:shadow-ink/5">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-6 p-6 font-display text-lg font-bold [&::-webkit-details-marker]:hidden">
                  {f.q}
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-sand transition duration-300 group-open:rotate-45 group-open:bg-coral group-open:text-white">
                    <Plus className="h-5 w-5" />
                  </span>
                </summary>
                <p className="-mt-2 px-6 pb-6 leading-relaxed text-muted">{f.a}</p>
              </details>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
