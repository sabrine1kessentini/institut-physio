"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { and, eq, sql } from "drizzle-orm";
import { db, ensureDb, schema } from "@/db";
import { APPOINTMENT_STATUSES, PAYMENT_KINDS, PAYMENT_METHODS, type AppointmentStatus } from "@/db/schema";
import { requireAdmin } from "@/lib/auth/dal";
import { createSession, deleteSession } from "@/lib/auth/session";
import { hashPassword, verifyPassword } from "@/lib/auth/password";
import { normalizePhone, parseTnd, fmtTime } from "@/lib/admin/format";
import { findConflicts } from "@/lib/admin/queries";
import { services, BILAN } from "@/lib/services";
import { newRef, upsertClient } from "@/lib/admin/clients";

export type FormState = { ok?: boolean; error?: string; message?: string } | null;

const str = (v: FormDataEntryValue | null) => (typeof v === "string" ? v.trim() : "");
const int = (v: FormDataEntryValue | null) => {
  const n = Number(str(v));
  return Number.isInteger(n) && n > 0 ? n : null;
};
const isDate = (s: string) => /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(s));
const isTime = (s: string) => /^([01]\d|2[0-3]):[0-5]\d$/.test(s);

function serviceTitle(slug: string) {
  return slug === BILAN.slug ? "Bilan" : services.find((s) => s.slug === slug)?.title;
}

/* ================= Authentification ================= */

export async function login(_: FormState, fd: FormData): Promise<FormState> {
  await ensureDb();
  const email = str(fd.get("email")).toLowerCase();
  const password = str(fd.get("password"));
  const [admin] = await db.select().from(schema.admins).where(eq(schema.admins.email, email));
  const ok = admin ? await verifyPassword(password, admin.passwordHash) : false;
  if (!admin || !ok) {
    await new Promise((r) => setTimeout(r, 600)); // ralentit les essais en série
    return { error: "E-mail ou mot de passe incorrect." };
  }
  await createSession(admin.id);
  redirect("/admin");
}

export async function logout() {
  await deleteSession();
  redirect("/admin/login");
}

export async function changePassword(_: FormState, fd: FormData): Promise<FormState> {
  const me = await requireAdmin();
  const current = str(fd.get("current"));
  const next = str(fd.get("next"));
  if (next.length < 8) return { error: "Le nouveau mot de passe doit faire au moins 8 caractères." };
  if (next !== str(fd.get("confirm"))) return { error: "Les deux mots de passe ne correspondent pas." };
  const [row] = await db.select().from(schema.admins).where(eq(schema.admins.id, me.id));
  if (!(await verifyPassword(current, row.passwordHash))) return { error: "Mot de passe actuel incorrect." };
  await db.update(schema.admins).set({ passwordHash: await hashPassword(next) }).where(eq(schema.admins.id, me.id));
  return { ok: true, message: "Mot de passe modifié." };
}

export async function addAdmin(_: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();
  const name = str(fd.get("name"));
  const email = str(fd.get("email")).toLowerCase();
  const password = str(fd.get("password"));
  if (name.length < 2) return { error: "Nom requis." };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { error: "E-mail invalide." };
  if (password.length < 8) return { error: "Mot de passe : 8 caractères minimum." };
  const [exists] = await db.select({ id: schema.admins.id }).from(schema.admins).where(eq(schema.admins.email, email));
  if (exists) return { error: "Un compte existe déjà avec cet e-mail." };
  await db.insert(schema.admins).values({ name, email, passwordHash: await hashPassword(password), createdAt: Date.now() });
  revalidatePath("/admin/parametres");
  return { ok: true, message: `Compte créé pour ${name}.` };
}

/* ================= Rendez-vous ================= */

type ApptInput = {
  serviceSlug: string;
  serviceTitle: string;
  date: string;
  time: string | null;
  durationMin: number;
  staffId: number | null;
  price: number | null;
  depositRequired: number;
  internalNote: string;
};

