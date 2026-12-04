import Image from "next/image";
import { site, openingHours } from "@/lib/site";
import { Reveal } from "./Reveal";
import { SectionLabel } from "./SectionLabel";
import { Chat, Heart, Pin, Shield, Target } from "./Icons";

const values = [
  {
    icon: Chat,
    title: "Écoute",
    text: "Du temps pour comprendre votre douleur, vos contraintes et vos objectifs.",
  },
  {
    icon: Target,
    title: "Précision",
    text: "Un bilan rigoureux et des techniques choisies pour votre cas, pas un protocole standard.",
  },
  {
    icon: Shield,
    title: "Suivi",
    text: "Des progrès mesurés séance après séance, et un lien avec votre médecin si besoin.",
  },
  {
    icon: Heart,
    title: "Bienveillance",
    text: "Un cadre chaleureux où chacun, de l'enfant au sportif, se sent en confiance.",
  },
];

export function About() {
  const openDays = Object.values(openingHours).filter(Boolean).length;
  const stats = [
    { value: site.rating.value.toLocaleString("fr-FR"), unit: "/5", label: "Note moyenne Google" },
    { value: String(site.rating.count), unit: "", label: "Avis de patients" },
    { value: `${openDays}`, unit: "j/7", label: "Ouvert dans la semaine" },
    { value: "Sfax", unit: "", label: "En plein centre-ville" },
  ];

  return (
    <section id="centre" className="relative py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="grid items-start gap-14 lg:grid-cols-2">
          <div className="lg:sticky lg:top-28">
            <Reveal>
              <SectionLabel>Le centre</SectionLabel>
              <h2 className="mt-5 font-display text-[clamp(2.2rem,5vw,4rem)] leading-[1] font-bold tracking-tight">
                Un lieu pour <span className="italic text-teal">reprendre</span> confiance en son corps.
              </h2>
              <p className="mt-6 text-lg leading-relaxed text-muted">
                Situé au centre-ville de Sfax, le {site.name} accueille petits et grands pour
                soulager la douleur, récupérer après une blessure ou une opération, et retrouver
                le plaisir de bouger.
              </p>
              <p className="mt-4 text-lg leading-relaxed text-muted">
                Notre conviction : une rééducation réussie est une rééducation{" "}
                <strong className="text-ink">active</strong>, expliquée et partagée avec le
                patient. Vous comprenez ce qui se passe, et vous repartez avec les outils pour
                continuer seul.
              </p>
              <a
                href={site.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-8 inline-flex items-center gap-2 rounded-full bg-cream px-5 py-3 font-semibold ring-1 ring-ink/10 transition hover:ring-ink/30"
              >
                <Pin className="h-5 w-5 text-coral" />
                {site.address.street}, {site.address.city}
              </a>
            </Reveal>
          </div>

          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              {stats.map((s, i) => (
                <Reveal
                  key={s.label}
                  delay={i * 80}
                  className={`rounded-[1.75rem] p-6 sm:p-8 ${
                    i === 0 ? "bg-coral text-white" : i === 3 ? "bg-ink text-cream" : "bg-cream ring-1 ring-ink/5"
                  }`}
                >
                  <p className="font-display text-5xl font-bold tracking-tight sm:text-6xl">
                    {s.value}
                    <span className="text-2xl opacity-70">{s.unit}</span>
                  </p>
                  <p className={`mt-2 text-sm font-semibold ${i === 0 || i === 3 ? "opacity-80" : "text-muted"}`}>
                    {s.label}
                  </p>
                </Reveal>
              ))}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              {values.map((v, i) => (
                <Reveal key={v.title} delay={i * 80} className="rounded-[1.75rem] bg-mint-soft p-7">
                  <v.icon className="h-7 w-7 text-teal" />
                  <h3 className="mt-5 font-display text-xl font-bold">{v.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-ink-soft">{v.text}</p>
                </Reveal>
              ))}
            </div>
          </div>
        </div>

        {site.gallery.length > 0 && (
          <div className="no-scrollbar -mx-5 mt-16 flex snap-x gap-4 overflow-x-auto px-5 sm:mx-0 sm:px-0">
            {site.gallery.map((img) => (
              <div
                key={img.src}
                className="relative aspect-[4/5] w-72 shrink-0 snap-start overflow-hidden rounded-[1.75rem] sm:w-80"
              >
                <Image src={img.src} alt={img.alt} fill sizes="320px" className="object-cover" />
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
