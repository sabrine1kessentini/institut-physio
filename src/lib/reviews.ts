/**
 * Avis affichés sur le site : uniquement de VRAIS avis, copiés mot pour mot.
 *
 * Les avis ci-dessous viennent de la fiche Fresha du centre (relevés en décembre 2026) :
 * https://www.fresha.com/a/centre-institut-physio-sfax-route-elain-km-2-immeuble-khadija-en-face-de-polyclinique-elalia-sfax-tunisia-fcahi12z
 *
 * TODO : ajouter les avis Google (source: "Google") en les copiant depuis la fiche Google.
 * Ne jamais inventer ou modifier un avis.
 */
export type Review = {
  author: string;
  text: string;
  rating: 1 | 2 | 3 | 4 | 5;
  date?: string;
  source: "Google" | "Fresha";
};

export const reviews: Review[] = [
  {
    author: "Dhoha K",
    rating: 5,
    date: "nov. 2026",
    source: "Fresha",
    text: "Madame Yasmine est une kinésithérapeute très professionnelle, à l'écoute et maîtrisant parfaitement son métier.",
  },
  {
    author: "Mariam M",
    rating: 5,
    date: "mai 2026",
    source: "Fresha",
    text: "Bonne expérience avec hadir Très professionnelle gentille accueillante",
  },
  {
    author: "Badiaa A",
    rating: 5,
    date: "2025",
    source: "Fresha",
    text: "Merci Fatouma ♥️♥️ satisfaite comme toujours",
  },
  {
    author: "Sawsan D",
    rating: 5,
    date: "2025",
    source: "Fresha",
    text: "Excellente",
  },
];

/** Exemples visibles uniquement en développement quand `reviews` est vide. */
export const exampleReviews: Review[] = [
  { author: "Exemple A.", rating: 5, source: "Google", text: "Texte d'exemple : remplacez-le par un vrai avis." },
];