function readAppt(fd: FormData): { data?: ApptInput; error?: string } {
  const serviceSlug = str(fd.get("service"));
  const title = serviceTitle(serviceSlug);
  if (!title) return { error: "Choisissez un soin." };
  const date = str(fd.get("date"));
  if (!isDate(date)) return { error: "Date invalide." };
  const timeRaw = str(fd.get("time"));
  if (timeRaw && !isTime(timeRaw)) return { error: "Heure invalide." };
  const durationMin = int(fd.get("duration")) ?? 45;
  if (durationMin > 300) return { error: "Durée trop longue." };
  const priceRaw = str(fd.get("price"));
  const price = priceRaw ? parseTnd(priceRaw) : null;
  if (priceRaw && price == null) return { error: "Prix invalide." };
  const depRaw = str(fd.get("deposit"));
  const deposit = depRaw ? parseTnd(depRaw) : 0;
  if (depRaw && deposit == null) return { error: "Acompte invalide." };
  if (price != null && (deposit ?? 0) > price) return { error: "L'acompte dépasse le prix." };
  return {
    data: {
      serviceSlug,
      serviceTitle: title,
      date,
      time: timeRaw || null,
      durationMin,
      staffId: int(fd.get("staffId")),
      price,
      depositRequired: deposit ?? 0,
      internalNote: str(fd.get("internalNote")).slice(0, 2000),
    },
  };
}

async function conflictMessage(staffId: number | null, date: string, time: string | null, durationMin: number, excludeId?: number) {
  if (!staffId || !time) return null;
  const conflicts = await findConflicts({ staffId, date, time, durationMin, excludeId });
  if (!conflicts.length) return null;
  const [member] = await db.select({ name: schema.staff.name }).from(schema.staff).where(eq(schema.staff.id, staffId));
  const c = conflicts[0];
  return `${member?.name ?? "Ce membre"} a déjà un RDV à ${fmtTime(c.time)} (${c.clientName}). Cochez « Forcer » pour enregistrer quand même.`;
}

export async function createAppointment(_: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();
  const name = str(fd.get("name"));
  const phone = normalizePhone(str(fd.get("phone")));
  if (name.length < 2) return { error: "Nom du client requis." };
  if (!phone) return { error: "Téléphone invalide." };
  const { data, error } = readAppt(fd);
  if (!data) return { error };
  if (fd.get("force") !== "on") {
    const conflict = await conflictMessage(data.staffId, data.date, data.time, data.durationMin);
    if (conflict) return { error: conflict };
  }
  const clientId = await upsertClient({ name, phone, email: str(fd.get("email")) });
  const now = Date.now();
  const status = (str(fd.get("status")) || "confirme") as AppointmentStatus;
  const [row] = await db
    .insert(schema.appointments)
    .values({
      ...data,
      ref: newRef(),
      clientId,
      status: APPOINTMENT_STATUSES.includes(status) ? status : "confirme",
      source: str(fd.get("source")) || "telephone",
      firstVisit: fd.get("firstVisit") === "on",
      prescription: fd.get("prescription") === "on",
      createdAt: now,
      updatedAt: now,
    })
    .returning({ id: schema.appointments.id });
  revalidatePath("/admin", "layout");
  redirect(`/admin/rdv/${row.id}`);
}

export async function updateAppointment(id: number, _: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();
  const { data, error } = readAppt(fd);
  if (!data) return { error };
  if (fd.get("force") !== "on") {
    const conflict = await conflictMessage(data.staffId, data.date, data.time, data.durationMin, id);
    if (conflict) return { error: conflict };
  }
  await db.update(schema.appointments).set({ ...data, updatedAt: Date.now() }).where(eq(schema.appointments.id, id));
  revalidatePath("/admin", "layout");
  return { ok: true, message: "Rendez-vous enregistré." };
}

export async function setStatus(id: number, status: AppointmentStatus) {
  await requireAdmin();
  if (!APPOINTMENT_STATUSES.includes(status)) return;
  await db.update(schema.appointments).set({ status, updatedAt: Date.now() }).where(eq(schema.appointments.id, id));
  revalidatePath("/admin", "layout");
}

/** Affectation rapide d'un membre (depuis le planning ou la liste). */
export async function assignStaff(id: number, staffId: number | null): Promise<FormState> {
  await requireAdmin();
  const [appt] = await db.select().from(schema.appointments).where(eq(schema.appointments.id, id));
  if (!appt) return { error: "RDV introuvable." };
  const conflict = await conflictMessage(staffId, appt.date, appt.time, appt.durationMin, id);
  if (conflict) return { error: conflict.replace(" Cochez « Forcer » pour enregistrer quand même.", "") };
  await db.update(schema.appointments).set({ staffId, updatedAt: Date.now() }).where(eq(schema.appointments.id, id));
  revalidatePath("/admin", "layout");
  return { ok: true };
}

