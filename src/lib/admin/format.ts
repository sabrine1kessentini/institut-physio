import type { AppointmentStatus } from "@/db/schema";

/* ---------- Argent (millimes ⇄ dinars) ---------- */

/** « 35 », « 35,5 », « 35.500 » → millimes. null si vide ou invalide. */
export function parseTnd(input: FormDataEntryValue | string | null | undefined): number | null {
  if (typeof input !== "string") return null;
  const clean = input.replace(/\s|tnd|dt/gi, "").replace(",", ".");
  if (!clean) return null;
  const n = Number(clean);
  if (!Number.isFinite(n) || n < 0 || n > 1_000_000) return null;
  return Math.round(n * 1000);
}

export function formatTnd(millimes: number | null | undefined) {
  if (millimes == null) return "—";
  const dt = millimes / 1000;
  return `${dt.toLocaleString("fr-FR", { minimumFractionDigits: 0, maximumFractionDigits: 3 })} DT`;
}

/** Valeur pour un champ de formulaire (ex. 35500 → « 35,5 »). */
export const tndInput = (millimes: number | null | undefined) =>
  millimes == null ? "" : String(millimes / 1000).replace(".", ",");

/* ---------- Téléphone ---------- */

/** Normalise un numéro : « 22 123 456 » → « 22123456 », « +216 22… » → « +21622… ». */
export function normalizePhone(raw: string) {
  const p = raw.replace(/[\s.\-()]/g, "");
  return /^\+?\d{8,15}$/.test(p) ? p : null;
}

/** Numéro au format wa.me (indicatif 216 ajouté aux numéros tunisiens à 8 chiffres). */
export function waNumber(phone: string) {
  const p = phone.replace(/\D/g, "");
  return p.length === 8 ? `216${p}` : p;
}

export const waUrl = (phone: string, text: string) =>
  `https://wa.me/${waNumber(phone)}?text=${encodeURIComponent(text)}`;

export function formatPhone(phone: string) {
  const p = phone.replace(/\D/g, "");
  if (p.length === 8) return `${p.slice(0, 2)} ${p.slice(2, 5)} ${p.slice(5)}`;
  if (p.length === 11 && p.startsWith("216")) return `+216 ${p.slice(3, 5)} ${p.slice(5, 8)} ${p.slice(8)}`;
  return phone;
}

/* ---------- Dates ---------- */

export function formatDate(iso: string, opts: Intl.DateTimeFormatOptions = { weekday: "short", day: "numeric", month: "short" }) {
  const [y, m, d] = iso.split("-").map(Number);
  return new Intl.DateTimeFormat("fr-FR", { ...opts, timeZone: "UTC" }).format(new Date(Date.UTC(y, m - 1, d)));
}

export function formatDateTime(ms: number) {
  return new Intl.DateTimeFormat("fr-FR", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Africa/Tunis",
  }).format(new Date(ms));
}

export function addDays(iso: string, n: number) {
  const d = new Date(iso + "T00:00:00Z");
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

export const fmtTime = (t: string | null) => (t ? t.replace(":", "h") : "Flexible");

/* ---------- Statuts ---------- */

export const STATUS: Record<AppointmentStatus, { label: string; className: string }> = {
  demande: { label: "À confirmer", className: "bg-amber-100 text-amber-800 ring-amber-200" },
  confirme: { label: "Confirmé", className: "bg-sky-100 text-sky-800 ring-sky-200" },
  termine: { label: "Terminé", className: "bg-emerald-100 text-emerald-800 ring-emerald-200" },
  annule: { label: "Annulé", className: "bg-zinc-100 text-zinc-500 ring-zinc-200" },
  absent: { label: "Absent", className: "bg-rose-100 text-rose-700 ring-rose-200" },
};

export const PAYMENT_METHOD_LABEL: Record<string, string> = {
  especes: "Espèces",
  carte: "Carte",
  virement: "Virement",
  cheque: "Chèque",
  d17: "D17",
  flouci: "Flouci",
};

export const PAYMENT_KIND_LABEL: Record<string, string> = {
  acompte: "Acompte",
  seance: "Séance",
  solde: "Solde",
};

/* ---------- Fidélité ---------- */

export type Tier = { label: string; className: string; next?: number };

/** Palier de fidélité selon le nombre de séances terminées. */
export function loyaltyTier(visits: number): Tier {
  if (visits >= 20) return { label: "VIP", className: "bg-ink text-mint" };
  if (visits >= 10) return { label: "Fidèle", className: "bg-coral text-white", next: 20 };
  if (visits >= 3) return { label: "Régulier", className: "bg-mint text-ink", next: 10 };
  return { label: "Nouveau", className: "bg-sand text-ink-soft ring-1 ring-ink/10", next: 3 };
}

/** Client inactif : dernière séance il y a plus de 60 jours. */
export function isInactive(lastVisit: string | null, today: string) {
  if (!lastVisit) return false;
  return (Date.parse(today) - Date.parse(lastVisit)) / 86_400_000 > 60;
}

/* ---------- Messages WhatsApp ---------- */

export function paymentReminderText(o: { name: string; service: string; date: string; due: number; deposit: boolean }) {
  const first = o.name.split(" ")[0];
  return o.deposit
    ? `Bonjour ${first}, c'est le Centre Institut Physio. Pour confirmer votre rendez-vous (${o.service}, ${formatDate(o.date, { weekday: "long", day: "numeric", month: "long" })}), merci de régler l'acompte de ${formatTnd(o.due)}. Merci et à bientôt !`
    : `Bonjour ${first}, c'est le Centre Institut Physio. Petit rappel : il reste ${formatTnd(o.due)} à régler pour votre séance (${o.service}, ${formatDate(o.date, { day: "numeric", month: "long" })}). Merci beaucoup !`;
}

export function appointmentReminderText(o: { name: string; service: string; date: string; time: string | null }) {
  const first = o.name.split(" ")[0];
  return `Bonjour ${first}, c'est le Centre Institut Physio. Nous vous rappelons votre rendez-vous ${o.service} le ${formatDate(o.date, { weekday: "long", day: "numeric", month: "long" })}${o.time ? ` à ${fmtTime(o.time)}` : ""}. Merci de nous prévenir en cas d'empêchement.`;
}
