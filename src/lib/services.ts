/**
 * Soins proposés. Modifier, ajouter ou retirer librement :
 * chaque entrée apparaît dans la grille « Soins », dans la carte
 * du corps et dans le formulaire de rendez-vous.
 * TODO : garder uniquement les soins réellement pratiqués au centre.
 */
export type IconName =
  | "bone"
  | "run"
  | "scalpel"
  | "hand"
  | "brain"
  | "baby"
  | "wave"
  | "drop"
  | "lotus"
  | "spine";

export type Service = {
  slug: string;
  title: string;
  short: string;
  description: string;
  points: string[];
  icon: IconName;
};

export const services: Service[] = [
  {
    slug: "orthopedique",
    title: "Rééducation orthopédique",
    short: "Articulations, muscles, tendons",
    description:
      "Entorses, tendinites, arthrose, fractures : un programme progressif pour retrouver mobilité, force et confiance.",
    points: ["Bilan articulaire", "Renforcement ciblé", "Exercices à domicile"],
    icon: "bone",
  },
  {
    slug: "dos",
    title: "Dos & colonne",
    short: "Lombalgie, cervicalgie, sciatique",
    description:
      "Soulager la douleur, corriger la posture et prévenir les récidives grâce à une prise en charge active.",
    points: ["Thérapie manuelle", "Gainage & posture", "Éducation du patient"],
    icon: "spine",
  },
  {
    slug: "sport",
    title: "Kiné du sport",
    short: "Blessure, reprise, prévention",
    description:
      "De la blessure au retour sur le terrain : rééducation fonctionnelle, réathlétisation et prévention.",
    points: ["Tests fonctionnels", "Réathlétisation", "Prévention"],
    icon: "run",
  },
  {
    slug: "post-operatoire",
    title: "Post-opératoire",
    short: "Ligaments, prothèses, épaule",
    description:
      "Un suivi rigoureux après chirurgie, en lien avec votre chirurgien, à chaque étape de la récupération.",
    points: ["Protocole adapté", "Récupération des amplitudes", "Suivi des progrès"],
    icon: "scalpel",
  },
  {
    slug: "therapie-manuelle",
    title: "Thérapie manuelle & massage",
    short: "Mobilisations, tissus mous",
    description:
      "Techniques manuelles et massages thérapeutiques pour relâcher les tensions et libérer le mouvement.",
    points: ["Mobilisations", "Massage thérapeutique", "Étirements"],
    icon: "hand",
  },
  {
    slug: "neurologique",
    title: "Rééducation neurologique",
    short: "AVC, Parkinson, SEP",
    description:
      "Retrouver l'équilibre, la marche et l'autonomie au quotidien avec un accompagnement patient et adapté.",
    points: ["Équilibre & marche", "Coordination", "Autonomie"],
    icon: "brain",
  },
  {
    slug: "pediatrie",
    title: "Kiné pédiatrique",
    short: "Bébés & enfants",
    description:
      "Kinésithérapie respiratoire, troubles posturaux et développement moteur dans un cadre rassurant.",
    points: ["Respiratoire", "Torticolis", "Développement moteur"],
    icon: "baby",
  },
  {
    slug: "perineale",
    title: "Rééducation périnéale",
    short: "Post-partum, incontinence",
    description:
      "Une prise en charge discrète et bienveillante, notamment après l'accouchement.",
    points: ["Post-partum", "Renforcement", "Confidentialité"],
    icon: "lotus",
  },
  {
    slug: "physiotherapie",
    title: "Physiothérapie",
    short: "Électrothérapie, ultrasons, chaleur",
    description:
      "Des techniques complémentaires pour soulager la douleur et accélérer la récupération des tissus.",
    points: ["Électrothérapie", "Ultrasons", "Thermothérapie"],
    icon: "wave",
  },
  {
    slug: "drainage",
    title: "Drainage lymphatique",
    short: "Œdèmes, circulation",
    description:
      "Drainage manuel pour réduire les œdèmes et la sensation de jambes lourdes, notamment après une opération.",
    points: ["Drainage manuel", "Bandages", "Conseils"],
    icon: "drop",
  },
];

export const BILAN = { slug: "bilan", title: "Je ne sais pas encore : bilan" };

/** Zones de la carte interactive du corps (coordonnées du SVG 200×400). */
export type Zone = {
  id: string;
  label: string;
  x: number;
  y: number;
  issues: string[];
  services: string[];
};

export const zones: Zone[] = [
  {
    id: "cou",
    label: "Cou & nuque",
    x: 100,
    y: 72,
    issues: ["Cervicalgie", "Torticolis", "Tensions liées aux écrans"],
    services: ["dos", "therapie-manuelle"],
  },
  {
    id: "epaule",
    label: "Épaule",
    x: 136,
    y: 94,
    issues: ["Tendinite de la coiffe", "Épaule gelée", "Luxation"],
    services: ["orthopedique", "post-operatoire"],
  },
  {
    id: "coude",
    label: "Coude & poignet",
    x: 50,
    y: 160,
    issues: ["Tennis elbow", "Canal carpien", "Fracture du poignet"],
    services: ["orthopedique", "therapie-manuelle"],
  },
  {
    id: "dos",
    label: "Dos & lombaires",
    x: 100,
    y: 150,
    issues: ["Lombalgie", "Sciatique", "Hernie discale"],
    services: ["dos", "therapie-manuelle", "physiotherapie"],
  },
  {
    id: "hanche",
    label: "Hanche & bassin",
    x: 118,
    y: 198,
    issues: ["Arthrose", "Prothèse de hanche", "Post-partum"],
    services: ["post-operatoire", "perineale", "orthopedique"],
  },
  {
    id: "genou",
    label: "Genou",
    x: 84,
    y: 276,
    issues: ["Ligament croisé", "Ménisque", "Douleur rotulienne"],
    services: ["sport", "post-operatoire", "orthopedique"],
  },
  {
    id: "cheville",
    label: "Cheville & pied",
    x: 120,
    y: 350,
    issues: ["Entorse", "Tendinite d'Achille", "Fasciite plantaire"],
    services: ["sport", "orthopedique"],
  },
];

export const serviceBySlug = (slug: string) => services.find((s) => s.slug === slug);
