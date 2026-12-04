"use client";

import { useSyncExternalStore } from "react";

const subscribe = (cb: () => void) => {
  const id = setInterval(cb, 30_000);
  return () => clearInterval(id);
};

/**
 * Horodatage arrondi à la minute, ou null pendant le rendu serveur.
 * Permet d'afficher des infos dépendant de l'heure sans erreur d'hydratation.
 */
export function useMinute(): number | null {
  return useSyncExternalStore(
    subscribe,
    () => Math.floor(Date.now() / 60_000) * 60_000,
    () => null,
  );
}
