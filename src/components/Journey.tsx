import { Reveal } from "./Reveal";
import { SectionLabel } from "./SectionLabel";

const steps = [
  {
    title: "Bilan",
    text: "On écoute votre histoire, on évalue votre mobilité et on identifie l'origine de la douleur.",
  },
  {
    title: "Plan sur mesure",
    text: "Objectifs clairs, nombre de séances estimé et techniques adaptées à votre cas.",
  },
  {
    title: "Séances actives",
    text: "Thérapie manuelle, exercices guidés et physiothérapie, avec des progrès mesurés.",
  },
  {
    title: "Autonomie",
    text: "Vous repartez avec vos exercices et les bons gestes pour éviter les récidives.",
  },
];

export function Journey() {
  return (
    <section className="py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <Reveal className="mx-auto max-w-2xl text-center">
          <SectionLabel>Votre parcours</SectionLabel>
          <h2 className="mt-5 font-display text-[clamp(2.2rem,5vw,4rem)] leading-[1] font-bold tracking-tight">
            Quatre étapes vers une <span className="italic text-teal">vie active</span>.
          </h2>
        </Reveal>

        <div className="relative mt-16">
          <div
            className="absolute top-8 right-[12%] left-[12%] hidden h-px border-t-2 border-dashed border-ink/15 lg:block"
            aria-hidden
          />
          <ol className="relative grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {steps.map((s, i) => (
            <Reveal as="li" key={s.title} delay={i * 110} className="relative">
              <div className="relative z-10 flex h-16 w-16 items-center justify-center rounded-full bg-cream font-display text-2xl font-bold ring-1 ring-ink/10 transition lg:mx-auto">
                <span className="text-coral">0{i + 1}</span>
              </div>
              <div className="mt-6 lg:text-center">
                <h3 className="font-display text-2xl font-bold">{s.title}</h3>
                <p className="mt-2 leading-relaxed text-muted">{s.text}</p>
              </div>
            </Reveal>
          ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
