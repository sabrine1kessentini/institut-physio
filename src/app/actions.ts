"use server";

import { services, BILAN } from "@/lib/services";
import { openingHours, site, whatsappLink } from "@/lib/site";
import { toMinutes, todayInTunis } from "@/lib/hours";
import { db, ensureDb, schema } from "@/db";
import { newRef, upsertClient } from "@/lib/admin/clients";

export type BookingState =
  | { status: "idle" }
  | { status: "error"; message: string; fields?: Record<string, string> }
  | {
      status: "success";
      ref: string;
      emailed: boolean;
      whatsappUrl: string;
      summary: { service: string; date: string; time: string; name: string };
    };

const str = (v: FormDataEntryValue | null) => (typeof v === "string" ? v.trim() : "");

const escapeHtml = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

function formatDateFr(iso: string) {
  const [y, m, d] = iso.split("-").map(Number);
  return new Intl.DateTimeFormat("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(y, m - 1, d)));
}

export async function submitBooking(
  _prev: BookingState,
  formData: FormData,
): Promise<BookingState> {
  // Pot de miel anti-robots : champ invisible pour les humains
  if (str(formData.get("website"))) {
    return { status: "error", message: "Envoi refusé." };
  }

  const serviceSlug = str(formData.get("service"));
  const date = str(formData.get("date"));
  const time = str(formData.get("time"));
  const name = str(formData.get("name"));
  const phoneRaw = str(formData.get("phone"));
  const email = str(formData.get("email"));
  const message = str(formData.get("message"));
  const firstVisit = str(formData.get("firstVisit")) === "oui";
  const prescription = str(formData.get("prescription")) === "oui";

  const fields: Record<string, string> = {};

  const service =
    serviceSlug === BILAN.slug ? BILAN.title : services.find((s) => s.slug === serviceSlug)?.title;
  if (!service) fields.service = "Choisissez un soin.";

  // Date : format, futur proche, jour ouvré
  let dateLabel = "";
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    fields.date = "Choisissez une date.";
  } else {
    const [y, m, d] = date.split("-").map(Number);
    const day = new Date(Date.UTC(y, m - 1, d));
    const today = new Date(todayInTunis() + "T00:00:00Z");
    const diff = (day.getTime() - today.getTime()) / 86_400_000;
    const hours = openingHours[day.getUTCDay()];
    if (Number.isNaN(diff) || diff < 0 || diff > 60 || !hours) {
      fields.date = "Cette date n'est pas disponible.";
    } else {
      dateLabel = formatDateFr(date);
      if (time !== "flexible") {
        if (
          !/^\d{2}:\d{2}$/.test(time) ||
          toMinutes(time) < toMinutes(hours.open) ||
          toMinutes(time) >= toMinutes(hours.close)
        ) {
          fields.time = "Choisissez un créneau.";
        }
      }
    }
  }

  if (name.length < 2 || name.length > 80) fields.name = "Indiquez votre nom complet.";
  const phone = phoneRaw.replace(/[\s.\-()]/g, "");
  if (!/^\+?\d{8,15}$/.test(phone)) fields.phone = "Numéro de téléphone invalide.";
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) fields.email = "E-mail invalide.";
  if (message.length > 1000) fields.message = "Message trop long (1000 caractères max).";

  if (Object.keys(fields).length > 0) {
    return { status: "error", message: "Merci de vérifier les champs indiqués.", fields };
  }

  const ref = newRef();
  const timeLabel = time === "flexible" ? "Horaire flexible" : time.replace(":", "h");

  const lines = [
    `Demande de rendez-vous ${ref}`,
    `Soin : ${service}`,
    `Date souhaitée : ${dateLabel} · ${timeLabel}`,
    `Nom : ${name}`,
    `Téléphone : ${phone}`,
    email && `E-mail : ${email}`,
    `Première visite : ${firstVisit ? "oui" : "non"}`,
    `Ordonnance : ${prescription ? "oui" : "non"}`,
    message && `Message : ${message}`,
  ].filter(Boolean) as string[];

  // Trace dans les logs Vercel (utile si l'e-mail n'est pas configuré)
  console.log("[RDV]", lines.join(" | "));

  // Enregistrement dans l'espace admin (statut « à confirmer »)
  let saved = false;
  try {
    await ensureDb();
    const clientId = await upsertClient({ name, phone, email });
    const now = Date.now();
    await db.insert(schema.appointments).values({
      ref,
      clientId,
      serviceSlug,
      serviceTitle: serviceSlug === BILAN.slug ? "Bilan" : service!,
      date,
      time: time === "flexible" ? null : time,
      status: "demande",
      source: "site",
      firstVisit,
      prescription,
      message,
      createdAt: now,
      updatedAt: now,
    });
    saved = true;
  } catch (err) {
    console.error("[RDV] Enregistrement en base impossible", err);
  }

  let emailed = false;
  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.BOOKING_EMAIL_TO;
  if (apiKey && to) {
    try {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          from: process.env.BOOKING_EMAIL_FROM ?? `${site.shortName} <onboarding@resend.dev>`,
          to: to.split(",").map((s) => s.trim()),
          reply_to: email || undefined,
          subject: `Nouveau RDV · ${name} · ${dateLabel} ${timeLabel}`,
          text: lines.join("\n"),
          html: `<div style="font-family:Arial,sans-serif;font-size:15px;line-height:1.6">
            <h2 style="margin:0 0 12px">Nouvelle demande de rendez-vous</h2>
            ${lines
              .slice(1)
              .map((l) => {
                const [k, ...v] = l.split(" : ");
                return `<p style="margin:0"><strong>${escapeHtml(k)} :</strong> ${escapeHtml(v.join(" : "))}</p>`;
              })
              .join("")}
            <p style="margin-top:16px;color:#666">Référence ${ref} · à confirmer par téléphone au patient.</p>
          </div>`,
        }),
      });
      emailed = res.ok;
      if (!res.ok) console.error("[RDV] Resend error", res.status, await res.text());
    } catch (err) {
      console.error("[RDV] Resend failure", err);
    }
  }

  return {
    status: "success",
    ref,
    emailed: emailed || saved, // « reçu par le centre » (e-mail ou espace admin)
    whatsappUrl: whatsappLink(`Bonjour, voici ma demande de rendez-vous :\n${lines.join("\n")}`),
    summary: { service: service!, date: dateLabel, time: timeLabel, name },
  };
}