export async function deleteAppointment(id: number) {
  await requireAdmin();
  const [{ n }] = await db
    .select({ n: sql<number>`count(*)` })
    .from(schema.payments)
    .where(eq(schema.payments.appointmentId, id));
  if (Number(n) > 0) {
    // On garde l'historique financier : annulation plutôt que suppression.
    await db.update(schema.appointments).set({ status: "annule", updatedAt: Date.now() }).where(eq(schema.appointments.id, id));
  } else {
    await db.delete(schema.reminders).where(eq(schema.reminders.appointmentId, id));
    await db.delete(schema.appointments).where(eq(schema.appointments.id, id));
  }
  revalidatePath("/admin", "layout");
  redirect("/admin/rdv");
}

/* ================= Paiements & relances ================= */

export async function addPayment(appointmentId: number, _: FormState, fd: FormData): Promise<FormState> {
  const me = await requireAdmin();
  const amount = parseTnd(str(fd.get("amount")));
  if (!amount) return { error: "Montant invalide." };
  const kind = str(fd.get("kind")) as (typeof PAYMENT_KINDS)[number];
  const method = str(fd.get("method")) as (typeof PAYMENT_METHODS)[number];
  if (!PAYMENT_KINDS.includes(kind)) return { error: "Type de paiement invalide." };
  if (!PAYMENT_METHODS.includes(method)) return { error: "Moyen de paiement invalide." };
  const [appt] = await db.select().from(schema.appointments).where(eq(schema.appointments.id, appointmentId));
  if (!appt) return { error: "RDV introuvable." };
  await db.insert(schema.payments).values({
    appointmentId,
    clientId: appt.clientId,
    amount,
    kind,
    method,
    note: str(fd.get("note")).slice(0, 500),
    paidAt: Date.now(),
    createdBy: me.id,
  });
  // Un paiement (acompte ou séance) confirme automatiquement une demande.
  if (appt.status === "demande") {
    await db.update(schema.appointments).set({ status: "confirme", updatedAt: Date.now() }).where(eq(schema.appointments.id, appointmentId));
  }
  revalidatePath("/admin", "layout");
  return { ok: true, message: "Paiement enregistré." };
}

export async function deletePayment(paymentId: number) {
  await requireAdmin();
  await db.delete(schema.payments).where(eq(schema.payments.id, paymentId));
  revalidatePath("/admin", "layout");
}

/** Trace une relance (le message WhatsApp est ouvert côté navigateur). */
export async function logReminder(appointmentId: number, kind: "paiement" | "rdv", amountDue: number) {
  const me = await requireAdmin();
  await db.insert(schema.reminders).values({
    appointmentId,
    kind,
    channel: "whatsapp",
    amountDue: Math.max(0, Math.round(amountDue)),
    sentAt: Date.now(),
    sentBy: me.id,
  });
  revalidatePath("/admin", "layout");
}

/* ================= Clients ================= */

export async function updateClient(id: number, _: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();
  const name = str(fd.get("name"));
  const phone = normalizePhone(str(fd.get("phone")));
  const email = str(fd.get("email"));
  if (name.length < 2) return { error: "Nom requis." };
  if (!phone) return { error: "Téléphone invalide." };
  const [other] = await db
    .select({ id: schema.clients.id })
    .from(schema.clients)
    .where(and(eq(schema.clients.phone, phone), sql`${schema.clients.id} != ${id}`));
  if (other) return { error: "Ce numéro appartient déjà à un autre client." };
  await db
    .update(schema.clients)
    .set({ name, phone, email, notes: str(fd.get("notes")).slice(0, 4000) })
    .where(eq(schema.clients.id, id));
  revalidatePath("/admin", "layout");
  return { ok: true, message: "Fiche client enregistrée." };
}

/* ================= Équipe ================= */

export async function saveStaff(id: number | null, _: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();
  const name = str(fd.get("name"));
  if (name.length < 2) return { error: "Nom requis." };
  const color = /^#[0-9a-f]{6}$/i.test(str(fd.get("color"))) ? str(fd.get("color")) : "#0f766e";
  const values = {
    name,
    role: str(fd.get("role")).slice(0, 80),
    phone: str(fd.get("phone")).slice(0, 20),
    color,
    active: fd.get("active") === "on",
  };
  if (id) await db.update(schema.staff).set(values).where(eq(schema.staff.id, id));
  else await db.insert(schema.staff).values({ ...values, sort: 99 });
  revalidatePath("/admin", "layout");
  return { ok: true, message: id ? "Enregistré." : "Membre ajouté." };
}
