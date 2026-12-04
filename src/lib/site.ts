/**
 * ============================================================
 *  CONFIGURATION DU CENTRE — à vérifier AVANT la mise en ligne
 * ============================================================
 *  Toutes les informations affichées sur le site viennent d'ici.
 *  Les champs marqués « TODO » doivent être remplacés par les
 *  vraies informations du centre.
 */

export const site = {
  name: "Centre Institut Physio",
  shortName: "Institut Physio",
  tagline: "Kinésithérapie & rééducation au cœur de Sfax",
  description:
    "Centre de kinésithérapie et de rééducation au centre-ville de Sfax. Bilan personnalisé, rééducation orthopédique, sportive, post-opératoire et thérapie manuelle. Demandez votre rendez-vous en ligne.",
  // TODO : domaine final (ou variable NEXT_PUBLIC_SITE_URL sur Vercel)
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://institut-physio.vercel.app",

  // TODO : numéro réel du centre
  phone: "+21600000000",
  phoneDisplay: "+216 00 000 000",
  // Numéro WhatsApp de TEST · TODO : remplacer par celui du centre avant livraison
  whatsapp: "21627003122",
  // Matricule fiscal imprimé sur les tickets ("" pour masquer) · TODO : à renseigner
  taxId: "",
  // TODO : e-mail public du centre ("" pour masquer)
  email: "",

  address: {
    // Source : fiche Fresha du centre
    street: "Route El Ain km 2, Immeuble Khadija",
    landmark: "En face de la Polyclinique El Alia",
    city: "Sfax",
    postalCode: "3000",
    country: "TN",
  },
  // TODO : coller le lien « Partager » de la fiche Google Maps du centre
  mapsUrl:
    "https://www.google.com/maps/search/?api=1&query=Centre+Institut+Physio+Sfax",
  mapsEmbed:
    "https://www.google.com/maps?q=Centre+Institut+Physio,+Route+El+Ain+km+2,+Sfax&output=embed",
  // TODO : lien direct vers les avis Google de la fiche
  reviewsUrl:
    "https://www.google.com/maps/search/?api=1&query=Centre+Institut+Physio+Sfax",

  rating: { value: 4.9, count: 23 },

  social: {
    // TODO : liens réels, ou "" pour masquer
    facebook: "",
    instagram: "",
  },

  /**
   * Photo d'accueil. Photo libre de droits (licence Unsplash, usage commercial autorisé) :
   * https://unsplash.com/photos/wGFibXDQlBI · TODO : remplacer par une vraie photo du centre.
   */
  heroImage: "/images/hero.jpg",

  /** Photos du centre. Tableau vide = galerie masquée. */
  gallery: [] as { src: string; alt: string }[],
};

/**
 * Horaires d'ouverture (heure de Tunis).
 * 0 = dimanche, 1 = lundi … 6 = samedi. null = fermé.
 * Source : fiche Fresha du centre (lun.–ven. 8h–19h, sam. 8h–15h). À confirmer.
 */
export const openingHours: Record<number, { open: string; close: string } | null> = {
  0: null,
  1: { open: "08:00", close: "19:00" },
  2: { open: "08:00", close: "19:00" },
  3: { open: "08:00", close: "19:00" },
  4: { open: "08:00", close: "19:00" },
  5: { open: "08:00", close: "19:00" },
  6: { open: "08:00", close: "15:00" },
};

export const dayNames = [
  "Dimanche",
  "Lundi",
  "Mardi",
  "Mercredi",
  "Jeudi",
  "Vendredi",
  "Samedi",
];

/** Pas entre deux créneaux proposés dans le formulaire (minutes). */
export const slotMinutes = 30;

export const whatsappLink = (text: string) =>
  `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(text)}`;
