import { openingHours } from "./site";

const TZ = "Africa/Tunis";

/** Jour et minute courants à Tunis, quel que soit le fuseau du visiteur. */
export function nowInTunis(date = new Date()) {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: TZ,
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).formatToParts(date);
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "0";
  const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  return {
    day: days.indexOf(get("weekday")),
    minutes: (parseInt(get("hour"), 10) % 24) * 60 + parseInt(get("minute"), 10),
  };
}

/** Date du jour à Tunis au format AAAA-MM-JJ. */
export function todayInTunis(date = new Date()) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: TZ }).format(date);
}

export const toMinutes = (hhmm: string) => {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
};

export const fmt = (hhmm: string) => hhmm.replace(":", "h");

const shortDays = ["dim.", "lun.", "mar.", "mer.", "jeu.", "ven.", "sam."];

export function openStatus(date = new Date()) {
  const { day, minutes } = nowInTunis(date);
  const today = openingHours[day];
  if (today && minutes >= toMinutes(today.open) && minutes < toMinutes(today.close)) {
    return { open: true, label: `Ouvert · ferme à ${fmt(today.close)}` };
  }
  for (let i = 0; i < 8; i++) {
    const d = (day + i) % 7;
    const h = openingHours[d];
    if (!h) continue;
    if (i === 0 && minutes >= toMinutes(h.open)) continue;
    const when = i === 0 ? "aujourd'hui" : i === 1 ? "demain" : shortDays[d];
    return { open: false, label: `Fermé · ouvre ${when} à ${fmt(h.open)}` };
  }
  return { open: false, label: "Fermé" };
}
